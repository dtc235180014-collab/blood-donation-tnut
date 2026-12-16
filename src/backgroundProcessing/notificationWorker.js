const getDb = require('../dataAccess/db');

function startNotificationWorker() {
  setInterval(async () => {
    try {
      const db = await getDb();
      const pending = await db.all(`SELECT * FROM notifications WHERE status = 'PENDING' AND retry_count < 3 LIMIT 10`);

      for (const notif of pending) {
        const isSent = Math.random() > 0.1;
        if (isSent) {
          await db.run(`UPDATE notifications SET status = 'SENT', sent_at = datetime('now') WHERE id = ?`, [notif.id]);
          console.log(`[Worker] Đã gửi thông báo #${notif.id} tới User #${notif.user_id}`);
        } else {
          const nextRetry = notif.retry_count + 1;
          const nextStatus = nextRetry >= 3 ? 'FAILED' : 'PENDING';
          await db.run(`UPDATE notifications SET retry_count = ?, status = ? WHERE id = ?`, [nextRetry, nextStatus, notif.id]);
          console.log(`[Worker] Gửi lỗi thông báo #${notif.id}, thử lại lần ${nextRetry}`);
        }
      }
    } catch (err) {
      console.error('[Worker Error]', err.message);
    }
  }, 3000);
}

module.exports = startNotificationWorker;