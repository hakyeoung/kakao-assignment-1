import type { Todo, TodoCreate, TodoUpdate } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

async function requestTodoApi<TResponse>(
  path: string,
  init?: RequestInit,
): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Todo API request failed: ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return response.json() as Promise<TResponse>;
}

export function getTodos() {
  return requestTodoApi<Todo[]>("/todos", { cache: "no-store" });
}

export function createTodo(todo: TodoCreate) {
  return requestTodoApi<Todo>("/todos", {
    method: "POST",
    body: JSON.stringify(todo),
  });
}

export function updateTodo(todoId: number, todo: TodoUpdate) {
  return requestTodoApi<Todo>(`/todos/${todoId}`, {
    method: "PUT",
    body: JSON.stringify(todo),
  });
}

export function deleteTodo(todoId: number) {
  return requestTodoApi<void>(`/todos/${todoId}`, { method: "DELETE" });
}
