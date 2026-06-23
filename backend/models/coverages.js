function getAll(db, clientId) {
  if (clientId) {
    return db.prepare(`
      SELECT c.*, cl.name as clientName, cl.slug as clientSlug
      FROM coverages c
      JOIN clients cl ON c.clientId = cl.id
      WHERE c.clientId = ?
      ORDER BY c.publishedAt DESC
    `).all(clientId);
  }
  return db.prepare(`
    SELECT c.*, cl.name as clientName, cl.slug as clientSlug
    FROM coverages c
    JOIN clients cl ON c.clientId = cl.id
    ORDER BY c.publishedAt DESC
  `).all();
}

function getById(db, id) {
  return db.prepare(`
    SELECT c.*, cl.name as clientName, cl.slug as clientSlug
    FROM coverages c
    JOIN clients cl ON c.clientId = cl.id
    WHERE c.id = ?
  `).get(id);
}

function create(db, { title, publication, publishedAt, url, clientId }) {
  const stmt = db.prepare(
    'INSERT INTO coverages (title, publication, publishedAt, url, clientId, createdAt) VALUES (?, ?, ?, ?, ?, ?) RETURNING *'
  );
  return stmt.get(title, publication, publishedAt, url, clientId, new Date().toISOString());
}

function update(db, id, { title, publication, publishedAt, url, clientId }) {
  const stmt = db.prepare(
    'UPDATE coverages SET title = ?, publication = ?, publishedAt = ?, url = ?, clientId = ? WHERE id = ? RETURNING *'
  );
  return stmt.get(title, publication, publishedAt, url, clientId, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM coverages WHERE id = ?').run(id);
}

function getAttribution(db, coverageId) {
  const coverage = getById(db, coverageId);
  if (!coverage) return null;

  const metrics = db.prepare(
    'SELECT * FROM metric_snapshots WHERE coverageId = ? ORDER BY date ASC'
  ).all(coverageId);

  const attributions = db.prepare(
    'SELECT * FROM attributions WHERE coverageId = ? ORDER BY createdAt ASC'
  ).all(coverageId);

  const publishedDate = coverage.publishedAt.slice(0, 10);
  const beforeMetrics = metrics.filter(m => m.date < publishedDate);
  const afterMetrics = metrics.filter(m => m.date >= publishedDate);

  const avgBefore = beforeMetrics.length > 0
    ? {
        sessions: Math.round(beforeMetrics.reduce((s, m) => s + m.sessions, 0) / beforeMetrics.length),
        leads: Math.round(beforeMetrics.reduce((s, m) => s + m.leads, 0) / beforeMetrics.length),
        conversions: Math.round(beforeMetrics.reduce((s, m) => s + m.conversions, 0) / beforeMetrics.length),
      }
    : { sessions: 0, leads: 0, conversions: 0 };

  const peakAfter = afterMetrics.length > 0
    ? {
        sessions: Math.max(...afterMetrics.map(m => m.sessions)),
        leads: Math.max(...afterMetrics.map(m => m.leads)),
        conversions: Math.max(...afterMetrics.map(m => m.conversions)),
      }
    : { sessions: 0, leads: 0, conversions: 0 };

  const totalAttributedRevenue = attributions.reduce((s, a) => s + a.dealValue, 0);
  const totalContacts = attributions.reduce((s, a) => s + a.contactCount, 0);

  return {
    coverage,
    metrics,
    attributions,
    summary: {
      avgBefore,
      peakAfter,
      sessionLift: avgBefore.sessions > 0
        ? Math.round(((peakAfter.sessions - avgBefore.sessions) / avgBefore.sessions) * 100)
        : 0,
      leadLift: avgBefore.leads > 0
        ? Math.round(((peakAfter.leads - avgBefore.leads) / avgBefore.leads) * 100)
        : 0,
      totalAttributedRevenue,
      totalDeals: attributions.length,
      totalContacts,
    },
  };
}

module.exports = { getAll, getById, create, update, remove, getAttribution };
