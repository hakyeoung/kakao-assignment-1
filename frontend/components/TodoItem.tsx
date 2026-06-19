"use client";

import Link from "next/link";
import type { Todo } from "@/lib/types";

type TodoItemProps = {
  todo: Todo;
  selectedDate: string;
  activeFilter: "all" | "active" | "completed";
  onToggleComplete: (todo: Todo) => void;
  onDelete: (todoId: number) => void;
};

export default function TodoItem({
  todo,
  selectedDate,
  activeFilter,
  onToggleComplete,
  onDelete,
}: TodoItemProps) {
  const shouldShowStrikeThrough = todo.completed && activeFilter === "all";

  return (
    <article className="todo-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="priority-badge">우선순위 {todo.priority}</span>
          <h3 className={`mt-3 text-lg font-bold text-zinc-950 ${shouldShowStrikeThrough ? "line-through text-zinc-400" : ""}`}>
            {todo.title}
          </h3>
        </div>
        <span className={`status-pill ${todo.completed ? "status-done" : "status-active"}`}>
          {todo.completed ? "완료" : "진행 중"}
        </span>
      </div>
      {todo.description ? (
        <p className={`mt-3 whitespace-pre-wrap text-sm leading-6 text-zinc-600 ${shouldShowStrikeThrough ? "line-through text-zinc-400" : ""}`}>
          {todo.description}
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Link className="secondary-button" href={`/todos/${todo.id}?date=${selectedDate}`}>
          수정
        </Link>
        <button className="secondary-button" type="button" onClick={() => onToggleComplete(todo)}>
          {todo.completed ? "취소" : "완료"}
        </button>
        <button className="danger-button" type="button" onClick={() => onDelete(todo.id)}>
          삭제
        </button>
      </div>
    </article>
  );
}
