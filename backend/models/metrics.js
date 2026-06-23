function getSummary(db) {
  const totals = db.prepare(`
    SELECT
      SUM(sessions) as totalSessions,
      SUM(leads) as totalLeads,
      SUM(conversions) as totalConversions
    FROM metric_snapshots
  `).get();

  const attributionTotals = db.prepare(`
    SELECT
      SUM(dealValue) as totalRevenue,
      COUNT(*) as totalDeals,
      SUM(contactCount) as totalContacts
    FROM attributions
  `).get();

  const coverageCount = db.prepare('SELECT COUNT(*) as n FROM coverages').get().n;
  const clientCount = db.prepare('SELECT COUNT(*) as n FROM clients').get().n;

  // Top performing coverage by sessions
  const topCoverage = db.prepare(`
    SELECT c.title, c.publication, SUM(m.sessions) as totalSessions
    FROM metric_snapshots m
    JOIN coverages c ON m.coverageId = c.id
    GROUP BY m.coverageId
    ORDER BY totalSessions DESC
    LIMIT 1
  `).get();

  // Monthly breakdown for sparkline
  const monthly = db.prepare(`
    SELECT
      substr(date, 1, 7) as month,
      SUM(sessions) as sessions,
      SUM(leads) as leads,
      SUM(conversions) as conversions
    FROM metric_snapshots
    GROUP BY month
    ORDER BY month ASC
  `).all();

  return {
    totals: {
      sessions: totals.totalSessions || 0,
      leads: totals.totalLeads || 0,
      conversions: totals.totalConversions || 0,
      attributedRevenue: attributionTotals.totalRevenue || 0,
      deals: attributionTotals.totalDeals || 0,
      contacts: attributionTotals.totalContacts || 0,
    },
    counts: {
      coverages: coverageCount,
      clients: clientCount,
    },
    topCoverage: topCoverage || null,
    monthly,
  };
}

module.exports = { getSummary };
