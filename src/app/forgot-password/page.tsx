import { AuthShell } from "@/components/auth-shell";
import { ForgotForm } from "@/components/password-forms";

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Quên mật khẩu" subtitle="Nhập email để nhận link đặt lại mật khẩu.">
      <ForgotForm />
    </AuthShell>
  );
}