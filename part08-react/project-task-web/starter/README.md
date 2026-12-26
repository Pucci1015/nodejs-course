# starter（ひな形）

0節「短く進める」で使うひな形です。画面の完成例（[../solutions/](../solutions/)）を `~/dev/task-api/web` にコピーした上に、[files/](files/) の中身を上書きでコピーします。`files/` には、自分で書く3つの部品だけを空にしたファイルが入っています。

| ファイル | 空にした部品 |
| --- | --- |
| [files/src/components/TaskItem.tsx](files/src/components/TaskItem.tsx) | ① `TaskItem`（一覧の1行） |
| [files/src/pages/TaskListPage.tsx](files/src/pages/TaskListPage.tsx) | ② `TaskListPage`（一覧のページ） |
| [files/src/pages/NewTaskPage.tsx](files/src/pages/NewTaskPage.tsx) | ③ `NewTaskPage`（新しいタスクのページ） |
| `files/` の中の `README.md` | 完成例と同じもの（フォルダの説明）。上書きでコピーしても、完成例の説明が残るようにするためのものです。中のリンクは、コピーした先（自分のリポジトリ）で開く前提なので、`files/` の中では切れて見えます |

空にした部品には、`// ここを書く（短く進める ①…）` と `throw new Error('まだ書いていません')` だけが書いてあります。使い方は [../README.md](../README.md) の0節です。
