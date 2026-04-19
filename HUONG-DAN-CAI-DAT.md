# 🏥 Hướng Dẫn Cài Đặt NutriTrack + Supabase
### Dành cho người không có nền tảng kỹ thuật

---

## Trước khi bắt đầu — Bạn cần cài 3 thứ này (miễn phí)

### 1. Cài Node.js
→ Vào trang: https://nodejs.org
→ Nhấn nút **"LTS"** (bên trái, màu xanh lá)
→ Tải về và cài như phần mềm bình thường (Next → Next → Install)
→ Kiểm tra: Mở **Command Prompt** (Windows) hoặc **Terminal** (Mac), gõ:
```
node --version
```
Nếu thấy số kiểu `v20.x.x` là thành công ✅

### 2. Cài Git
→ Vào trang: https://git-scm.com
→ Nhấn **Download** → cài như bình thường
→ Không cần cấu hình gì thêm

### 3. Tạo tài khoản Supabase (miễn phí)
→ Vào: https://supabase.com
→ Nhấn **"Start your project"** → Đăng ký bằng email hoặc GitHub
→ Xác nhận email

---

## BƯỚC 1 — Giải nén source code

1. Tải file `nutritrack-supabase.zip` về máy
2. Chuột phải vào file → **"Extract All"** (Windows) hoặc double-click (Mac)
3. Bạn sẽ có thư mục tên `nutritrack-supabase`

---

## BƯỚC 2 — Tạo Database trên Supabase

**2.1** Đăng nhập vào https://supabase.com/dashboard

**2.2** Nhấn nút **"New project"** (màu xanh)

**2.3** Điền thông tin:
- **Name**: `nutritrack` (hoặc tên bạn muốn)
- **Database Password**: Đặt mật khẩu mạnh → **GHI LẠI MẬT KHẨU NÀY** (cần dùng sau)
- **Region**: Chọn `Southeast Asia (Singapore)` — gần Việt Nam nhất
- Nhấn **"Create new project"**

⏳ Chờ khoảng 1-2 phút để Supabase tạo database...

**2.4** Vào **SQL Editor** (menu bên trái, icon hình cái bút)

**2.5** Nhấn **"New query"**

**2.6** Mở file `backend/db/schema.sql` trong thư mục vừa giải nén bằng Notepad
→ Chọn tất cả (Ctrl+A) → Copy (Ctrl+C)

**2.7** Dán vào ô SQL Editor của Supabase (Ctrl+V)

**2.8** Nhấn nút **"Run"** (hoặc Ctrl+Enter)

→ Nếu thấy dòng chữ `Success. No rows returned` là thành công ✅

---

## BƯỚC 3 — Lấy thông tin kết nối từ Supabase

**3.1** Vào **Settings** (menu bên trái, icon bánh răng)

**3.2** Chọn **"Database"**

**3.3** Kéo xuống phần **"Connection parameters"** → chọn tab **"Session"**

**3.4** Bạn sẽ thấy các thông tin như này:
```
Host:     db.xxxxxxxxxxxxxxxx.supabase.co
Database: postgres
Port:     5432
User:     postgres
```

**3.5** Mở file `backend/.env` bằng Notepad
→ Thay thế các dòng theo thông tin vừa lấy:

```
# Ví dụ của bạn sẽ trông như thế này:
DB_HOST=aws-0-ap-southeast-1.pooler.supabase.com
DB_PORT=6543
DB_NAME=postgres
DB_USER=postgres.abcdefghijklmn
DB_PASSWORD=MatKhauBanDaDatOBuoc2
```

→ Lưu file (Ctrl+S)

> 💡 **Mẹo tìm đúng thông tin**: Trong phần Connection string, chọn mode "Transaction" và copy chuỗi — bạn sẽ thấy đầy đủ host, user, port

---

## BƯỚC 4 — Chạy Backend (API Server)

**4.1** Mở **Command Prompt** (Windows) hoặc **Terminal** (Mac)

