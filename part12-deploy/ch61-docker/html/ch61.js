/* 第61章の HTML 版だけで使うもの: ターミナルの再生の中身（SIMS）、用語集（GLOSSARY）、図と実験室の動き。
   html-assets/gen/ のスクリプトが hand/ch61/（glossary.txt・lab.js）から作ったもの。直すときは、そちらを直して作り直す。
   共通の動き（コードの色付け・再生・ステップの図・用語の説明・タブ・並べて見る）は ../../../html-assets/course.js */
(() => {
'use strict';
const { $, $$, esc, wait, reduceMotion } = Course;

/* ------------------------------------------------------------ ターミナルの再生の中身 */
const AUTO_SIMS = {"te-s2-1-1": {"label": "2.1節 node src/server.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node src/server.ts"], [0, "w", 250], [0, "o", "pid 52310: http://127.0.0.1:9817/ で待っています"]]},
  "te-s2-2-1": {"label": "2.2節 docker build -t ch61-app:v1 .", "panes": ["ターミナル"], "steps": [[0, "$", "docker build -t ch61-app:v1 ."], [0, "w", 250], [0, "o", "[+] Building 12.0s (9/9) FINISHED"], [0, "o", " => [internal] load build definition from Dockerfile"], [0, "o", " => [internal] load metadata for docker.io/library/node:24-bookworm-slim"], [0, "o", " => [internal] load .dockerignore"], [0, "o", " => [internal] load build context"], [0, "o", " => => transferring context: 37.59MB"], [0, "o", " => [1/4] FROM docker.io/library/node:24-bookworm-slim@sha256:…"], [0, "o", " => [2/4] WORKDIR /app"], [0, "o", " => [3/4] COPY . ."], [0, "o", " => [4/4] RUN npm ci"], [0, "o", " => exporting to image"], [0, "o", " => => naming to docker.io/library/ch61-app:v1"]]},
  "te-s2-3-1": {"label": "2.3節 docker run --rm -p 127.0.0.1:9817:9817 ch61-app:v1", "panes": ["ターミナル"], "steps": [[0, "$", "docker run --rm -p 127.0.0.1:9817:9817 ch61-app:v1"], [0, "w", 250], [0, "o", "pid 1: http://127.0.0.1:9817/ で待っています"]]},
  "te-s2-3-2": {"label": "2.3節 curl http://127.0.0.1:9817/", "panes": ["ターミナル"], "steps": [[0, "$", "curl http://127.0.0.1:9817/"], [0, "w", 250], [0, "o", "curl: (56) Recv failure: Connection reset by peer"]]},
  "te-s2-3-3": {"label": "2.3節 docker run --rm -p 127.0.0.1:9817:9817 -e HOST=0.0.0.0 ch61-app:v1", "panes": ["ターミナル"], "steps": [[0, "$", "docker run --rm -p 127.0.0.1:9817:9817 -e HOST=0.0.0.0 ch61-app:v1"], [0, "w", 250], [0, "o", "pid 1: http://0.0.0.0:9817/ で待っています"]]},
  "te-s2-3-4": {"label": "2.3節 curl http://127.0.0.1:9817/", "panes": ["ターミナル"], "steps": [[0, "$", "curl http://127.0.0.1:9817/"], [0, "w", 250], [0, "o", "{\"message\":\"こんにちは、コンテナから\",\"version\":\"dev\",\"node\":\"v24.22.3\",\"arch\":\"x64\",\"hostname\":\"1823867d33c0\",\"user\":\"root\",\"pid\":1,\"env\":\"(なし)\"}"]]},
  "te-s3-1-1": {"label": "3.1節 docker build --progress=plain -t ch61-app:v1 .", "panes": ["ターミナル"], "steps": [[0, "$", "docker build --progress=plain -t ch61-app:v1 ."], [0, "w", 250], [0, "o", "…"], [0, "o", "#6 [2/4] WORKDIR /app"], [0, "o", "#6 CACHED"], [0, "o", "#7 [3/4] COPY . ."], [0, "o", "#7 DONE 0.1s"], [0, "o", "#8 [4/4] RUN npm ci"], [0, "o", "#8 DONE 1.7s"], [0, "o", "…"]]},
  "te-s3-1-2": {"label": "3.1節 docker build -t ch61-app:v2 .", "panes": ["ターミナル"], "steps": [[0, "$", "docker build -t ch61-app:v2 ."], [0, "w", 250], [0, "$", "echo '// もう1行' >> src/server.ts"], [0, "w", 250], [0, "$", "docker build --progress=plain -t ch61-app:v2 ."], [0, "w", 250], [0, "o", "…"], [0, "o", "#6 [2/5] WORKDIR /app"], [0, "o", "#6 CACHED"], [0, "o", "#7 [3/5] COPY package.json package-lock.json ./"], [0, "o", "#7 CACHED"], [0, "o", "#8 [4/5] RUN npm ci"], [0, "o", "#8 CACHED"], [0, "o", "#9 [5/5] COPY src ./src"], [0, "o", "#9 DONE 0.1s"], [0, "o", "…"]]},
  "te-s4-1-1": {"label": "4.1節 docker build -t ch61-app:v3 .", "panes": ["ターミナル"], "steps": [[0, "$", "docker build -t ch61-app:v3 ."], [0, "w", 250], [0, "$", "docker image ls ch61-app"], [0, "w", 250], [0, "o", "IMAGE         ID             DISK USAGE   CONTENT SIZE   EXTRA"], [0, "o", "ch61-app:v1   fd4afd99ffd1        387MB         93.6MB"], [0, "o", "ch61-app:v2   10a82107a08c        387MB         93.6MB"], [0, "o", "ch61-app:v3   2d3d4228a0e0        337MB           82MB"]]},
  "te-s5-1-1": {"label": "5.1節 docker build -f ../samples/steps/Dockerfile.shell -t ch61-app:shell .", "panes": ["ターミナル"], "steps": [[0, "$", "docker build -f ../samples/steps/Dockerfile.shell -t ch61-app:shell ."], [0, "w", 250], [0, "$", "docker run -d --name s-shell ch61-app:shell"], [0, "w", 250], [0, "$", "docker top s-shell -o pid,args"], [0, "w", 250], [0, "o", "PID                 COMMAND"], [0, "o", "3500                /bin/sh -c node src/server.ts"], [0, "o", "3516                node src/server.ts"], [0, "$", "time docker stop s-shell"], [0, "w", 250], [0, "o", "s-shell"], [0, "o", "docker stop s-shell  0.01s user 0.02s system 0% cpu 10.177 total"], [0, "$", "docker inspect s-shell --format '{{.State.ExitCode}}'"], [0, "w", 250], [0, "o", "137"]]},
  "te-s5-2-1": {"label": "5.2節 docker run -d --name p1 node:24-bookworm-slim node -e \"require('http').createServer().listen(9000)\"", "panes": ["ターミナル"], "steps": [[0, "$", "docker run -d --name p1 node:24-bookworm-slim node -e \"require('http').createServer().listen(9000)\""], [0, "w", 250], [0, "$", "time docker stop p1"], [0, "w", 250], [0, "o", "p1"], [0, "o", "docker stop p1  0.01s user 0.02s system 0% cpu 10.156 total"], [0, "$", "docker rm p1"], [0, "w", 250], [0, "$", "docker run -d --init --name p1 node:24-bookworm-slim node -e \"require('http').createServer().listen(9000)\""], [0, "w", 250], [0, "$", "time docker stop p1"], [0, "w", 250], [0, "o", "p1"], [0, "o", "docker stop p1  0.02s user 0.01s system 19% cpu 0.156 total"], [0, "$", "docker rm p1"], [0, "w", 250]]},
  "te-s6-1-1": {"label": "6.1節 docker run -d --name h3 -p 127.0.0.1:9817:9817 ch61-app:v3", "panes": ["ターミナル"], "steps": [[0, "$", "docker run -d --name h3 -p 127.0.0.1:9817:9817 ch61-app:v3"], [0, "w", 250], [0, "$", "docker ps --format '{{.Names}} {{.Status}}'"], [0, "w", 250], [0, "o", "h3 Up 1 second (health: starting)"], [0, "$", "docker ps --format '{{.Names}} {{.Status}}'"], [0, "w", 250], [0, "o", "h3 Up 7 seconds (healthy)"], [0, "$", "curl http://127.0.0.1:9817/"], [0, "w", 250], [0, "o", "{\"message\":\"こんにちは、コンテナから\",\"version\":\"dev\",\"node\":\"v24.22.3\",\"arch\":\"x64\",\"hostname\":\"57bb780c52fe\",\"user\":\"node\",\"pid\":1,\"env\":\"production\"}"], [0, "$", "docker exec h3 whoami"], [0, "w", 250], [0, "o", "node"], [0, "$", "docker exec h3 ls"], [0, "w", 250], [0, "o", "node_modules"], [0, "o", "package.json"], [0, "o", "src"], [0, "$", "docker stop h3 && docker rm h3"], [0, "w", 250]]},
  "te-s7-1-1": {"label": "7.1節 docker build -f ../samples/steps/Dockerfile.secret --build-arg NPM_TOKEN=dev-only-npm-token-123 -t ch61-secret .", "panes": ["ターミナル"], "steps": [[0, "$", "docker build -f ../samples/steps/Dockerfile.secret --build-arg NPM_TOKEN=dev-only-npm-token-123 -t ch61-secret ."], [0, "w", 250], [0, "$", "docker image inspect ch61-secret --format '{{json .Config.Env}}'"], [0, "w", 250], [0, "o", "[\"PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\",\"NODE_VERSION=24.22.3\",\"YARN_VERSION=1.22.22\",\"SESSION_SECRET=dev-only-session-secret-baked-into-image\"]"], [0, "$", "docker history --no-trunc --format '{{.CreatedBy}}' ch61-secret"], [0, "w", 250], [0, "o", "CMD [\"node\" \"-e\" \"console.log('動きました')\"]"], [0, "o", "RUN |1 NPM_TOKEN=dev-only-npm-token-123 /bin/sh -c echo \"token の長さ: ${#NPM_TOKEN}\" # buildkit"], [0, "o", "ENV SESSION_SECRET=dev-only-session-secret-baked-into-image"], [0, "o", "ARG NPM_TOKEN=dev-only-npm-token-123"], [0, "o", "…"]]},
  "te-s8-1": {"label": "8節 docker image inspect ch61-app:v3 --format '{{.Os}}/{{.Architecture}}'", "panes": ["ターミナル"], "steps": [[0, "$", "docker image inspect ch61-app:v3 --format '{{.Os}}/{{.Architecture}}'"], [0, "w", 250], [0, "o", "linux/amd64"]]},
  "te-s9-1-1": {"label": "9.1節 cd ~/dev/part12/ch61-docker", "panes": ["ターミナル"], "steps": [[0, "$", "cd ~/dev/part12/ch61-docker"], [0, "w", 250], [0, "$", "docker compose up -d --build --wait"], [0, "w", 250], [0, "o", "…"], [0, "o", " ✔ Container ch61-db-1   Healthy"], [0, "o", " ✔ Container ch61-app-1  Healthy"], [0, "$", "docker compose ps --format '{{.Service}} {{.Status}}'"], [0, "w", 250], [0, "o", "app Up 5 seconds (healthy)"], [0, "o", "db Up 8 seconds (healthy)"], [0, "$", "curl http://127.0.0.1:9817/readyz"], [0, "w", 250], [0, "o", "{\"status\":\"ok\",\"db\":\"ok\"}"]]},
  "te-s9-2-1": {"label": "9.2節 docker compose stop db", "panes": ["ターミナル"], "steps": [[0, "$", "docker compose stop db"], [0, "w", 250], [0, "$", "curl -i http://127.0.0.1:9817/readyz"], [0, "w", 250], [0, "o", "HTTP/1.1 503 Service Unavailable"], [0, "o", "…"], [0, "o", "{\"status\":\"error\",\"db\":\"error\"}"], [0, "$", "docker compose logs app --no-log-prefix | tail -1"], [0, "w", 250], [0, "o", "readyz: db: getaddrinfo ENOTFOUND db"], [0, "$", "docker compose start db"], [0, "w", 250], [0, "$", "curl http://127.0.0.1:9817/readyz"], [0, "w", 250], [0, "o", "{\"status\":\"ok\",\"db\":\"ok\"}"], [0, "$", "docker compose down"], [0, "w", 250]]},
  "ex-ex6-1": {"label": "問題6 node lint-dockerfile.ts broken/Dockerfile", "panes": ["ターミナル"], "steps": [[0, "$", "node lint-dockerfile.ts broken/Dockerfile"], [0, "w", 250], [0, "o", "broken/Dockerfile:2: FROM のイメージに版（タグ）を付けてください"], [0, "o", "broken/Dockerfile:2: 最後の段階に USER がありません（root で動きます）"], [0, "o", "broken/Dockerfile:5: package.json だけを先にコピーしてから npm ci してください（キャッシュが効きません）"], [0, "o", "broken/Dockerfile:5: npm install ではなく npm ci を使ってください"], [0, "o", "broken/Dockerfile:7: CMD は [\"node\", \"…\"] の形（exec の形）で書いてください"]]},
  "ex-ex8-1": {"label": "問題8 node --test app-image.test.ts", "panes": ["ターミナル"], "steps": [[0, "$", "node --test app-image.test.ts"], [0, "w", 250], [0, "n", "書く前は 7 個が失敗"], [0, "$", "DOCKER=1 node --test app-image.test.ts"], [0, "w", 250], [0, "n", "本当に build する。--build-arg APP_VERSION=1.2.3 で、/ が版を返すか、"], [0, "o", "                                          # TypeScript が入っていないか、healthy になるか、型のエラーで build が失敗するか"], [0, "$", "MODULE=../solutions/app/Dockerfile node --test app-image.test.ts"], [0, "w", 250]]}};
