# Hệ thống Quản lý Hiến máu Tình nguyện – TNUT (Blood Donation Management System)

Dự án xây dựng ứng dụng web hỗ trợ quản lý hoạt động hiến máu tình nguyện tại Trường Đại học Công nghiệp Thái Nguyên (TNUT), phục vụ cho học phần **Kiến trúc và thiết kế phần mềm**.

Hệ thống được thiết kế theo mô hình **Client–Server** kết hợp **Kiến trúc phân lớp 3 tầng (3-Layer Architecture)**, tích hợp cập nhật dữ liệu thời gian thực (Real-time) bằng **Server-Sent Events (SSE)**.

---

## 🚀 Đường dẫn Demo trực tuyến

* **URL Demo (Render):** `https://blood-donation-tnut.onrender.com`
* **Cổng Sinh viên:** `/` (`public/index.html`)
* **Cổng Điều phối viên (Admin):** `/admin.html` (`public/admin.html`)

---

## 🔑 Tài khoản thử nghiệm (Demo Accounts)

| Vai trò | Tên đăng nhập | Mật khẩu | Ghi chú kiểm thử |
| :--- | :--- | :--- | :--- |
| **Điều phối viên (Admin)** | `admin` | `123456` | Quản lý chiến dịch, khung giờ, duyệt hồ sơ, điểm danh, thống kê |
| **Sinh viên** | `sv1` | `123456` | Đăng ký ca, đổi ca, hủy lịch, cập nhật thông tin cá nhân |
| **Sinh viên (Test chặn 12 tuần)** | `sv2` | `123456` | Có ngày hiến gần nhất chưa đủ 84 ngày (test quy tắc giãn cách) |

---

## 🏗️ Kiến trúc hệ thống & Cấu trúc mã nguồn

Hệ thống tách biệt rõ ràng giữa phía **Client** và **Server** theo 3 lớp xử lý:

```text
blood-donation-tnut/
├── public/                     # Giao diện phía Client (HTML, Bootstrap 5, JS)
│   ├── index.html              # Cổng Sinh viên (Đăng nhập, Đăng ký, Đổi/Hủy ca, Lịch sử)
│   └── admin.html              # Cổng Điều phối viên (Quản lý chiến dịch, Duyệt hồ sơ, Thống kê)
├── src/                        # Mã nguồn Backend (Node.js + Express)
│   ├── presentation/           # Presentation Layer (Tiếp nhận HTTP Request / SSE)
│   │   └── routes.js           # Định nghĩa toàn bộ RESTful API & /api/stream
│   ├── businessLogic/          # Business Logic Layer (Xử lý quy tắc nghiệp vụ)
│   │   └── donationService.js  # Kiểm tra trùng lịch, sức chứa, quy tắc 84 ngày
│   └── dataAccess/             # Data Access Layer (Truy xuất cơ sở dữ liệu)
│       └── db.js               # Khởi tạo SQLite (better-sqlite3) & schema 7 bảng
├── blood_donation.db           # Cơ sở dữ liệu SQLite (tự động tạo khi chạy)
├── package.json
└── README.md
```

---

## 🛠️ Công nghệ sử dụng (Phiên bản Demo/MVP)

* **Frontend:** HTML5, CSS3, Bootstrap 5, JavaScript (Vanilla JS), EventSource (SSE).
* **Backend:** Node.js, Express.js.
* **Cơ sở dữ liệu:** SQLite (`better-sqlite3`) với ràng buộc khóa ngoại (`FOREIGN KEY`).
* **Triển khai (Deployment):** GitHub & Render.com.

> **Lưu ý về tài liệu kiến trúc:** Trong báo cáo lý thuyết, nhóm đề xuất định hướng mở rộng bằng *ReactJS + Spring Boot/NestJS + PostgreSQL*. Trong phạm vi bản demo/MVP thực tế này, nhóm sử dụng *HTML/Bootstrap + Node.js/Express + SQLite* để tối ưu thời gian phát triển và triển khai miễn phí trên Render.

---

## 🗄️ Mô hình Cơ sở dữ liệu (7 bảng chính)

