const Movie = require("../../models/Movie");
const Theater = require("../../models/Theater");
const Sport = require("../../models/Sport");
const Event = require("../../models/Event");
const Play = require("../../models/Play");
const Auditorium = require("../../models/Auditorium"); // ✅ Add this line
const EventPlace = require("../../models/EventPlace"); // ✅ updated import
const Stadium = require("../../models/Stadium");


exports.listMovies = async (req, res) => {
  try {
    const { search = "", city = "Kolkata", language, genre, format, theater } = req.query;
    const regex = new RegExp(search, "i");

    const filter = { name: regex };
    if (language) filter.language = language;
    if (genre) filter.genre = genre;
    if (format) filter.format = format;

    // 🎥 Fetch all matching movies
    let movies = await Movie.find(filter);

    // 🏙️ Fetch all theaters (for modal list)
    const theaters = await Theater.find(); // you can filter by city later if you store it

    // 🎭 If a theater is selected, show only movies from that theater
    if (theater) {
      const selectedTheater = await Theater.findById(theater).populate("movies.movie");
      if (selectedTheater) {
        // extract the movie IDs shown in that theater
        const theaterMovieIds = selectedTheater.movies.map(m => m.movie._id.toString());
        movies = movies.filter(m => theaterMovieIds.includes(m._id.toString()));
      }
    }

    // 🎯 Handle AJAX (for dynamic filter updates)
    if (req.xhr || req.headers.accept.indexOf("json") > -1) {
      return res.json({ movies });
    }

    res.render("user/movies/list", {
      movies,
      theaters,
      search,
      city,
      language: language || "",
      genre: genre || "",
      format: format || "",
      selectedTheater: theater || ""
    });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};







exports.listEvents = async (req, res) => {
  try {
    const { search = "", city = "", venue = "", date } = req.query;

    const regex = new RegExp(search, "i");
    const filter = {
      category: "Event", // 🎯 Only Events
      isActive: true,
      $or: [{ title: regex }, { location: regex }, { venue: regex }],
    };

    if (city && city.trim() !== "") filter.location = city;
    if (venue && venue.trim() !== "") filter.venue = venue;

    // 📅 Optional Date filter
    if (date) {
      const today = new Date();
      if (date === "Today") {
        const start = new Date(today.setHours(0, 0, 0, 0));
        const end = new Date(today.setHours(23, 59, 59, 999));
        filter.date = { $gte: start, $lte: end };
      } else if (date === "Tomorrow") {
        const start = new Date();
        start.setDate(start.getDate() + 1);
        const end = new Date(start);
        end.setHours(23, 59, 59, 999);
        filter.date = { $gte: start, $lte: end };
      }
    }

    // 🎟️ Fetch events
    const events = await Event.find(filter).sort({ date: 1 });

    // 🏛️ Aggregate venues with event counts
    const venueStats = await Event.aggregate([
      { $match: { category: "Event", isActive: true } },
      { $group: { _id: "$venue", count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Transform for easier EJS looping
    const venues = venueStats.map(v => ({
      name: v._id,
      count: v.count
    }));

    // 🎯 AJAX response
    if (req.xhr || req.headers.accept?.includes("json")) {
      return res.json({ events });
    }

    // 🧩 Render EJS
    res.render("user/events/list", {
      events,
      venues,
      search,
      city: city || "All Cities",
      date: date || "",
      selectedVenue: venue || "",
    });

  } catch (err) {
    console.error("❌ Error loading events:", err);
    res.render("error", { error: err.message });
  }
};


exports.listPlays = async (req, res) => {
  try {
    const { search = "", city = "Kolkata", language, genre, venue, date } = req.query;
    const regex = new RegExp(search, "i");

    // Base filter
    const filter = {
      title: regex,
      category: "Play",
      isActive: true,
      date: { $gte: new Date() }, // ✅ show only upcoming plays
    };

    if (language) filter.language = language;
    if (genre) filter.genre = genre;
    if (venue) filter.venue = venue;
    if (city) filter.location = city;

    // 🎟️ Date-based filters (BookMyShow style)
    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const todayEnd = new Date(now.setHours(23, 59, 59, 999));

    if (date === "today") {
      filter.date = { $gte: todayStart, $lte: todayEnd };
    } else if (date === "tomorrow") {
      const tomorrowStart = new Date(todayStart);
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);
      const tomorrowEnd = new Date(todayEnd);
      tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
      filter.date = { $gte: tomorrowStart, $lte: tomorrowEnd };
    } else if (date === "weekend") {
      // Friday - Sunday filter
      const weekendStart = new Date();
      weekendStart.setDate(weekendStart.getDate() + (5 - weekendStart.getDay()));
      weekendStart.setHours(0, 0, 0, 0);
      const weekendEnd = new Date(weekendStart);
      weekendEnd.setDate(weekendEnd.getDate() + 2);
      weekendEnd.setHours(23, 59, 59, 999);
      filter.date = { $gte: weekendStart, $lte: weekendEnd };
    }

    // ✅ Fetch plays from "events" collection
    const plays = await Play.find(filter).sort({ date: 1 });

    // ✅ Fetch auditoria (venues)
    const auditoria = await Auditorium.find({ location: city });

    // 🔍 For AJAX requests (filters without page reload)
    if (req.xhr || req.headers.accept.indexOf("json") > -1) {
      return res.json({ plays });
    }

    // 🎨 Render EJS page
    res.render("user/plays/list", {
      plays,
      auditoria,
      city,
      language: language || "",
      genre: genre || "",
      date: date || "",
    });
  } catch (err) {
    console.error("Error in listPlays:", err);
    res.render("error", { error: err.message });
  }
};







exports.listSports = async (req, res) => {
  try {
    const { search = "", city = "", date, stadium = "", sportType = "" } = req.query;
    const regex = new RegExp(search, "i");

    // 🎯 Filter only events of category Sport
    const filter = { category: "Sport", isActive: true };

    // 🔍 Search by title, venue, or location
    if (search) {
      filter.$or = [
        { title: regex },
        { venue: regex },
        { location: regex },
      ];
    }

    if (city) filter.location = city;
    if (stadium) filter.venue = stadium;

    // 🏏 Sport type filter (like "Cricket" or "Football" in title)
    if (sportType) {
      filter.title = new RegExp(sportType, "i");
    }

    // 📅 Date filter
    if (date) {
      const today = new Date();
      if (date === "Today") {
        const start = new Date(today.setHours(0, 0, 0, 0));
        const end = new Date(today.setHours(23, 59, 59, 999));
        filter.date = { $gte: start, $lte: end };
      } else if (date === "Tomorrow") {
        const start = new Date();
        start.setDate(start.getDate() + 1);
        const end = new Date(start);
        end.setHours(23, 59, 59, 999);
        filter.date = { $gte: start, $lte: end };
      }
    }

    // ⚽ Fetch events that match the filter
    const sports = await Event.find(filter).sort({ date: 1 });

    // 🏟️ Get all stadiums for modal
    const stadiums = await Stadium.find().select("name location capacity");

    

    // 🎯 AJAX response
    if (req.xhr || req.headers.accept?.includes("json")) {
      return res.json({ sports });
    }

    // 🎬 Render EJS
    res.render("user/sports/list", {
      sports,
      stadiums,
      search,
      city,
      sportType,
      date,
      selectedStadium: stadium,
    });

  } catch (err) {
    console.error("❌ Error loading sports events:", err);
    res.render("error", { error: err.message });
  }
};