const SIMS = { ...AUTO_SIMS };

/* ------------------------------------------------------------ 用語集（本文の順） */
const GLOSSARY = [
  {"id": "image", "term": "イメージ", "en": "image", "match": ["イメージ"], "ref": "#s1", "refLabel": "1節", "short": "アプリを動かすのに要るもの（OS の小さな部分・Node.js・パッケージ・コード）を固めたもの。変わらない。 |"},
  {"id": "container", "term": "コンテナ", "en": "container", "match": ["コンテナ"], "ref": "#s1", "refLabel": "1節", "short": "イメージから起動した、動いているもの。1つのイメージから、いくつでも起動できる。 |"},
  {"id": "dockerfile", "term": "Dockerfile", "match": ["Dockerfile"], "mark": false, "ref": "#s1", "refLabel": "1節", "short": "イメージの作り方を書いたテキスト。 |"},
  {"id": "layer", "term": "レイヤー", "en": "layer", "match": ["レイヤー"], "ref": "#s1", "refLabel": "1節", "short": "Dockerfile の命令ごとにできる、ファイルの差分。積み重ねて1つのイメージになる。 |"},
  {"id": "registry", "term": "レジストリ", "en": "registry", "match": ["レジストリ"], "ref": "#s1", "refLabel": "1節", "short": "イメージを置いておく場所（Docker Hub など）。 |"},
  {"id": "vm", "term": "仮想マシン", "en": "virtual machine", "match": ["仮想マシン"], "ref": "#s1", "refLabel": "1節", "short": "PC の中にもう1台の PC を作るもの。コンテナと違い、OS の中心（カーネル）も別に動かす。 |"},
  {"id": "context", "term": "ビルドコンテキスト", "en": "build context", "match": ["ビルドコンテキスト"], "ref": "#s2-2", "refLabel": "2.2節", "short": "docker build に渡したフォルダ。COPY はこの中からしかコピーできない。 |"},
  {"id": "tag", "term": "タグ", "en": "tag", "match": ["タグ"], "ref": "#s2-2", "refLabel": "2.2節", "short": "イメージに付ける版の名札（ch61-app:v1 の v1）。 |"},
  {"id": "pid1", "term": "PID 1", "match": ["PID 1"], "ref": "#s2-3", "refLabel": "2.3節", "short": "コンテナの中で最初に動くプロセス。SIGTERM の扱いが特別。 |"},
  {"id": "multistage", "term": "マルチステージ", "en": "multi-stage build", "match": ["マルチステージ"], "ref": "#s4", "refLabel": "4節", "short": "1つの Dockerfile で、作る段階と動かす段階を分け、要るものだけを最後のイメージに残す build。 |"},
  {"id": "sigkill", "term": "SIGKILL", "match": ["SIGKILL"], "ref": "#s5-1", "refLabel": "5.1節", "short": "プロセスを、片付けさせずにすぐ殺す合図。終了コードは 137（128 + 9）。 |"},
  {"id": "init", "term": "--init", "match": ["--init"], "ref": "#s5-2", "refLabel": "5.2節", "short": "小さな見張り役（tini）を PID 1 にして、合図を子に伝えさせる docker run のオプション。 |"},
  {"id": "arch", "term": "CPU の種類", "en": "architecture", "match": ["CPU の種類"], "ref": "#s8", "refLabel": "8節", "short": "arm64（Apple Silicon）や amd64（多くのサーバ）。イメージは CPU の種類ごとに作る。 |"},
  {"id": "addon", "term": "ネイティブアドオン", "en": "native addon", "match": ["ネイティブアドオン"], "ref": "#s8", "refLabel": "8節", "short": "C や C++ で書かれ、CPU の種類ごとにビルドされる npm のパッケージの部品。 |"},
  {"id": "compose", "term": "Compose", "en": "Docker Compose", "match": ["Compose"], "mark": false, "ref": "#s9", "refLabel": "9節", "short": "いくつものコンテナを、compose.yaml に書いてまとめて動かす道具。 |"}
];

