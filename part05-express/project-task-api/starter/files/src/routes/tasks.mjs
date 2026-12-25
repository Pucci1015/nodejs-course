// ルートの層。HTTP を読んで確かめ、サービスを呼び、応答の形にする
// 第26章 練習問題8の模範解答（ch26-app-structure/solutions/tasks-routes.mjs）から始めて、
// 第25章のページ分け・ETag・冪等キーを足した（「追加（成果物）」）
import express from 'express';
import { z } from 'zod';
import { ConflictError, NotFoundError, PreconditionFailedError, ValidationError } from '../errors.mjs';
import { CursorError, paginate } from '../lib/cursor.mjs';
import { evaluatePreconditions } from '../lib/preconditions.mjs';
import { createIdempotencyStore, idempotency } from '../middleware/idempotency.mjs';
import { HttpProblem } from '../middleware/problem.mjs';
import { parseListQuery } from './list-query.mjs';

z.config(z.locales.ja());

const Id = z.string().regex(/^[1-9][0-9]{0,8}$/).transform(Number);
// ここで確かめるのは「形」（型・知らない項目）だけ。長さや締め切りなどの決まりは、サービスが確かめる
const CreateBody = z.strictObject({
  title: z.string(),
  dueDate: z.string().nullable().optional(),
});
const UpdateBody = z.strictObject({
  title: z.string().optional(),
  status: z.string().optional(),
  dueDate: z.string().nullable().optional(),
});

/** パスの id を数にする。形が違えば、そのタスクは無い（404）。サービスは呼ばない */
function parseId(req) {
  const r = Id.safeParse(req.params.id);
  if (!r.success) throw new HttpProblem(404, { detail: `タスク ${req.params.id} はありません` });
  return r.data;
}

/** JSON のボディだけを受け付ける */
function requireJson(req, res, next) {
  if (!req.is('application/json')) return next(new HttpProblem(415, { detail: 'Content-Type: application/json で送ってください' }));
  next();
}

// 追加（成果物）: タスクの version を、強い ETag にする（第25章 7.3節）
const etagOf = (task) => `"${task.version}"`;

/** 追加（成果物）: パスはあるが、メソッドが違うときは 405 と Allow（Express は 404 にしてしまう。第23章） */
const methodNotAllowed = (methods) => (req, res, next) =>
  next(new HttpProblem(405, { detail: `${req.method} は使えません`, headers: { Allow: methods.join(', ') } }));

/**
 * @param {{ service: object, cursorSecret: string, idempotencyStore?: ReturnType<typeof createIdempotencyStore> }} deps
 */
export function createTasksRouter({ service, cursorSecret, idempotencyStore = createIdempotencyStore() }) {
  const router = express.Router();

  /**
   * 追加（成果物）: 変える・消すリクエストの If-Match を確かめ、客が見ていた version を返す。
   * 無いタスクは 404（If-Match より先）。If-Match が無ければ 428、違えば 412
   */
  async function expectedVersion(req, id) {
    // ここを書く（短く進める ③。If-Match を確かめる）
    throw new Error('まだ書いていません');
  }

  // 一覧。?status=todo,doing&due_before=2026-12-01&sort=-createdAt&limit=20&cursor=…
  router.get('/', async (req, res) => {
    const q = parseListQuery(req.query); // 間違いは 400（第25章 練習問題6）
    const items = await service.list({ statuses: q.status, dueBefore: q.dueBefore });
    try {
      res.json(paginate(items, { sort: q.sort, limit: q.limit, cursor: q.cursor, secret: cursorSecret }));
    } catch (err) {
      if (err instanceof CursorError) throw new HttpProblem(400, { title: 'クエリが正しくありません', errors: [{ parameter: 'cursor', detail: err.message }] });
      throw err;
    }
  });

  router.post('/', requireJson, idempotency(idempotencyStore), async (req, res) => {
    // ここを書く（短く進める ①。POST /api/tasks）
    throw new Error('まだ書いていません');
  });

  router.all('/', methodNotAllowed(['GET', 'HEAD', 'POST']));

  router.get('/:id', async (req, res) => {
    // ここを書く（短く進める ②。GET /api/tasks/:id）
    throw new Error('まだ書いていません');
  });

  router.patch('/:id', requireJson, async (req, res) => {
    // ここを書く（短く進める ④。PATCH /api/tasks/:id）
    throw new Error('まだ書いていません');
  });

  router.delete('/:id', async (req, res) => {
    // ここを書く（短く進める ⑤。DELETE /api/tasks/:id）
    throw new Error('まだ書いていません');
  });

  router.all('/:id', methodNotAllowed(['GET', 'HEAD', 'PATCH', 'DELETE']));

  return router;
}

/**
 * サービスのエラー（仕事の言葉）を、HTTP の言葉（HttpProblem）に読み替えるエラーハンドラ。
 * problemHandler の前に置く。知らないエラーは、そのまま次へ
 */
export function mapDomainErrors() {
  return (err, req, res, next) => {
    if (err instanceof NotFoundError) return next(new HttpProblem(404, { detail: err.message }));
    if (err instanceof ConflictError) return next(new HttpProblem(409, { detail: err.message }));
    if (err instanceof PreconditionFailedError) return next(new HttpProblem(412, { detail: err.message })); // 追加（成果物）
    if (err instanceof ValidationError) {
      const errors = [{ ...(err.field ? { pointer: `#/${err.field}` } : {}), detail: err.message }];
      return next(new HttpProblem(422, { errors }));
    }
    next(err);
  };
}
