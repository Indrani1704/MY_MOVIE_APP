/**
 * @swagger
 * tags:
 *   name: Home
 *   description: Homepage and public routes
 */

/**
 * @swagger
 * /:
 *   get:
 *     tags: [Home]
 *     summary: Homepage of the application
 *     description: Returns the main homepage content
 *     responses:
 *       200:
 *         description: Homepage loaded successfully
 */

const express = require("express");
const router = express.Router();
const homeController = require("../controllers/homeController");

// 🏠 Homepage
router.get("/", homeController.homepage);

module.exports = router;   // MUST be last line
