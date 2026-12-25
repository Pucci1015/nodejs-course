// 1つのタスク（2.4節）。状態・直すフォーム・消すボタン
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DeleteButton } from '../../../components/DeleteButton.tsx';
import { StatusSelect } from '../../../components/StatusSelect.tsx';
import { TaskForm } from '../../../components/TaskForm.tsx';
import { getTask } from '../../../lib/api.ts';
import { formatDateTime } from '../../../lib/dates.ts';
import type { Task } from '../../../lib/schemas.ts';
import { updateTaskAction } from '../actions.ts';

async function loadTask(params: Promise<{ id: string }>): Promise<Task> {
  // ここを書く（短く進める ①-1。URL の id を確かめて、タスクを読む）
  throw new Error('まだ書いていません');
}

export async function generateMetadata({ params }: PageProps<'/tasks/[id]'>): Promise<Metadata> {
  return { title: (await loadTask(params)).title };
}

export default async function TaskPage({ params, searchParams }: PageProps<'/tasks/[id]'>) {
  // ここを書く（短く進める ①-2。1つのタスクのページ）
  throw new Error('まだ書いていません');
}
