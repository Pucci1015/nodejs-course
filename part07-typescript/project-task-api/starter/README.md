# starter（ひな形）

0節「短く進める」で使うひな形です。第7部の完成例（[../solutions/](../solutions/)）を自分のリポジトリにコピーした上に、[files/](files/) の中身を上書きでコピーします。`files/` には、自分で書く型だけを外したファイルが入っています。

| ファイル | 外した所 |
| --- | --- |
| [files/src/types.ts](files/src/types.ts) | ① `Task`・`TaskFields`・`interface TaskRepo`（`// ここを書く（短く進める ①-1〜3）`） |
| [files/src/services/tasks.ts](files/src/services/tasks.ts) | ② 関数の引数と変数の型（10か所）。型を外しただけで、動きは完成例と同じ |
| `files/` の中の `README.md` | 完成例と同じもの（フォルダの説明）。上書きでコピーしても、完成例の説明が残るようにするためのものです。中のリンクは、コピーした先（自分のリポジトリ）で開く前提なので、`files/` の中では切れて見えます |

型を外しても、`node` は型を取り除いて動かすので、テストは通ります。`npx tsc` のエラーを 0 にするのが目標です。使い方は [../README.md](../README.md) の0節です。
