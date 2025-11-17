const Movie = require("../../models/Movie");
const Theater = require("../../models/Theater");
const Booking = require("../../models/Booking");
const User = require("../../models/User");

const Play = require("../../models/Play");
const Event = require("../../models/Event");
const Sport = require("../../models/Sport");

exports.renderDashboard = async (req, res) => {
  try {
    // Registered item counts
    const movieCount   = await Movie.countDocuments();
    const theaterCount = await Theater.countDocuments();
    const bookingCount = await Booking.countDocuments();
    const userCount    = await User.countDocuments();

    const playCount  = await Play.countDocuments();
    const eventCount = await Event.countDocuments();
    const sportCount = await Sport.countDocuments();

    // Tickets sold per category
    const ticketAgg = await Booking.aggregate([
      {
        $project: {
          type: 1,
          seatsCount: {
            $cond: [
              { $isArray: "$seats" },
              { $size: "$seats" },
              1
            ]
          }
        }
      },
      {
        $group: {
          _id: "$type",
          totalTickets: { $sum: "$seatsCount" }
        }
      }
    ]);

    let movieTickets = 0, eventTickets = 0, playTickets = 0, sportTickets = 0;

    ticketAgg.forEach(row => {
      if (row._id === "movie") movieTickets = row.totalTickets;
      if (row._id === "event") eventTickets = row.totalTickets;
      if (row._id === "play") playTickets = row.totalTickets;
      if (row._id === "sport") sportTickets = row.totalTickets;
    });

    const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5);

    // SEND ALL REQUIRED VARIABLES HERE 🔥
    res.render("admin/dashboard", {
      movieCount,
      theaterCount,
      bookingCount,
      userCount,

      playCount,
      eventCount,
      sportCount,

      recentUsers,

      ticketCategoryLabels: ["Movies", "Plays", "Events", "Sports"],
      ticketCategoryValues: [movieTickets, playTickets, eventTickets, sportTickets],

      trendLabels: [],
      trendData: []
    });

  } catch (err) {
    console.log("Dashboard Error:", err);
    res.status(500).send("Server Error");
  }
};
