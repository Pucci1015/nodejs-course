// 追加（第10部）: ログインしている人を探して req.user に入れる。いなければ 401（第52章 練習問題3 の requireAuth）
import type { RequestHandler } from 'express';
import type { UserRepo } from '../repositories/pg-users.ts';
import { HttpProblem } from './problem.ts';

export function requireUser(users: UserRepo): RequestHandler {
  return async (req, _res, next) => {
    // ここを書く（短く進める ④。ログインしている人を req.user に）
    throw new Error('まだ書いていません');
  };
}
