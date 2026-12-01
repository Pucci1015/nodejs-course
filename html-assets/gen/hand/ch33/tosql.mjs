// データベースにつながない db（drizzle.mock()）で、クエリを組み立てて toSQL() で見る
const db = drizzle.mock({ schema });
const show = (label, query) => console.log(label, query.toSQL());

// 4.2節: 締め切りのある、終わっていないタスク
show('1.', db.select({ title: tasks.title, dueDate: tasks.dueDate })
  .from(tasks)
  .where(and(ne(tasks.status, 'done'), isNotNull(tasks.dueDate)))
  .orderBy(asc(tasks.dueDate)));

// 4.2節: version を確かめて変える
show('2.', db.update(tasks)
  .set({ title: '図書館に本を返す', version: sql`${tasks.version} + 1` })
  .where(and(eq(tasks.id, 2), eq(tasks.version, 1)))
  .returning({ id: tasks.id, version: tasks.version }));

// 4.2節の注意: 無い列の名前（titel）は黙って捨てられる
show('3.', db.update(tasks).set({ titel: 'x', version: 2 }).where(eq(tasks.id, 2)));

// 4.2節の注意: and() に条件が1つも無いと undefined。where(undefined) は WHERE なし
const filters = [];
show('4.', db.delete(tasks).where(and(...filters)));

// 5節: db.query の with は、つながった表も 1 つの SQL で読む
show('5.', db.query.tasks.findMany({ columns: { title: true }, with: { taskTags: { with: { tag: true } } } }));
