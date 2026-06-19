// 데이터 로딩 중 보여줄 화면
// 로딩중입니다 잠시만 기다려주세요 😢 메시지 출력
export default function Loading() {
  return (
    <main className="app-shell">
      <p className="empty-message w-full max-w-3xl">불러오는 중입니다.</p>
    </main>
  );
}
