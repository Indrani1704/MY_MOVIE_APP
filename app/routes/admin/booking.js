/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin dashboard and management APIs
 */

/**
 * @swagger
 * /admin/bookings:
 *   get:
 *     tags: [Admin]
 *     summary: Get all bookings for admin
 *     description: Returns all user bookings visible to admin
 *     responses:
 *       200:
 *         description: All bookings fetched
 *       500:
 *         description: Server error
 */

const express = require("express");
const router = express.Router();

const adminController = require("../../controllers/adminController");

// 📘 Admin — All bookings
router.get("/bookings", adminController.adminAllBookings);

module.exports = router;
