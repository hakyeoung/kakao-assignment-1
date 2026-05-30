// Todo 입력 폼, 입력창, 메시지, 목록 요소를 가져온다.
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const messageText = document.getElementById("messageText");
const todoList = document.getElementById("todoList");

// 주간 이동 버튼과 선택된 날짜 표시 요소를 가져온다.
const previousWeekButton = document.getElementById("previousWeekButton");
const nextWeekButton = document.getElementById("nextWeekButton");
const selectedDateText = document.getElementById("selectedDateText");
const weekDateList = document.getElementById("weekDateList");

// 상태별 필터 버튼들을 가져온다.
const filterButtons = document.querySelectorAll(".filter-button");

// 로컬스토리지에 Todo 데이터를 저장할 때 사용할 key
const TODO_STORAGE_KEY = "vanillaTodoAppTodos";

// Todo 데이터를 저장할 배열
let todos = [];

// 현재 선택된 필터 상태를 저장한다.
// all: 전체, active: 진행 중, completed: 완료
let currentFilter = "all";

// 현재 선택된 날짜를 저장한다.
let selectedDate = new Date();

// 날짜 객체를 YYYY-MM-DD 형식의 문자열로 변환하는 함수
function formatDateKey(date) {
  const year = date.getFullYear();
  // js는 월이 0부터 시작하기 때문에 date.getMonth() + 1이 필요하다.
  // padStart는 문자열 길이 지정, 부족할 경우 채울 문자를 지정해주는 메소드 6이 06이 된다.
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 화면에 표시할 날짜 문구를 만드는 함수
function formatDateText(date) {
  // Intl.DateTimeFormat은 날짜/시간을 지역 형식에 맞는 문자열로 변환해줌
  // 영어권은 May 29, 2026, Friday
  // 한국어는 2026년 5월 29일 금요일
  const dateTextFormatter = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
  // year는 numeric, 2-digit이 있는데 각각 2026년, 26년 으로 출력해줌
  // month는 numeric, 2-digit, long이 있는데 각각 5월, 05월, 5월로 출력해줌(en_US라면 다른 결과가 나온다)
  // weekday는 long, short, narrow가 있는데 각각 금요일, 금, 금으로 출력해줌

  //dateTextFormatter.format은 date 변수를 문자열로 변환해주는 것
  return dateTextFormatter.format(date);
}

// 로컬스토리지에 Todo 배열을 JSON 문자열로 저장하는 함수
function saveTodosToLocalStorage() {
  // 로컬스토리지는 문자열 형식의 저장만 허용하기에 배열 자체를 문자열로 전환해 로컬스토리지에 저장해야 함
  localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
}

// 로컬스토리지에서 Todo 데이터를 불러오는 함수
function loadTodosFromLocalStorage() {
  const savedTodos = localStorage.getItem(TODO_STORAGE_KEY);

  // 저장된 데이터가 없으면 빈 배열을 사용한다.
  if (savedTodos === null) {
    todos = [];
    return;
  }

  // 사용자가 개발자 도구에서 로컬스토리지를 직접 수정하는 경우를 대비한 코드 간단한 프로젝트이기에 이 예외 처리는 불필요하다고 판단해 주석처리
  /*
  try {
    const parsedTodos = JSON.parse(savedTodos);

    // 불러온 값이 배열일 때만 todos에 저장한다.
    if (Array.isArray(parsedTodos)) {
      todos = parsedTodos;
    } else {
      todos = [];
    }
  } catch (error) {
    // JSON 형식이 잘못된 경우 앱이 멈추지 않도록 빈 배열로 초기화한다.
    todos = [];
  }*/
}

// 선택된 날짜 표시 영역을 갱신하는 함수
function updateSelectedDateText() {
  selectedDateText.textContent = formatDateText(selectedDate);
}

// 현재 선택된 날짜가 포함된 주의 월요일 날짜를 구하는 함수
function getMondayOfSelectedWeek() {
  const monday = new Date(selectedDate);
  const dayOfWeek = monday.getDay();

  // getDay(): 일요일 0, 월요일 1, ..., 토요일 6
  // 월요일부터 시작하기 위해 일요일은 6일 전, 나머지는 dayOfWeek - 1일 전으로 계산한다.
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

  monday.setDate(monday.getDate() - daysFromMonday);

  return monday;
}

// 선택된 주의 월요일부터 일요일까지 날짜 배열을 만드는 함수
function getDatesOfSelectedWeek() {
  const monday = getMondayOfSelectedWeek();
  const weekDates = [];

  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + dayIndex);
    weekDates.push(date);
  }

  return weekDates;
}

// 특정 날짜에 해당하는 Todo 개수를 구하는 함수
function getTodoCountByDate(date) {
  const dateKey = formatDateKey(date);

  // filter 메소드는 todo 배열에서 date 값이 dateKey인 원소들을 찾아 배열 형식으로 리턴해줌
  return todos.filter(function (todo) {
    return todo.date === dateKey;
  }).length;
}

