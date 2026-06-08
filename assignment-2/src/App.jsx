import { useEffect, useMemo, useState } from 'react'
import './App.css'

const TODO_STORAGE_KEY = 'assignment-2-date-todos'
const FILTER_OPTIONS = [
  { id: 'all', label: '전체' },
  { id: 'active', label: '진행 중' },
  { id: 'completed', label: '완료' },
]
const WEEKDAY_LABELS = ['월', '화', '수', '목', '금', '토', '일']
const DATE_MOVE_BUTTONS = [
  { label: '이전', amount: -1 },
  { label: '다음', amount: 1 },
]
const WEEK_MOVE_BUTTONS = [
  { label: '이전 주차', amount: -1 },
  { label: '다음 주차', amount: 1 },
]

const formatDateKey = (date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const createDateFromKey = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number)

  return new Date(year, month - 1, day)
}

const addDays = (date, amount) => {
  const nextDate = new Date(date)
  nextDate.setDate(nextDate.getDate() + amount)

  return nextDate
}

const getWeekStartDate = (date) => {
  const dayIndex = date.getDay()
  const mondayOffset = dayIndex === 0 ? -6 : 1 - dayIndex

  return addDays(date, mondayOffset)
}

const formatDisplayDate = (dateKey) => {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(createDateFromKey(dateKey))
}

const getTodoCountByDate = (todoList, dateKey) => {
  return todoList.filter((todo) => todo.dateKey === dateKey).length
}

const getDateCardClassName = ({ isSelectedDate, isToday }) => {
  return [
    'date-card',
    isSelectedDate ? 'selected' : '',
    isToday ? 'today' : '',
  ]
    .filter(Boolean)
    .join(' ')
}

// 새로고침 후에도 목록이 유지되도록 로컬 스토리지의 JSON 데이터를 복원합니다.
const loadStoredTodos = () => {
  const savedTodos = localStorage.getItem(TODO_STORAGE_KEY)

  if (!savedTodos) {
    return []
  }

  try {
    const parsedTodos = JSON.parse(savedTodos)

    return Array.isArray(parsedTodos) ? parsedTodos : []
  } catch {
    return []
  }
}

