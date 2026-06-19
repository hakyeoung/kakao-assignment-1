"use client";

import { FormEvent, useState } from "react";
import type { Todo, TodoCreate, TodoUpdate } from "@/lib/types";

type TodoFormValues = Pick<TodoCreate, "title" | "description" | "priority">;

type TodoFormProps = {
  selectedDate: string;
  initialData?: Todo;
  submitLabel: string;
  onSubmit: (todo: TodoCreate | TodoUpdate) => Promise<void>;
};

const PRIORITY_OPTIONS = [0, 1, 2, 3, 4];

export default function TodoForm({ selectedDate, initialData, submitLabel, onSubmit }: TodoFormProps) {
  const [formValues, setFormValues] = useState<TodoFormValues>({
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    priority: initialData?.priority ?? 0,
  });
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!formValues.title.trim()) {
      setMessage("제목을 입력해야 Todo를 생성할 수 있습니다.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    try {
      // 선택한 날짜를 하루의 시작 시각으로 저장해 날짜 필터링 기준을 명확하게 유지합니다.
      await onSubmit({
        ...formValues,
        title: formValues.title.trim(),
        completed: initialData?.completed ?? false,
        created_time: `${selectedDate}T00:00:00`,
      });
    } catch {
      setMessage("저장 중 문제가 발생했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="form-panel" onSubmit={handleSubmit}>
      <label className="field-label" htmlFor="todo-title">
        제목
      </label>
      <input
        id="todo-title"
        className="text-input"
        value={formValues.title}
        onChange={(event) => setFormValues((values) => ({ ...values, title: event.target.value }))}
        placeholder="오늘 끝낼 일을 적어주세요"
      />

      <label className="field-label" htmlFor="todo-description">
        설명
      </label>
      <textarea
        id="todo-description"
        className="text-area"
        value={formValues.description}
        onChange={(event) => setFormValues((values) => ({ ...values, description: event.target.value }))}
        placeholder="필요한 메모를 남겨주세요"
        rows={5}
      />

      <fieldset className="mt-5">
        <legend className="field-label">우선순위</legend>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {PRIORITY_OPTIONS.map((priority) => (
            <label key={priority} className={`radio-card ${formValues.priority === priority ? "radio-card-selected" : ""}`}>
              <input
                className="sr-only"
                type="radio"
                name="priority"
                value={priority}
                checked={formValues.priority === priority}
                onChange={() => setFormValues((values) => ({ ...values, priority }))}
              />
              {priority}
            </label>
          ))}
        </div>
      </fieldset>

      {message ? <p className="mt-4 text-sm font-medium text-[#672be0]">{message}</p> : null}

      <button className="primary-button mt-6 w-full" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "저장 중..." : submitLabel}
      </button>
    </form>
  );
}
