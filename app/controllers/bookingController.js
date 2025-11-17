// ============================
// controllers/bookingController.js
// ============================

const Booking = require("../models/Booking");
const Theater = require("../models/Theater");
const Auditorium = require("../models/Auditorium"); // ✅ Added
const Movie = require("../models/Movie");
const Play = require("../models/Play");
const Event = require("../models/Event");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const ejs = require("ejs");
const path = require("path");
// ============================
// 🎟️ Show Booking Home
// ============================
exports.showBookingPage = async (req, res) => {
  try {
    const movies = await Movie.find();
    const theaters = await Theater.find().populate("movies.movie");
    res.render("bookings/book", { movies, theaters });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ============================
// 🎬 Movie Booking Page
// ============================
exports.bookMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.render("error", { error: "Movie not found" });

    const theaters = await Theater.find({ "movies.movie": movie._id }).populate("movies.movie");

    const normalizeDate = (d) => {
      if (!d) return "";
      if (Object.prototype.toString.call(d) === "[object Date]" && !isNaN(d.getTime())) {
        return d.toISOString().slice(0, 10);
      }
      const s = String(d).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
      const m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(s);
      if (m) return `${m[3]}-${m[2]}-${m[1]}`;
      const dt = new Date(s);
      return !isNaN(dt.getTime()) ? dt.toISOString().slice(0, 10) : s;
    };

    const mappedTheaters = theaters.map((t) => {
      const movieEntry = t.movies.find(
        (m) => m.movie._id.toString() === movie._id.toString()
      );

      const shows = (movieEntry?.shows || []).map((s) => ({
        date: normalizeDate(s.date),
        timings: Array.isArray(s.timings) ? s.timings : [],
      }));

      return {
        _id: t._id,
        name: t.name,
        location: t.location,
        shows,
      };
    });

    res.render("bookings/movies", { movie, theaters: mappedTheaters });
  } catch (err) {
    console.error("bookMovie error:", err);
    res.render("error", { error: err.message });
  }
};

