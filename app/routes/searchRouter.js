/**
 * @swagger
 * tags:
 *   name: Search
 *   description: Search movies, events, plays and sports
 */

/**
 * @swagger
 * /search:
 *   get:
 *     tags: [Search]
 *     summary: Search Movies, Events, Plays, Sports
 *     description: Search across multiple collections using a keyword
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         required: true
 *         description: Search text keyword
 *     responses:
 *       200:
 *         description: Search results returned
 *       500:
 *         description: Server error
 */

const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const Movie = require('../models/Movie');

router.get('/', async (req, res) => {
  try {
    const { query } = req.query;

    const regex = new RegExp(query, 'i');

    const movies = await Movie.find({ name: regex });
    const events = await Event.find({ title: regex });
    const plays = await Event.find({ category: 'Play', title: regex });
    const sports = await Event.find({ category: 'Sport', title: regex });

    res.render('search/results', { query, movies, events, plays, sports });
  } catch (err) {
    res.render('error', { error: err.message });
  }
});

module.exports = router;
