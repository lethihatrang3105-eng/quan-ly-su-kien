import { FeaturedSlot } from "@/components/featured-slot";
import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { ContactFab } from "@/components/contact-fab";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const font = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
});

const description = "Tìm sự kiện, đăng ký nhận vé QR và check-in trong vài giây.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "EventHub - Quản lý sự kiện", template: "%s | EventHub" },
  description,
  openGraph: {
    title: "EventHub - Quản lý sự kiện",
    description,
    locale: "vi_VN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className={`${font.className} antialiased`}>
        {children}
        <ContactFab />
        <FeaturedSlot />
      </body>
    </html>
  );
}