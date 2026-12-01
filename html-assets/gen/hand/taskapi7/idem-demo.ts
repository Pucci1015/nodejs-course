
// ---- ここから下は、ページで試すために足したもの（完成例の types.ts には無い） ----
// 3.5節: 判別できるユニオンにすると、status を確かめた後でだけ response が使える
function replay(prev: IdempotencyRecord): string {
  if (prev.status === 'running') return '409 同じリクエストを処理中です';
  return `${prev.response.status} を送り直す`; // ここでは prev は 'done' のほう
}
console.log(replay({ fingerprint: 'a', status: 'running' }));
console.log(replay({ fingerprint: 'a', status: 'done', response: { status: 201, headers: {}, body: { id: 1 } } }));

// 3.4節（pg-tasks.ts の表）: Sort に無い並べ方を足したり、1つ消したりすると、satisfies でエラーになる（下の // を外して「tsc で確かめる」）
const SORT_SQL = {
  createdAt: ['created_at', false],
  '-createdAt': ['created_at', true],
  dueDate: ['due_date', false],
  '-dueDate': ['due_date', true],
  title: ['title COLLATE "C"', false],
  '-title': ['title COLLATE "C"', true],
  // priority: ['priority', false],
} as const satisfies Record<Sort, readonly [string, boolean]>;
console.log(Object.keys(SORT_SQL).length, '通りの並べ方');
