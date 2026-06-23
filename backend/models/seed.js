function seedDatabase(db) {
  const clientCount = db.prepare('SELECT COUNT(*) as n FROM clients').get().n;
  if (clientCount > 0) return;

  const insertClient = db.prepare(
    'INSERT INTO clients (name, slug, industry, createdAt) VALUES (?, ?, ?, ?)'
  );
  const insertCoverage = db.prepare(
    'INSERT INTO coverages (title, publication, publishedAt, url, clientId, createdAt) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertMetric = db.prepare(
    'INSERT INTO metric_snapshots (coverageId, date, sessions, leads, conversions, source) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertAttribution = db.prepare(
    'INSERT INTO attributions (coverageId, dealId, dealValue, contactCount, source, windowDays, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );

  const seedAll = db.transaction(() => {
    // Clients
    const c1 = insertClient.run('NovaTech Solutions', 'novatech', 'SaaS', '2025-01-10T09:00:00Z').lastInsertRowid;
    const c2 = insertClient.run('GreenPath Energy', 'greenpath', 'CleanTech', '2025-02-01T09:00:00Z').lastInsertRowid;
    const c3 = insertClient.run('Meridian Health', 'meridian', 'HealthTech', '2025-02-15T09:00:00Z').lastInsertRowid;

    // Coverages - NovaTech
    const cv1 = insertCoverage.run(
      'NovaTech Raises $12M Series A to Expand AI-Driven Analytics',
      'TechCrunch', '2025-03-05T08:00:00Z',
      'https://techcrunch.com/novatech-series-a', c1, '2025-03-05T08:30:00Z'
    ).lastInsertRowid;

    const cv2 = insertCoverage.run(
      'How NovaTech Is Changing the Way Teams Understand Data',
      'Forbes', '2025-04-12T10:00:00Z',
      'https://forbes.com/novatech-data-analytics', c1, '2025-04-12T10:15:00Z'
    ).lastInsertRowid;

    const cv3 = insertCoverage.run(
      'NovaTech Named to Fast Company\'s Most Innovative Companies 2025',
      'Fast Company', '2025-05-20T09:00:00Z',
      'https://fastcompany.com/most-innovative/novatech', c1, '2025-05-20T09:30:00Z'
    ).lastInsertRowid;

    // Coverages - GreenPath
    const cv4 = insertCoverage.run(
      'GreenPath Energy Secures DOE Grant for Grid-Scale Battery Project',
      'Reuters', '2025-03-18T11:00:00Z',
      'https://reuters.com/greenpath-doe-grant', c2, '2025-03-18T11:20:00Z'
    ).lastInsertRowid;

    const cv5 = insertCoverage.run(
      'The Startups Making Renewable Energy Accessible to SMBs',
      'Wired', '2025-04-28T08:00:00Z',
      'https://wired.com/renewable-smb-startups', c2, '2025-04-28T08:30:00Z'
    ).lastInsertRowid;

    // Coverages - Meridian
    const cv6 = insertCoverage.run(
      'Meridian Health Partners with 3 Major Hospital Networks',
      'MedCity News', '2025-04-02T09:00:00Z',
      'https://medcitynews.com/meridian-hospital-partnerships', c3, '2025-04-02T09:15:00Z'
    ).lastInsertRowid;

    const cv7 = insertCoverage.run(
      'AI Diagnostics Startup Meridian Health Hits 1M Patient Milestone',
      'Axios', '2025-05-14T07:00:00Z',
      'https://axios.com/meridian-health-milestone', c3, '2025-05-14T07:30:00Z'
    ).lastInsertRowid;

    const cv8 = insertCoverage.run(
      'Meridian Featured in WHO Global Health Innovation Report',
      'Health Affairs', '2025-06-01T10:00:00Z',
      'https://healthaffairs.org/meridian-innovation', c3, '2025-06-01T10:20:00Z'
    ).lastInsertRowid;

    // Metric snapshots for cv1 (TechCrunch - NovaTech Series A)
    // Before coverage (baseline)
    insertMetric.run(cv1, '2025-03-02', 1240, 18, 3, 'google_analytics');
    insertMetric.run(cv1, '2025-03-03', 1180, 15, 2, 'google_analytics');
    insertMetric.run(cv1, '2025-03-04', 1320, 22, 4, 'google_analytics');
    // Day of coverage - spike
    insertMetric.run(cv1, '2025-03-05', 8740, 142, 31, 'google_analytics');
    // After coverage
    insertMetric.run(cv1, '2025-03-06', 5210, 89, 18, 'google_analytics');
    insertMetric.run(cv1, '2025-03-07', 3680, 64, 12, 'google_analytics');
    insertMetric.run(cv1, '2025-03-08', 2450, 41, 8, 'google_analytics');
    insertMetric.run(cv1, '2025-03-09', 1890, 32, 6, 'google_analytics');
    insertMetric.run(cv1, '2025-03-10', 1640, 26, 5, 'google_analytics');
    insertMetric.run(cv1, '2025-03-11', 1520, 24, 4, 'google_analytics');
    insertMetric.run(cv1, '2025-03-12', 1410, 21, 4, 'google_analytics');

    // Metric snapshots for cv2 (Forbes - NovaTech)
    insertMetric.run(cv2, '2025-04-09', 1480, 24, 5, 'google_analytics');
    insertMetric.run(cv2, '2025-04-10', 1510, 26, 5, 'google_analytics');
    insertMetric.run(cv2, '2025-04-11', 1460, 23, 4, 'google_analytics');
    insertMetric.run(cv2, '2025-04-12', 6820, 108, 22, 'google_analytics');
    insertMetric.run(cv2, '2025-04-13', 4120, 72, 15, 'google_analytics');
    insertMetric.run(cv2, '2025-04-14', 2880, 48, 10, 'google_analytics');
    insertMetric.run(cv2, '2025-04-15', 2140, 36, 7, 'google_analytics');

    // Metric snapshots for cv4 (Reuters - GreenPath)
    insertMetric.run(cv4, '2025-03-15', 820, 11, 2, 'google_analytics');
    insertMetric.run(cv4, '2025-03-16', 790, 10, 1, 'google_analytics');
    insertMetric.run(cv4, '2025-03-17', 840, 12, 2, 'google_analytics');
    insertMetric.run(cv4, '2025-03-18', 5140, 84, 17, 'google_analytics');
    insertMetric.run(cv4, '2025-03-19', 3280, 52, 11, 'google_analytics');
    insertMetric.run(cv4, '2025-03-20', 2110, 34, 7, 'google_analytics');
    insertMetric.run(cv4, '2025-03-21', 1540, 24, 5, 'google_analytics');

    // Metric snapshots for cv6 (MedCity - Meridian)
    insertMetric.run(cv6, '2025-03-30', 680, 9, 1, 'google_analytics');
    insertMetric.run(cv6, '2025-03-31', 710, 10, 2, 'google_analytics');
    insertMetric.run(cv6, '2025-04-01', 690, 9, 1, 'google_analytics');
    insertMetric.run(cv6, '2025-04-02', 4320, 71, 14, 'google_analytics');
    insertMetric.run(cv6, '2025-04-03', 2890, 48, 9, 'google_analytics');
    insertMetric.run(cv6, '2025-04-04', 1940, 32, 6, 'google_analytics');
    insertMetric.run(cv6, '2025-04-05', 1420, 23, 4, 'google_analytics');

    // Attributions (HubSpot deals)
    insertAttribution.run(cv1, 'HS-001', 48000, 3, 'hubspot', 7, '2025-03-08T14:00:00Z');
    insertAttribution.run(cv1, 'HS-002', 24000, 2, 'hubspot', 7, '2025-03-09T10:00:00Z');
    insertAttribution.run(cv1, 'HS-003', 72000, 1, 'hubspot', 7, '2025-03-11T16:00:00Z');
    insertAttribution.run(cv2, 'HS-004', 36000, 2, 'hubspot', 7, '2025-04-14T11:00:00Z');
    insertAttribution.run(cv2, 'HS-005', 18000, 1, 'hubspot', 7, '2025-04-16T09:00:00Z');
    insertAttribution.run(cv4, 'HS-006', 55000, 2, 'hubspot', 7, '2025-03-22T13:00:00Z');
    insertAttribution.run(cv5, 'HS-007', 29000, 1, 'hubspot', 7, '2025-05-03T15:00:00Z');
    insertAttribution.run(cv6, 'HS-008', 41000, 3, 'hubspot', 7, '2025-04-06T10:00:00Z');
    insertAttribution.run(cv7, 'HS-009', 62000, 2, 'hubspot', 7, '2025-05-18T11:00:00Z');
    insertAttribution.run(cv7, 'HS-010', 33000, 1, 'hubspot', 7, '2025-05-20T14:00:00Z');
  });

  seedAll();
  console.log('[seed] Database seeded with sample data');
}

module.exports = seedDatabase;
