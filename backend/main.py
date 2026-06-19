import os
from datetime import datetime

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from sqlalchemy import DateTime, create_engine, Column, Integer, String, Boolean, inspect, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import Session, sessionmaker
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware


# DB 설정
# 데이터베이스 URL은 env.local에서 가져오도록 변경
DATABASE_URL = "sqlite:///./todos.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
load_dotenv()  # .env.local 파일 로드
origins = [os.getenv("CORS_ORIGIN", "http://localhost:3000")]  # 환경 변수에서 FRONTEND_URL 가져오기, 기본값은 http://localhost:3000

# DB 모델 (테이블 구조 정의)
class Todo(Base):
    __tablename__ = "todos"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String, nullable=True, index=True)
    completed = Column(Boolean, default=False)
    created_time = Column(DateTime)
    priority = Column(Integer, default=0) # 0 ~ 4

# Pydantic 스키마 (요청/응답 데이터 구조 정의)
# GET : Todo 목록 전부 조회
# POST : Todo 생성 - 정상적으로 생성될 경우 201 상태코드 반환, 오류가 발생할 경우 400 상태코드 반환
# DELETE : Todo 삭제
# PUT : Todo 수정
# 날짜를 프론트에서 전달 받은 값으로 사용하기 위해 수정 필요
class TodoCreate(BaseModel):
    title: str
    description: str = None
    priority: int = 0
    completed: bool = False
    created_time: datetime | None = None


class TodoResponse(BaseModel):
    id: int
    title: str
    description: str = None
    completed: bool
    created_time: datetime
    priority: int



def ensure_todo_table_columns():
    inspector = inspect(engine)
    if "todos" not in inspector.get_table_names():
        return

    existing_columns = {column["name"] for column in inspector.get_columns("todos")}
    required_columns = {
        "title": "ALTER TABLE todos ADD COLUMN title VARCHAR DEFAULT ''",
        "description": "ALTER TABLE todos ADD COLUMN description VARCHAR",
        "completed": "ALTER TABLE todos ADD COLUMN completed BOOLEAN DEFAULT 0",
        "created_time": "ALTER TABLE todos ADD COLUMN created_time DATETIME",
        "priority": "ALTER TABLE todos ADD COLUMN priority INTEGER DEFAULT 0",
    }

    # SQLite는 create_all만으로 기존 테이블에 컬럼을 추가하지 않아 누락 컬럼을 직접 보강합니다.
    with engine.begin() as connection:
        for column_name, alter_statement in required_columns.items():
            if column_name not in existing_columns:
                connection.execute(text(alter_statement))


# 테이블 생성
ensure_todo_table_columns()
Base.metadata.create_all(bind=engine)

# FastAPI 앱 생성
app = FastAPI(title="Todo API")

# FastAPI 앱 미들웨어 및 CORS 설정
app.add_middleware(
    # 필요한 부분을 직접 작성해보세요.
    CORSMiddleware,
    allow_origins=origins, # 허용할 프론트엔드 주소 목록
    allow_credentials=True, # 쿠키나 인증정보를 포함한 요청 허용 여부
    allow_methods=["*"], # 허용할 HTTP 메소드
    allow_headers=["*"] # 허용할 HTTP 헤더
)

# DB 세션 의존성
def get_db():
    # 필요한 부분을 직접 작성해보세요.
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# 엔드포인트 구현
# API 목록에 해당되는 부분을 직접 구현해보세요.

# get 함수 구현
@app.get("/todos", response_model=list[TodoResponse])
def read_todos(db: Session = Depends(get_db)):
    todos = db.query(Todo).order_by(Todo.priority.asc(), Todo.id.desc()).all()
    # 기존 DB에 created_time 없이 저장된 항목이 있으면 응답 직전에 현재 시간으로 보정합니다.
    for todo in todos:
        if todo.created_time is None:
            todo.created_time = datetime.now()
    db.commit()
    return todos

# post 함수 구현
@app.post("/todos", response_model=TodoResponse, status_code=201)
def create_todo(todo: TodoCreate, db: Session = Depends(get_db)):
    # 프론트에서 선택한 날짜가 있으면 그대로 저장하고, 없을 때만 현재 시간을 사용합니다.
    db_todo = Todo(
        title=todo.title,
        description=todo.description,
        priority=todo.priority,
        completed=todo.completed,
        created_time=todo.created_time or datetime.now(),
    )
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo

# delete 함수 구현
@app.delete("/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    db.delete(todo)
    db.commit()
    return

# put 함수 구현
@app.put("/todos/{todo_id}", response_model=TodoResponse)
def update_todo(todo_id: int, todo: TodoCreate, db: Session = Depends(get_db)):
    db_todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not db_todo:
        raise HTTPException(status_code=404, detail="Todo not found")
    db_todo.title = todo.title
    db_todo.description = todo.description
    db_todo.priority = todo.priority
    db_todo.completed = todo.completed
    db_todo.created_time = todo.created_time or db_todo.created_time
    db.commit()
    db.refresh(db_todo)
    return db_todo
