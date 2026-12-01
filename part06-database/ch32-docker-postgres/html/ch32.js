/* 第32章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch32/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s1-2-1": {"label": "1.2節 docker --version", "panes": ["ターミナル"], "steps": [[0, "$", "docker --version"], [0, "w", 250], [0, "o", "Docker version 28.…（版の数字）"], [0, "$", "docker compose version"], [0, "w", 250], [0, "o", "Docker Compose version v2.…（版の数字）"]]},
  "te-s1-3-1": {"label": "1.3節 docker run --rm hello-world", "panes": ["ターミナル"], "steps": [[0, "$", "docker run --rm hello-world"], [0, "w", 250], [0, "o", "Unable to find image 'hello-world:latest' locally"], [0, "o", "latest: Pulling from library/hello-world"], [0, "o", "…"], [0, "o", "Hello from Docker!"], [0, "o", "This message shows that your installation appears to be working correctly."], [0, "o", "…"]]},
  "te-s2-2-1": {"label": "2.2節 docker compose up -d --wait", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose up -d --wait"], [0, "w", 250], [0, "o", "[+] Running 4/4"], [0, "o", " ✔ Network nodejs-course-part06_default       Created"], [0, "o", " ✔ Volume \"nodejs-course-part06_pgdata\"       Created"], [0, "o", " ✔ Container nodejs-course-part06-redis-1     Healthy"], [0, "o", " ✔ Container nodejs-course-part06-postgres-1  Healthy"], [0, "$", "docker compose ps"], [0, "w", 250], [0, "o", "NAME                              IMAGE         …   STATUS                    PORTS"], [0, "o", "nodejs-course-part06-postgres-1   postgres:18   …   Up 10 seconds (healthy)   127.0.0.1:5433->5432/tcp"], [0, "o", "nodejs-course-part06-redis-1      redis:8       …   Up 10 seconds (healthy)   127.0.0.1:6380->6379/tcp"]]},
  "te-s3-1-1": {"label": "3.1節 docker compose exec -T postgres psql -U app -d app < samples/schema.sql", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose exec -T postgres psql -U app -d app < samples/schema.sql"], [0, "w", 250], [0, "o", "NOTICE:  table \"tasks\" does not exist, skipping"], [0, "o", "DROP TABLE"], [0, "o", "CREATE TABLE"], [0, "o", "CREATE INDEX"], [0, "o", "INSERT 0 5"]]},
  "te-s3-1-2": {"label": "3.1節 docker compose exec postgres psql -U app -d app", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose exec postgres psql -U app -d app"], [0, "w", 250], [0, "o", "psql (18.…)"], [0, "o", "Type \"help\" for help."], [0, "o", ""], [0, "o", "app=# \\dt"], [0, "o", "       List of tables"], [0, "o", " Schema | Name  | Type  | Owner"], [0, "o", "--------+-------+-------+-------"], [0, "o", " public | tasks | table | app"], [0, "o", "(1 row)"], [0, "o", ""], [0, "o", "app=# SELECT id, title, status, due_date FROM tasks WHERE status <> 'done';"], [0, "o", " id |      title       | status |  due_date"], [0, "o", "----+------------------+--------+------------"], [0, "o", "  2 | 本を返す         | todo   | 2026-11-12"], [0, "o", "  3 | 部屋の掃除       | doing  | 2026-11-15"], [0, "o", "  4 | Let's ストレッチ | todo   |"], [0, "o", "  5 | 報告書を書く     | todo   | 2026-11-10"], [0, "o", "(4 rows)"], [0, "o", ""], [0, "o", "app=# \\q"]]},
  "te-s4-1-1": {"label": "4.1節 node first-pg.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node first-pg.mjs"], [0, "w", 250], [0, "o", "PostgreSQL 18.…（18 の後ろは、イメージをダウンロードした時期で変わる）"], [0, "o", "todo は 3 件:"], [0, "o", "┌─────────┬────┬────────────────────┬──────────────┐"], [0, "o", "│ (index) │ id │ title              │ due_date     │"], [0, "o", "├─────────┼────┼────────────────────┼──────────────┤"], [0, "o", "│ 0       │ 2  │ '本を返す'         │ '2026-11-12' │"], [0, "o", "│ 1       │ 4  │ \"Let's ストレッチ\" │ null         │"], [0, "o", "│ 2       │ 5  │ '報告書を書く'     │ '2026-11-10' │"], [0, "o", "└─────────┴────┴────────────────────┴──────────────┘"], [0, "o", "足した行: { id: 6, title: '花に水をやる', created_at: 2026-11-11T08:37:26.975Z }"], [0, "o", "消した行の数: 1"]]},
  "te-s4-2-1": {"label": "4.2節 node types.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node types.mjs"], [0, "w", 250], [0, "o", "count_all string  1"], [0, "o", "count_int number  1"], [0, "o", "now       Date    2026-11-11T08:37:37.727Z"], [0, "o", "due       Date    2026-11-11T15:00:00.000Z"], [0, "o", "price     string  12.5"], [0, "o", "flag      boolean true"], [0, "o", "meta      Object  { tags: [ '家' ] }"], [0, "o", "due を JSON にすると: {\"due\":\"2026-11-11T15:00:00.000Z\"}"], [0, "o", "setTypeParser の後の due: 2026-11-12"]]},
  "te-s5-2-1": {"label": "5.2節 node pool.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node pool.mjs"], [0, "w", 250], [0, "o", "送った直後: 接続 3 本（空き 0）、待ち 6"], [0, "o", "9 つ終わるまで 619 ms（3 本で 3 回に分けて動いた）"], [0, "o", "終わった後: 接続 3 本（空き 3）、待ち 0"], [0, "o", "借りた接続: { pid: 3828, app: 'pool-demo' }"], [0, "o", "借りている間: 接続 3 本（空き 2）、待ち 0"], [0, "o", "返した後: 接続 3 本（空き 3）、待ち 0"]]},
  "te-s6-1-1": {"label": "6.1節 node pg-tx.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node pg-tx.mjs"], [0, "w", 250], [0, "o", "OK  alice → bob 30"], [0, "o", "NG  alice → bob 500: new row for relation \"points\" violates check constraint \"points_balance_check\""], [0, "o", "┌─────────┬─────────┬─────────┐"], [0, "o", "│ (index) │ name    │ balance │"], [0, "o", "├─────────┼─────────┼─────────┤"], [0, "o", "│ 0       │ 'alice' │ 70      │"], [0, "o", "│ 1       │ 'bob'   │ 30      │"], [0, "o", "└─────────┴─────────┴─────────┘"]]},
  "te-s6-2-1": {"label": "6.2節 node lock.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node lock.mjs"], [0, "w", 250], [0, "o", "1. 読んでから書く:           2"], [0, "o", "2. n = n + 1:                10"], [0, "o", "3. SELECT … FOR UPDATE:      10"]]},
  "te-s7-1-1": {"label": "7.1節 node errors-try.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node errors-try.mjs"], [0, "w", 250], [0, "o", "409  code=23505  constraint=tasks_open_title  column=undefined"], [0, "o", "     message: duplicate key value violates unique constraint \"tasks_open_title\""], [0, "o", "422  code=23514  constraint=tasks_status_check  column=undefined"], [0, "o", "     message: new row for relation \"tasks\" violates check constraint \"tasks_status_check\""], [0, "o", "422  code=23502  constraint=undefined  column=title"], [0, "o", "     message: null value in column \"title\" of relation \"tasks\" violates not-null constraint"], [0, "o", "422  code=22008  constraint=undefined  column=undefined"], [0, "o", "     message: date/time field value out of range: \"2026-13-45\""]]},
  "te-s8-1-1": {"label": "8.1節 docker compose exec postgres psql -U app -d app -c 'DROP TABLE tasks'", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose exec postgres psql -U app -d app -c 'DROP TABLE tasks'"], [0, "w", 250], [0, "o", "DROP TABLE"], [0, "$", "node migrate.mjs"], [0, "w", 250], [0, "o", "動かしました: 001_create_tasks.sql, 002_open_title_unique.sql, 003_add_completed_at.sql"], [0, "$", "node migrate.mjs"], [0, "w", 250], [0, "o", "もう最新です"]]},
  "te-s8-3-1": {"label": "8.3節 node server.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node server.mjs"], [0, "w", 250], [0, "o", "http://127.0.0.1:9437/api/tasks で待っています（Ctrl+C で止める）"]]},
  "te-s8-3-2": {"label": "8.3節 curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"牛乳を買う\",\"dueDate\":\"2026-11-20\"}' http://127.0.0.1:9437/api/tasks", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"牛乳を買う\",\"dueDate\":\"2026-11-20\"}' http://127.0.0.1:9437/api/tasks"], [0, "w", 250], [0, "o", "{\"id\":1,\"title\":\"牛乳を買う\",\"status\":\"todo\",\"dueDate\":\"2026-11-20\",\"createdAt\":\"2026-11-11T08:39:16.668Z\",…,\"version\":1}"], [0, "$", "curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"牛乳を買う\"}' http://127.0.0.1:9437/api/tasks"], [0, "w", 250], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Conflict\",\"status\":409,\"detail\":\"ほかのデータとぶつかりました（同じ題名の、終わっていないタスクがあります）\"}"], [0, "$", "curl -s -X POST -H 'content-type: application/json' -d '{\"title\":\"x\",\"dueDate\":\"2026-13-45\"}' http://127.0.0.1:9437/api/tasks"], [0, "w", 250], [0, "o", "{\"type\":\"about:blank\",\"title\":\"Unprocessable Entity\",\"status\":422,\"detail\":\"送られた値が決まりに合いません（…、dueDate は YYYY-MM-DD）\"}"], [0, "$", "curl -s -X PATCH -H 'content-type: application/json' -d '{\"version\":1,\"status\":\"done\"}' http://127.0.0.1:9437/api/tasks/1"], [0, "w", 250], [0, "o", "{\"id\":1,\"title\":\"牛乳を買う\",\"status\":\"done\",…,\"completedAt\":\"2026-11-11T08:39:16.713Z\",\"version\":2}"]]},
  "ex-ex1-1": {"label": "問題1 node --test pg-queries.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test pg-queries.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex2-1": {"label": "問題2 node --test comments-sql.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test comments-sql.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex3-1": {"label": "問題3 node --test with-client.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test with-client.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex5-1": {"label": "問題5 node --test task-tags.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test task-tags.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex6-1": {"label": "問題6 node --test job-queue.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test job-queue.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 3"], [0, "o", "ℹ fail 0"]]},
  "ex-ex7-1": {"label": "問題7 node --test pg-problem.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test pg-problem.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]},
  "ex-ex8-1": {"label": "問題8 node --test safe-migrate.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test safe-migrate.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 4"], [0, "o", "ℹ fail 0"]]},
  "ex-ex9-1": {"label": "問題9 node --test buggy-store.test.mjs", "panes": ["ターミナル"], "steps": [[0, "$", "node --test buggy-store.test.mjs"], [0, "w", 250], [0, "o", "ℹ pass 5"], [0, "o", "ℹ fail 0"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "pg", "term": "PostgreSQL", "match": ["PostgreSQL"], "mark": false, "ref": "#s0", "refLabel": "0節", "short": "別のプロセス（サーバ）として動く、リレーショナルデータベース。アプリはネットワークでつなぐ。 |"},
  {"id": "docker", "term": "Docker", "match": ["Docker"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "ソフトを、Mac から切り離した入れ物（コンテナ）の中で動かす道具。 |"},
  {"id": "image", "term": "イメージ", "en": "image", "match": ["イメージ"], "ref": "#s1-1", "refLabel": "1.1節", "short": "ソフトと、それが動くのに要るもの一式をまとめたもの。<code>postgres:18</code> のように「名前:版」で呼ぶ。 |"},
  {"id": "container", "term": "コンテナ", "en": "container", "match": ["コンテナ"], "ref": "#s1-1", "refLabel": "1.1節", "short": "イメージから作って動かしている1つ。消しても、イメージは残る。 |"},
  {"id": "volume", "term": "ボリューム", "en": "volume", "match": ["ボリューム"], "ref": "#s1-1", "refLabel": "1.1節", "short": "コンテナの外に置くデータの置き場所。コンテナを消しても、データが残る。 |"},
  {"id": "vm", "term": "仮想マシン", "en": "virtual machine", "match": ["仮想マシン"], "ref": "#s1-1", "refLabel": "1.1節", "short": "ソフトで作った、もう1台のコンピュータ。Docker Desktop は Mac の中で小さな Linux を動かす。 |"},
  {"id": "compose", "term": "Compose", "en": "Docker Compose", "match": ["Compose"], "ref": "#s2", "refLabel": "2節", "short": "動かすコンテナの組み合わせを <code>compose.yaml</code> に書き、まとめて起動・停止する道具。 |"},
  {"id": "yaml", "term": "YAML", "match": ["YAML"], "ref": "#s2-1", "refLabel": "2.1節", "short": "字下げで入れ子を表す、設定を書くための形式。 |"},
  {"id": "psql", "term": "psql", "match": ["psql"], "ref": "#s3", "refLabel": "3節", "short": "PostgreSQL に SQL を打つための、ターミナルの道具。 |"},
  {"id": "dollar", "term": "$1", "en": "positional parameter", "match": ["$1"], "ref": "#s4-1", "refLabel": "4.1節", "short": "<code>pg</code> のプレースホルダ。値は配列で、<code>$1</code>・<code>$2</code> の順に入る。 |"},
  {"id": "timestamptz", "term": "timestamptz", "en": "timestamp with time zone", "match": ["timestamptz"], "ref": "#s3-1", "refLabel": "3.1節", "short": "タイムゾーンつきの時刻の型。中では UTC で持ち、<code>pg</code> では <code>Date</code> になる。 |"},
  {"id": "pool", "term": "プール", "en": "connection pool", "match": ["プール"], "ref": "#s5", "refLabel": "5節", "short": "接続を何本か作っておき、使い回す仕組み。借りた接続は <code>release()</code> で必ず返す。 |"},
  {"id": "forupdate", "term": "FOR UPDATE", "en": "SELECT … FOR UPDATE", "match": ["FOR UPDATE"], "ref": "#s6-2", "refLabel": "6.2節", "short": "読むときに行をロックする。ほかの接続は、COMMIT まで待たされる。 |"},
  {"id": "skiplocked", "term": "SKIP LOCKED", "match": ["SKIP LOCKED"], "ref": "#s6-2", "refLabel": "6.2節", "short": "ロックされている行を待たずに飛ばす。作業者が仕事を1つずつ取るときに使う。 |"},
  {"id": "sqlstate", "term": "SQLSTATE", "match": ["SQLSTATE"], "ref": "#s7-1", "refLabel": "7.1節", "short": "PostgreSQL のエラーの、5文字のエラーコード。<code>23505</code> は UNIQUE、<code>23514</code> は CHECK。 |"}
];

Course.init({ key: 'ch32', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 5.2節 プールの模型: max 本の接続で、0.2 秒の SQL を順に片付ける */
(() => {
  const root = $('#pool-lab');
  if (!root) return;
  const SQL_MS = 200;
  function run() {
    const n = Math.max(1, Math.min(30, Number($('#pool-n', root).value) || 1));
    const max = Math.max(1, Math.min(10, Number($('#pool-max', root).value) || 1));
    // 空いた接続に、送った順に割り当てる
    const free = Array.from({ length: max }, () => 0);
    const jobs = [];
    for (let i = 0; i < n; i++) {
      let c = 0;
      for (let k = 1; k < max; k++) if (free[k] < free[c]) c = k;
      const start = free[c];
      free[c] = start + SQL_MS;
      jobs.push({ i, c, start });
    }
    const total = Math.max(...jobs.map((j) => j.start + SQL_MS));
    const used = Math.min(n, max);
    const waiting = Math.max(0, n - max);
    $('#pool-out', root).innerHTML =
      `送った直後: 接続 ${used} 本（空き 0）、待ち ${waiting}<br>` +
      `${n} つ終わるまで約 ${total} ms（${used} 本で ${Math.ceil(n / max)} 回に分けて動いた）<br>` +
      `終わった後: 接続 ${used} 本（空き ${used}）、待ち 0`;
    const bars = $('#pool-bars', root);
    bars.innerHTML = '';
    for (let c = 0; c < used; c++) {
      const row = document.createElement('div');
      row.className = 'pool-row';
      row.innerHTML = `<span class="pool-name">接続 ${c + 1}</span><span class="pool-track"></span>`;
      const track = row.lastElementChild;
      for (const j of jobs.filter((x) => x.c === c)) {
        const b = document.createElement('span');
        b.className = 'pool-job';
        b.style.left = `${(j.start / total) * 100}%`;
        b.style.width = `${(SQL_MS / total) * 100}%`;
        b.textContent = String(j.i);
        b.title = `SQL ${j.i}: ${j.start}〜${j.start + SQL_MS} ms`;
        track.append(b);
      }
      bars.append(row);
    }
  }
  $('#pool-run', root).addEventListener('click', run);
  run();
})();
})();
