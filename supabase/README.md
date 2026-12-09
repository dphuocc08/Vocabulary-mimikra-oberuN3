# Hướng dẫn cấu hình Supabase & Google OAuth (Giai đoạn 2)

Tài liệu này dành cho chủ dự án để bật nút **Tiếp tục với Google** trên GitHub Pages (`https://dphuocc08.github.io/Vocabulary-mimikra-oberuN3/`) và máy local.

---

## 1. Tạo dự án Supabase và chạy Migration SQL + RLS

1. Vào [Supabase Dashboard](https://supabase.com/dashboard) → tạo dự án mới (hoặc chọn dự án có sẵn).
2. Mở mục **SQL Editor** → **New query** → dán toàn bộ nội dung tệp [`migrations/20261207000001_phase2_auth_and_rls.sql`](./migrations/20261207000001_phase2_auth_and_rls.sql) và bấm **Run**.
   - Script này tạo sẵn các bảng tiến độ (`user_profiles`, `user_vocab_states`, `user_completed_batches`, `user_study_days`, `sync_applied_events`) và bảng quyền `user_roles`, đồng thời bật **Row Level Security (`ENABLE` + `FORCE`)** kiểm tra `(select auth.uid()) = user_id` cho cả 4 thao tác `SELECT`, `INSERT`, `UPDATE`, `DELETE`.
3. Vào **Project Settings → API** (hoặc **API Keys**), sao chép:
   - **Project URL**: dạng `https://<project-ref>.supabase.co`
   - **Publishable key** (`sb_publishable_...` hoặc khóa `anon` public)

> **Quy tắc bảo mật bắt buộc:** Không bao giờ đưa `Client Secret` của Google hay khóa `service_role` / `sb_secret_...` của Supabase vào `.env`, mã nguồn hoặc GitHub Actions Variables cho frontend. Bộ kiểm tra trong `src/config.ts` sẽ tự từ chối khởi tạo nếu phát hiện khóa bí mật trên trình duyệt.

---

## 2. Tạo Google OAuth Client (Web Application)

1. Mở [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Cấu hình **OAuth consent screen** (External, điền tên ứng dụng ví dụ `Ngọc 先生 — Thư viện tiếng Nhật`).
3. Bấm **Create Credentials → OAuth client ID** → chọn loại **Web application**:
   - **Authorized JavaScript origins**:
     - `https://dphuocc08.github.io`
     - `http://localhost:5173`
     - `http://127.0.0.1:4173`
   - **Authorized redirect URIs** (lấy từ Supabase **Authentication → Providers → Google**):
     - `https://<project-ref>.supabase.co/auth/v1/callback`
4. Lưu lại **Client ID** và **Client Secret**.

---

## 3. Khai báo Google Provider và Redirect URLs trong Supabase

1. Trong Supabase Dashboard → **Authentication → Providers → Google**:
   - Bật **Enable Sign in with Google**.
   - Dán **Client ID** và **Client Secret** vừa tạo ở bước 2 → bấm **Save**.
2. Vào **Authentication → URL Configuration**:
   - **Site URL**:
     ```text
     https://dphuocc08.github.io/Vocabulary-mimikra-oberuN3/
     ```
   - **Redirect URLs** (thêm từng dòng):
     ```text
     https://dphuocc08.github.io/Vocabulary-mimikra-oberuN3/
     https://dphuocc08.github.io/Vocabulary-mimikra-oberuN3/**
     http://localhost:5173/**
     http://127.0.0.1:4173/**
     ```

---

## 4. Khai báo biến môi trường cho Local và GitHub Pages

### Khi chạy ở máy local (`npm run dev` / `npm run build`)
Tạo tệp `.env.local` ở thư mục gốc dự án (tệp này đã có trong `.gitignore`, không bị đẩy lên Git):

```dotenv
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

### Khi triển khai qua GitHub Actions lên GitHub Pages
Vào repo GitHub → **Settings → Secrets and variables → Actions → tab Variables** → tạo 2 Repository Variables:
- `VITE_SUPABASE_URL` = `https://<project-ref>.supabase.co`
- `VITE_SUPABASE_PUBLISHABLE_KEY` = `sb_publishable_...`

Workflow [`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml) đã đọc sẵn 2 biến này khi chạy `npx vite build`.

---

## 5. Cấp quyền Admin từ phía máy chủ (chuẩn bị cho Giai đoạn 5)

Sau khi chủ dự án đăng nhập Google lần đầu, mở **Supabase SQL Editor** (chạy với quyền máy chủ) để cấp quyền `admin`:

```sql
insert into public.user_roles (user_id, role, granted_by)
select id, 'admin', 'owner-sql-editor'
from auth.users
where email = 'email-chu-du-an@gmail.com'
on conflict (user_id) do update set role = excluded.role;
```
