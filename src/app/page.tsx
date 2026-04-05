import Dashboard from "@/components/Dashboard";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-200">
      <div className="max-w-6xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl mb-4">
            AI 실시간 뉴스 요약
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            원하는 키워드의 최신 뉴스를 검색하고, 인공지능이 분석한 핵심 내용을 한눈에 파악하세요.
          </p>
        </header>
        <Dashboard />
      </div>
    </main>
  );
}
