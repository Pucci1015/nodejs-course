# starter（ひな形）

0節「短く進める」で使うひな形です。完成例（[../solutions/](../solutions/)）をコピーした上に、[files/](files/) の中身を上書きでコピーします。`files/` には、自分で書く5つの関数だけを空にしたファイルが入っています。

| ファイル | 空にした関数 |
| --- | --- |
| [files/src/store.mjs](files/src/store.mjs) | ① `ids()`、② `resolve(input)`、③ `create({ title, tags, body })` |
| [files/src/cli.mjs](files/src/cli.mjs) | ④ `run.list`、⑤ `run.search` |
| `files/README.md`・`files/src/README.md` | 完成例と同じもの（フォルダの説明）。上書きでコピーしても、完成例の説明が残るようにするためのものです。中のリンクは、コピーした先（自分のリポジトリ）で開く前提なので、`files/` の中では切れて見えます |

空にした関数には、`// ここを書く（短く進める ①…）` と `throw new Error('まだ書いていません')` だけが書いてあります。使い方は [../README.md](../README.md) の0節です。
