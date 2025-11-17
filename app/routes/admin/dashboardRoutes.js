/**
 * @swagger
 * tags:
 *   name: Admin Dashboard
 *   description: Dashboard analytics and admin overview
 */

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     tags: [Admin Dashboard]
 *     summary: Render admin dashboard
 *     description: Loads the admin dashboard with analytics, charts, and statistics.
 *     responses:
 *       200:
 *         description: Dashboard rendered successfully
 *       500:
 *         description: Server error
 */

const express = require("express");
const router = express.Router();

const dashboardController = require("../../controllers/admin/dashboardController");

// 📊 Admin Dashboard
router.get("/dashboard", dashboardController.renderDashboard);

module.exports = router;
