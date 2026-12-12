import { sql } from "@/lib/db";

// Ghi nhật ký hoạt động; lỗi ghi log không làm hỏng thao tác chính
export async function logActivity(user: { id: number; name: string }, action: string, target: string) {
  try {
    await sql`INSERT INTO activity_log (user_id, user_name, action, target)
      VALUES (${user.id}, ${user.name}, ${action}, ${target.slice(0, 200)})`;
  } catch {
    // bảng chưa tạo thì bỏ qua
  }
}