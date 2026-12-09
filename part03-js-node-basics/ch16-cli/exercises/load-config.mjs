// 練習問題7: 設定を、既定の値 < 設定ファイル < 環境変数 < コマンドラインの引数 の順に重ねる
// 仕様は README の練習問題7を見てください。
// 7-1 から順に書きます。
// 確かめる: node --test load-config.test.mjs（段階ごと: node --test --test-name-pattern='7-1' load-config.test.mjs）
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const APP = 'memo';

export class ConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ConfigError';
    this.exitCode = 2;
  }
}

// 環境変数の値。空の文字列は「設定されていない」として undefined にする（書いてあるので、そのまま使ってください）
const envValue = (env, name) => (env[name] === undefined || env[name] === '' ? undefined : env[name]);

// 7-1: "~" と "~/..." だけを、home に置き換える。それ以外はそのまま返す
export function expandHome(p, home) {
  // ここを書く
  throw new Error('まだ書いていません');
}

// 7-2: 設定ファイルの既定の場所 <XDG_CONFIG_HOME か home/.config>/memo/config.json を返す。
//      XDG_CONFIG_HOME が相対パスなら、warnings に1行足して無視する
export function configFilePath({ env = process.env, home = os.homedir() } = {}, warnings = []) {
  // ここを書く
  throw new Error('まだ書いていません');
}

// 7-3: 設定ファイルを読んでオブジェクトにする。required が false で、ファイルが無ければ null
export function readConfigFile(file, required) {
  // ここを書く
  throw new Error('まだ書いていません');
}

// 7-4: flags: コマンドラインの引数を解析したもの { dir, editor, color, config }（無いものは undefined）
// env・home・cwd: テストで差し替えられるように、引数で受け取る
export function loadConfig({ flags = {}, env = process.env, home = os.homedir(), cwd = process.cwd() } = {}) {
  // ここを書く
  // 返すもの: { config: { dir, editor, color }, sources: { dir, editor, color }, configFile, fileLoaded, warnings }
  throw new Error('まだ書いていません');
}
