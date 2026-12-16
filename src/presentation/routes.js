const express = require('express');
const router = express.Router();
const getDb = require('../dataAccess/db');
const donationService = require('../businessLogic/donationService');

// Kênh phát tín hiệu tự động Real-time (SSE) cho Admin & Sinh viên
let sseClients = [];
function broadcastUpdate() {
  sseClients.forEach(res => res.write('data: update\n\n'));
}

router.get('/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  sseClients.push(res);
  req.on('close', () => {
    sseClients = sseClients.filter(client => client !== res);
  });
});

// 1. Auth (Đăng ký & Đăng nhập 2 vai trò)
router.post('/auth/register', async (req, res) => {
  const { username, password, role, fullName } = req.body;
  const result = await donationService.registerAccount(username, password, role, fullName);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

router.post('/auth/login', async (req, res) => {
  const { username, password, role } = req.body;
  const result = await donationService.loginAccount(username, password, role);
  res.status(result.success ? 200 : 400).json(result);
});

router.get('/users/:id', async (req, res) => {
  const user = await donationService.getUserById(req.params.id);
  res.json(user || {});
});

// 2. Chiến dịch hiến máu
router.get('/campaigns', async (req, res) => {
  res.json(await donationService.getCampaigns());
});

router.post('/campaigns', async (req, res) => {
  const { name, startDate, endDate, description } = req.body;
  const result = await donationService.createCampaign(name, startDate, endDate, description);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

// 3. Thống kê theo chiến dịch
router.get('/stats', async (req, res) => {
  const campaignId = Number(req.query.campaignId || 1);
  res.json(await donationService.getStatistics(campaignId));
});

// 4. Khung giờ & Sức chứa
router.get('/slots/:campaignId', async (req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM time_slots WHERE campaign_id = ? ORDER BY id', [req.params.campaignId]);
  res.json(rows);
});

router.post('/coordinator/slots', async (req, res) => {
  const { campaignId, startTime, endTime, maxCapacity } = req.body;
  const result = await donationService.createSlot(campaignId, startTime, endTime, maxCapacity);
  broadcastUpdate();
  res.json(result);
});

router.put('/coordinator/slots/:id', async (req, res) => {
  const { startTime, endTime, maxCapacity } = req.body;
  const result = await donationService.updateSlot(req.params.id, startTime, endTime, maxCapacity);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

router.delete('/coordinator/slots/:id', async (req, res) => {
  const result = await donationService.deleteSlot(req.params.id);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

// 5. Đăng ký, Đổi lịch, Hủy lịch hiến máu
router.post('/register', async (req, res) => {
  const { userId, campaignId, slotId } = req.body;
  const result = await donationService.registerDonation(userId, campaignId, slotId);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

router.post('/reschedule', async (req, res) => {
  const { userId, campaignId, newSlotId } = req.body;
  const result = await donationService.rescheduleDonation(userId, campaignId, newSlotId);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

router.post('/cancel', async (req, res) => {
  const { userId, campaignId } = req.body;
  const result = await donationService.cancelDonation(userId, campaignId);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

// 6. Yêu cầu cập nhật thông tin sinh viên & Phê duyệt của Điều phối viên
router.post('/profile-requests', async (req, res) => {
  const { userId, fullName, address, phone, email, bloodType } = req.body;
  const result = await donationService.requestProfileUpdate(userId, fullName, address, phone, email, bloodType);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

router.get('/profile-requests/pending', async (req, res) => {
  res.json(await donationService.getPendingProfileRequests());
});

router.post('/profile-requests/:id/review', async (req, res) => {
  const { approve } = req.body;
  const result = await donationService.reviewProfileRequest(req.params.id, approve);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

// 7. Điểm danh & Cập nhật kết quả sau hiến máu
router.get('/registrations/:campaignId', async (req, res) => {
  res.json(await donationService.getCampaignRegistrations(req.params.campaignId));
});

router.post('/registrations/:regId/attendance', async (req, res) => {
  const { attendanceStatus, volumeMl, healthNote } = req.body;
  const result = await donationService.updateAttendanceAndResult(req.params.regId, attendanceStatus, volumeMl, healthNote);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

// 8. Quản lý danh sách sinh viên, Vận động nhóm máu, Kết quả sức khỏe & Thông báo
router.get('/users', async (req, res) => {
  const { q, bloodType } = req.query;
  res.json(await donationService.getUsers(q, bloodType));
});

router.delete('/users/:id', async (req, res) => {
  const result = await donationService.deleteUser(req.params.id);
  if (result.success) broadcastUpdate();
  res.status(result.success ? 200 : 400).json(result);
});

router.post('/coordinator/call-blood', async (req, res) => {
  const { campaignId, bloodType } = req.body;
  const result = await donationService.callForBloodType(campaignId, bloodType);
  broadcastUpdate();
  res.json(result);
});

router.get('/health-result/:targetUserId', async (req, res) => {
  const db = await getDb();
  const rows = await db.all(
    `SELECT dr.*, c.name as campaign_name, c.start_date
     FROM donation_results dr
     JOIN registrations r ON dr.registration_id = r.id
     JOIN campaigns c ON r.campaign_id = c.id
     WHERE r.user_id = ?
     ORDER BY dr.id DESC`,
    [req.params.targetUserId]
  );
  res.json(rows);
});

router.get('/notifications', async (req, res) => {
  const db = await getDb();
  const rows = await db.all('SELECT * FROM notifications ORDER BY id DESC LIMIT 20');
  res.json(rows);
});

module.exports = router;