function App() {
  const todayKey = formatDateKey(new Date())
  const [todos, setTodos] = useState(loadStoredTodos)
  const [todoInput, setTodoInput] = useState('')
  const [editingTodoId, setEditingTodoId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [message, setMessage] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)
  const [currentWeekDate, setCurrentWeekDate] = useState(new Date())

  // Todo가 추가, 수정, 완료, 삭제될 때마다 전체 목록을 JSON 문자열로 저장합니다.
  useEffect(() => {
    localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const selectedDate = useMemo(
    () => createDateFromKey(selectedDateKey),
    [selectedDateKey],
  )

  const weekDates = useMemo(() => {
    const weekStartDate = getWeekStartDate(currentWeekDate)

    // 현재 주의 월요일부터 일요일까지 7개의 날짜를 화면에 나열합니다.
    return Array.from({ length: 7 }, (_, index) => addDays(weekStartDate, index))
  }, [currentWeekDate])

  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      const matchesSelectedDate = todo.dateKey === selectedDateKey
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'active' && !todo.isCompleted) ||
        (activeFilter === 'completed' && todo.isCompleted)

      // 선택된 날짜와 현재 필터 조건을 모두 만족하는 Todo만 보여줍니다.
      return matchesSelectedDate && matchesFilter
    })
  }, [activeFilter, selectedDateKey, todos])

  const handleAddTodo = (event) => {
    event.preventDefault()

    if (todoInput.trim() === '') {
      setMessage('Todo 내용을 입력한 뒤 추가해 주세요.')
      return
    }

    const nextTodo = {
      id: crypto.randomUUID(),
      text: todoInput.trim(),
      isCompleted: false,
      dateKey: selectedDateKey,
      createdAt: new Date().toISOString(),
    }

    setTodos((currentTodos) => [nextTodo, ...currentTodos])
    setTodoInput('')
    setMessage('')
  }

  const handleStartEdit = (todo) => {
    setEditingTodoId(todo.id)
    setEditingText(todo.text)
    setMessage('')
  }

  const handleSaveEdit = (todoId) => {
    if (editingText.trim() === '') {
      setMessage('수정할 내용을 입력해 주세요.')
      return
    }

    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId ? { ...todo, text: editingText.trim() } : todo,
      ),
    )
    setEditingTodoId(null)
    setEditingText('')
    setMessage('')
  }

  const handleCancelEdit = () => {
    setEditingTodoId(null)
    setEditingText('')
    setMessage('')
  }

  const handleToggleComplete = (todoId) => {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId
          ? { ...todo, isCompleted: !todo.isCompleted }
          : todo,
      ),
    )
  }

  const handleDeleteTodo = (todoId) => {
    setTodos((currentTodos) =>
      currentTodos.filter((todo) => todo.id !== todoId),
    )
  }

  const handleMoveSelectedDate = (amount) => {
    const nextDate = addDays(selectedDate, amount)

    setSelectedDateKey(formatDateKey(nextDate))
    setCurrentWeekDate(nextDate)
  }

  const handleMoveWeek = (amount) => {
    const nextWeekDate = addDays(currentWeekDate, amount * 7)

    setCurrentWeekDate(nextWeekDate)
    setSelectedDateKey(formatDateKey(getWeekStartDate(nextWeekDate)))
  }

  const handleSelectDate = (date) => {
    setSelectedDateKey(formatDateKey(date))
    setCurrentWeekDate(date)
  }

  // 버튼 정의 배열을 공통 렌더 함수에 넘겨 반복 JSX를 줄입니다.
  const renderActionButtons = (buttonDefinitions) => {
    return buttonDefinitions.map((buttonDefinition) => (
      <button
        type="button"
        key={buttonDefinition.label}
        onClick={buttonDefinition.onClick}
      >
        {buttonDefinition.label}
      </button>
    ))
  }

  // Todo 상태에 따라 필요한 버튼 정의만 만들어 액션 영역 렌더링을 단순하게 유지합니다.
  const getTodoEditButtons = (todoId) => [
    {
      label: '저장',
      onClick: () => handleSaveEdit(todoId),
    },
    {
      label: '취소',
      onClick: handleCancelEdit,
    },
  ]

  const getTodoViewButtons = (todo) => [
    {
      label: '수정',
      onClick: () => handleStartEdit(todo),
    },
    {
      label: todo.isCompleted ? '취소' : '완료',
      onClick: () => handleToggleComplete(todo.id),
    },
    {
      label: '삭제',
      onClick: () => handleDeleteTodo(todo.id),
    },
  ]

  return (
    <main className="todo-app">
      <section className="app-header" aria-label="날짜 선택">
        <div className="date-title">
          <p className="eyebrow">Date Todo</p>
          <h1>{formatDisplayDate(selectedDateKey)}</h1>
        </div>
      </section>

      <section className="week-panel" aria-label="이번 주 날짜 목록">
        <div className="week-actions">
          {renderActionButtons(
            WEEK_MOVE_BUTTONS.map((buttonDefinition) => ({
              ...buttonDefinition,
              onClick: () => handleMoveWeek(buttonDefinition.amount),
            })),
          )}
        </div>

        <div className="week-grid">
          {weekDates.map((date, index) => {
            const dateKey = formatDateKey(date)
            const isSelectedDate = dateKey === selectedDateKey
            const isToday = dateKey === todayKey

            return (
              <button
                type="button"
                className={getDateCardClassName({ isSelectedDate, isToday })}
                key={dateKey}
                onClick={() => handleSelectDate(date)}
              >
                <span className="weekday">{WEEKDAY_LABELS[index]}</span>
                <strong>{date.getDate()}</strong>
                <span>{getTodoCountByDate(todos, dateKey)}개</span>
              </button>
            )
          })}
        </div>

        <div className="date-actions">
          {renderActionButtons(
            DATE_MOVE_BUTTONS.map((buttonDefinition) => ({
              ...buttonDefinition,
              onClick: () => handleMoveSelectedDate(buttonDefinition.amount),
            })),
          )}
        </div>
      </section>

      <section className="todo-panel" aria-label="Todo 관리">
        <form className="todo-form" onSubmit={handleAddTodo}>
          <input
            type="text"
            value={todoInput}
            onChange={(event) => setTodoInput(event.target.value)}
            placeholder="할 일을 입력하세요"
            aria-label="Todo 입력"
          />
          <button type="submit">추가</button>
        </form>

        {message && <p className="message">{message}</p>}

        <div className="filter-tabs" role="tablist" aria-label="Todo 필터">
          {FILTER_OPTIONS.map((filterOption) => (
            <button
              type="button"
              role="tab"
              aria-selected={activeFilter === filterOption.id}
              className={activeFilter === filterOption.id ? 'active' : ''}
              key={filterOption.id}
              onClick={() => setActiveFilter(filterOption.id)}
            >
              {filterOption.label}
            </button>
          ))}
        </div>

        <ul className="todo-list">
          {filteredTodos.map((todo) => (
            <li className="todo-item" key={todo.id}>
              {editingTodoId === todo.id ? (
                <input
                  className="edit-input"
                  type="text"
                  value={editingText}
                  onChange={(event) => setEditingText(event.target.value)}
                  aria-label="Todo 수정 입력"
                />
              ) : (
                <span
                  className={
                    todo.isCompleted && activeFilter !== 'completed'
                      ? 'completed'
                      : ''
                  }
                >
                  {todo.text}
                </span>
              )}

              <div className="todo-actions">
                {editingTodoId === todo.id ? (
                  renderActionButtons(getTodoEditButtons(todo.id))
                ) : (
                  renderActionButtons(getTodoViewButtons(todo))
                )}
              </div>
            </li>
          ))}
        </ul>

        {filteredTodos.length === 0 && (
          <p className="empty-state">선택한 조건에 해당하는 Todo가 없습니다.</p>
        )}
      </section>
    </main>
  )
}

export default App
