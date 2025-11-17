const Movie = require("../models/Movie");
const Theater = require("../models/Theater");
const Booking = require("../models/Booking");
const User = require("../models/User");
const Event = require("../models/Event");


// ===============================
// 🌟 ADMIN DASHBOARD
// ===============================
exports.dashboard = async (req, res) => {
  try {
    const movieCount = await Movie.countDocuments();
    const theaterCount = await Theater.countDocuments();
    const bookingCount = await Booking.countDocuments();
    const userCount = await User.countDocuments();

    // Event counts
    const eventCount = await Event.countDocuments({ category: "Event" });
    const playCount = await Event.countDocuments({ category: "Play" });
    const sportCount = await Event.countDocuments({ category: "Sport" });

    // Top movies
    const report = await Booking.aggregate([
      { $group: { _id: "$movie", totalTickets: { $sum: "$tickets" } } },
      {
        $lookup: {
          from: "movies",
          localField: "_id",
          foreignField: "_id",
          as: "movieDetails",
        },
      },
      { $unwind: "$movieDetails" },
      { $project: { movie: "$movieDetails.name", totalTickets: 1 } },
      { $sort: { totalTickets: -1 } },
      { $limit: 5 },
    ]);

    // Recent users
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email createdAt");

    res.render("admin/dashboard", {
      movieCount,
      theaterCount,
      bookingCount,
      userCount,
      report,
      eventCount,
      playCount,
      sportCount,
      recentUsers,
      trendLabels: [],
      trendData: [],
      categoryLabels: [],
      categoryValues: [],
      bookings: [] // EMPTY ON DASHBOARD
    });

  } catch (err) {
    res.render("error", { error: err.message });
  }
};



// ===================================
// 🌟 ADMIN — FULL BOOKINGS PAGE
// ===================================
exports.adminAllBookings = async (req, res) => {
  try {
    const all = await Booking.find()
      .populate("userId", "name email")
      .populate("movie", "name")
      .populate("play", "title")
      .populate("event", "title venue date time")
      .populate("sport", "title venue date time")
      .populate("theater", "name location")
      .sort({ createdAt: -1 });

    const bookings = all.map(b => {
      const title =
        b.movie?.name ||
        b.play?.title ||
        b.event?.title ||
        b.sport?.title ||
        "Untitled";

      const venue =
        b.theater
          ? `${b.theater.name}, ${b.theater.location}`
          : b.event?.venue || b.sport?.venue || "N/A";

      const date =
        b.event?.date || b.sport?.date || b.showDate;

      const time =
        b.event?.time || b.sport?.time || b.showTiming;

      return {
        id: b._id,
        user: b.userId?.name || "Unknown",
        email: b.userId?.email || "",
        title,
        seats: b.seats.join(", "),
        category: b.category,
        date,
        time,
        venue,
        amount: b.totalAmount,
        status: b.status
      };
    });

    res.render("admin/allBookings", { bookings });

  } catch (err) {
    res.render("error", { error: err.message });
  }
};
