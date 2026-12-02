/* 第12部の成果物の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/taskdeploy12/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s4-2-1": {"label": "4.2節 docker compose up -d --build --wait", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose up -d --build --wait"], [0, "w", 250], [0, "n", "初めてはイメージを作るので数分かかる"], [0, "$", "docker compose ps --format 'table {{.Service}}\\t{{.Status}}\\t{{.Ports}}'"], [0, "w", 250], [0, "o", "SERVICE   STATUS                    PORTS"], [0, "o", "app       Up 11 seconds (healthy)   127.0.0.1:9803->9490/tcp"], [0, "o", "db        Up 13 seconds (healthy)   5432/tcp"], [0, "o", "mail      Up 13 seconds             127.0.0.1:9802->8025/tcp"], [0, "o", "redis     Up 13 seconds (healthy)   6379/tcp"], [0, "o", "s3        Up 13 seconds             127.0.0.1:9801->9800/tcp"], [0, "o", "worker    Up 5 seconds              9490/tcp"]]},
  "te-s4-2-2": {"label": "4.2節 curl -s http://127.0.0.1:9803/version", "panes": ["ターミナル"], "steps": [[0, "$", "curl -s http://127.0.0.1:9803/version"], [0, "w", 250], [0, "o", "{\"version\":\"compose\"}"], [0, "$", "curl -s http://127.0.0.1:9803/readyz"], [0, "w", 250], [0, "o", "{\"status\":\"ready\",\"checks\":{\"database\":\"ok\",\"redis\":\"ok\",\"storage\":\"ok\"}}"], [0, "$", "curl -sI http://127.0.0.1:9803/ | grep -i cache-control"], [0, "w", 250], [0, "o", "Cache-Control: no-cache"], [0, "$", "curl -sI http://127.0.0.1:9803/assets/index-28m3ToBB.js | grep -i cache-control"], [0, "w", 250], [0, "n", "名前は / の HTML の中から探す"], [0, "o", "Cache-Control: public, max-age=31536000, immutable"], [0, "$", "curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:9803/metrics"], [0, "w", 250], [0, "o", "401"]]},
  "te-s4-2-3": {"label": "4.2節 docker compose logs worker --no-log-prefix | tail -1", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose logs worker --no-log-prefix | tail -1"], [0, "w", 250], [0, "o", "{\"level\":30,…,\"process\":\"worker\",\"job\":\"send-mail\",\"jobId\":\"4\",\"result\":\"sent\",\"msg\":\"仕事が終わりました\"}"]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "workermode", "term": "WORKER_MODE", "match": ["WORKER_MODE"], "ref": "#s2-1", "refLabel": "2.1節", "short": "ワーカーを app の中で動かす（inline）か、別のプロセスにする（separate）かの設定。 |"},
  {"id": "presigned", "term": "署名付き URL", "en": "presigned URL", "match": ["署名付き URL"], "ref": "#s2-1", "refLabel": "2.1節", "short": "署名をクエリに入れた URL。持っている人は、期限まで、その1つの操作だけができる。 |"},
  {"id": "cascade", "term": "ON DELETE CASCADE", "match": ["ON DELETE CASCADE"], "ref": "#s2-3", "refLabel": "2.3節", "short": "外部キーの先の行を消すと、こちらの行も一緒に消える決まり。 |"},
  {"id": "unrecoverable", "term": "UnrecoverableError", "match": ["UnrecoverableError"], "ref": "#s2-4", "refLabel": "2.4節", "short": "BullMQ で、再試行せずにすぐあきらめるときに投げるエラー。 |"},
  {"id": "upsertscheduler", "term": "upsertJobScheduler", "match": ["upsertJobScheduler"], "ref": "#s2-5", "refLabel": "2.5節", "short": "BullMQ で、決まった時刻・間隔の仕事を登録する関数。何回呼んでも1つだけ。 |"},
  {"id": "pubsub", "term": "Pub/Sub", "en": "publish/subscribe", "match": ["Pub/Sub"], "ref": "#s2-6", "refLabel": "2.6節", "short": "1つのチャンネルに流したものを、つないでいる全員が受け取る Redis の仕組み。残らない。 |"},
  {"id": "lasteventid", "term": "Last-Event-ID", "match": ["Last-Event-ID"], "ref": "#s2-6", "refLabel": "2.6節", "short": "SSE でつなぎ直すとき、ブラウザが「ここまで受け取った」と送るヘッダ。 |"},
  {"id": "staticdir", "term": "STATIC_DIR", "match": ["STATIC_DIR"], "ref": "#s2-2", "refLabel": "2.2節", "short": "ビルドした画面（web/dist）を API と同じサーバで配るときの、フォルダの場所。 |"},
  {"id": "staging", "term": "ステージング", "en": "staging", "match": ["ステージング"], "ref": "#s7", "refLabel": "7節", "short": "本番と同じ形で動かす、試すための環境。 |"}
];

Course.init({ key: 'taskdeploy12', sims: SIMS, glossary: GLOSSARY, labels: {"exercises": ["完成例の動かし方", "完成例"], "samples": ["完成例のコード", "コード"]} });


/* ------------------------------------------------------------ 図と実験室 */

})();
