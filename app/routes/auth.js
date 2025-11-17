const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: User authentication routes
 */

/**
 * @swagger
 * /signup:
 *   get:
 *     summary: Show signup page
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Returns signup page
 *
 *   post:
 *     summary: User signup (Form Data)
 *     tags: [Auth]
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: formData
 *         name: name
 *         type: string
 *         required: true
 *       - in: formData
 *         name: email
 *         type: string
 *         required: true
 *       - in: formData
 *         name: password
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Signup successful
 */

/**
 * @swagger
 * /login:
 *   get:
 *     summary: Show login page
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Returns login view
 *
 *   post:
 *     summary: User login (Form Data)
 *     tags: [Auth]
 *     consumes:
 *       - multipart/form-data
 *     parameters:
 *       - in: formData
 *         name: email
 *         type: string
 *         required: true
 *       - in: formData
 *         name: password
 *         type: string
 *         required: true
 *     responses:
 *       200:
 *         description: Login successful
 */

/**
 * @swagger
 * /verify/{token}:
 *   get:
 *     summary: Verify user email via token
 *     tags: [Auth]
 *     parameters:
 *       - in: path
 *         name: token
 *         type: string
 *         required: true
 *         description: Verification token sent to user email
 *     responses:
 *       200:
 *         description: Email verified
 */

/**
 * @swagger
 * /logout:
 *   get:
 *     summary: Logout user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: User logged out
 */

// ========================
//     ROUTES (No Change)
// ========================
router.get("/signup", authController.showSignup);
router.post("/signup", authController.signup);

router.get("/login", authController.showLogin);
router.post("/login", authController.login);

router.get("/verify/:token", authController.verifyEmail);
router.get("/logout", authController.logout);

module.exports = router;