// ============================
// 💰 Razorpay: Create Order
// ============================
exports.createRazorpayOrder = async (req, res) => {
  try {
    const { totalAmount, itemId, theaterId, seats, showTiming, showDate, type } = req.body;

    if (seats.length > 6)
      return res.json({ success: false, message: "You can book a maximum of 6 seats." });

    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await instance.orders.create({
      amount: totalAmount * 100,
      currency: "INR",
      receipt: "rcpt_" + Date.now(),
    });

    res.json({
      success: true,
      orderId: order.id,
      key: process.env.RAZORPAY_KEY_ID,
      amount: totalAmount,
      itemId,
      theaterId,
      seats,
      showTiming,
      showDate,
      type,
    });
  } catch (err) {
    console.error("Order creation error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ============================
// 💳 Razorpay: Verify Payment (Unified & Correct)
// ============================
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      itemId,
      theaterId,
      seats = [],
      totalAmount,
      showTiming,
      showDate,
      type,
    } = req.body;

    // ✅ Verify signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (generatedSignature !== razorpay_signature)
      return res.json({ success: false, message: "Payment verification failed." });

    // ✅ Prevent double-booking of seats
    const filter = {
      seats: { $in: seats },
      status: "Booked",
      showDate,
      showTiming,
    };

    if (type === "movie") filter.movie = itemId;
    if (type === "play") filter.play = itemId;
    if (type === "event") filter.event = itemId;
    if (type === "sport") filter.sport = itemId;

    const alreadyBooked = await Booking.find(filter);
    if (alreadyBooked.length > 0)
      return res.json({ success: false, message: "Some seats already booked." });

    // ✅ Prepare booking data
  const bookingData = {
  userId: req.session.user._id, // ⭐ SAVE USER HERE
  theater: theaterId,
  seats,
  showDate,
  showTiming,
  totalAmount,
  tickets: seats.length,
  category: type,
  status: "Booked",
};


    // ✅ Assign correct item reference
    if (type === "movie") bookingData.movie = itemId;
    if (type === "play") bookingData.play = itemId;
    if (type === "event") bookingData.event = itemId;
    if (type === "sport") bookingData.sport = itemId;

    // ✅ Save booking
    const booking = await Booking.create(bookingData);
    console.log("SESSION USER:", req.session.user);


    // ✅ Optional: Send email confirmation
    if (req.session?.user?.email) {
      exports.sendTicketEmail(req.session.user.email, booking);
    }

    res.json({ success: true, redirectUrl: `/bookings/ticket/${booking._id}` });
  } catch (err) {
    console.error("❌ verifyPayment error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};



// ============================
// 🧾 Booking History
// ============================
exports.bookingHistory = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.session.user?._id, // ⭐ FILTER BY USER
    })
      .populate("movie")
      .populate("play")
      .populate("event")
      .populate("sport")
      .populate("theater")
      .sort({ createdAt: -1 });

    res.render("bookings/history", { bookings });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ============================
// ❌ Cancel Booking
// ============================
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.render("error", { error: "Booking not found" });

    booking.status = "Cancelled";
    await booking.save();
    res.redirect("/bookings/history");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ============================
// 🎫 View Ticket (FULLY FIXED, ERROR-PROOF)
// ============================
exports.viewTicket = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("movie", "name poster genre language")
      .populate("play", "title poster category language venue date time")
      .populate("event", "title poster category venue date time")
      .populate("sport", "title poster category venue date time")
      .populate("theater", "name location");

    if (!booking) {
      return res.render("error", { error: "Booking not found." });
    }

    // --------------------------------------
    // SAFE VENUE — NEVER CRASHES
    // --------------------------------------
    let venue = "Venue not available";

    if (booking.theater && booking.theater.name) {
      venue = `${booking.theater.name}, ${booking.theater.location}`;
    }
    else if (booking.play && booking.play.venue) {
      venue = booking.play.venue;
    }
    else if (booking.event && booking.event.venue) {
      venue = booking.event.venue;
    }
    else if (booking.sport && booking.sport.venue) {
      venue = booking.sport.venue;
    }

    // --------------------------------------
    // SAFE DATE & TIME — fallback to booking
    // --------------------------------------
    const showDate =
      booking.movie || booking.play
        ? booking.showDate
        : booking.event?.date || booking.sport?.date || booking.showDate;

    const showTime =
      booking.movie || booking.play
        ? booking.showTiming
        : booking.event?.time || booking.sport?.time || booking.showTiming;

    // --------------------------------------
    // BUILD CLEAN DISPLAY ITEM
    // --------------------------------------
    let displayItem = null;

    if (booking.movie) {
      displayItem = {
        title: booking.movie.name,
        poster: booking.movie.poster,
        genre: booking.movie.genre,
        language: booking.movie.language,
        venue,
        date: showDate,
        time: showTime
      };
    }

    else if (booking.play) {
      displayItem = {
        title: booking.play.title,
        poster: booking.play.poster,
        genre: booking.play.category,
        language: booking.play.language,
        venue,
        date: showDate,
        time: showTime
      };
    }

    else if (booking.event) {
      displayItem = {
        title: booking.event.title,
        poster: booking.event.poster,
        genre: booking.event.category,
        venue,
        date: booking.event.date || showDate,
        time: booking.event.time || showTime
      };
    }

    else if (booking.sport) {
      displayItem = {
        title: booking.sport.title,
        poster: booking.sport.poster,
        genre: booking.sport.category,
        venue,
        date: booking.sport.date || showDate,
        time: booking.sport.time || showTime
      };
    }

    return res.render("bookings/ticket", { booking, displayItem });

  } catch (err) {
    console.error("Ticket view error:", err);
    res.render("error", { error: err.message });
  }
};





