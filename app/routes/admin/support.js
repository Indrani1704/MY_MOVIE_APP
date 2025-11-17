/**
 * @swagger
 * tags:
 *   name: Admin Support
 *   description: Admin panel for monitoring support rooms & chat history
 */

/**
 * @swagger
 * /admin/support/:
 *   get:
 *     tags: [Admin Support]
 *     summary: Admin support panel
 *     description: Shows the admin interface for monitoring all support rooms.
 *     responses:
 *       200:
 *         description: Admin support panel loaded
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /admin/support/room/{roomId}:
 *   get:
 *     tags: [Admin Support]
 *     summary: View chat history of a specific support room
 *     description: Returns the full message history for the selected room.
 *     parameters:
 *       - in: path
 *         name: roomId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique room ID for support chat
 *     responses:
 *       200:
 *         description: Room chat history fetched successfully
 *       404:
 *         description: Room not found
 *       500:
 *         description: Server error
 */

const express = require("express");
const router = express.Router();
const SupportController = require("../../controllers/admin/supportController");

// 🛠 Admin support panel
router.get("/", SupportController.showAdminPanel);

// 📝 View a specific support chat room
router.get("/room/:roomId", SupportController.showAdminRoom);

module.exports = router;
