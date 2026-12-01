// 成果物 3.4節: Next.js の searchParams（文字・文字の配列・無し）から条件を読み、URL に戻す（ページで動かす用）
import { parseFilters, toSearchParams } from './filters.ts';

// Next.js が page の searchParams に入れる形（/tasks?… を開いたとき）
const examples = [
  {}, // /tasks
  { status: 'todo,doing' }, // 第8部の形
  { status: ['todo', 'doing'] }, // チェックボックスのフォームを GET で送った形
  { status: ['done', 'xyz'], sort: 'title', q: '牛乳' },
  { sort: ['-createdAt', 'title'], cursor: 'abc' },
];

for (const params of examples) {
  const filters = parseFilters(params);
  console.log(params, '→', filters, '→', `?${toSearchParams(filters).toString()}`);
}
