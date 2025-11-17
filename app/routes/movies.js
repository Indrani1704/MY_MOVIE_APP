/**
 * @swagger
 * tags:
 *   name: Movies
 *   description: Admin movie management APIs
 */

/**
 * @swagger
 * /admin/movies/:
 *   get:
 *     tags: [Movies]
 *     summary: List all movies
 *     responses:
 *       200:
 *         description: Movies fetched successfully
 */

/**
 * @swagger
 * /admin/movies/add:
 *   get:
 *     tags: [Movies]
 *     summary: Show add movie page
 *     responses:
 *       200:
 *         description: Add movie page loaded
 */

/**
 * @swagger
 * /admin/movies/add:
 *   post:
 *     tags: [Movies]
 *     summary: Add a new movie
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               genre:
 *                 type: string
 *               description:
 *                 type: string
 *               releaseDate:
 *                 type: string
 *               upload:
 *                 type: string
 *                 format: binary     # REAL FILE UPLOAD
 *     responses:
 *       200:
 *         description: Movie added successfully
 */

/**
 * @swagger
 * /admin/movies/edit/{id}:
 *   get:
 *     tags: [Movies]
 *     summary: Show edit movie page
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Edit movie loaded
 */

/**
 * @swagger
 * /admin/movies/edit/{id}:
 *   post:
 *     tags: [Movies]
 *     summary: Update movie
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
 *               genre:
 *                 type: string
 *               description:
 *                 type: string
 *               releaseDate:
 *                 type: string
 *               upload:
 *                 type: string
 *                 format: binary     # REAL FILE UPLOAD
 *     responses:
 *       200:
 *         description: Movie updated successfully
 */

/**
 * @swagger
 * /admin/movies/delete/{id}:
 *   get:
 *     tags: [Movies]
 *     summary: Delete movie
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Movie deleted successfully
 */

const express = require("express");
const router = express.Router();
const movieController = require("../controllers/movieController");
const upload = require("../middlewares/upload");

// ROUTES (unchanged)
router.get("/", movieController.listMovies);
router.get("/add", movieController.showAddMovie);
router.post("/add", upload.single("poster"), movieController.addMovie);
router.get("/edit/:id", movieController.showEditMovie);
router.post("/edit/:id", upload.single("poster"), movieController.updateMovie);
router.get("/delete/:id", movieController.deleteMovie);

module.exports = router;
