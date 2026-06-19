export type Todo = {
  id: number;
  title: string;
  description: string | null;
  completed: boolean;
  created_time: string;
  priority: number;
};

export type TodoCreate = {
  title: string;
  description: string;
  priority: number;
  completed?: boolean;
  created_time: string;
};

export type TodoUpdate = Partial<TodoCreate> & {
  title: string;
  description: string;
  priority: number;
  completed: boolean;
  created_time: string;
};
