# starter（ひな形）

0節「短く進める」で使うひな形です。第12部の完成例（[../solutions/](../solutions/)）を自分のリポジトリにコピーした上に、[files/](files/) の中身を上書きでコピーします。`files/` には、自分で書く4つのルートの中身だけを空にしたファイルが入っています。

| ファイル | 空にしたところ |
| --- | --- |
| [files/src/routes/attachments.ts](files/src/routes/attachments.ts) | ① 画像を置く（`POST`）、② 署名付き URL へ送る（`GET …/content`）、③ 消す（`DELETE`） |
| [files/src/routes/ops.ts](files/src/routes/ops.ts) | ④ `/readyz` |
| `files/` の中の `README.md` | 完成例と同じもの（フォルダの説明）。上書きでコピーしても、完成例の説明が残るようにするためのものです。中のリンクは、コピーした先（自分のリポジトリ）で開く前提なので、`files/` の中では切れて見えます |

空にしたところには、`// ここを書く（短く進める ①…）` と `throw new Error('まだ書いていません')` だけが書いてあります。使い方は [../README.md](../README.md) の0節です。