1. **`users`**: Lưu tài khoản, thông tin cá nhân, vai trò (`STUDENT`/`COORDINATOR`), nhóm máu, ngày hiến gần nhất.
2. **`campaigns`**: Quản lý thông tin các đợt/chiến dịch hiến máu.
3. **`time_slots`**: Quản lý các khung giờ tiếp nhận và sức chứa tối đa (`max_capacity`) của từng chiến dịch.
4. **`registrations`**: Lưu lượt đăng ký ca hiến máu của sinh viên và trạng thái tham gia.
5. **`donation_results`**: Ghi nhận thể tích máu đã hiến (`volume_ml`) và ghi chú sức khỏe sau hiến.
6. **`profile_update_requests`**: Lưu các yêu cầu chỉnh sửa thông tin cá nhân chờ Điều phối viên phê duyệt.
7. **`notifications`**: Lưu thông báo hệ thống kèm trạng thái xử lý (`status`, `retry_count`, `sent_at`).

---

## ⚙️ Các chức năng chính đã hoàn thiện

### Dành cho Sinh viên
* Đăng ký tài khoản mới và đăng nhập theo vai trò.
* Xem danh sách chiến dịch, thời gian và số ghế trống của từng khung giờ theo thời gian thực.
* Đăng ký ca hiến máu (hiển thị trạng thái **`✓ Đã đăng ký`** ngay tại ca đã chọn).
* Đổi lịch sang khung giờ khác (tự động hoàn trả ghế ở ca cũ) và Hủy lịch đăng ký.
* Gửi yêu cầu cập nhật thông tin cá nhân (hỗ trợ nhập chữ tự do cho **Nhóm máu** kèm gợi ý nhanh).
* Xem **Lịch sử hiến máu** và kết quả sau hiến máu do Điều phối viên cập nhật.

### Dành cho Điều phối viên (Admin)
* Tạo, cập nhật, quản lý chiến dịch và các khung giờ hiến máu.
* Xem danh sách đăng ký, tìm kiếm sinh viên và lọc theo nhóm máu.
* Phê duyệt / từ chối yêu cầu cập nhật hồ sơ của sinh viên.
* Điểm danh, ghi nhận kết quả hiến máu và tự động cập nhật ngày hiến gần nhất.
* Thống kê tổng quan số lượng đăng ký và tình trạng các ca hiến máu.

### Giải pháp kỹ thuật phi chức năng
* **Kiểm soát nghiệp vụ:** Ngăn đăng ký trùng ca trong cùng chiến dịch, ngăn vượt quá sức chứa khung giờ và chặn đăng ký khi chưa đủ 84 ngày giãn cách.
* **Cập nhật thời gian thực (SSE):** Tự động đồng bộ dữ liệu giữa trang Admin và trang Sinh viên qua `/api/stream` mà không cần tải lại trang.

---

## 💻 Hướng dẫn cài đặt và chạy ở máy local

1. **Clone mã nguồn về máy:**
   ```bash
   git clone <URL_REPO_GITHUB_CUA_BAN>
   cd blood-donation-tnut
   ```

2. **Cài đặt các thư viện cần thiết:**
   ```bash
   npm install
   ```

3. **Khởi chạy server:**
   ```bash
   npm start
   ```

4. **Truy cập ứng dụng trên trình duyệt:**
   * Trang Sinh viên: `http://localhost:3000`
   * Trang Điều phối viên: `http://localhost:3000/admin.html`

---

## 🔒 Lưu ý về bảo mật & hạn chế bản Demo

* Mật khẩu tài khoản mẫu hiện được lưu dạng văn bản thường (`123456`) nhằm thuận tiện cho việc kiểm thử và thuyết trình. Khi đưa vào vận hành thực tế sẽ bổ sung mã hóa mật khẩu (`bcrypt`) và xác thực phiên bằng JWT middleware.
* Do sử dụng gói miễn phí của Render, cơ sở dữ liệu SQLite (`blood_donation.db`) có thể được khởi tạo lại về dữ liệu mẫu khi server khởi động lại.

---

## 👥 Nhóm thực hiện (Nhóm 12 – ICTU)

* **Giảng viên hướng dẫn:** Nguyễn Thị Dung
* **Thành viên:**
  * DTC235180107 – Nguyễn Hữu Kỳ
  * DTC235180014 – Nguyễn Vũ Hồng Anh
  * DTC235180053 – Phạm Anh Đức
