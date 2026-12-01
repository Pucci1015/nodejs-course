// 第67章 6.2節: 予約の時刻の決まりを、いろいろな時刻で確かめる（ページで動かす用）
import { checkBookingTime, canCancel } from './booking-rules.ts';
import { tokyoParts } from './time.ts';

// 「今」は 2026-12-10 の 9:10（日本）。テストと同じ
const NOW = new Date('2026-12-10T09:10:00+09:00');
const at = (s: string) => new Date(`${s}:00+09:00`);

console.log(tokyoParts(new Date('2026-12-10T15:00:00Z'))); // UTC の 15:00 は、日本の次の日の 0:00

const cases = [
  ['30 分', '2026-12-10T10:00', '2026-12-10T10:30'],
  ['21:00 まで', '2026-12-10T20:30', '2026-12-10T21:00'],
  ['21:30 まで', '2026-12-10T20:30', '2026-12-10T21:30'],
  [':15 始まり', '2026-12-10T10:15', '2026-12-10T11:00'],
  ['3 時間 30 分', '2026-12-10T10:00', '2026-12-10T13:30'],
  ['日をまたぐ', '2026-12-10T23:30', '2026-12-11T00:30'],
  ['過ぎた時刻', '2026-12-10T09:00', '2026-12-10T09:30'],
  ['61 日先', '2027-02-09T10:00', '2027-02-09T11:00'],
] as const;
for (const [name, s, e] of cases) {
  const issues = checkBookingTime(at(s), at(e), NOW);
  console.log(name, issues.length === 0 ? 'よい' : issues.map((i) => `${i.field}: ${i.message}`));
}

const booking = { userId: 1, startsAt: at('2026-12-10T10:00'), canceledAt: null };
console.log(canCancel(booking, { id: 2, role: 'member' }, NOW), canCancel(booking, { id: 2, role: 'admin' }, NOW));
