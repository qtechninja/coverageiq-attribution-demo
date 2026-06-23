const express = require('express');
const router = express.Router();

router.get('/:campaignId', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { campaignId } = req.params;

    const client = db.prepare('SELECT * FROM clients WHERE id = ? OR slug = ?').get(campaignId, campaignId);
    if (!client) return res.status(404).json({ error: 'Campaign not found' });

    const clientCoverages = db.prepare(`
      SELECT c.*, COUNT(m.id) as metricCount
      FROM coverages c
      LEFT JOIN metric_snapshots m ON m.coverageId = c.id
      WHERE c.clientId = ?
      GROUP BY c.id
      ORDER BY c.publishedAt DESC
    `).all(client.id);

    const attributionData = db.prepare(`
      SELECT a.*, c.title as coverageTitle, c.publication
      FROM attributions a
      JOIN coverages c ON a.coverageId = c.id
      WHERE c.clientId = ?
      ORDER BY a.createdAt DESC
    `).all(client.id);

    const metricSummary = db.prepare(`
      SELECT
        SUM(m.sessions) as totalSessions,
        SUM(m.leads) as totalLeads,
        SUM(m.conversions) as totalConversions,
        MAX(m.sessions) as peakSessions
      FROM metric_snapshots m
      JOIN coverages c ON m.coverageId = c.id
      WHERE c.clientId = ?
    `).get(client.id);

    const totalRevenue = attributionData.reduce((s, a) => s + a.dealValue, 0);

    const topPublication = clientCoverages.reduce((acc, c) => {
      acc[c.publication] = (acc[c.publication] || 0) + 1;
      return acc;
    }, {});
    const bestPub = Object.entries(topPublication).sort((a, b) => b[1] - a[1])[0];

    res.json({
      data: {
        client,
        coverages: clientCoverages,
        attributions: attributionData,
        summary: {
          totalCoverages: clientCoverages.length,
          totalSessions: metricSummary?.totalSessions || 0,
          totalLeads: metricSummary?.totalLeads || 0,
          totalConversions: metricSummary?.totalConversions || 0,
          peakSessions: metricSummary?.peakSessions || 0,
          totalAttributedRevenue: totalRevenue,
          totalDeals: attributionData.length,
          topPublication: bestPub ? bestPub[0] : null,
        },
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate report' });
  }
});

router.post('/:campaignId/export', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { campaignId } = req.params;

    const client = db.prepare('SELECT * FROM clients WHERE id = ? OR slug = ?').get(campaignId, campaignId);
    if (!client) return res.status(404).json({ error: 'Campaign not found' });

    res.json({
      data: {
        success: true,
        exportUrl: `/api/reports/${campaignId}/download`,
        filename: `${client.slug}-coverage-report.pdf`,
        generatedAt: new Date().toISOString(),
        message: 'Report export queued. In production this generates a real PDF via headless Chrome.',
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to export report' });
  }
});

module.exports = router;
