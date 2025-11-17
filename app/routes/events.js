/**
 * @swagger
 * tags:
 *   name: Events
 *   description: Event management APIs
 */

/**
 * @swagger
 * /admin/events/:
 *   get:
 *     tags: [Events]
 *     summary: Get list of all events
 *     responses:
 *       200:
 *         description: Events fetched successfully
 */

/**
 * @swagger
 * /admin/events/add:
 *   get:
 *     tags: [Events]
 *     summary: Show add event form
 *     responses:
 *       200:
 *         description: Add event form loaded
 */

/**
 * @swagger
 * /admin/events/add:
 *   post:
 *     tags: [Events]
 *     summary: Add a new event
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: name
 *         in: formData
 *         type: string
 *         required: true
 *         description: Event name
 *       - name: category
 *         in: formData
 *         type: string
 *         required: true
 *         description: Event category
 *       - name: date
 *         in: formData
 *         type: string
 *         required: true
 *       - name: venue
 *         in: formData
 *         type: string
 *         required: true
 *       - name: poster
 *         in: formData
 *         type: file
 *         required: false
 *         description: Event poster image
 *     responses:
 *       200:
 *         description: Event added successfully
 */

/**
 * @swagger
 * /admin/events/edit/{id}:
 *   get:
 *     tags: [Events]
 *     summary: Show edit event page
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *         description: Event ID
 *     responses:
 *       200:
 *         description: Edit event form loaded
 */

/**
 * @swagger
 * /admin/events/edit/{id}:
 *   post:
 *     tags: [Events]
 *     summary: Update an event
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *         description: Event ID
 *       - name: name
 *         in: formData
 *         type: string
 *         required: false
 *       - name: category
 *         in: formData
 *         type: string
 *         required: false
 *       - name: date
 *         in: formData
 *         type: string
 *         required: false
 *       - name: venue
 *         in: formData
 *         type: string
 *         required: false
 *       - name: poster
 *         in: formData
 *         type: file
 *         required: false
 *         description: Upload new poster
 *     responses:
 *       200:
 *         description: Event updated successfully
 */

/**
 * @swagger
 * /admin/events/delete/{id}:
 *   get:
 *     tags: [Events]
 *     summary: Delete an event
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - name: id
 *         in: formData
 *         type: string
 *         required: true
 *         description: Event ID
 *     responses:
 *       200:
 *         description: Event deleted successfully
 */


const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const eventController = require("../controllers/eventController");

// 📌 List Events
router.get("/", eventController.listEvents);

// 📌 Show Add Event Page
router.get("/add", eventController.showAddEvent);

// 📌 Add Event (with poster upload)
router.post("/add", upload.single("poster"), eventController.addEvent);

// 📌 Show Edit Event Page
router.get("/edit/:id", eventController.showEditEvent);

// 📌 Update Event (with poster upload)
router.post("/edit/:id", upload.single("poster"), eventController.updateEvent);

// 📌 Delete Event
router.get("/delete/:id", eventController.deleteEvent);

module.exports = router;   // MUST be last line
