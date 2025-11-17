const Event = require("../models/Event");

// ⚽ LIST SPORTS (with search & filter)
exports.listSports = async (req, res) => {
  try {
    const { search, date } = req.query;
    const filter = { category: "Sport" };

    if (search) filter.$text = { $search: search };
    if (date) filter.date = { $gte: new Date(date) };

    const sports = await Event.find(filter).sort({ date: 1 });
    res.render("sports/list", { sports, category: "Sport", search, date });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ➕ SHOW ADD SPORT FORM
exports.showAddSport = (req, res) => {
  res.render("sports/add", { category: "Sport" });
};

// ✅ ADD SPORT
exports.addSport = async (req, res) => {
  try {
    const poster = req.file ? `/uploads/${req.file.filename}` : null;
    const { title, location, venue, date, time, description } = req.body;

    const seats = [
      { category: "Gold", price: 600, totalSeats: 200, availableSeats: 200 },
      { category: "Silver", price: 400, totalSeats: 150, availableSeats: 150 },
      { category: "VIP", price: 1200, totalSeats: 50, availableSeats: 50 },
    ];

    await Event.create({
      title,
      category: "Sport",
      location,
      venue,
      date,
      time,
      description,
      poster,
      seats,
    });

    res.redirect("/sports");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ✏️ SHOW EDIT SPORT
exports.showEditSport = async (req, res) => {
  try {
    const sport = await Event.findById(req.params.id);
    if (!sport) return res.render("error", { error: "Sport not found" });
    res.render("sports/edit", { sport, category: "Sport" });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ♻️ UPDATE SPORT
exports.updateSport = async (req, res) => {
  try {
    const updates = { ...req.body };
    if (req.file) updates.poster = `/uploads/${req.file.filename}`;
    await Event.findByIdAndUpdate(req.params.id, updates);
    res.redirect("/sports");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ❌ DELETE SPORT
exports.deleteSport = async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    res.redirect("/sports");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};
