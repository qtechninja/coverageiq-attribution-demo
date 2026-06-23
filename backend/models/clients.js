function getAll(db) {
  return db.prepare('SELECT * FROM clients ORDER BY createdAt DESC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM clients WHERE id = ?').get(id);
}

function create(db, { name, slug, industry }) {
  const stmt = db.prepare(
    'INSERT INTO clients (name, slug, industry, createdAt) VALUES (?, ?, ?, ?) RETURNING *'
  );
  return stmt.get(name, slug, industry, new Date().toISOString());
}

function update(db, id, { name, slug, industry }) {
  const stmt = db.prepare(
    'UPDATE clients SET name = ?, slug = ?, industry = ? WHERE id = ? RETURNING *'
  );
  return stmt.get(name, slug, industry, id);
}

function remove(db, id) {
  db.prepare('DELETE FROM clients WHERE id = ?').run(id);
}

module.exports = { getAll, getById, create, update, remove };
