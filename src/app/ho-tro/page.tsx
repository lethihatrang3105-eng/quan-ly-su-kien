import { Mail, MessageCircle, Phone } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const PHONE = "0866643427";
const EMAIL = "lethihatrang@gmail.com";

const contacts = [
  { href: `tel:${PHONE}`, label: "Gọi điện", detail: PHONE, icon: Phone },
  { href: `https://zalo.me/${PHONE}`, label: "Nhắn Zalo", detail: PHONE, icon: MessageCircle },
  { href: `mailto:${EMAIL}`, label: "Gửi email", detail: EMAIL, icon: Mail },
];

const faqs = [
  ["Làm sao để đăng ký sự kiện?", "Đăng nhập, mở sự kiện rồi bấm Đăng ký tham dự."],
  ["Tôi đăng ký cho bạn bè được không?", "Được. Bấm Thêm vé cho bạn bè và nhập tên từng người, tối đa 5 vé cho một sự kiện."],
  ["Vé của tôi ở đâu?", "Bấm biểu tượng vé ở góc trên hoặc mở menu tài khoản, chọn Vé của tôi. Bạn có thể tải vé về máy dưới dạng ảnh."],
  ["Sự kiện hết chỗ thì sao?", "Bấm Vào danh sách chờ. Khi có chỗ trống, chuông thông báo trên web sẽ báo cho bạn."],
  ["Hủy đăng ký thế nào?", "Vào Vé của tôi và bấm Hủy đăng ký. Vé đã check-in thì không hủy được."],
  ["Sự kiện có phí thì thanh toán ra sao?", "Web chưa hỗ trợ thanh toán online. Bạn thanh toán trực tiếp với ban tổ chức."],
];

export default function SupportPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />

      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-14 lg:grid-cols-[300px_1fr]">
        <aside>
          <h1 className="text-4xl font-bold">Hỗ trợ</h1>
          <p className="mt-3 text-slate-600">
            Chúng tôi trả lời từ 8:00 đến 17:00, thứ 2 đến thứ 6.
          </p>
          <div className="mt-6 space-y-3">
            {contacts.map(({ href, label, detail, icon: Icon }) => (
              <a
                key={label}
                href={href}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 hover:border-indigo-400"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-medium">{label}</span>
                  <span className="block truncate text-sm text-slate-500">{detail}</span>
                </span>
              </a>
            ))}
          </div>
        </aside>

        <section>
          <h2 className="mb-4 text-xl font-bold">Câu hỏi thường gặp</h2>
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-6">
            {faqs.map(([q, a]) => (
              <details key={q} name="faq" className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                  {q}
                  <span className="text-2xl leading-none text-indigo-600 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <SiteFooter />
    </main>
  );
}