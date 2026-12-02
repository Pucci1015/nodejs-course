
// ↓ ページで試すために足した行（完成例のファイルには無い）
const now = new Date('2026-12-09T15:30:00Z'); // UTC では 9日、日本では 10日の 0:30
console.log(todayIn('Asia/Tokyo', now), todayIn('UTC', now));
const today = todayIn('Asia/Tokyo', now);
for (const due of [null, '2026-12-10', '2026-12-11', '2026-12-20', '2026-12-07']) {
  console.log(due, dueInfo(due, today));
}
console.log(formatDateTime('2026-12-09T15:30:00.000Z'));
