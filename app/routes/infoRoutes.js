/**
 * @swagger
 * tags:
 *   name: Info
 *   description: Public informational pages
 */

/**
 * @swagger
 * /info/faq:
 *   get:
 *     tags: [Info]
 *     summary: Frequently Asked Questions page
 *     responses:
 *       200:
 *         description: FAQ page loaded successfully
 */

/**
 * @swagger
 * /info/terms:
 *   get:
 *     tags: [Info]
 *     summary: Terms & Conditions page
 *     responses:
 *       200:
 *         description: Terms & Conditions page loaded successfully
 */

/**
 * @swagger
 * /info/privacy:
 *   get:
 *     tags: [Info]
 *     summary: Privacy Policy page
 *     responses:
 *       200:
 *         description: Privacy Policy page loaded successfully
 */

const express = require('express');
const router = express.Router();

// 📄 FAQ Page
router.get('/faq', (req, res) => {
  res.render('info/faq', { title: "FAQ - BingEzy" });
});

// 📄 Terms & Conditions
router.get('/terms', (req, res) => {
  res.render('info/terms', { title: "Terms & Conditions - BingEzy" });
});

// 📄 Privacy Policy
router.get('/privacy', (req, res) => {
  res.render('info/privacy', { title: "Privacy Policy - BingEzy" });
});

module.exports = router;   // MUST be last line
