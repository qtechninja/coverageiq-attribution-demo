const express = require('express');
const router = express.Router();
const metrics = require('../models/metrics');

router.get('/summary', (req, res) => {
  try {
    const data = metrics.getSummary(req.app.locals.db);
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch metrics summary' });
  }
});

module.exports = router;