// ============================
// ✅ Validate Seats (before payment)
// ============================
exports.validateSeats = async (req, res) => {
  try {
    const { movieId, theaterId, seats, showDate, showTiming } = req.body;

    if (seats.length > 6)
      return res.json({ success: false, message: "Max 6 seats per booking allowed." });

    const alreadyBooked = await Booking.find({
      movie: movieId,
      theater: theaterId,
      seats: { $in: seats },
      status: "Booked",
      showDate,
      showTiming,
    });

    if (alreadyBooked.length > 0) {
      const taken = alreadyBooked.flatMap((b) => b.seats);
      return res.json({
        success: false,
        message: `Seats ${taken.join(", ")} already booked.`,
      });
    }

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

// ============================
// 🪑 Movie Layout Loader (Dynamic Seat Disable)
// ============================
exports.getLayoutForTheater = async (req, res) => {
  try {
    const { movie, showDate, showTiming } = req.query;
    const theater = await Theater.findById(req.params.id);

    if (!theater || !theater.seatLayout)
      return res.json({ success: false, message: "Seat layout not configured for this theater." });

    // Fetch booked seats for this show
    const bookings = await Booking.find({
      theater: theater._id,
      movie,
      showDate,
      showTiming,
      status: "Booked",
    });

    const bookedSeats = bookings.flatMap(b => b.seats);

    // Render seatLayout.ejs
    const html = await ejs.renderFile(
      path.join(__dirname, "../../views/partials/seatLayout.ejs"),
      { layout: theater.seatLayout, bookedSeats }
    );

    return res.json({ success: true, html });
  } catch (err) {
    console.error("🎬 getLayoutForTheater error:", err);
    return res.json({ success: false, message: err.message });
  }
};


// ============================
// 🎤 Book Event (User-side)
// ============================
exports.bookEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.render("error", { error: "Event not found" });

    // 🧾 Fetch all bookings for this event
    const bookings = await Booking.find({
      event: event._id,
      status: "Booked",
    });

    // 🪑 Flatten booked seats into one array
    const bookedSeats = bookings.flatMap(b => b.seats);

    // ✅ Render with booked seat data
    res.render("bookings/events", {
      event,
      bookedSeats,
      layout: event.seatLayout || null,
    });
  } catch (err) {
    console.error("bookEvent error:", err);
    res.render("error", { error: err.message });
  }
};

// ============================
// 🎭 Book Play (User-side)
// ============================
exports.bookPlayPage = async (req, res) => {
  try {
    const play = await Event.findById(req.params.id);
    if (!play) return res.render("error", { error: "Play not found" });

    // Find all auditoriums that have this play assigned
    const auditoriums = await Auditorium.find({ "plays.play": play._id })
      .populate("plays.play");

    res.render("bookings/plays", { play, auditoriums });
  } catch (err) {
    console.error("bookPlayPage error:", err);
    res.render("error", { error: err.message });
  }
};

// ============================
// 🪑 Play Seat Layout Loader (Fixed)
// ============================
exports.getPlayLayout = async (req, res) => {
  try {
    const { auditoriumId } = req.params;
    const { play, showDate, showTiming } = req.query;

    

    const auditorium = await Auditorium.findById(auditoriumId);
    if (!auditorium)
      return res.json({ success: false, message: "Auditorium not found." });

    // ✅ Ensure seat layout exists
    if (!auditorium.seatLayout || !auditorium.seatLayout.classes?.length) {
      auditorium.seatLayout = {
        rows: 8,
        cols: 12,
        classes: [
          { name: "Classic", price: 300, rows: ["G", "H"] },
          { name: "Prime", price: 500, rows: ["D", "E", "F"] },
          { name: "Royal", price: 800, rows: ["A", "B", "C"] },
        ],
      };
      await auditorium.save();
  
    }

    // ✅ Filter booked seats by play, date, time, and auditorium
    const bookedSeats = await Booking.find({
      play: play,
      theater: auditoriumId,
      showDate,
      showTiming,
      status: "Booked",
    }).distinct("seats");

    

    // Generate HTML dynamically
    const layout = auditorium.seatLayout;
    let html = `<div class="stage-box"><div class="stage">STAGE</div></div>`;

    for (const section of layout.classes) {
      html += `<div class="text-center fw-bold mb-2 text-danger">${section.name} — ₹${section.price}</div>`;

      for (const row of section.rows) {
        html += `<div class="d-flex justify-content-center mb-1 align-items-center">`;
        html += `<div class="me-2 fw-semibold">${row}</div>`;

        for (let i = 1; i <= layout.cols; i++) {
          const seatId = `${row}${i}`;
          const isBooked = bookedSeats.includes(seatId);
          html += `<div class="seat ${isBooked ? "booked" : ""}" data-id="${seatId}" data-price="${section.price}"></div>`;
        }

        html += `</div>`;
      }
      html += `<div class="my-3"></div>`;
    }

    res.json({ success: true, html });
  } catch (err) {
    console.error("❌ getPlayLayout error:", err);
    res.json({ success: false, message: err.message });
  }
};





