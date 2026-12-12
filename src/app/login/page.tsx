import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";
import { getCurrentUser, safeNext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const dest = safeNext(next);
  if (await getCurrentUser()) redirect(dest);

  return (
    <AuthShell
      title="Chào mừng trở lại"
      subtitle="Đăng nhập để đăng ký sự kiện và quản lý vé của bạn."
    >
      <AuthForm mode="login" next={dest} />
    </AuthShell>
  );
}