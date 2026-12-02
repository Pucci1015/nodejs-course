// 第44章 4.2節: URL の検索パラメータと条件の行き来を確かめる（ページで動かす用）
import { parseFilters, toSearchParams } from './filters.ts';

// 利用者がアドレスバーに書いた、いろいろな URL のクエリ
const urls = ['', 'status=done', 'status=xyz&sort=title', 'sort=toString&q=牛乳', 'status=all&sort=dueDate'];

for (const qs of urls) {
  const filters = parseFilters(new URLSearchParams(qs));
  console.log(`?${qs}`, '→', filters, '→', `?${toSearchParams(filters).toString()}`);
}