// ============================
// 🎭 Get All Plays with Auditoriums (Final)
// ============================
exports.getPlays = async (req, res) => {
  try {
    const { search, language, auditorium } = req.query;

    // 🎟 Fetch all auditoriums & populate assigned plays
    const auditoria = await Auditorium.find()
      .populate({
        path: "plays.play",
        model: "Play", // uses Play model from 'events' collection
        select: "title language poster category",
      })
      .lean();

    // 🎭 Flatten plays per auditorium, preserving duplicates intentionally
    let allPlays = [];
    auditoria.forEach((aud) => {
      (aud.plays || []).forEach((p) => {
        if (p.play && p.play.category === "Play") {
          allPlays.push({
            _id: p.play._id,
            title: p.play.title,
            poster: p.play.poster,
            language: p.play.language,
            auditorium: {
              name: aud.name,
              location: aud.location,
            },
          });
        }
      });
    });

    // 🎯 Apply filters
    if (language) {
      allPlays = allPlays.filter(
        (p) => p.language?.toLowerCase() === language.toLowerCase()
      );
    }

    if (search) {
      const term = search.toLowerCase();
      allPlays = allPlays.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          p.auditorium.name.toLowerCase().includes(term)
      );
    }

    if (auditorium) {
      const audTerm = auditorium.toLowerCase();
      allPlays = allPlays.filter((p) =>
        p.auditorium.name.toLowerCase().includes(audTerm)
      );
    }

    // 🧩 Ensure same play can appear under multiple auditoriums
    // No deduplication by playId — we keep each hall’s occurrence

    // 🏙️ Group plays by auditorium
    const groupedByAuditorium = {};
    allPlays.forEach((p) => {
      const key = p.auditorium.name;
      if (!groupedByAuditorium[key]) {
        groupedByAuditorium[key] = {
          name: p.auditorium.name,
          location: p.auditorium.location,
          plays: [],
        };
      }
      groupedByAuditorium[key].plays.push({
        _id: p._id,
        title: p.title,
        poster: p.poster,
        language: p.language,
      });
    });

    const finalAuditoria = Object.values(groupedByAuditorium);

    // 🧾 If JSON requested (AJAX search/filter)
    if (req.headers.accept?.includes("application/json")) {
      return res.json({ auditoria: finalAuditoria });
    }

    // 🎨 Render user/plays page
    res.render("user/plays", {
      auditoria: finalAuditoria,
      plays: allPlays, // optional for debug
    });
  } catch (err) {
    console.error("❌ getPlays error:", err);
    res.render("error", { error: err.message });
  }
};




