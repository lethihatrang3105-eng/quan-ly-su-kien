import { AuthShell } from "@/components/auth-shell";
import { ResetForm } from "@/components/password-forms";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return (
    <AuthShell title="Đặt mật khẩu mới" subtitle="Mật khẩu cần ít nhất 8 ký tự.">
      <ResetForm token={token} />
    </AuthShell>
  );
}