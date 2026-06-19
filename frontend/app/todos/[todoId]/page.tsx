import TodoEditPage from "@/components/TodoEditPage";

type EditTodoRouteProps = {
  params: Promise<{ todoId: string }>;
};

export default async function EditTodoRoute({ params }: EditTodoRouteProps) {
  const { todoId } = await params;

  return <TodoEditPage todoId={Number(todoId)} />;
}
