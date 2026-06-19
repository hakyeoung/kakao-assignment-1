"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import TodoForm from "@/components/TodoForm";
import { createTodo } from "@/lib/api";
import type { TodoCreate, TodoUpdate } from "@/lib/types";

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function TodoCreatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedDate = searchParams.get("date") ?? getTodayKey();

  async function handleSubmit(todo: TodoCreate | TodoUpdate) {
    await createTodo(todo as TodoCreate);
    router.push(`/todos?date=${selectedDate}`);
  }

  return (
    <main className="app-shell">
      <div className="w-full max-w-xl">
        <Link className="text-sm font-semibold text-[#672be0]" href={`/todos?date=${selectedDate}`}>
          ← 목록으로
        </Link>
        <h1 className="mt-5 text-3xl font-bold text-zinc-950">새 Todo 만들기</h1>
        <p className="mt-2 text-sm text-zinc-500">{selectedDate}에 저장됩니다.</p>
        <TodoForm selectedDate={selectedDate} submitLabel="Todo 생성" onSubmit={handleSubmit} />
      </div>
    </main>
  );
}
