"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import TodoForm from "@/components/TodoForm";
import { getTodos, updateTodo } from "@/lib/api";
import type { Todo, TodoCreate, TodoUpdate } from "@/lib/types";

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

type TodoEditPageProps = {
  todoId: number;
};

export default function TodoEditPage({ todoId }: TodoEditPageProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedDate = searchParams.get("date") ?? getTodayKey();
  const [todo, setTodo] = useState<Todo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadTodo() {
      const todos = await getTodos();
      setTodo(todos.find((item) => item.id === todoId) ?? null);
      setIsLoading(false);
    }

    loadTodo();
  }, [todoId]);

  async function handleSubmit(nextTodo: TodoCreate | TodoUpdate) {
    if (!todo) return;
    await updateTodo(todo.id, { ...nextTodo, completed: todo.completed } as TodoUpdate);
    router.push(`/todos?date=${selectedDate}`);
  }

  return (
    <main className="app-shell">
      <div className="w-full max-w-xl">
        <Link className="text-sm font-semibold text-[#672be0]" href={`/todos?date=${selectedDate}`}>
          ← 목록으로
        </Link>
        <h1 className="mt-5 text-3xl font-bold text-zinc-950">Todo 수정</h1>
        {isLoading ? <p className="empty-message mt-6">불러오는 중입니다.</p> : null}
        {!isLoading && !todo ? <p className="empty-message mt-6">Todo를 찾을 수 없습니다.</p> : null}
        {todo ? <TodoForm selectedDate={selectedDate} initialData={todo} submitLabel="수정 저장" onSubmit={handleSubmit} /> : null}
      </div>
    </main>
  );
}