// 주간 날짜 버튼들을 화면에 그리는 함수
function renderWeekDates() {
  const weekDates = getDatesOfSelectedWeek();
  const todayKey = formatDateKey(new Date());
  const selectedDateKey = formatDateKey(selectedDate);

  weekDateList.innerHTML = "";

  weekDates.forEach(function (date) {
    const dateKey = formatDateKey(date);
    const todoCount = getTodoCountByDate(date);

    const weekDateButton = document.createElement("button");
    weekDateButton.className = "week-date-button";
    weekDateButton.type = "button";

    // 오늘 날짜라면 today 클래스를 추가해서 시각적으로 구분한다.
    if (dateKey === todayKey) {
      weekDateButton.classList.add("today");
    }

    // 현재 선택된 날짜라면 selected 클래스를 추가한다.
    if (dateKey === selectedDateKey) {
      weekDateButton.classList.add("selected");
    }

    const weekdayText = document.createElement("span");
    weekdayText.className = "weekday-text";
    weekdayText.textContent = ["월", "화", "수", "목", "금", "토", "일"][
      weekDates.indexOf(date)
    ];

    const dayNumberText = document.createElement("strong");
    dayNumberText.className = "day-number-text";
    dayNumberText.textContent = date.getDate();

    const todoCountText = document.createElement("span");
    todoCountText.className = "todo-count-text";
    todoCountText.textContent = `${todoCount}개`;

    weekDateButton.append(weekdayText, dayNumberText, todoCountText);

    // 날짜를 클릭하면 해당 날짜를 선택하고 목록을 다시 렌더링한다.
    weekDateButton.addEventListener("click", function () {
      selectedDate = new Date(date);
      showMessage("");
      renderTodos();
    });

    weekDateList.appendChild(weekDateButton);
  });
}

// 선택된 날짜를 기준으로 Todo를 필터링하는 함수
function getTodosBySelectedDate() {
  const selectedDateKey = formatDateKey(selectedDate);

  return todos.filter(function (todo) {
    return todo.date === selectedDateKey;
  });
}

// 현재 필터 상태에 맞는 Todo만 반환하는 함수
function getFilteredTodos() {
  const todosBySelectedDate = getTodosBySelectedDate();

  if (currentFilter === "active") {
    return todosBySelectedDate.filter(function (todo) {
      return !todo.isCompleted;
    });
  }

  if (currentFilter === "completed") {
    return todosBySelectedDate.filter(function (todo) {
      return todo.isCompleted;
    });
  }

  return todosBySelectedDate;
}

// 현재 선택된 필터 버튼에 active 클래스를 적용하는 함수
function updateActiveFilterButton() {
  filterButtons.forEach(function (button) {
    // html에서는 data-이름 형식으로 사용자 정의 속성을 추가할 수 있음
    // dataset은 data-이름 형식인 요소를 찾는 것 dataset.filter라는 건 data-filter 속성의 값을 찾는 것
    // data-filter 속성이 없다면 undefined가 리턴되고 밑에 있는 if문에서 걸러짐
    const buttonFilter = button.dataset.filter;

    if (buttonFilter === currentFilter) {
      // 현재 필터에 해당한다면 active 클래스를 추가
      button.classList.add("active");
    } else {
      // 해당하지 않는다면 active 클래스를 제거
      button.classList.remove("active");
    }
  });
}

