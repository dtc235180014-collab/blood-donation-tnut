async function runConcurrencyTest() {
  console.log('Bắt đầu bắn 50 yêu cầu đăng ký đồng thời vào Ca 2 (Sức chứa tối đa: 3)...');
  const requests = [];
  for (let userId = 10; userId < 60; userId++) {
    requests.push(
      fetch('http://localhost:3000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, campaignId: 1, slotId: 2 })
      }).then(res => res.json())
    );
  }
  const results = await Promise.all(requests);
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;
  console.log(`Kết quả: ${successCount} người THÀNH CÔNG | ${failCount} người BỊ TỪ CHỐI (Hết chỗ)`);
}

runConcurrencyTest();