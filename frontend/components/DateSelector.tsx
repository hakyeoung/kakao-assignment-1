"use client";

import { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Todo } from "@/lib/types";

const KOREAN_WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];

function toDateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getMonday(date: Date) {
  const copiedDate = new Date(date);
  const day = copiedDate.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  copiedDate.setDate(copiedDate.getDate() + mondayOffset);
  copiedDate.setHours(0, 0, 0, 0);
  return copiedDate;
}

type DateSelectorProps = {
  selectedDate: string;
  todos: Todo[];
};

export default function DateSelector({ selectedDate, todos }: DateSelectorProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const weekDates = useMemo(() => {
    const monday = getMonday(new Date(`${selectedDate}T00:00:00`));
    return Array.from({ length: 7 }, (_, dayIndex) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + dayIndex);
      return date;
    });
  }, [selectedDate]);

  const todoCountByDate = useMemo(() => {
    // 날짜별 개수를 미리 모아 날짜 버튼 렌더링에서 중복 순회를 줄입니다.
    return todos.reduce<Record<string, number>>((countMap, todo) => {
      const dateKey = todo.created_time.slice(0, 10);
      countMap[dateKey] = (countMap[dateKey] ?? 0) + 1;
      return countMap;
    }, {});
  }, [todos]);

  function moveWeek(direction: -1 | 1) {
    const nextDate = new Date(`${selectedDate}T00:00:00`);
    nextDate.setDate(nextDate.getDate() + direction * 7);
    updateDateQuery(toDateKey(nextDate));
  }

  function updateDateQuery(dateKey: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", dateKey);
    router.push(`/todos?${params.toString()}`);
  }

  return (
    <section className="w-full rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <button className="icon-button" type="button" onClick={() => moveWeek(-1)} aria-label="이전 주">
          ←
        </button>
        <p className="text-sm font-semibold text-zinc-700">이번 주 할 일</p>
        <button className="icon-button" type="button" onClick={() => moveWeek(1)} aria-label="다음 주">
          →
        </button>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {weekDates.map((date, index) => {
          const dateKey = toDateKey(date);
          const isSelected = dateKey === selectedDate;

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => updateDateQuery(dateKey)}
              className={`date-button ${isSelected ? "date-button-selected" : ""}`}
            >
              <span className="text-xs font-medium">{KOREAN_WEEKDAYS[index]}</span>
              <span className="text-lg font-bold">{date.getDate()}</span>
              <span className="text-xs">{todoCountByDate[dateKey] ?? 0}개</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
