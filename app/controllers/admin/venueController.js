const Auditorium = require("../../models/Auditorium");
const Stadium = require("../../models/Stadium");
const EventPlace = require("../../models/EventPlace");
const Event = require("../../models/Event");

// =============================
// 🏛️ ADD NEW VENUES
// =============================

// 🎭 Add Auditorium
exports.addAuditorium = async (req, res) => {
  try {
    await Auditorium.create(req.body);
    res.redirect("/admin/venues/auditoriums");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 🏟️ Add Stadium
exports.addStadium = async (req, res) => {
  try {
    await Stadium.create(req.body);
    res.redirect("/admin/venues/stadiums");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 🎤 Add Event Place
exports.addEventPlace = async (req, res) => {
  try {
    await EventPlace.create(req.body);
    res.redirect("/admin/venues/eventplaces");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// =============================
// 🎭 ASSIGN PLAYS / SPORTS / EVENTS
// =============================

// 🎭 Assign play to an auditorium (manual entry version)
exports.assignPlayToAuditorium = async (req, res) => {
  try {
    const { playId, auditoriumName, showTimings, availableSeats } = req.body;

    // Try to find auditorium by name (optional)
    let auditorium = await Auditorium.findOne({ name: auditoriumName });

    // If not found, auto-create it (optional — keeps admin workflow smooth)
    if (!auditorium) {
      auditorium = await Auditorium.create({
        name: auditoriumName,
        location: "Unknown", // You can add location field in the form if you want
        capacity: availableSeats || 0,
      });
    }

    // Link play to the auditorium
    auditorium.plays.push(playId);
    await auditorium.save();

    // Update play details to record where it’s playing
    await Event.findByIdAndUpdate(playId, {
      venue: auditorium.name,
      showTimings: showTimings.split(",").map(s => s.trim()),
      availableSeats,
    });

    // Redirect back to auditorium list
    res.redirect("/admin/venues/auditoriums");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 🏟️ Assign sport to stadium (updated version)
exports.assignSportToStadium = async (req, res) => {
  try {
    const { sportId, stadiumName, location, showTimings, availableSeats } = req.body;

    // Normalize
    const cleanName = stadiumName.trim();
    const cleanLocation = location?.trim() || "Unknown";

    // 1️⃣ Find stadium by name (case insensitive)
    let stadium = await Stadium.findOne({
      name: { $regex: new RegExp(`^${cleanName}$`, "i") }
    });

    // 2️⃣ If not found, create new stadium
    if (!stadium) {
      stadium = await Stadium.create({
        name: cleanName,
        location: cleanLocation,
        capacity: availableSeats || 0,
        sports: []
      });
      console.log(`🆕 Created new stadium: ${cleanName} (${cleanLocation})`);
    } else {
      // Update missing location if needed
      if (!stadium.location || stadium.location === "Unknown") {
        stadium.location = cleanLocation;
      }
    }

    // 3️⃣ Prevent duplicate sport assignment
    if (!stadium.sports.some(s => s.toString() === sportId)) {
      stadium.sports.push(sportId);
      await stadium.save();
      console.log(`⚽ Assigned sport '${sportId}' to ${stadium.name}`);
    } else {
      console.log(`⚠️ Sport already assigned to ${stadium.name}`);
    }

    // 4️⃣ Update sport (Event) details to reflect venue & timings
    await Event.findByIdAndUpdate(sportId, {
      venue: stadium.name,
      showTimings: showTimings.split(",").map(s => s.trim()),
      availableSeats: Number(availableSeats),
      location: stadium.location
    });

    // 5️⃣ Redirect back to stadiums page
    res.redirect("/admin/venues/stadiums");

  } catch (err) {
    console.error("❌ Error in assignSportToStadium:", err);
    res.render("error", { error: err.message });
  }
};


exports.assignEventToPlace = async (req, res) => {
  try {
    const { eventId, placeName, location, showTimings, availableSeats } = req.body;

    const cleanName = placeName?.trim();
    const cleanLocation = location?.trim();

    // 1️⃣ Try to find by name only first (ignore location for match)
    let place = await EventPlace.findOne({
      name: { $regex: new RegExp(`^${cleanName}$`, "i") }
    });

    // 2️⃣ If found but location differs, trust the existing one (no duplicate)
    if (place) {
      if (!place.location || place.location === "Unknown") {
        // If previously unknown, update now
        place.location = cleanLocation || place.location || "Unknown";
        await place.save();
      }
    } else {
      // 3️⃣ If not found at all, create new
      place = await EventPlace.create({
        name: cleanName,
        location: cleanLocation || "Unknown",
        capacity: availableSeats || 0,
        events: []
      });
      console.log(`🆕 Created new EventPlace: ${place.name} (${place.location})`);
    }

    // 4️⃣ Prevent duplicate event push
    if (!place.events.some(e => e.toString() === eventId)) {
      place.events.push(eventId);
      await place.save();
      console.log(`🎤 Assigned event '${eventId}' to ${place.name}`);
    } else {
      console.log(`⚠️ Event already assigned to ${place.name}`);
    }

    // 5️⃣ Always inherit actual location from DB place
    await Event.findByIdAndUpdate(eventId, {
      venue: place.name,
      showTimings: showTimings.split(",").map(s => s.trim()),
      availableSeats: Number(availableSeats),
      location: place.location
    });

    // 6️⃣ Done
    res.redirect("/admin/venues/eventplaces");

  } catch (err) {
    console.error("❌ Error in assignEventToPlace:", err);
    res.render("error", { error: err.message });
  }
};





exports.listAuditoriums = async (req, res) => {
  try {
    // Populate play references so titles and categories show
    const auditoriums = await Auditorium.find()
      .populate({
        path: "plays.play",
        model: "Event",
        select: "title category",
      })
      .sort({ updatedAt: -1 });

    const plays = await Event.find({ category: "Play" });
    res.render("admin/venues/auditoriums", { auditoriums, plays, page: "auditoriums" });
  } catch (err) {
    console.error("listAuditoriums error:", err);
    res.render("error", { error: err.message });
  }
};


exports.listStadiums = async (req, res) => {
  try {
    const stadiums = await Stadium.find().sort({ updatedAt: -1 });
    const sports = await Event.find({ category: "Sport" });
    res.render("admin/venues/stadiums", { stadiums, sports, page: "stadiums" });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};


exports.listEventPlaces = async (req, res) => {
  try {
    const eventplaces = await EventPlace.find().sort({ updatedAt: -1 });
    const events = await Event.find({ category: "Event" });
    res.render("admin/venues/eventplaces", { eventplaces, events, page: "eventplaces" });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// =============================
// 🧱 ADD FORM RENDER PAGES
// =============================
exports.renderAddAuditorium = (req, res) =>
  res.render("admin/venues/addAuditorium", { page: "auditoriums" });

exports.renderAddStadium = (req, res) =>
  res.render("admin/venues/addStadium", { page: "stadiums" });

exports.renderAddEventPlace = (req, res) =>
  res.render("admin/venues/addEventPlace", { page: "eventplaces" });

// =============================
// 🎯 ASSIGN FORM RENDER PAGES
// =============================
// 🎭 Render Assign Play Page
exports.renderAssignPlay = async (req, res) => {
  try {
    // Fetch all plays from events collection
    const plays = await Event.find({ category: "Play" }).sort({ title: 1 });

    // Fetch all auditoriums from DB
    const auditoriums = await Auditorium.find().sort({ name: 1 });

    // Render page with both lists
    res.render("admin/venues/assignPlay", {
      plays,
      auditoriums,
      page: "auditoriums"
    });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};


exports.renderAssignSport = async (req, res) => {
  try {
    const sports = await Event.find({ category: "Sport" });
    const stadiums = await Stadium.find();
    res.render("admin/venues/assignSport", { sports, stadiums, page: "stadiums" });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

exports.renderAssignEvent = async (req, res) => {
  try {
    const events = await Event.find({ category: "Event" });
    const places = await EventPlace.find();
    res.render("admin/venues/assignEvent", { events, places, page: "eventplaces" });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};
