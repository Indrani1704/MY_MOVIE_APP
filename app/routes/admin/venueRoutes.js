/**
 * @swagger
 * tags:
 *   name: Venues
 *   description: Auditorium, Stadium, and Event Place management
 */

/* =============================
   📋 LIST PAGES
============================= */

/**
 * @swagger
 * /admin/venues/auditoriums:
 *   get:
 *     tags: [Venues]
 *     summary: List all auditoriums
 *     responses:
 *       200:
 *         description: Auditoriums fetched successfully
 */

/**
 * @swagger
 * /admin/venues/stadiums:
 *   get:
 *     tags: [Venues]
 *     summary: List all stadiums
 *     responses:
 *       200:
 *         description: Stadiums fetched successfully
 */

/**
 * @swagger
 * /admin/venues/eventplaces:
 *   get:
 *     tags: [Venues]
 *     summary: List all event places
 *     responses:
 *       200:
 *         description: Event places fetched successfully
 */

/* =============================
   ➕ ADD FORMS
============================= */

/**
 * @swagger
 * /admin/venues/auditoriums/add:
 *   get:
 *     tags: [Venues]
 *     summary: Show add auditorium form
 *     responses:
 *       200:
 *         description: Add auditorium form loaded
 */

/**
 * @swagger
 * /admin/venues/stadiums/add:
 *   get:
 *     tags: [Venues]
 *     summary: Show add stadium form
 *     responses:
 *       200:
 *         description: Add stadium form loaded
 */

/**
 * @swagger
 * /admin/venues/eventplaces/add:
 *   get:
 *     tags: [Venues]
 *     summary: Show add event place form
 *     responses:
 *       200:
 *         description: Add event place form loaded
 */

/* =============================
   🧩 ASSIGN FORMS
============================= */

/**
 * @swagger
 * /admin/venues/auditoriums/assign:
 *   get:
 *     tags: [Venues]
 *     summary: Show play assignment form for auditoriums
 *     responses:
 *       200:
 *         description: Assign play form loaded
 */

/**
 * @swagger
 * /admin/venues/stadiums/assign:
 *   get:
 *     tags: [Venues]
 *     summary: Show sport assignment form for stadiums
 *     responses:
 *       200:
 *         description: Assign sport form loaded
 */

/**
 * @swagger
 * /admin/venues/eventplaces/assign:
 *   get:
 *     tags: [Venues]
 *     summary: Show event assignment form for event places
 *     responses:
 *       200:
 *         description: Assign event form loaded
 */

/* =============================
   📨 POST — ASSIGN SUBMISSIONS
============================= */

/**
 * @swagger
 * /admin/venues/stadiums/assign:
 *   post:
 *     tags: [Venues]
 *     summary: Assign sport to a stadium
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               stadiumId:
 *                 type: string
 *               sportId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Sport assigned to stadium
 */

/* =============================
   📨 POST — ADD VENUES
============================= */

/**
 * @swagger
 * /admin/venues/add/auditorium:
 *   post:
 *     tags: [Venues]
 *     summary: Add a new auditorium
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               capacity:
 *                 type: number
 *     responses:
 *       200:
 *         description: Auditorium added successfully
 */

/**
 * @swagger
 * /admin/venues/add/stadium:
 *   post:
 *     tags: [Venues]
 *     summary: Add a new stadium
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               capacity:
 *                 type: number
 *               location:
 *                 type: string
 *     responses:
 *       200:
 *         description: Stadium added successfully
 */

/**
 * @swagger
 * /admin/venues/add/eventplace:
 *   post:
 *     tags: [Venues]
 *     summary: Add a new event place
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               capacity:
 *                 type: number
 *     responses:
 *       200:
 *         description: Event place added successfully
 */

/* =============================
   📨 POST — ASSIGN PLAY/EVENT
============================= */

/**
 * @swagger
 * /admin/venues/assign/play:
 *   post:
 *     tags: [Venues]
 *     summary: Assign a play to an auditorium
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               auditoriumId:
 *                 type: string
 *               playId:
 *                 type: string
 *               showTimes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Play assigned successfully
 */

/**
 * @swagger
 * /admin/venues/assign/sport:
 *   post:
 *     tags: [Venues]
 *     summary: Assign a sport to a stadium
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               stadiumId:
 *                 type: string
 *               sportId:
 *                 type: string
 *               timings:
 *                 type: string
 *     responses:
 *       200:
 *         description: Sport assigned successfully
 */

/**
 * @swagger
 * /admin/venues/assign/event:
 *   post:
 *     tags: [Venues]
 *     summary: Assign an event to a place
 *     requestBody:
 *       required: true
 *       content:
 *         application/x-www-form-urlencoded:
 *           schema:
 *             type: object
 *             properties:
 *               eventPlaceId:
 *                 type: string
 *               eventId:
 *                 type: string
 *               timings:
 *                 type: string
 *     responses:
 *       200:
 *         description: Event assigned successfully
 */

const express = require("express");
const router = express.Router();
const venueController = require("../../controllers/admin/venueController");

// LIST
router.get("/auditoriums", venueController.listAuditoriums);
router.get("/stadiums", venueController.listStadiums);
router.get("/eventplaces", venueController.listEventPlaces);

// ADD FORMS
router.get("/auditoriums/add", venueController.renderAddAuditorium);
router.get("/stadiums/add", venueController.renderAddStadium);
router.get("/eventplaces/add", venueController.renderAddEventPlace);

// ASSIGN FORMS
router.get("/auditoriums/assign", venueController.renderAssignPlay);
router.get("/stadiums/assign", venueController.renderAssignSport);
router.get("/eventplaces/assign", venueController.renderAssignEvent);

// POST for Stadium Assign (special)
router.post("/stadiums/assign", venueController.assignSportToStadium);

// ADD VENUES
router.post("/add/auditorium", venueController.addAuditorium);
router.post("/add/stadium", venueController.addStadium);
router.post("/add/eventplace", venueController.addEventPlace);

// ASSIGN
router.post("/assign/play", venueController.assignPlayToAuditorium);
router.post("/assign/sport", venueController.assignSportToStadium);
router.post("/assign/event", venueController.assignEventToPlace);

module.exports = router;