Course.init({ key: 'ch61', sims: SIMS, glossary: GLOSSARY });


/* ------------------------------------------------------------ 図と実験室 */
/* 3節 レイヤーとキャッシュ: 命令ごとに材料が変わったかを調べ、変わった所から下を作り直す */
(() => {
  const root = $('#layer-lab');
  if (!root) return;
  // [命令, 材料にするファイル（src・pkg）。null は材料がファイルでない命令]
  const FILES = {
    v1: [['FROM node:24-bookworm-slim', null], ['WORKDIR /app', null], ['COPY . .', ['src', 'pkg']], ['RUN npm ci', null], ['CMD ["node", "src/server.ts"]', null]],
    v2: [['FROM node:24-bookworm-slim', null], ['WORKDIR /app', null], ['COPY package.json package-lock.json ./', ['pkg']], ['RUN npm ci', null], ['COPY src ./src', ['src']], ['CMD ["node", "src/server.ts"]', null]],
  };
  function show() {
    const df = FILES[$('#layer-df', root).value];
    const change = $('#layer-change', root).value;
    let dirty = false;
    const lines = [];
    // FROM はイメージを取ってくるだけで、手順の番号 [1/N] から数える。CMD はレイヤーを作らない
    const steps = df.filter(([cmd]) => !cmd.startsWith('CMD'));
    steps.forEach(([cmd, inputs], i) => {
      if (inputs && inputs.includes(change)) dirty = true;
      if (i === 0) return;
      lines.push(`[${i + 1}/${steps.length}] ${cmd}\n    ${dirty ? 'DONE（作り直し）' : 'CACHED'}${dirty && cmd === 'RUN npm ci' ? ' ← パッケージを入れ直す（数秒〜数十秒）' : ''}`);
    });
    lines.push(dirty ? '' : 'すべて使い回したので、build は一瞬で終わります');
    $('#layer-out', root).textContent = lines.join('\n').trim();
  }
  for (const s of $$('select', root)) s.addEventListener('change', show);
  show();
})();
})();