// Todo를 화면에 다시 그리는 함수
function renderTodos() {
  // 기존 목록을 비운 뒤 현재 날짜와 필터에 맞는 Todo 기준으로 다시 만든다.
  todoList.innerHTML = "";

  const filteredTodos = getFilteredTodos();

  filteredTodos.forEach(function (todo) {
    const todoItem = document.createElement("li");
    todoItem.className = "todo-item";

    const todoText = document.createElement("span");
    todoText.className = "todo-text";
    todoText.textContent = todo.text;

    // 완료 상태라면 취소선 스타일을 적용한다.
    if (todo.isCompleted) {
      todoText.classList.add("completed");
    }

    const buttonContainer = document.createElement("div");
    buttonContainer.className = "todo-actions";

    const editButton = document.createElement("button");
    editButton.className = "action-button";
    editButton.type = "button";
    editButton.textContent = "수정";
    editButton.addEventListener("click", function () {
      editTodo(todo.id);
    });

    const completeButton = document.createElement("button");
    completeButton.className = "action-button";
    completeButton.type = "button";
    completeButton.textContent = todo.isCompleted ? "취소" : "완료";
    completeButton.addEventListener("click", function () {
      toggleTodoCompletion(todo.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "action-button delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "삭제";
    deleteButton.addEventListener("click", function () {
      deleteTodo(todo.id);
    });

    buttonContainer.append(editButton, completeButton, deleteButton);
    todoItem.append(todoText, buttonContainer);
    todoList.appendChild(todoItem);
  });

  // 화면을 다시 그릴 때 날짜, 주간 뷰, 필터 버튼 스타일도 함께 갱신한다.
  updateSelectedDateText();
  renderWeekDates();
  updateActiveFilterButton();
}

// 안내 메시지를 표시하는 함수
function showMessage(message) {
  messageText.textContent = message;
}

// Todo를 생성하는 함수
function addTodo(todoText) {
  const newTodo = {
    id: Date.now(),
    text: todoText,
    isCompleted: false,

    // Todo가 생성될 때 현재 선택된 날짜를 함께 저장한다.
    date: formatDateKey(selectedDate),
  };

  todos.push(newTodo);

  // Todo 추가 후 로컬스토리지에 저장한다.
  saveTodosToLocalStorage();

  renderTodos();
}

// Todo를 수정하는 함수
function editTodo(todoId) {
  const targetTodo = todos.find(function (todo) {
    return todo.id === todoId;
  });

  if (!targetTodo) {
    return;
  }

  const editedText = prompt("수정할 내용을 입력하세요.", targetTodo.text);

  // prompt에서 취소를 누른 경우 수정하지 않는다.
  if (editedText === null) {
    return;
  }

  // 양 옆 공백을 제거해 오류 예방
  const trimmedEditedText = editedText.trim();

  // 수정값이 비어있으면 안내 메시지를 표시하고 수정하지 않는다.
  if (trimmedEditedText === "") {
    showMessage("수정할 내용을 입력해주세요.");
    return;
  }

  targetTodo.text = trimmedEditedText;

  // Todo 수정 후 로컬스토리지에 저장한다.
  saveTodosToLocalStorage();

  showMessage("");
  renderTodos();
}

// Todo 완료 상태를 변경하는 함수
function toggleTodoCompletion(todoId) {
  // map 메소드는 파이썬처럼 배열 내부에 있는 모든 요소들에게 함수를 적용하는 역할
  todos = todos.map(function (todo) {
    if (todo.id === todoId) {
      return {
        ...todo, // todo 객체 내부의 속성을 복사하는 것
        isCompleted: !todo.isCompleted, // 복사된 todo의 isCompleted를 수정
      };
    }

    return todo;
  });

  // Todo 완료 상태 변경 후 로컬스토리지에 저장한다.
  saveTodosToLocalStorage();

  renderTodos();
}

// Todo를 삭제하는 함수
function deleteTodo(todoId) {
  todos = todos.filter(function (todo) {
    return todo.id !== todoId;
  });

  // Todo 삭제 후 로컬스토리지에 저장한다.
  saveTodosToLocalStorage();

  renderTodos();
}

// 필터 상태를 변경하는 함수
function changeTodoFilter(selectedFilter) {
  currentFilter = selectedFilter;
  renderTodos();
}

// 선택된 날짜를 기준으로 이전 주 또는 다음 주로 이동하는 함수
function moveSelectedWeek(weekAmount) {
  const nextSelectedDate = new Date(selectedDate);

  // 1주일은 7일이므로 weekAmount에 7을 곱해서 날짜를 이동한다.
  nextSelectedDate.setDate(selectedDate.getDate() + weekAmount * 7);
  selectedDate = nextSelectedDate;

  showMessage("");
  renderTodos();
}

// 폼 제출 시 Todo를 추가한다.
todoForm.addEventListener("submit", function (event) {
  //
  event.preventDefault();

  const todoText = todoInput.value.trim();

  // 입력값이 비어있으면 Todo를 생성하지 않고 안내 메시지를 보여준다.
  if (todoText === "") {
    showMessage("할 일을 입력해주세요.");
    return;
  }

  addTodo(todoText);

  // 추가 후 입력창과 안내 메시지를 초기화한다.
  todoInput.value = "";
  showMessage("");
  todoInput.focus();
});

// 각 필터 버튼을 클릭하면 해당 상태의 Todo만 보이도록 변경한다.
filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const selectedFilter = button.dataset.filter;
    changeTodoFilter(selectedFilter);
  });
});

// 이전 주 버튼을 클릭하면 선택된 날짜를 7일 전으로 이동한다.
previousWeekButton.addEventListener("click", function () {
  moveSelectedWeek(-1);
});

// 다음 주 버튼을 클릭하면 선택된 날짜를 7일 뒤로 이동한다.
nextWeekButton.addEventListener("click", function () {
  moveSelectedWeek(1);
});

// 페이지가 처음 열릴 때 로컬스토리지에서 Todo 데이터를 불러온다.
loadTodosFromLocalStorage();

// 불러온 Todo 데이터를 기준으로 초기 화면을 렌더링한다.
renderTodos();
