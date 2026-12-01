
// ↓ ページで試すために足した行（完成例のファイルには無い）
for (const next of ['/tasks/1', '/?status=done', null, 'tasks/1', 'https://example.com/', '//example.com', '/\\example.com']) {
  console.log(JSON.stringify(next), '→', safeNext(next));
}
