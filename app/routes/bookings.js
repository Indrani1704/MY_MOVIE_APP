/**
 * @swagger
 * tags:
 *   name: Booking
 *   description: Booking related endpoints
 */

/**
 * @swagger
 * /booking/:
 *   get:
 *     tags: [Booking]
 *     summary: Show booking home page
 *     produces:
 *       - text/html
 *     responses:
 *       200:
 *         description: Booking home page loaded
 */

/**
 * @swagger
 * /booking/movies/{id}:
 *   get:
 *     tags: [Booking]
 *     summary: Book a movie
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *         description: Movie ID
 *     responses:
 *       200:
 *         description: Movie booking page loaded
 */

/**
 * @swagger
 * /booking/plays/{id}:
 *   get:
 *     tags: [Booking]
 *     summary: Book a play
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *         description: Play ID
 *     responses:
 *       200:
 *         description: Play booking page loaded
 */

/**
 * @swagger
 * /booking/events/{id}:
 *   get:
 *     tags: [Booking]
 *     summary: Book an event
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *         description: Event ID
 *     responses:
 *       200:
 *         description: Event booking page loaded
 */

/**
 * @swagger
 * /booking/sports/{id}:
 *   get:
 *     tags: [Booking]
 *     summary: Book sports event
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *         description: Sports ID
 *     responses:
 *       200:
 *         description: Sports booking page loaded
 */

/**
 * @swagger
 * /booking/getLayout/{id}:
 *   get:
 *     tags: [Booking]
 *     summary: Get movie seat layout
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *         description: Theater ID
 *     responses:
 *       200:
 *         description: Layout loaded
 */

/**
 * @swagger
 * /booking/getPlayLayout/{auditoriumId}:
 *   get:
 *     tags: [Booking]
 *     summary: Get play seat layout
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: auditoriumId
 *         in: formData
 *         type: string
 *         required: true
 *         description: Auditorium ID
 *     responses:
 *       200:
 *         description: Layout loaded
 */

/**
 * @swagger
 * /booking/create-order:
 *   post:
 *     tags: [Booking]
 *     summary: Create Razorpay order
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: amount
 *         in: formData
 *         type: number
 *         required: true
 *       - name: currency
 *         in: formData
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Razorpay order created
 */

/**
 * @swagger
 * /booking/verify-payment:
 *   post:
 *     tags: [Booking]
 *     summary: Verify Razorpay payment
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: razorpay_payment_id
 *         in: formData
 *         type: string
 *         required: true
 *       - name: razorpay_signature
 *         in: formData
 *         type: string
 *         required: true
 *       - name: razorpay_order_id
 *         in: formData
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Payment verified
 */

/**
 * @swagger
 * /booking/history:
 *   get:
 *     tags: [Booking]
 *     summary: Get booking history
 *     responses:
 *       200:
 *         description: History fetched
 */

/**
 * @swagger
 * /booking/ticket/{id}:
 *   get:
 *     tags: [Booking]
 *     summary: View ticket
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Ticket details fetched
 */

/**
 * @swagger
 * /booking/ticket/{id}/download:
 *   get:
 *     tags: [Booking]
 *     summary: Download ticket
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Ticket downloaded
 */

/**
 * @swagger
 * /booking/cancel/{id}:
 *   get:
 *     tags: [Booking]
 *     summary: Cancel booking
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Booking cancelled
 */

const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const { isAuthenticated } = require("../middlewares/auth");

// 🎟️ Booking home
router.get("/", bookingController.showBookingPage);

// 🎬 Movies
router.get("/movies/:id", bookingController.bookMovie);

// 🎭 Plays
router.get("/plays/:id", bookingController.bookPlayPage);

// 🎤 Events
router.get("/events/:id", bookingController.bookEvent);

// 🏆 Sports
router.get("/sports/:id", bookingController.bookSports);

// 🪑 Movie Seat Layout
router.get("/getLayout/:id", bookingController.getLayoutForTheater);

// 🎭 Play Seat Layout
router.get("/getPlayLayout/:auditoriumId", bookingController.getPlayLayout);

// 💳 Razorpay
router.post("/create-order", bookingController.createRazorpayOrder);
router.post("/verify-payment", bookingController.verifyPayment);

// 🧾 History
router.get("/history", bookingController.bookingHistory);

// 🎟️ Ticket view + download
router.get("/ticket/:id", isAuthenticated, bookingController.viewTicket);
router.get("/ticket/:id/download", isAuthenticated, bookingController.downloadTicket);

// ❌ Cancel Booking
router.get("/cancel/:id", isAuthenticated, bookingController.cancelBooking);

module.exports = router;   // <-- MUST BE LAST LINE
