const Event = require("../models/Event");

// 🎭 LIST EVENTS (with Search & Filter)
exports.listEvents = async (req, res) => {
  try {
    const { search, date, category = "Event" } = req.query;

    const filter = { category };

    if (search) {
      filter.$text = { $search: search }; // matches title, location, venue
    }

    if (date) {
      filter.date = { $gte: new Date(date) };
    }

    const events = await Event.find(filter).sort({ date: 1 });

    res.render("events/list", { events, category, search, date });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ➕ SHOW ADD EVENT FORM
exports.showAddEvent = (req, res) => {
  const { category = "Event" } = req.query;
  res.render("events/add", { category });
};

// ✅ ADD NEW EVENT
exports.addEvent = async (req, res) => {
  try {
    const poster = req.file ? `/uploads/${req.file.filename}` : null;
    const {
      title,
      location,
      venue,
      date,
      time,
      description,
      category = "Event",
      isFeatured,
    } = req.body;

    // Default seat categories
    const seats = [
      { category: "Gold", price: 500, totalSeats: 100, availableSeats: 100 },
      { category: "Silver", price: 300, totalSeats: 100, availableSeats: 100 },
      { category: "VIP", price: 1000, totalSeats: 50, availableSeats: 50 },
    ];

    await Event.create({
      title,
      category,
      location,
      venue,
      date,
      time,
      description,
      poster,
      seats,
      isFeatured: isFeatured === "on",
    });

    res.redirect(`/events?category=${category}`);
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ✏️ SHOW EDIT FORM
exports.showEditEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.render("error", { error: "Event not found" });
    res.render("events/edit", { event, category: event.category });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ♻️ UPDATE EVENT
exports.updateEvent = async (req, res) => {
  try {
    const { category = "Event" } = req.body;
    const updates = { ...req.body };

    if (req.file) {
      updates.poster = `/uploads/${req.file.filename}`;
    }

    if (updates.isFeatured === "on") updates.isFeatured = true;
    else updates.isFeatured = false;

    await Event.findByIdAndUpdate(req.params.id, updates);
    res.redirect(`/events?category=${category}`);
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ❌ DELETE EVENT
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.render("error", { error: "Event not found" });

    await Event.findByIdAndDelete(req.params.id);
    res.redirect(`/events?category=${event.category}`);
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 🌟 FEATURE TOGGLE (Optional Admin Action)
exports.toggleFeatured = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.render("error", { error: "Event not found" });

    event.isFeatured = !event.isFeatured;
    await event.save();

    res.redirect(`/events?category=${event.category}`);
  } catch (err) {
    res.render("error", { error: err.message });
  }
};
