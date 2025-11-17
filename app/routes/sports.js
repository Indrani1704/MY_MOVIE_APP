/**
 * @swagger
 * tags:
 *   name: Sports
 *   description: Admin sports management APIs
 */

/**
 * @swagger
 * /admin/sports/:
 *   get:
 *     tags: [Sports]
 *     summary: List all sports
 *     responses:
 *       200:
 *         description: Sports fetched successfully
 */

/**
 * @swagger
 * /admin/sports/add:
 *   get:
 *     tags: [Sports]
 *     summary: Show add sport form
 *     responses:
 *       200:
 *         description: Add sport page loaded
 */

/**
 * @swagger
 * /admin/sports/add:
 *   post:
 *     tags: [Sports]
 *     summary: Add a new sport event
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               category:
 *                 type: string
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *               venue:
 *                 type: string
 *               upload:
 *                 type: string
 *                 format: binary     # REAL FILE UPLOAD BUTTON
 *     responses:
 *       200:
 *         description: Sport added successfully
 */

/**
 * @swagger
 * /admin/sports/edit/{id}:
 *   get:
 *     tags: [Sports]
 *     summary: Show edit sport form
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Edit sport page loaded
 */

/**
 * @swagger
 * /admin/sports/edit/{id}:
 *   post:
 *     tags: [Sports]
 *     summary: Update sport event
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               category:
 *                 type: string
 *               description:
 *                 type: string
 *               date:
 *                 type: string
 *               venue:
 *                 type: string
 *               upload:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Sport updated successfully
 */

/**
 * @swagger
 * /admin/sports/delete/{id}:
 *   get:
 *     tags: [Sports]
 *     summary: Delete sport event
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Sport deleted successfully
 */

const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const sportController = require("../controllers/sportController");

// ROUTES (unchanged)
router.get("/", sportController.listSports);
router.get("/add", sportController.showAddSport);
router.post("/add", upload.single("poster"), sportController.addSport);
router.get("/edit/:id", sportController.showEditSport);
router.post("/edit/:id", upload.single("poster"), sportController.updateSport);
router.get("/delete/:id", sportController.deleteSport);

module.exports = router;
