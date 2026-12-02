/* node:sqlite の DatabaseSync を、ブラウザの中で動かすための写し（第6部 第29〜31章で使う）。
   中身は sql.js（SQLite 3.54.1 を WebAssembly にしたもの。vendor/sql-wasm.js）。Node.js の node:sqlite と同じ版の SQLite。
   使い方: ページで vendor/sql-wasm.js の後に読む。コードの中で
     const { DatabaseSync } = await NodeSqlite.load();
   写したもの: new DatabaseSync(':memory:')・exec・prepare・close・location、文の all・get・run・iterate。
   node:sqlite と同じにしたこと: 外部キーの決まりを既定で有効にする、行はプロトタイプの無いオブジェクト、
   ? と名前（$id・:id・@id、または頭なしの id）の引数、渡せない値（undefined・true など）は断る、
   エラーに code（'ERR_SQLITE_ERROR'）・errcode（拡張のエラーコード）・errstr を付ける。
   違うこと: ファイルには保存しない（いつもメモリ）。errcode は、エラーの文から決めている。 */
(() => {
  'use strict';
  let ready;

  const ERRSTR = { 1: 'SQL logic error', 19: 'constraint failed' };
  function sqliteError(raw, message) {
    const err = new Error(message);
    err.code = 'ERR_SQLITE_ERROR';
    let errcode = 1;
    if (/^UNIQUE constraint failed/.test(message)) errcode = isPrimaryKey(raw, message) ? 1555 : 2067;
    else if (/^CHECK constraint failed/.test(message)) errcode = 275;
    else if (/^NOT NULL constraint failed/.test(message)) errcode = 1299;
    else if (/^FOREIGN KEY constraint failed/.test(message)) errcode = 787;
    else if (/^datatype mismatch/.test(message)) errcode = 20;
    err.errcode = errcode;
    err.errstr = ERRSTR[errcode & 0xff] ?? (errcode === 20 ? 'datatype mismatch' : 'SQL logic error');
    return err;
  }
  // 「UNIQUE constraint failed: books.id」の列が、その表の PRIMARY KEY なら SQLITE_CONSTRAINT_PRIMARYKEY（1555）
  function isPrimaryKey(raw, message) {
    const cols = message.slice(message.indexOf(':') + 1).split(',').map((s) => s.trim());
    const [table] = cols[0].split('.');
    try {
      const info = raw.exec(`PRAGMA table_info(${JSON.stringify(table)})`)[0];
      if (!info) return false;
      const name = info.columns.indexOf('name');
      const pk = info.columns.indexOf('pk');
      const pks = info.values.filter((r) => r[pk] > 0).map((r) => `${table}.${r[name]}`);
      return pks.length === cols.length && cols.every((c) => pks.includes(c));
    } catch {
      return false;
    }
  }
  function wrap(raw, fn) {
    try {
      return fn();
    } catch (e) {
      if (e && e.code === 'ERR_SQLITE_ERROR') throw e;
      if (e instanceof TypeError || e instanceof RangeError) throw e;
      throw sqliteError(raw, e && e.message ? e.message : String(e));
    }
  }
  function checkValue(v, i) {
    if (v === null || typeof v === 'number' || typeof v === 'string' || typeof v === 'bigint' || v instanceof Uint8Array) {
      return typeof v === 'bigint' ? Number(v) : v;
    }
    const err = new TypeError(`Provided value cannot be bound to SQLite parameter ${i}.`);
    err.code = 'ERR_INVALID_ARG_TYPE';
    throw err;
  }

  function makeApi(SQL) {
    class StatementSync {
      #db;
      #stmt;
      #sql;
      constructor(db, raw, sql) {
        this.#db = db;
        this.#sql = sql;
        this.#stmt = wrap(raw, () => raw.prepare(sql));
      }
      get sourceSQL() {
        return this.#sql;
      }
      #bind(params) {
        let named = null;
        if (params.length > 0 && params[0] !== null && typeof params[0] === 'object' && !(params[0] instanceof Uint8Array)) {
          named = params.shift();
        }
        this.#stmt.reset();
        this.#stmt.clearBindings?.();
        if (named) {
          const o = {};
          for (const [k, v] of Object.entries(named)) {
            const val = checkValue(v, k);
            if (/^[$:@]/.test(k)) o[k] = val;
            else for (const p of ['$', ':', '@']) o[p + k] = val;
          }
          this.#stmt.bind(o);
        }
        if (params.length > 0) {
          // 名前の無い ? だけを、前から順に埋める
          const arr = params.map((v, i) => checkValue(v, i + 1));
          if (named) {
            let k = 0;
            const n = this.#stmt.getParameterCount?.() ?? arr.length;
            for (let i = 1; i <= n && k < arr.length; i++) {
              const name = this.#stmt.getParameterName?.(i);
              if (!name) this.#stmt.bind({ [i]: arr[k++] });
            }
          } else {
            this.#stmt.bind(arr);
          }
        }
      }
      #row() {
        const cols = this.#stmt.getColumnNames();
        const vals = this.#stmt.get();
        const o = Object.create(null);
        cols.forEach((c, i) => (o[c] = vals[i]));
        return o;
      }
      all(...params) {
        const raw = this.#db.raw;
        return wrap(raw, () => {
          this.#bind(params);
          const rows = [];
          while (this.#stmt.step()) rows.push(this.#row());
          this.#stmt.reset();
          return rows;
        });
      }
      get(...params) {
        const raw = this.#db.raw;
        return wrap(raw, () => {
          this.#bind(params);
          const row = this.#stmt.step() ? this.#row() : undefined;
          this.#stmt.reset();
          return row;
        });
      }
      run(...params) {
        const raw = this.#db.raw;
        return wrap(raw, () => {
          this.#bind(params);
          while (this.#stmt.step());
          this.#stmt.reset();
          const changes = raw.getRowsModified();
          const lastInsertRowid = raw.exec('SELECT last_insert_rowid()')[0].values[0][0];
          return { lastInsertRowid, changes };
        });
      }
      *iterate(...params) {
        const rows = this.all(...params);
        yield* rows;
      }
    }

    class DatabaseSync {
      #open = true;
      constructor(path = ':memory:', options = {}) {
        this.raw = new SQL.Database();
        this.path = path;
        if (options.enableForeignKeyConstraints !== false) this.raw.run('PRAGMA foreign_keys = ON');
      }
      exec(sql) {
        if (!this.#open) throw new Error('database is not open');
        wrap(this.raw, () => this.raw.exec(sql));
      }
      prepare(sql) {
        if (!this.#open) throw new Error('database is not open');
        return new StatementSync(this, this.raw, sql);
      }
      location() {
        return null; // ブラウザでは、いつもメモリ
      }
      get isOpen() {
        return this.#open;
      }
      close() {
        if (!this.#open) throw new Error('database is not open');
        this.#open = false;
        this.raw.close();
      }
    }
    return { DatabaseSync, StatementSync };
  }

  window.NodeSqlite = {
    load() {
      // eslint-disable-next-line no-undef
      return (ready ??= initSqlJs().then(makeApi));
    },
  };
})();
