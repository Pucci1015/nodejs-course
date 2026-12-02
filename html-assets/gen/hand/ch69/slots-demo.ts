// 第69章 3.1節: 1日の枠と、予約で埋まった枠を確かめる（ページで動かす用）
import { markBusy, slotsOfDay } from './slots.ts';

const slots = slotsOfDay('2026-12-10');
console.log(slots.length, slots[0]?.label, slots[0]?.start.toISOString(), slots.at(-1)?.label);

// API の応答と同じ形（時刻は ISO 8601 の文字列）
const bookings = [
  { id: 1, title: '朝会', startsAt: '2026-12-10T00:00:00.000Z', endsAt: '2026-12-10T01:00:00.000Z' }, // 9:00〜10:00
  { id: 2, title: '設計の相談', startsAt: '2026-12-10T05:30:00.000Z', endsAt: '2026-12-10T07:00:00.000Z' }, // 14:30〜16:00
];
const busy = markBusy(slots, bookings);
for (const [i, slot] of slots.entries()) {
  const b = busy[i];
  if (slot.label >= '08:30' && slot.label < '16:30') console.log(slot.label, b ? `${b.title}（${b.id}）` : '空き');
}
