"use client";

import type { Todo } from "@/lib/types";
import TodoItem from "@/components/TodoItem";

type TodoFilter = "all" | "active" | "completed";

type TodoListProps = {
  todos: Todo[];
  selectedDate: string;
  activeFilter: TodoFilter;
  onFilterChange: (filter: TodoFilter) => void;
  onToggleComplete: (todo: Todo) => void;
  onDelete: (todoId: number) => void;
};

const FILTERS: { label: string; value: TodoFilter }[] = [
  { label: "전체", value: "all" },
  { label: "진행 중", value: "active" },
  { label: "완료", value: "completed" },
];

export default function TodoList({
  todos,
  selectedDate,
  activeFilter,
  onFilterChange,
  onToggleComplete,
  onDelete,
}: TodoListProps) {
  const filteredTodos = todos
    .filter((todo) => todo.created_time.slice(0, 10) === selectedDate)
    .filter((todo) => {
      if (activeFilter === "active") return !todo.completed;
      if (activeFilter === "completed") return todo.completed;
      return true;
    })
    .sort((firstTodo, secondTodo) => firstTodo.priority - secondTodo.priority);

  return (
    <section className="w-full">
      <div className="mb-4 flex rounded-lg bg-zinc-100 p-1">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            className={`tab-button ${activeFilter === filter.value ? "tab-button-selected" : ""}`}
            onClick={() => onFilterChange(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>
      {filteredTodos.length > 0 ? (
        <div className="grid gap-3">
          {filteredTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              selectedDate={selectedDate}
              activeFilter={activeFilter}
              onToggleComplete={onToggleComplete}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <p className="empty-message">해당 날짜에 할 일이 없습니다.</p>
      )}
    </section>
  );
}
