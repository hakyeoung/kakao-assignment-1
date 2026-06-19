"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import DateSelector from "@/components/DateSelector";
import TodoList from "@/components/TodoList";
import { deleteTodo, getTodos, updateTodo } from "@/lib/api";
import type { Todo } from "@/lib/types";

type TodoFilter = "all" | "active" | "completed";

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

export default function TodoDashboard() {
  const searchParams = useSearchParams();
  const selectedDate = searchParams.get("date") ?? getTodayKey();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [activeFilter, setActiveFilter] = useState<TodoFilter>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const selectedDateLabel = useMemo(
    () => new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", weekday: "long" }).format(new Date(`${selectedDate}T00:00:00`)),
    [selectedDate],
  );

  async function loadTodos() {
    try {
      setErrorMessage("");
      setTodos(await getTodos());
    } catch {
      setErrorMessage("Todo 데이터를 불러오지 못했습니다.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(loadTodos);
  }, []);

  async function handleToggleComplete(todo: Todo) {
    const updatedTodo = await updateTodo(todo.id, {
      title: todo.title,
      description: todo.description ?? "",
      priority: todo.priority,
      completed: !todo.completed,
      created_time: todo.created_time,
    });
    setTodos((currentTodos) => currentTodos.map((item) => (item.id === updatedTodo.id ? updatedTodo : item)));
  }

  async function handleDelete(todoId: number) {
    await deleteTodo(todoId);
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== todoId));
  }

  return (
    <main className="app-shell">
      <div className="w-full max-w-3xl">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#672be0]">Minimal Todo</p>
            <h1 className="mt-2 text-3xl font-bold text-zinc-950">오늘의 흐름을 정리하세요</h1>
            <p className="mt-2 text-sm text-zinc-500">{selectedDateLabel}</p>
          </div>
          <Link className="primary-button" href={`/todos/new?date=${selectedDate}`}>
            새 Todo
          </Link>
        </header>

        <div className="grid gap-5">
          <DateSelector selectedDate={selectedDate} todos={todos} />
          {errorMessage ? <p className="rounded-lg bg-red-50 p-4 text-sm font-medium text-red-600">{errorMessage}</p> : null}
          {isLoading ? (
            <p className="empty-message">불러오는 중입니다.</p>
          ) : (
            <TodoList
              todos={todos}
              selectedDate={selectedDate}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              onToggleComplete={handleToggleComplete}
              onDelete={handleDelete}
            />
          )}
        </div>
      </div>
    </main>
  );
}
