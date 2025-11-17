/**
 * @swagger
 * tags:
 *   name: Support
 *   description: User support and chat system
 */

/**
 * @swagger
 * /support:
 *   get:
 *     tags: [Support]
 *     summary: Show user support chat page
 *     description: Displays the user chat interface for contacting support
 *     responses:
 *       200:
 *         description: Support chat loaded successfully
 *       500:
 *         description: Server error
 */

const express = require("express");
const router = express.Router();
const SupportController = require("../controllers/supportController");

// 📩 User Support Chat Page
router.get("/", SupportController.showUserChat);

module.exports = router;
