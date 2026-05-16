const mongoose = require("mongoose");
const Play = require("../models/Play");
const Auditorium = require("../models/Auditorium");
const cloudinary  = require("../config/cloudinary");

/* ============================================================
 🎭 PLAY MANAGEMENT (CRUD WITH CLOUDINARY)
============================================================ */

// 📜 List all plays
exports.listPlays = async (req, res) => {
  try {
    const { search, date } = req.query;
    const filter = { category: "Play" };

    if (search) filter.$text = { $search: search };
    if (date) filter.date = { $gte: new Date(date) };

    const plays = await Play.find(filter).sort({ date: 1 });
    res.render("plays/list", { plays, category: "Play", search, date });
  } catch (err) {
    console.error("listPlays error:", err);
    res.render("error", { error: err.message });
  }
};
// 🎭 USER PLAYS PAGE
exports.userPlays = async (req, res) => {
  try {

    const {
      search,
      city,
      language,
      venue,
      date,
    } = req.query;

    const auditoria = await Auditorium.find({})
      .populate({
        path: "plays.play",
        model: "Play",
      })
      .lean();

    let plays = [];

    auditoria.forEach((aud) => {

      if (!aud.plays) return;

      aud.plays.forEach((item) => {

        if (!item.play) return;

        const play = item.play;

        // 🔍 SEARCH FILTER
        if (
          search &&
          !play.title.toLowerCase().includes(search.toLowerCase()) &&
          !aud.name.toLowerCase().includes(search.toLowerCase())
        ) {
          return;
        }

        // 🏙 CITY FILTER
        if (
          city &&
          aud.location.toLowerCase() !== city.toLowerCase()
        ) {
          return;
        }

        // 🗣 LANGUAGE FILTER
        if (
          language &&
          play.language.toLowerCase() !== language.toLowerCase()
        ) {
          return;
        }

        // 🎭 VENUE FILTER
        if (
          venue &&
          aud.name.toLowerCase() !== venue.toLowerCase()
        ) {
          return;
        }

        // 📅 DATE FILTER
        if (date) {

          const today = new Date();

          const playDate = new Date(play.date);

          if (date === "today") {

            if (
              playDate.toDateString() !== today.toDateString()
            ) {
              return;
            }

          } else if (date === "tomorrow") {

            const tomorrow = new Date();
            tomorrow.setDate(today.getDate() + 1);

            if (
              playDate.toDateString() !== tomorrow.toDateString()
            ) {
              return;
            }

          } else if (date === "weekend") {

            const day = playDate.getDay();

            if (day !== 0 && day !== 6) {
              return;
            }
          }
        }

        plays.push({
          _id: play._id,
          title: play.title,
          poster: play.poster,
          description: play.description,
          category: play.category,
          language: play.language,

          venue: aud.name,
          location: aud.location,

          date: play.date,

          shows: item.shows || [],
        });
      });
    });

    // Remove duplicates
    plays = plays.filter(
      (play, index, self) =>
        index === self.findIndex(
          (p) => p._id.toString() === play._id.toString()
        )
    );

    // AJAX response
    if (
      req.headers.accept &&
      req.headers.accept.includes("application/json")
    ) {
      return res.json({ plays });
    }

    res.render("user/plays/list", {
      plays,
      city: city || "Kolkata",
      auditoria,
    });

  } catch (err) {

    console.error("userPlays error:", err);

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};
// ➕ Show Add Play form
exports.showAddPlay = (req, res) => {
  res.render("plays/add", { category: "Play" });
};

// ✅ Add Play (CLOUDINARY UPLOAD)
exports.addPlay = async (req, res) => {
  try {
    const poster = req.file ? req.file.path : null;

    const { title, location, venue, date, time, description } = req.body;

    const seats = [
      { category: "Gold", price: 400, totalSeats: 100, availableSeats: 100 },
      { category: "Silver", price: 250, totalSeats: 100, availableSeats: 100 },
      { category: "VIP", price: 800, totalSeats: 50, availableSeats: 50 },
    ];

    await Play.create({
      title,
      category: "Play",
      location,
      venue,
      date,
      time,
      description,
      poster,
      seats,
    });

    res.redirect("/plays");
  } catch (err) {
    console.error("addPlay error:", err);
    res.render("error", { error: err.message });
  }
};

// ✏️ Edit Play
exports.showEditPlay = async (req, res) => {
  try {
    const play = await Play.findById(req.params.id);
    if (!play) return res.render("error", { error: "Play not found" });
    res.render("plays/edit", { play, category: "Play" });
  } catch (err) {
    console.error("showEditPlay error:", err);
    res.render("error", { error: err.message });
  }
};

exports.updatePlay = async (req, res) => {
  try {
    const play = await Play.findById(req.params.id);
    if (!play) return res.render("error", { error: "Play not found" });

    const updates = { ...req.body };

    if (req.file) {
      // Delete old image from Cloudinary
      if (play.poster && play.poster.includes("res.cloudinary.com")) {
        const parts = play.poster.split("/upload/")[1].split(".");
        const publicId = parts[0];  // bingEzy/plays/xyz123

        await cloudinary.uploader.destroy(publicId);
      }

      // Replace with new image URL
      updates.poster = req.file.path;
    }

    await Play.findByIdAndUpdate(req.params.id, updates);
    res.redirect("/plays");
  } catch (err) {
    console.error("updatePlay error:", err);
    res.render("error", { error: err.message });
  }
};



// ❌ Delete Play (CLOUDINARY DELETE)
exports.deletePlay = async (req, res) => {
  try {
    const play = await Play.findById(req.params.id);
    if (!play) return res.render("error", { error: "Play not found" });

    // Delete poster from cloudinary
    if (play.poster && play.poster.includes("cloudinary")) {
      const publicId = play.poster.split("/").pop().split(".")[0];
      await cloudinary.uploader.destroy(`bingEzy/plays/${publicId}`);
    }

    await Play.findByIdAndDelete(req.params.id);
    res.redirect("/plays");
  } catch (err) {
    console.error("deletePlay error:", err);
    res.render("error", { error: err.message });
  }
};

/* ============================================================
 🏛️ PLAY ASSIGNMENT TO AUDITORIUMS
============================================================ */

// 🎭 Show Assign Play Page (GET)
exports.showAssignPlay = async (req, res) => {
  try {
    const plays = await Play.find({ category: "Play" }).sort({ createdAt: -1 });
    const auditoriums = await Auditorium.find().sort({ name: 1 });

    res.render("plays/assign", { plays, auditoriums });
  } catch (err) {
    console.error("showAssignPlay error:", err);
    res.render("error", { error: err.message });
  }
};

exports.assignPlay = async (req, res) => {
  try {
    const { auditoriumId, playId, showDates, showTimings, availableSeats } = req.body;

    if (!auditoriumId || !playId)
      throw new Error("Auditorium and Play are required.");

    const dates = showDates.split(",").map((d) => d.trim());
    const timings = showTimings.split(",").map((t) => t.trim());

    const auditorium = await Auditorium.findById(auditoriumId);
    if (!auditorium) throw new Error("Auditorium not found");

    auditorium.plays = auditorium.plays.filter(p => p.play);

    let entry = auditorium.plays.find(
      (p) => p.play && p.play.toString() === playId
    );

    if (!entry) {
      entry = {
        play: playId,
        shows: dates.map((date) => ({
          date,
          timings,
          availableSeats: Number(availableSeats) || 100,
        })),
      };
      auditorium.plays.push(entry);
    } else {
      dates.forEach((date) => {
        const existingShow = entry.shows.find((s) => s.date === date);
        if (existingShow) {
          existingShow.timings = [...new Set([...existingShow.timings, ...timings])];
        } else {
          entry.shows.push({
            date,
            timings,
            availableSeats: Number(availableSeats) || 100,
          });
        }
      });
    }
auditorium.markModified("plays");
    await auditorium.save();
    res.redirect("/admin/venues/auditoriums");
  } catch (err) {
    console.error("assignPlay error:", err);
    res.render("error", { error: err.message });
  }
};

// 🎭 Show Edit Assigned Play Page
exports.showEditAssignedPlay = async (req, res) => {
  try {
    const { auditoriumId, playId } = req.params;

    const auditorium = await Auditorium.findById(auditoriumId)
      .populate({
        path: "plays.play",
        model: "Play",
        select: "title category",
      })
      .lean();

    if (!auditorium)
      return res.status(404).render("error", { error: "Auditorium not found." });

    const playEntry = auditorium.plays.find(
      (p) => p.play && p.play._id.toString() === playId
    );

    if (!playEntry)
      return res.status(404).render("error", {
        error: "Play not assigned to this auditorium.",
      });

    res.render("plays/editAssignedPlay", {
      auditorium,
      playEntry,
    });
  } catch (err) {
    console.error("showEditAssignedPlay error:", err);
    res.status(500).render("error", { error: err.message });
  }
};

// ✅ Update Assigned Play
exports.updateAssignedPlay = async (req, res) => {
  try {
    const { auditoriumId, playId } = req.params;
    const { showDates, showTimings, availableSeats } = req.body;

    const auditorium = await Auditorium.findById(auditoriumId);
    if (!auditorium) throw new Error("Auditorium not found");

    const playEntry = auditorium.plays.find((p) => p.play.toString() === playId);
    if (!playEntry) throw new Error("Play not assigned to this auditorium.");

    const dates = showDates.split(",").map((d) => d.trim()).filter(Boolean);
    const timings = showTimings.split(",").map((t) => t.trim()).filter(Boolean);

    dates.forEach((date) => {
      const existing = playEntry.shows.find((s) => s.date === date);
      if (existing) {
        existing.timings = [...new Set([...existing.timings, ...timings])];
      } else {
        playEntry.shows.push({
          date,
          timings,
          availableSeats: Number(availableSeats) || 100,
        });
      }
    });

    await auditorium.save();
    res.redirect("/admin/venues/auditoriums");
  } catch (err) {
    console.error("updateAssignedPlay error:", err);
    res.render("error", { error: err.message });
  }
};
