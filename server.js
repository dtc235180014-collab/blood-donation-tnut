const express = require('express');
const cors = require('cors');
const routes = require('./src/presentation/routes');
const startNotificationWorker = require('./src/backgroundProcessing/notificationWorker');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/api', routes);

app.listen(3000, () => {
  console.log('Hệ thống Hiến máu TNUT đang chạy tại: http://localhost:3000');
  startNotificationWorker();
});