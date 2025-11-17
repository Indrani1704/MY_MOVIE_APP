/**
 * @swagger
 * tags:
 *   name: User Content
 *   description: User-facing pages for movies, events, plays, sports, and library
 */

/**
 * @swagger
 * /user/movies:
 *   get:
 *     tags: [User Content]
 *     summary: Get all movies for users
 *     responses:
 *       200:
 *         description: Movies listed successfully
 */

/**
 * @swagger
 * /user/events:
 *   get:
 *     tags: [User Content]
 *     summary: Get all events for users
 *     responses:
 *       200:
 *         description: Events listed successfully
 */

/**
 * @swagger
 * /user/plays:
 *   get:
 *     tags: [User Content]
 *     summary: Get all plays for users
 *     responses:
 *       200:
 *         description: Plays listed successfully
 */

/**
 * @swagger
 * /user/sports:
 *   get:
 *     tags: [User Content]
 *     summary: Get all sports for users
 *     responses:
 *       200:
 *         description: Sports listed successfully
 */

/**
 * @swagger
 * /user/orders:
 *   get:
 *     tags: [User Content]
 *     summary: Get logged-in user's orders
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User orders fetched successfully
 *       401:
 *         description: Unauthorized — login required
 */

/**
 * @swagger
 * /user/library:
 *   get:
 *     tags: [User Content]
 *     summary: Get user's stream library
 *     security:
 *       - cookieAuth: []
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Library fetched successfully
 *       401:
 *         description: Unauthorized — login required
 */

const express = require("express");
const router = express.Router();
const UserController = require("../../controllers/user/UserController");
const bookingController = require("../../controllers/bookingController");
const { isAuthenticated } = require("../../middlewares/auth");

// 🎥 Movies for users
router.get("/movies", UserController.listMovies);

// 🎫 Events
router.get("/events", UserController.listEvents);

// 🎭 Plays
router.get("/plays", UserController.listPlays);

// 🏃 Sports
router.get("/sports", UserController.listSports);

// 🧾 User Orders (Protected)
router.get("/orders", isAuthenticated, bookingController.userOrders);

// 📚 User Stream Library (Protected)
router.get("/library", isAuthenticated, bookingController.streamLibrary);

module.exports = router;
