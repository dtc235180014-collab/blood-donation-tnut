const Database = require('better-sqlite3');
const path = require('path');

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  const rawDb = new Database(path.join(__dirname, '../../blood_donation.db'));
  rawDb.pragma('journal_mode = WAL');

  // Bọc wrapper async để tương thích 100% với code cũ đang dùng await db.get / db.all / db.run / db.exec
  dbInstance = {
    exec: async (sql) => rawDb.exec(sql),
    get: async (sql, params = []) => rawDb.prepare(sql).get(...(Array.isArray(params) ? params : [params])),
    all: async (sql, params = []) => rawDb.prepare(sql).all(...(Array.isArray(params) ? params : [params])),
    run: async (sql, params = []) => {
      const info = rawDb.prepare(sql).run(...(Array.isArray(params) ? params : [params]));
      return { lastID: info.lastInsertRowid, changes: info.changes };
    }
  };

  return dbInstance;
}

module.exports = getDb;