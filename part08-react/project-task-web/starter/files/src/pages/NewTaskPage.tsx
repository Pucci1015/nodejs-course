// 新しいタスク（/tasks/new）。作れたら、そのタスクの画面へ
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useCreateTask } from '../api/queries.ts';
import { useAnnounce } from '../components/Announcer.tsx';
import { TaskForm } from '../components/TaskForm.tsx';
import { PageTitle } from '../components/PageTitle.tsx';

export function NewTaskPage(): ReactNode {
  // ここを書く（短く進める ③。新しいタスクのページ）
  throw new Error('まだ書いていません');
}
