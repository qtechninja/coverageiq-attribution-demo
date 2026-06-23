const express = require('express');
const router = express.Router();

router.get('/hubspot/deals', (req, res) => {
  try {
    const db = req.app.locals.db;
    const rows = db.prepare(`
      SELECT
        a.id, a.dealId, a.dealValue, a.contactCount, a.source,
        a.windowDays, a.createdAt,
        c.title as coverageTitle, c.publication, c.publishedAt,
        cl.name as clientName
      FROM attributions a
      JOIN coverages c ON a.coverageId = c.id
      JOIN clients cl ON c.clientId = cl.id
      ORDER BY a.createdAt DESC
    `).all();

    const deals = rows.map(r => ({
      id: r.id,
      dealId: r.dealId,
      dealValue: r.dealValue,
      contactCount: r.contactCount,
      source: r.source,
      windowDays: r.windowDays,
      createdAt: r.createdAt,
      coverage: {
        title: r.coverageTitle,
        publication: r.publication,
        publishedAt: r.publishedAt,
      },
      client: { name: r.clientName },
      stage: r.dealValue > 50000 ? 'Closed Won' : r.dealValue > 30000 ? 'Proposal Sent' : 'Qualified',
    }));

    const totals = {
      totalRevenue: deals.reduce((s, d) => s + d.dealValue, 0),
      totalDeals: deals.length,
      totalContacts: deals.reduce((s, d) => s + d.contactCount, 0),
      closedWon: deals.filter(d => d.stage === 'Closed Won').length,
    };

    res.json({ data: { deals, totals, connected: true } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch HubSpot deals' });
  }
});

module.exports = router;