exports.assignPlayToAuditorium = async (req, res) => {
  try {
    const { auditoriumId, playId, shows } = req.body;

    if (!auditoriumId || !playId) {
      return res.status(400).json({ message: "Missing auditorium or play ID" });
    }

    // ✅ Find auditorium
    const auditorium = await Auditorium.findById(auditoriumId);
    if (!auditorium) {
      return res.status(404).json({ message: "Auditorium not found" });
    }

    // ✅ Find existing play in that auditorium
    const existingPlay = auditorium.plays.find(
      (p) => p.play.toString() === playId
    );

    if (existingPlay) {
      // 🧠 Update the show details instead of creating a new entry
      existingPlay.shows = shows || existingPlay.shows;
    } else {
      // 🆕 Push new play entry if not found
      auditorium.plays.push({
        play: playId,
        shows: shows || [],
      });
    }

    await auditorium.save();

    // ✅ Also ensure the Event knows about its venue
    const play = await Event.findById(playId);
    if (play) {
      play.venue = auditorium.name; // optional: store last assigned venue
      await play.save();
    }

    res.status(200).json({ message: "Play assigned successfully", auditorium });
  } catch (err) {
    console.error("❌ assignPlayToAuditorium error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};




// ✅ Helper
async function checkIfSeatBooked(playId, auditoriumId, showDate, showTiming, seatId) {
  const Booking = require("../models/Booking");
  const booked = await Booking.findOne({
    item: playId,
    theater: auditoriumId,
    showDate,
    showTiming,
    seats: seatId,
    status: "Booked",
  });
  return !!booked;
}


// ============================
// 🎤 Book Event Page
// ============================
exports.bookEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.render("error", { error: "Event not found" });

    const bookings = await Booking.find({ event: event._id, status: "Booked" });
    const bookedSeats = bookings.flatMap((b) => b.seats);

    res.render("bookings/events", {
      event,
      bookedSeats,
      layout: event.seatLayout || null,
    });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ============================
// 🏆 Book Sports Page (Same Logic as Event)
// ============================
exports.bookSports = async (req, res) => {
  try {
    const sport = await Event.findOne({ _id: req.params.id, category: "Sport" });
    if (!sport) return res.render("error", { error: "Sport not found" });

    // 🧾 Fetch all bookings for this sport
    const bookings = await Booking.find({ sport: sport._id, status: "Booked" });

    // 🪑 Flatten all booked seats
    const bookedSeats = bookings.flatMap((b) => b.seats);

    res.render("bookings/sports", {
      sport,
      bookedSeats,
      layout: sport.seatLayout || null,
    });
  } catch (err) {
    console.error("bookSports error:", err);
    res.render("error", { error: err.message });
  }
};

// ============================
// 💰 Razorpay: Create Order (Event / Sport)
// ============================
exports.createOrder = async (req, res) => {
  try {
    const { itemId, seats = [], totalAmount, type, showDate, showTiming } = req.body;

    if (!itemId || !totalAmount || !type)
      return res.json({ success: false, message: "Missing required fields." });

    if (Array.isArray(seats) && seats.length > 6)
      return res.json({ success: false, message: "Maximum 6 seats allowed per booking." });

    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await instance.orders.create({
      amount: totalAmount * 100,
      currency: "INR",
      receipt: "order_" + Date.now(),
    });

    res.json({
      success: true,
      orderId: order.id,
      key: process.env.RAZORPAY_KEY_ID,
      amount: totalAmount,
      itemId,
      seats,
      showDate,
      showTiming,
      type,
    });
  } catch (err) {
    console.error("Order creation error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};



// ============================
// ✅ Seat Validation (Before Payment)
// ============================
exports.validateSeats = async (req, res) => {
  try {
    const { eventId, seats } = req.body;
    if (Array.isArray(seats) && seats.length > 6)
      return res.json({ success: false, message: "Max 6 seats per booking." });

    const alreadyBooked = await Booking.find({
      event: eventId,
      seats: { $in: seats },
      status: "Booked",
    });

    if (alreadyBooked.length > 0) {
      const taken = alreadyBooked.flatMap((b) => b.seats);
      return res.json({ success: false, message: `Seats ${taken.join(", ")} already booked.` });
    }

    res.json({ success: true });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};








// ============================
// 📦 Required
// ============================
const fs = require("fs");
const pdf = require("pdfkit");
const nodemailer = require("nodemailer");

// ============================
// 🎫 Download Ticket as PDF
// ============================
exports.downloadTicket = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("movie play event sport theater");
    if (!booking) return res.render("error", { error: "Booking not found." });

    const doc = new pdf();
    const filePath = path.join(__dirname, `../../tickets/ticket-${booking._id}.pdf`);
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(20).fillColor("#e50914").text("🎟️ Ticket Confirmation", { align: "center" });
    doc.moveDown();

    // Booking info
    doc.fontSize(14).fillColor("#000");
    doc.text(`Booking ID: ${booking._id}`);
    doc.text(`Category: ${booking.category}`);
    if (booking.movie) doc.text(`Movie: ${booking.movie.name}`);
    if (booking.play) doc.text(`Play: ${booking.play.title}`);
    if (booking.event) doc.text(`Event: ${booking.event.name}`);
    if (booking.sport) doc.text(`Sport: ${booking.sport.name}`);
    if (booking.theater)
      doc.text(`Venue: ${booking.theater.name}, ${booking.theater.location}`);
    doc.text(`Seats: ${booking.seats.join(", ")}`);
    doc.text(`Show Date: ${booking.showDate}`);
    doc.text(`Show Time: ${booking.showTiming}`);
    doc.text(`Total Amount: ₹${booking.totalAmount}`);
    doc.text(`Status: ${booking.status}`);
    doc.moveDown();

    doc.fontSize(12).fillColor("#666").text("Enjoy your show! 🍿", { align: "center" });
    doc.end();

    stream.on("finish", () => {
      res.download(filePath, `ticket-${booking._id}.pdf`, (err) => {
        if (!err) fs.unlinkSync(filePath);
      });
    });
  } catch (err) {
    console.error("PDF generation error:", err);
    res.render("error", { error: err.message });
  }
};

// ============================
// 🎫 View Ticket (Fully Fixed)
// ============================
exports.viewTicket = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("movie", "name poster genre language")
      .populate("play", "title poster category language")
      .populate("event", "title poster category date time venue")
      .populate("sport", "title poster category date time venue")
      .populate("theater", "name location");

    if (!booking) return res.render("error", { error: "Booking not found." });

    let displayItem = null;

    // MOVIE
    if (booking.movie) {
      displayItem = {
        title: booking.movie.name,
        poster: booking.movie.poster,
        genre: booking.movie.genre,
        language: booking.movie.language,
        venue: `${booking.theater.name}, ${booking.theater.location}`,
      };
    }

    // PLAY (SAFE — WILL NEVER CRASH)
else if (booking.play) {
  displayItem = {
    title: booking.play.title,
    poster: booking.play.poster,
    genre: booking.play.category,
    language: booking.play.language,

    // SAFE venue
    venue: booking.theater
      ? `${booking.theater.name}, ${booking.theater.location}`
      : booking.play.venue || "Venue not available",

    date: booking.showDate,
    time: booking.showTiming
  };
}


    // EVENT
    else if (booking.event) {
      displayItem = {
        title: booking.event.title,
        poster: booking.event.poster,
        genre: booking.event.category,
        date: booking.event.date,
        time: booking.event.time,
        venue: booking.event.venue,         // FIXED ✔
      };
    }

    // SPORT
    else if (booking.sport) {
      displayItem = {
        title: booking.sport.title,
        poster: booking.sport.poster,
        genre: booking.sport.category,
        date: booking.sport.date,
        time: booking.sport.time,
        venue: booking.sport.venue,         // FIXED ✔
      };
    }

    res.render("bookings/ticket", { booking, displayItem });

  } catch (err) {
    console.error("Ticket view error:", err);
    res.render("error", { error: err.message });
  }
};


// 🎟️ User Orders (FINAL FIX)
exports.userOrders = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.session.user._id,
      status: "Booked",
    })
      .populate("movie", "name poster")
      .populate("play", "title poster")
      .populate("event", "title poster")
      .populate("sport", "title poster")
      .sort({ createdAt: -1 });

    const formatted = bookings.map((b) => {
      let title = "";
      let poster = "";

      if (b.movie) {
        title = b.movie.name;      // movie uses name
        poster = b.movie.poster;
      } 
      else if (b.play) {
        title = b.play.title;      // play uses title
        poster = b.play.poster;
      } 
      else if (b.event) {
        title = b.event.title;     // event uses title
        poster = b.event.poster;
      } 
      else if (b.sport) {
        title = b.sport.title;     // sport uses title
        poster = b.sport.poster;
      }

      return { title, poster, booking: b };
    });

    res.render("user/orders", { bookings: formatted });

  } catch (err) {
    res.render("error", { error: err.message });
  }
};



