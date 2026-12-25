# starter（ひな形）

0節「短く進める」で使うひな形です。完成例（[../solutions/](../solutions/)）を `~/dev/task-api/next` にコピーした上に、[files/](files/) の中身を上書きでコピーします。`files/` には、自分で書く所だけを空にしたファイルが入っています。

| ファイル | 空にした所 |
| --- | --- |
| `files/app/tasks/[id]/page.tsx` | ①-1 `loadTask`、①-2 `TaskPage`（1つのタスクのページ） |
| [files/app/tasks/actions.ts](files/app/tasks/actions.ts) | ② `createTaskAction`、③ `deleteTaskAction` |
| `files/` の中の `README.md` | 完成例と同じもの（フォルダの説明）。上書きでコピーしても、完成例の説明が残るようにするためのものです。中のリンクは、コピーした先（自分のリポジトリ）で開く前提なので、`files/` の中では切れて見えます |

空にした所には、`// ここを書く（短く進める ①…）` と `throw new Error('まだ書いていません')` だけが書いてあります。使い方は [../README.md](../README.md) の0節です。
