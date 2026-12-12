"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 text-center">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Đã có lỗi xảy ra</h1>
        <p className="mt-2 text-slate-500">Vui lòng thử lại sau ít phút.</p>
        <button
          onClick={() => reset()}
          className="mt-8 rounded-xl bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-700"
        >
          Thử lại
        </button>
      </div>
    </main>
  );
}