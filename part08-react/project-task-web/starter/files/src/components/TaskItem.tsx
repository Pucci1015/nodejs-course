// 一覧の1行。完了のチェック・題名（詳しい画面へのリンク）・状態・締め切り
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { STATUS_LABELS, type Task } from '../api/schemas.ts';
import { dueInfo } from '../lib/dates.ts';
import styles from './TaskItem.module.css';

type Props = { task: Task; today: string; onToggle: (task: Task) => void };

export function TaskItem({ task, today, onToggle }: Props): ReactNode {
  // ここを書く（短く進める ①。一覧の1行）
  throw new Error('まだ書いていません');
}
