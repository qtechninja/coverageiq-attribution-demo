const express = require('express');
const router = express.Router();
const coverages = require('../models/coverages');

router.get('/', (req, res) => {
  try {
    const { clientId } = req.query;
    const data = coverages.getAll(req.app.locals.db, clientId ? Number(clientId) : null);
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch coverages' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const item = coverages.getById(req.app.locals.db, Number(req.params.id));
    if (!item) return res.status(404).json({ error: 'Coverage not found' });
    res.json({ data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch coverage' });
  }
});

router.get('/:id/attribution', (req, res) => {
  try {
    const data = coverages.getAttribution(req.app.locals.db, Number(req.params.id));
    if (!data) return res.status(404).json({ error: 'Coverage not found' });
    res.json({ data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch attribution data' });
  }
});

router.post('/', (req, res) => {
  try {
    const { title, publication, publishedAt, url, clientId } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });
    if (!publication || !publication.trim()) return res.status(400).json({ error: 'Publication is required' });
    if (!publishedAt) return res.status(400).json({ error: 'Published date is required' });
    if (!url || !url.trim()) return res.status(400).json({ error: 'URL is required' });
    if (!clientId) return res.status(400).json({ error: 'Client is required' });

    const item = coverages.create(req.app.locals.db, { title, publication, publishedAt, url, clientId: Number(clientId) });
    res.status(201).json({ data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create coverage' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const { title, publication, publishedAt, url, clientId } = req.body;
    if (!title || !title.trim()) return res.status(400).json({ error: 'Title is required' });
    if (!publication || !publication.trim()) return res.status(400).json({ error: 'Publication is required' });
    if (!publishedAt) return res.status(400).json({ error: 'Published date is required' });
    if (!url || !url.trim()) return res.status(400).json({ error: 'URL is required' });
    if (!clientId) return res.status(400).json({ error: 'Client is required' });

    const existing = coverages.getById(req.app.locals.db, Number(req.params.id));
    if (!existing) return res.status(404).json({ error: 'Coverage not found' });

    const item = coverages.update(req.app.locals.db, Number(req.params.id), {
      title, publication, publishedAt, url, clientId: Number(clientId),
    });
    res.json({ data: item });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update coverage' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const existing = coverages.getById(req.app.locals.db, Number(req.params.id));
    if (!existing) return res.status(404).json({ error: 'Coverage not found' });
    coverages.remove(req.app.locals.db, Number(req.params.id));
    res.json({ data: { success: true } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete coverage' });
  }
});

module.exports = router;
