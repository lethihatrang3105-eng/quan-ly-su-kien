import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const CONTACT_EMAIL = "lethihatrang@gmail.com";

const faqs = [
  ["Làm sao để đăng ký sự kiện?", "Đăng nhập, mở sự kiện rồi bấm Đăng ký tham dự."],
  ["Vé của tôi ở đâu?", "Bấm biểu tượng vé ở góc trên bên phải. Mỗi vé có một mã QR để check-in."],
  ["Hủy đăng ký thế nào?", "Vào Vé của tôi và bấm Hủy đăng ký. Vé đã check-in thì không hủy được."],
  ["Sự kiện có phí thì thanh toán ra sao?", "Web chưa hỗ trợ thanh toán online. Hãy liên hệ ban tổ chức."],
];

export default function SupportPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-3xl font-bold">Hỗ trợ</h1>
        <div className="mt-6 space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="rounded-xl border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer font-medium">{q}</summary>
              <p className="mt-2 text-slate-600">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-slate-600">
          Cần giúp thêm? Gửi email tới{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-indigo-600">{CONTACT_EMAIL}</a>.
        </p>
      </div>
      <SiteFooter />
    </main>
  );
}