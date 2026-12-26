# starter（ひな形）

0節「短く進める」で使うひな形です。第10部の完成例（[../solutions/](../solutions/)）を自分のリポジトリにコピーした上に、[files/](files/) の中身を上書きでコピーします。`files/` には、自分で書く4つの所だけを空にしたファイルが入っています。

| ファイル | 空にした所 |
| --- | --- |
| [files/src/services/auth.ts](files/src/services/auth.ts) | ① `login`、② `register` |
| [files/src/routes/auth.ts](files/src/routes/auth.ts) | ③ `POST /login` のハンドラ |
| [files/src/middleware/require-user.ts](files/src/middleware/require-user.ts) | ④ `requireUser` が返す関数の中 |
| `files/` の中の `README.md` | 完成例と同じもの（フォルダの説明）。上書きでコピーしても、完成例の説明が残るようにするためのものです。中のリンクは、コピーした先（自分のリポジトリ）で開く前提なので、`files/` の中では切れて見えます |

空にした所には、`// ここを書く（短く進める ①…）` と `throw new Error('まだ書いていません')` だけが書いてあります。画面（`web/`）は、完成例のまま使います。使い方は [../README.md](../README.md) の0節です。
