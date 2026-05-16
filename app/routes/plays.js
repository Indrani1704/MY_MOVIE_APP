/**
 * @swagger
 * tags:
 *   name: Plays
 *   description: Admin play management APIs
 */

/**
 * @swagger
 * /admin/plays/:
 *   get:
 *     tags: [Plays]
 *     summary: List all plays
 *     responses:
 *       200:
 *         description: Plays fetched successfully
 */

/**
 * @swagger
 * /admin/plays/add:
 *   get:
 *     tags: [Plays]
 *     summary: Show add play page
 *     responses:
 *       200:
 *         description: Add play page loaded
 */

/**
 * @swagger
 * /admin/plays/add:
 *   post:
 *     tags: [Plays]
 *     summary: Add a new play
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
 *               duration:
 *                 type: string
 *               upload:
 *                 type: string
 *                 format: binary         # REAL FILE INPUT
 *     responses:
 *       200:
 *         description: Play added successfully
 */

/**
 * @swagger
 * /admin/plays/edit/{id}:
 *   get:
 *     tags: [Plays]
 *     summary: Show edit play page
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Edit play loaded
 */

/**
 * @swagger
 * /admin/plays/edit/{id}:
 *   post:
 *     tags: [Plays]
 *     summary: Update play
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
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
 *               duration:
 *                 type: string
 *               upload:
 *                 type: string
 *                 format: binary         # FILE UPLOAD
 *     responses:
 *       200:
 *         description: Play updated successfully
 */

/**
 * @swagger
 * /admin/plays/delete/{id}:
 *   get:
 *     tags: [Plays]
 *     summary: Delete play
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Play deleted successfully
 */

/**
 * @swagger
 * /admin/plays/assign:
 *   get:
 *     tags: [Plays]
 *     summary: Show assign play page
 *     responses:
 *       200:
 *         description: Assign play page loaded
 */

/**
 * @swagger
 * /admin/plays/assign:
 *   post:
 *     tags: [Plays]
 *     summary: Assign play to auditorium
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               playId:
 *                 type: string
 *               auditoriumId:
 *                 type: string
 *               showTimes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Play assigned successfully
 */

/**
 * @swagger
 * /admin/plays/auditoriums/{auditoriumId}/edit/{playId}:
 *   get:
 *     tags: [Plays]
 *     summary: Show edit assigned play page
 *     parameters:
 *       - in: path
 *         name: auditoriumId
 *         schema:
 *           type: string
 *         required: true
 *       - in: path
 *         name: playId
 *         schema:
 *           type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Assigned play loaded
 */

/**
 * @swagger
 * /admin/plays/auditoriums/{auditoriumId}/edit/{playId}:
 *   post:
 *     tags: [Plays]
 *     summary: Update assigned play
 *     parameters:
 *       - in: path
 *         name: auditoriumId
 *         schema:
 *           type: string
 *         required: true
 *       - in: path
 *         name: playId
 *         schema:
 *           type: string
 *         required: true
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               showTimes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Assigned play updated
 */

const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const playController = require("../controllers/playController");

// ROUTES (unchanged)
router.get("/", playController.listPlays);
router.get("/user/plays", playController.userPlays);
router.get("/add", playController.showAddPlay);
router.post("/add", upload.single("poster"), playController.addPlay);
router.get("/edit/:id", playController.showEditPlay);
router.post("/edit/:id", upload.single("poster"), playController.updatePlay);
router.get("/delete/:id", playController.deletePlay);

router.get("/assign", playController.showAssignPlay);
router.post("/assign", playController.assignPlay);

router.get("/auditoriums/:auditoriumId/edit/:playId", playController.showEditAssignedPlay);
router.post("/auditoriums/:auditoriumId/edit/:playId", playController.updateAssignedPlay);

module.exports = router;