// ============================
// 🎞️ Stream Library
// ============================

exports.streamLibrary = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.session.user._id,
      status: "Booked",
    })
      .populate("movie", "name poster")
      .populate("play", "title poster")
      .populate("event", "title poster")
      .populate("sport", "title poster")
      .sort({ createdAt: -1 });

    const items = [];

    bookings.forEach((b) => {
      if (b.movie) items.push({ title: b.movie.name, poster: b.movie.poster });
      if (b.play) items.push({ title: b.play.title, poster: b.play.poster });
      if (b.event) items.push({ title: b.event.title, poster: b.event.poster });
      if (b.sport) items.push({ title: b.sport.title, poster: b.sport.poster });
    });

    res.render("user/library", { items });

  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ============================
// 📧 Send Ticket Email (Fully Fixed)
// ============================
exports.sendTicketEmail = async (userEmail, booking) => {
  try {
    if (!userEmail) return;

    // Populate required fields based on your Event schema
    const populatedBooking = await Booking.findById(booking._id)
      .populate("movie", "name poster")
      .populate("play", "title poster")
      .populate("event", "title poster date time venue")
      .populate("sport", "title poster date time venue")
      .populate("theater", "name location");

    // Determine item (movie / play / event / sport)
    const item =
      populatedBooking.movie ||
      populatedBooking.play ||
      populatedBooking.event ||
      populatedBooking.sport;

    // Correct event/sport/play title detection
    const itemTitle = item?.title || item?.name || "Your Show";

      // ======================
    // ⭐ FIX POSTER URL
    // ======================
    let poster = item?.poster || "";

    if (poster.startsWith("/")) {
      poster = process.env.BASE_URL + poster; // Example: https://bing-ezy.in/uploads/xxx.png
    }

    if (!poster) {
      poster =
        "https://cdn-icons-png.flaticon.com/512/3565/3565418.png"; // fallback
    }

    // Venue Fix
    let venue = "Online";

    if (populatedBooking.theater) {
      venue = `${populatedBooking.theater.name}, ${populatedBooking.theater.location}`;
    } else if (populatedBooking.event) {
      venue = populatedBooking.event.venue;
    } else if (populatedBooking.sport) {
      venue = populatedBooking.sport.venue;
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

   const html = `
  <div style="font-family: Poppins, sans-serif; background: #f5f5f5; padding: 25px;">
    <div style="max-width: 600px; margin: auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08);">

      <!-- HEADER -->
      <div style="background: linear-gradient(90deg, #e50914, #ff3b3b); padding: 22px; text-align: center;">
        <h2 style="color: #fff; margin: 0; font-size: 24px; font-weight: 600;">Booking Confirmed ✔</h2>
      </div>

      <!-- TITLE -->
      <div style="padding: 22px; text-align: center;">
        <h2 style="color: #e50914; margin: 0; font-size: 22px; font-weight: 700;">
          ${itemTitle}
        </h2>
        <p style="margin: 6px 0 0; color: #777; font-size: 15px;">
          ${populatedBooking.category.toUpperCase()} TICKET
        </p>
      </div>

      <!-- DETAILS BLOCK -->
      <div style="padding: 0 25px 25px; font-size: 16px; color: #444;">

        <div style="background: #fafafa; padding: 18px; border-radius: 10px; border: 1px solid #eee;">
          <p style="margin: 0; font-size: 16px;"><strong>🎫 Seats:</strong> ${populatedBooking.seats.join(", ")}</p>

          <p style="margin: 10px 0 0;"><strong>📅 Date:</strong> ${populatedBooking.showDate}</p>
          <p style="margin: 6px 0 0;"><strong>⏰ Time:</strong> ${populatedBooking.showTiming}</p>

          <p style="margin: 10px 0 0;"><strong>🏟 Venue:</strong> ${venue}</p>

          <p style="margin: 10px 0 0;"><strong>💰 Total:</strong> ₹${populatedBooking.totalAmount}</p>
        </div>

        <p style="margin-top: 20px; font-size: 14px; color: #555;">
          Booking ID: <strong>${populatedBooking._id}</strong>
        </p>

      </div>

      <!-- FOOTER -->
      <div style="background: #f9f9f9; padding: 15px; text-align: center; border-top: 1px solid #eee;">
        <p style="margin: 0; font-size: 14px; color: #777;">
          Enjoy your experience! 🎉  
        </p>
      </div>

    </div>
  </div>
`;

    await transporter.sendMail({
      from: `"BingEzy" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject: `🎟️ Your ${populatedBooking.category} Ticket Confirmation`,
      html,
    });

    console.log(`📧 Ticket email sent successfully to ${userEmail}`);
  } catch (err) {
    console.error("Email send error:", err);
  }
};




