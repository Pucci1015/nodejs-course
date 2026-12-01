// 第46章 2節: サーバの入り口と同じく、データから HTML の文字を作って見る（ページで動かす用）
import { renderToString } from 'react-dom/server';
import { App, titleOf } from './App.tsx';
import { matchRoute, type PageData, type Task } from './data.ts';

const tasks: Task[] = [
  { id: 1, title: '牛乳を買う', status: 'todo', dueDate: '2026-12-12' },
  { id: 2, title: '<p> タグの書き方を調べる', status: 'done', dueDate: null },
];

for (const pathname of ['/', '/tasks/2', '/tasks/9']) {
  const route = matchRoute(pathname);
  const task = route.name === 'task' ? (tasks.find((t) => t.id === route.id) ?? null) : null;
  const data: PageData = { route, tasks, task, renderedAt: '2026-12-10T09:00:00.000Z' };
  const notFound = route.name === 'not-found' || (route.name === 'task' && task === null);
  console.log(`GET ${pathname} → ${notFound ? 404 : 200}  題名: ${titleOf(data)}`);
  console.log(renderToString(<App data={data} />));
}
