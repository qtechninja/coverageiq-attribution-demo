function initSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS clients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      industry TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coverages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      publication TEXT NOT NULL,
      publishedAt TEXT NOT NULL,
      url TEXT NOT NULL,
      clientId INTEGER NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (clientId) REFERENCES clients(id)
    );

    CREATE TABLE IF NOT EXISTS metric_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      coverageId INTEGER NOT NULL,
      date TEXT NOT NULL,
      sessions INTEGER NOT NULL DEFAULT 0,
      leads INTEGER NOT NULL DEFAULT 0,
      conversions INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL DEFAULT 'google_analytics',
      FOREIGN KEY (coverageId) REFERENCES coverages(id)
    );

    CREATE TABLE IF NOT EXISTS attributions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      coverageId INTEGER NOT NULL,
      dealId TEXT NOT NULL,
      dealValue REAL NOT NULL DEFAULT 0,
      contactCount INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL DEFAULT 'hubspot',
      windowDays INTEGER NOT NULL DEFAULT 7,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (coverageId) REFERENCES coverages(id)
    );
  `);
}

module.exports = initSchema;
