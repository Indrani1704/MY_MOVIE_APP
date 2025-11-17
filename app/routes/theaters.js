/**
 * @swagger
 * tags:
 *   name: Theaters
 *   description: Theater management APIs
 */

/**
 * @swagger
 * /admin/theaters/:
 *   get:
 *     tags: [Theaters]
 *     summary: List all theaters
 *     responses:
 *       200:
 *         description: Theaters fetched successfully
 */

/**
 * @swagger
 * /admin/theaters/add:
 *   get:
 *     tags: [Theaters]
 *     summary: Show add theater form
 *     responses:
 *       200:
 *         description: Add theater page loaded
 */

/**
 * @swagger
 * /admin/theaters/add:
 *   post:
 *     tags: [Theaters]
 *     summary: Add a new theater
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               location:
 *                 type: string
 *               screens:
 *                 type: number
 *     responses:
 *       200:
 *         description: Theater added successfully
 */

/**
 * @swagger
 * /admin/theaters/assign:
 *   get:
 *     tags: [Theaters]
 *     summary: Show assign movie to theater page
 *     responses:
 *       200:
 *         description: Assign movie form loaded
 */

/**
 * @swagger
 * /admin/theaters/assign:
 *   post:
 *     tags: [Theaters]
 *     summary: Assign movie to a theater
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               theaterId:
 *                 type: string
 *               movieId:
 *                 type: string
 *               showTimes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Movie assigned successfully
 */

/**
 * @swagger
 * /admin/theaters/{theaterId}/edit/{movieId}:
 *   get:
 *     tags: [Theaters]
 *     summary: Show edit assigned movie page
 *     parameters:
 *       - name: theaterId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: movieId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Edit assigned movie page loaded
 */

/**
 * @swagger
 * /admin/theaters/{theaterId}/edit/{movieId}:
 *   post:
 *     tags: [Theaters]
 *     summary: Update assigned movie
 *     parameters:
 *       - name: theaterId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: movieId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               showTimes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Assigned movie updated
 */

const express = require("express");
const router = express.Router();
const theaterController = require("../controllers/theaterController");

// THEATER CRUD
router.get("/", theaterController.listTheaters);
router.get("/add", theaterController.showAddTheater);
router.post("/add", theaterController.addTheater);

// ASSIGN MOVIE
router.get("/assign", theaterController.showAssignMovie);
router.post("/assign", theaterController.assignMovie);

// EDIT ASSIGNED MOVIE
router.get("/:theaterId/edit/:movieId", theaterController.showEditAssignedMovie);
router.post("/:theaterId/edit/:movieId", theaterController.updateAssignedMovie);

module.exports = router;
