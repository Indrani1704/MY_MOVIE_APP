const Movie = require("../models/Movie");
const Theater = require("../models/Theater");
const path = require("path");
const fs = require("fs");

// 📜 List All Movies (Admin)
exports.listMovies = async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.render("movies/list", { movies });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ➕ Show Add Movie Page
exports.showAddMovie = (req, res) => {
  res.render("movies/add", { message: null });
};



// ➕ Add New Movie
exports.addMovie = async (req, res) => {
  try {
    const {
      name,
      genre,
      language,
      duration,
      cast,
      director,
      releaseDate,
      showDates,
      showTimings,
    } = req.body;

    const parsedDates = showDates
      ? showDates.split(",").map((d) => d.trim())
      : ["2025-11-12", "2025-11-13"];

    const parsedTimings = showTimings
      ? showTimings.split(",").map((t) => t.trim())
      : ["2:00 PM", "7:00 PM", "10:00 PM"];

    const movie = new Movie({
      name,
      genre,
      language,
      duration,
      director,
      releaseDate,
      cast: cast ? cast.split(",").map((c) => c.trim()) : [],

      // ⭐ CLOUDINARY URL
      poster: req.file ? req.file.path : null,

      showDates: parsedDates,
      showTimings: parsedTimings,
    });

    await movie.save();
    res.redirect("/movies");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ✏️ Show Edit Movie Page
exports.showEditMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.render("error", { error: "Movie not found" });
    res.render("movies/edit", { movie });
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// 💾 Update Movie
exports.updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.render("error", { error: "Movie not found" });

    const {
      name,
      genre,
      language,
      duration,
      director,
      cast,
      releaseDate,
      showDates,
      showTimings,
    } = req.body;

    // ⭐ If new Cloudinary poster uploaded, replace old one
    if (req.file) {
      movie.poster = req.file.path;  // CLOUDINARY URL
    }

    movie.name = name;
    movie.genre = genre;
    movie.language = language;
    movie.duration = duration;
    movie.director = director;
    movie.cast = cast ? cast.split(",").map((c) => c.trim()) : [];
    movie.releaseDate = releaseDate;

    movie.showDates = showDates
      ? showDates.split(",").map((d) => d.trim())
      : movie.showDates;

    movie.showTimings = showTimings
      ? showTimings.split(",").map((t) => t.trim())
      : movie.showTimings;

    await movie.save();
    res.redirect("/movies");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};

// ❌ Delete Movie
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.render("error", { error: "Movie not found" });

    // Remove poster file if it exists
    if (movie.poster && fs.existsSync(path.join("public", movie.poster))) {
      fs.unlinkSync(path.join("public", movie.poster));
    }

    // Also remove this movie from any theaters that have it
    await Theater.updateMany(
      { "movies.movie": movie._id },
      { $pull: { movies: { movie: movie._id } } }
    );

    await movie.deleteOne();
    res.redirect("/movies");
  } catch (err) {
    res.render("error", { error: err.message });
  }
};
