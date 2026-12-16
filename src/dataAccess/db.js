const Database = require('better-sqlite3');
const path = require('path');

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  const rawDb = new Database(path.join(__dirname, '../../blood_donation.db'));
  rawDb.pragma('journal_mode = WAL');
  rawDb.pragma('foreign_keys = ON');

  dbInstance = {
    exec: async (sql) => rawDb.exec(sql),
    get: async (sql, params = []) => rawDb.prepare(sql).get(...(Array.isArray(params) ? params : [params])),
    all: async (sql, params = []) => rawDb.prepare(sql).all(...(Array.isArray(params) ? params : [params])),
    run: async (sql, params = []) => {
      const info = rawDb.prepare(sql).run(...(Array.isArray(params) ? params : [params]));
      return { lastID: info.lastInsertRowid, changes: info.changes };
    }
  };

  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'STUDENT',
      student_code TEXT,
      full_name TEXT NOT NULL,
      address TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      email TEXT DEFAULT '',
      blood_type TEXT DEFAULT 'O',
      last_donation_date TEXT DEFAULT NULL
    );

    CREATE TABLE IF NOT EXISTS profile_update_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      address TEXT,
      phone TEXT,
      email TEXT,
      blood_type TEXT NOT NULL,
      status TEXT DEFAULT 'PENDING',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      description TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS time_slots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      campaign_id INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      max_capacity INTEGER NOT NULL,
      registered_count INTEGER DEFAULT 0,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      campaign_id INTEGER NOT NULL,
      slot_id INTEGER NOT NULL,
      status TEXT DEFAULT 'REGISTERED',
      attendance_status TEXT DEFAULT 'PENDING',
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
      FOREIGN KEY (slot_id) REFERENCES time_slots(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      status TEXT DEFAULT 'PENDING',
      retry_count INTEGER DEFAULT 0,
      sent_at DATETIME DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS health_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      campaign_id INTEGER DEFAULT NULL,
      donation_date TEXT DEFAULT CURRENT_DATE,
      volume_ml INTEGER DEFAULT 350,
      blood_pressure TEXT DEFAULT '120/80',
      hemoglobin REAL DEFAULT 13.5,
      result_status TEXT DEFAULT 'Đạt tiêu chuẩn',
      notes TEXT DEFAULT '',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Dữ liệu mẫu khởi tạo ban đầu
  const userCount = await dbInstance.get('SELECT COUNT(*) as cnt FROM users');
  if (userCount.cnt === 0) {
    // Tài khoản mẫu để test nhanh
    await dbInstance.run(
      `INSERT INTO users (username, password, role, student_code, full_name, address, phone, email, blood_type, last_donation_date)
       VALUES ('admin', '123456', 'COORDINATOR', 'CB001', 'Cán bộ Điều phối TNUT', 'TP. Thái Nguyên', '0988000111', 'admin@tnut.edu.vn', 'O', NULL)`
    );
    await dbInstance.run(
      `INSERT INTO users (username, password, role, student_code, full_name, address, phone, email, blood_type, last_donation_date)
       VALUES ('sv1', '123456', 'STUDENT', 'DTC235001', 'Nguyễn Văn An', 'KTX Khu B - TNUT', '0912345678', 'an.dtc235001@tnut.edu.vn', 'O', NULL)`
    );
    await dbInstance.run(
      `INSERT INTO users (username, password, role, student_code, full_name, address, phone, email, blood_type, last_donation_date)
       VALUES ('sv2', '123456', 'STUDENT', 'DTC235002', 'Trần Thị Bình', 'Tích Lương - Thái Nguyên', '0987654321', 'binh.dtc235002@tnut.edu.vn', 'AB', '2026-11-15')`
    );

    // Chiến dịch mặc định
    await dbInstance.run(
      `INSERT INTO campaigns (name, start_date, end_date, description)
       VALUES ('Chủ Nhật Đỏ TNUT Đợt 1 - 2026', '2026-12-20', '2026-12-21', 'Ngày hội hiến máu tình nguyện tại Hội trường lớn ĐH Công nghiệp Thái Nguyên')`
    );

    // Khung giờ mặc định
    await dbInstance.run(`INSERT INTO time_slots (campaign_id, start_time, end_time, max_capacity, registered_count) VALUES (1, '07:30', '09:30', 5, 0)`);
    await dbInstance.run(`INSERT INTO time_slots (campaign_id, start_time, end_time, max_capacity, registered_count) VALUES (1, '09:30', '11:30', 3, 0)`);
    await dbInstance.run(`INSERT INTO time_slots (campaign_id, start_time, end_time, max_capacity, registered_count) VALUES (1, '13:30', '15:30', 4, 0)`);
  }

  return dbInstance;
}

module.exports = getDb;