**4.2** Di chuyển vào thư mục backend:
```
cd đường-dẫn-tới-thư-mục/nutritrack-supabase/backend
```

Ví dụ trên Windows:
```
cd C:\Users\TenBan\Downloads\nutritrack-supabase\backend
```

Ví dụ trên Mac:
```
cd ~/Downloads/nutritrack-supabase/backend
```

**4.3** Cài các thư viện cần thiết (chỉ làm 1 lần):
```
npm install
```
→ Chờ vài phút, thấy nhiều dòng chạy là bình thường

**4.4** Khởi động server:
```
npm start
```

→ Nếu thấy 2 dòng này là thành công ✅
```
🏥 NutriTrack API đang chạy tại http://localhost:5000
✅ Đã kết nối Supabase
```

> ⚠️ **Giữ cửa sổ này mở** — đừng đóng, backend cần chạy liên tục

---

## BƯỚC 5 — Chạy Frontend (Giao diện web)

**5.1** Mở thêm một cửa sổ **Command Prompt / Terminal mới** (đừng đóng cái cũ)

**5.2** Di chuyển vào thư mục frontend:
```
cd đường-dẫn-tới-thư-mục/nutritrack-supabase/frontend
```

**5.3** Cài thư viện (chỉ làm 1 lần):
```
npm install
```

**5.4** Khởi động giao diện:
```
npm start
```

→ Trình duyệt sẽ tự động mở trang http://localhost:3000
→ Nếu không tự mở, mở trình duyệt và gõ: `http://localhost:3000`

---

## BƯỚC 6 — Đăng nhập lần đầu

Dùng tài khoản mặc định:

| Tài khoản | Mật khẩu |
|-----------|----------|
| `admin` | `admin123` |
| `dietitian` | `dietitian123` |

> 🔐 **Quan trọng**: Đổi mật khẩu ngay sau khi đăng nhập lần đầu!

---

## Các lỗi thường gặp và cách xử lý

### ❌ Lỗi "Cannot connect to database"
→ Kiểm tra lại file `backend/.env`:
- DB_PASSWORD có đúng mật khẩu Supabase không?
- DB_HOST có copy đúng không? (không có khoảng trắng thừa)
- Thử chạy lại: `npm start`

### ❌ Lỗi "npm is not recognized"
→ Node.js chưa cài đúng → Cài lại từ https://nodejs.org
→ Sau khi cài xong, đóng và mở lại Command Prompt

### ❌ Trang web trắng hoặc lỗi
→ Kiểm tra cửa sổ backend có đang chạy không
→ Thử refresh trang (F5)
→ Mở Developer Tools (F12) → xem tab Console có thông báo lỗi gì

### ❌ Lỗi "Port 5000 already in use"
→ Gõ lệnh sau để tắt tiến trình đang dùng port đó:
- Windows: `netstat -ano | findstr :5000` rồi `taskkill /PID [số] /F`
- Mac: `lsof -ti:5000 | xargs kill`

---

## Mỗi lần muốn dùng lại hệ thống

Bạn cần mở **2 cửa sổ Terminal** và chạy:

**Cửa sổ 1 — Backend:**
```
cd .../nutritrack-supabase/backend
npm start
```

**Cửa sổ 2 — Frontend:**
```
cd .../nutritrack-supabase/frontend
npm start
```

→ Vào http://localhost:3000 là xong!

---

## Xem dữ liệu trực tiếp trên Supabase

Supabase có giao diện như Google Sheets để xem data:

1. Vào https://supabase.com/dashboard
2. Chọn project `nutritrack`
3. Click **"Table Editor"** (menu trái)
4. Chọn bảng `patients` hoặc `nutrition_records`
→ Bạn có thể xem, sửa, thêm dữ liệu trực tiếp!

---

*Nếu gặp vấn đề khác, chụp màn hình thông báo lỗi và liên hệ hỗ trợ kỹ thuật.*
