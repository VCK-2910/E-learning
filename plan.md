# TÀI LIỆU YÊU CẦU NGHIỆP VỤ (B### USINESS REQUIREMENTS DOCUMENT - BRD)

**Dự án:** Ứng dụng Hỗ trợ Học tập Trực tuyến (E-learning Platform)
**Giai đoạn:** Giai đoạn 1 - MVP (Minimum Viable Product)
**Tài liệu tham chiếu:** `plan.md`

---

## 1. Tổng quan dự án (Executive Summary)

Dự án E-learning Platform được xây dựng với tầm nhìn số hóa và dân chủ hóa cơ hội tiếp cận tri thức, tạo ra một hệ sinh thái học tập linh hoạt. Giá trị cốt lõi của sản phẩm ở giai đoạn MVP là cung cấp một nền tảng trung gian (marketplace) ổn định, bảo mật và dễ sử dụng, kết nối trực tiếp **Giảng viên** (những chuyên gia muốn đóng gói và thương mại hóa kiến thức qua video/tài liệu) và **Học viên** (những người có nhu cầu nâng cao kỹ năng mọi lúc, mọi nơi).

## 2. Mục tiêu Kinh doanh (B### usiness Objectives)

Các mục tiêu SMART thiết lập cho nền tảng trong 12 tháng đầu tiên kể từ thời điểm Golive (Launch):

1. **Acquisition (Người dùng mới):** Thu hút và kích hoạt thành công 10,000 Học viên (có ít nhất 1 lần đăng nhập và xem 1 bài giảng miễn phí/trả phí) trong năm đầu tiên.
2. **Supply (Nguồn cung nội dung):** Onboard thành công 100 Giảng viên được xác thực, xuất bản ít nhất 200 khóa học hợp lệ lên hệ thống trong 6 tháng đầu.
3. **Revenue (Doanh thu):** Đạt Tổng giá trị giao dịch (GMV - Gross Merchandise Value) 1.2 tỷ VNĐ (tương đương ~$50,000) vào cuối tháng thứ 12.
4. **Engagement (Tương tác):** Đạt tỷ lệ hoàn thành khóa học trung bình (Course Completion Rate) ở mức tối thiểu 25%.

## 3. Đối tượng Người dùng (### User Personas)

* **Học viên (Learner):** Sinh viên hoặc người đi làm mong muốn nâng cao kỹ năng (Upskilling). Yêu cầu cốt lõi: Nền tảng dễ điều hướng, thanh toán nhanh chóng, hỗ trợ học tập đa nền tảng (đặc biệt là Mobile Web), và trình phát video mượt mà.
* **Giảng viên (Instructor):** Chuyên gia có chuyên môn nhưng có thể không rành về kỹ thuật. Yêu cầu cốt lõi: Công cụ quản trị nội dung (CMS) kéo thả trực quan, báo cáo doanh thu minh bạch, quy trình rút tiền (payout) rõ ràng và cơ chế bảo vệ bản quyền video.
* **Quản trị viên (Admin/Platform Operator):** Nhân sự vận hành của công ty. Yêu cầu cốt lõi: Bảng điều khiển (Dashboard) tổng quan, công cụ kiểm duyệt khóa học/người dùng, quản lý dòng tiền và các chiến dịch khuyến mãi (Coupon).

## 4. Phạm vi Dự án (Project Scope)

**Tính năng In-scope (Trong phạm vi MVP):**

* Đăng ký/Đăng nhập (Email, Google Auth).
* LMS/CMS cơ bản cho Giảng viên (Tạo khóa học, tải lên Video, thêm Text/Tài liệu, tạo Trắc nghiệm - Quiz đơn giản).
* Mua hàng & Thanh toán qua cổng thanh toán nội địa (VNPAY hoặc MoMo).
* Trình phát Video (Video Player) có theo dõi tiến độ (Progress Tracking).
* Trang quản trị (Admin Dashboard) để kiểm duyệt nội dung và đối soát tài chính.

**Tính năng Out-of-scope (Ngoài phạm vi MVP - Roadmap Phase 2 & 3):**

* Hệ thống gợi ý khóa học bằng Trí tuệ nhân tạo (AI Recommendation Engine).
* Lớp học trực tiếp (Livestream/Webinar Integration).
* Ứng dụng Native Mobile (iOS/Android App) - MVP sẽ dùng Responsive Web App.
* Hệ thống Gamification phức tạp (Huy hiệu, Bảng xếp hạng, Điểm thưởng).
* Mô hình kinh doanh dạng đăng ký gói thành viên (Subscription/Membership).

## 5. Yêu cầu Chức năng (Functional Requirements)

| Phân hệ (Module) | Vai trò (Role) | Mô tả Yêu cầu chi tiết (Description) |
| --- | --- | --- |
| **Quản lý Tài khoản** | Học viên / Giảng viên | Cho phép đăng ký/đăng nhập bằng Email và Google/Facebook SSO. Cập nhật hồ sơ cá nhân (Avatar, Bio). Quản lý đổi/quên mật khẩu (qua OTP/Email Link). |
| **LMS/CMS Giảng viên** | Giảng viên | Cung cấp giao diện tạo cấu trúc khóa học (Chương, Bài học). Cho phép upload video (MP4), tài liệu (PDF) và thiết lập bài Quiz (Multiple Choice). Định giá khóa học và gửi yêu cầu phê duyệt (Submit for Review). |
| **Thanh toán & Đơn hàng** | Học viên | Thêm khóa học vào Giỏ hàng (Cart), áp dụng mã giảm giá (Coupon). Thanh toán qua cổng tích hợp (One-time payment). Nhận hóa đơn điện tử/Email xác nhận. |
| **Thanh toán & Đơn hàng** | Giảng viên | Xem ví điện tử (E-wallet) ghi nhận doanh thu (sau khi trừ phí nền tảng). Gửi yêu cầu Rút tiền (Payout Request) về tài khoản ngân hàng đã liên kết. |
| **Trải nghiệm Học tập** | Học viên | Trình phát video tiêu chuẩn (Play, Pa### use, Speed control 1x/1.5x/2x). Hiển thị thanh tiến độ học tập (Progress bar). Làm bài Quiz và nhận kết quả tức thì. Hệ thống đánh giá/Review khóa học sau khi hoàn thành >20%. |
| **Quản trị Hệ thống** | Admin | Duyệt/Từ chối khóa học mới từ Giảng viên. Khóa/Mở khóa tài khoản vi phạm. Quản lý danh mục (Categories). Xử lý yêu cầu rút tiền của Giảng viên (Đánh dấu Đã thanh toán). |
| **Báo cáo Thống kê** | Cả 3 vai trò | Học viên: Lịch sử học tập. Giảng viên: Bảng thống kê số lượng học viên, doanh thu theo tháng. Admin: Tổng quan GMV, biểu đồ tăng trưởng người dùng. |

## 6. Yêu cầu Phi chức năng (Non-Functional Requirements)

* **Hiệu năng (Performance):**
* Hệ thống đáp ứng đồng thời (CCU): 1,000 người dùng trong giai đoạn MVP.
* Thời gian tải trang trung bình (Page Load Time) < 3 giây.
* Thời gian bắt đầu phát video (Video Start Time) < 2 giây với mạng tiêu chuẩn.


* **Bảo mật & Bản quyền (Security & Compliance):**
* **DRM (Digital Rights Management):** Áp dụng mã hóa HLS AES-128 cơ bản và URL Signing để hạn chế tối đa việc dùng IDM/Tools tải lậu video. Khuyến nghị đóng dấu bản quyền động (Dynamic Watermarking) hiển thị ### User ID của học viên lên video.
* **Thanh toán:** Không lưu trữ trực tiếp dữ liệu thẻ tín dụng; toàn bộ luồng thanh toán phải tuân thủ chuẩn PCI-DSS thông qua nhà cung cấp Cổng thanh toán.


* **Tính tương thích (Compatibility):** Giao diện Responsive hoạt động tốt trên các trình duyệt phổ biến (Chrome, Safari, Edge) và tối ưu hóa UI/UX trên giao diện thiết bị di động (Mobile Web).
* **Khả năng sẵn sàng (Availability):** Cam kết Uptime hệ thống ở mức 99.9%, sử dụng kiến trúc Cloud (AWS hoặc GCP) kết hợp CDN (Content Delivery Network) để stream video mượt mà.

## 7. Rủi ro & Giả định (Risks & Assumptions)

### Giả định (Assumptions):

* Người dùng có kết nối internet băng thông rộng (tối thiểu 5 Mbps) để xem video chất lượng 720p/1080p.
* Các API của bên thứ 3 (Cổng thanh toán, Dịch vụ Cloud/CDN, Dịch vụ gửi Email) hoạt động ổn định.

### Rủi ro & Kế hoạch giảm thiểu (Risks & Mitigation):

1. **Rủi ro:** Nội dung video bị tải lậu và phát tán miễn phí trên các nền tảng khác, gây thiệt hại cho Giảng viên.
* *Mitigation:* Cấu hình Video Hosting không cho phép tải trực tiếp (Dùng AWS MediaConvert & CloudFront stream HLS), áp dụng mã hóa AES-128 và Watermark. Xử lý nghiêm ngặt (ban account) nếu phát hiện ### User ID vi phạm.


2. **Rủi ro:** Giảng viên e ngại tham gia nền tảng mới, dẫn đến thiếu hụt nội dung (Chicken-and-Egg problem).
* *Mitigation:* Đội ngũ B### usiness Development chủ động tiếp cận các chuyên gia/KOL, cung cấp chính sách "Early-bird" (miễn phí hoa hồng trong 6 tháng đầu) và hỗ trợ quay dựng video/biên tập nội dung miễn phí cho 20 giảng viên đầu tiên.


3. **Rủi ro:** Hệ thống quá tải, sập server khi chạy các chiến dịch Marketing/Flash Sale lớn.
* *Mitigation:* Thiết lập cơ chế Auto-scaling trên hạ tầng Cloud. Thực hiện Load Testing (Kiểm thử tải) bằng JMeter hoặc K6 trước các đợt phát hành lớn để xác định ngưỡng chịu tải của Database và Web Server.


# PRODUCT BACKLOG - E-LEARNING PLATFORM (PHASE 1 - MVP)

## EPIC 1: Quản lý Tài khoản & Xác thực (Account & Authentication)
### US 1.1: Đăng ký tài khoản Học viên bằng Email
As a Học viên (Learner),

I want to đăng ký tài khoản mới bằng Email và Mật khẩu,

So that tôi có thể lưu trữ thông tin cá nhân và quản lý các khóa học đã mua.

Acceptance Criteria (AC):

AC1: Giao diện yêu cầu nhập: Họ tên, Email, Mật khẩu, Xác nhận Mật khẩu.

AC2: Mật khẩu phải có tối thiểu 8 ký tự, bao gồm ít nhất 1 chữ hoa, 1 chữ thường và 1 số.

AC3: Khi đăng ký thành công, hệ thống tự động gửi một email chứa liên kết (link) kích hoạt tài khoản có hiệu lực trong 24 giờ.

AC4: Nếu Email đã tồn tại trong hệ thống, hiển thị thông báo lỗi: "Email này đã được đăng ký. Vui lòng đăng nhập."

Priority: High | Story Points: 5

### US 1.2: Cập nhật Hồ sơ Giảng viên
As an Giảng viên (Instructor),

I want to cập nhật hồ sơ cá nhân (Avatar, Giới thiệu bản thân - Bio, Chức danh),

So that tôi có thể xây dựng thương hiệu cá nhân và tạo sự tin tưởng cho Học viên.

Acceptance Criteria (AC):

AC1: Cho phép upload ảnh đại diện (Avatar) định dạng JPG/PNG, dung lượng tối đa 5MB. Tự động crop theo tỷ lệ 1:1.

AC2: Trường "Bio" giới hạn tối đa 1000 ký tự, hỗ trợ định dạng văn bản cơ bản (In đậm, in nghiêng, gạch đầu dòng).

AC3: Dữ liệu được lưu ngay lập tức và hiển thị đồng bộ trên trang Chi tiết Khóa học của giảng viên đó.

Priority: Medium | Story Points: 3

## EPIC 2: LMS/CMS - Quản lý Khóa học dành cho Giảng viên
### US 2.1: Tạo Cấu trúc Khóa học (Curriculum Builder)
As an Giảng viên,

I want to tạo và sắp xếp cấu trúc khóa học theo dạng Chương (Chapter) và Bài học (Lesson),

So that tôi có thể tổ chức luồng kiến thức một cách logic cho Học viên.

Acceptance Criteria (AC):

AC1: Có thể thêm mới, sửa tên hoặc xóa các Chương.

AC2: Trong mỗi Chương, có thể thêm các Bài học. Mỗi Bài học phải chọn định dạng: Video, Tài liệu (Text/PDF) hoặc Trắc nghiệm (Quiz).

AC3: Hỗ trợ kéo thả (Drag & Drop) để thay đổi thứ tự các Chương và Bài học.

Priority: High | Story Points: 8

### US 2.2: Tải lên Video Bài giảng
As an Giảng viên,

I want to tải video lên cho một Bài học cụ thể,

So that truyền tải nội dung học tập đến Học viên.

Acceptance Criteria (AC):

AC1: Chỉ chấp nhận định dạng file .mp4, dung lượng tối đa 2GB/video.

AC2: Hiển thị thanh tiến trình (progress bar) trong quá trình upload.

AC3: Sau khi upload, hệ thống chuyển sang trạng thái "Đang xử lý" (Encoding/Watermarking) trước khi hiển thị trạng thái "Thành công".

AC4: Cho phép tải lên ảnh bìa (Thumbnail) riêng cho từng video.

Priority: High | Story Points: 8

## EPIC 3: Mua hàng & Thanh toán (Checkout & Payment)
### US 3.1: Thanh toán Khóa học qua Cổng thanh toán
As a Học viên,

I want to thanh toán đơn hàng thông qua cổng VNPAY/MoMo,

So that tôi có thể sở hữu và truy cập ngay vào khóa học.

Acceptance Criteria (AC):

AC1: Tại trang Checkout, hiển thị tổng tiền, chiết khấu (nếu có áp mã) và số tiền cuối cùng cần thanh toán.

AC2: Khi click "Thanh toán", redirect người dùng an toàn sang màn hình của cổng thanh toán tương ứng.

AC3: Nhận tín hiệu (Callback/Webhook) từ Cổng thanh toán:

Nếu thành công: Cập nhật trạng thái đơn hàng thành "Đã thanh toán", cấp quyền truy cập khóa học và hiển thị màn hình Cảm ơn.

Nếu thất bại/hủy: Trả về màn hình Checkout và hiển thị thông báo lỗi tương ứng.

Priority: High | Story Points: 13 (Cần tích hợp API bên thứ 3)

## EPIC 4: Trải nghiệm Học tập (Learning Experience)
### US 4.1: Trình phát Video (Video Player) & Theo dõi tiến độ
As a Học viên,

I want to xem video bài giảng với các công cụ điều khiển cơ bản và tự động lưu tiến độ,

So that tôi có thể học tập thuận tiện và tiếp tục học ở đúng vị trí đã dừng lại.

Acceptance Criteria (AC):

AC1: Player hỗ trợ các nút: Play, Pa### use, Tua nhanh/lùi 10 giây, Tùy chỉnh tốc độ (1x, 1.25x, 1.5x, 2x), Bật/Tắt toàn màn hình.

AC2: Hệ thống tự động ghi nhận tiến độ xem (timestamp) mỗi 10 giây.

AC3: Khi Học viên mở lại video, hệ thống tự động phát tiếp từ timestamp được lưu gần nhất.

AC4: Bài học được đánh dấu là "Hoàn thành" (Tích xanh) khi Học viên xem qua 90% thời lượng video.

Priority: High | Story Points: 8

### US 4.2: Làm bài kiểm tra Trắc nghiệm (Quiz)
As a Học viên,

I want to làm bài tập trắc nghiệm nhiều lựa chọn (Multiple Choice) ở cuối chương,

So that tôi có thể tự đánh giá mức độ hiểu bài của mình.

Acceptance Criteria (AC):

AC1: Hiển thị lần lượt từng câu hỏi hoặc toàn bộ danh sách câu hỏi tùy theo cấu hình của Giảng viên.

AC2: Chỉ cho phép chọn 1 đáp án đúng nhất (Radio button).

AC3: Khi nộp bài (Submit), hệ thống chấm điểm ngay lập tức và hiển thị kết quả (Số câu đúng/Tổng số câu) kèm theo đáp án chi tiết.

Priority: Medium | Story Points: 5

## EPIC 5: Quản lý Doanh thu & Rút tiền (Dành cho Giảng viên)
(Tương ứng với phân hệ Thanh toán & Đơn hàng của Giảng viên)

### US 5.1: Quản lý Ví điện tử (E-wallet) và Lịch sử Giao dịch
As an Giảng viên (Instructor),

I want to xem tổng doanh thu hiện tại và chi tiết từng giao dịch mua khóa học của học viên,

So that tôi có thể theo dõi hiệu quả kinh doanh và tính minh bạch của nền tảng.

Acceptance Criteria (AC):

AC1: Hiển thị "Số dư khả dụng" (Doanh thu đã trừ % phí chia sẻ cho nền tảng).

AC2: Hiển thị danh sách lịch sử giao dịch gồm: Tên khóa học, Tên người mua, Ngày mua, Giá bán, Phí nền tảng, và Số tiền thực nhận.

AC3: Hỗ trợ bộ lọc (Filter) giao dịch theo Tháng/Năm.

Priority: High | Story Points: 5

### US 5.2: Gửi Yêu cầu Rút tiền (Payout Request)
As an Giảng viên,

I want to tạo lệnh rút tiền từ Số dư khả dụng về tài khoản ngân hàng cá nhân,

So that tôi có thể nhận được thù lao giảng dạy của mình.

Acceptance Criteria (AC):

AC1: Giảng viên chỉ có thể đặt lệnh rút khi "Số dư khả dụng" đạt mức tối thiểu (VD: 500,000 VNĐ).

AC2: Form rút tiền yêu cầu nhập/chọn thông tin: Ngân hàng, Số tài khoản, Chủ tài khoản, Số tiền muốn rút.

AC3: Sau khi gửi lệnh, trừ tiền ở Số dư khả dụng và tạo một bản ghi trạng thái là "Chờ xử lý" (Pending).

Priority: High | Story Points: 5

## EPIC 6: Quản trị Hệ thống (Admin & System Operations)
(Tương ứng với phân hệ Quản trị Hệ thống)

### US 6.1: Kiểm duyệt Khóa học (Course Approval)
As an Admin,

I want to xem trước (review) và phê duyệt/từ chối các khóa học mới do Giảng viên gửi lên,

So that tôi có thể kiểm soát chất lượng nội dung trước khi xuất bản ra thị trường.

Acceptance Criteria (AC):

AC1: Hiển thị danh sách các khóa học đang ở trạng thái "Chờ duyệt" (Pending Review).

AC2: Admin có thể truy cập vào khóa học để xem các video bài giảng và tài liệu đính kèm (dưới góc nhìn của học viên).

AC3: Có 2 nút hành động: "Phê duyệt" (Khóa học chuyển trạng thái Publish/Active) và "Từ chối".

AC4: Nếu "Từ chối", hệ thống bắt buộc Admin nhập "Lý do từ chối" và gửi email thông báo tự động cho Giảng viên.

Priority: High | Story Points: 8

### US 6.2: Xử lý Lệnh Rút tiền của Giảng viên
As an Admin,

I want to xem danh sách các lệnh yêu cầu rút tiền và đánh dấu hoàn tất sau khi đã chuyển khoản,

So that quy trình đối soát tài chính được ghi nhận chính xác trên hệ thống.

Acceptance Criteria (AC):

AC1: Hiển thị danh sách lệnh rút tiền "Chờ xử lý" kèm thông tin tài khoản ngân hàng của Giảng viên.

AC2: Cung cấp nút "Xác nhận đã chuyển khoản" (Mark as Paid).

AC3: Khi click Xác nhận, yêu cầu Admin upload ảnh chụp màn hình bill chuyển khoản (Proof of payment) hoặc nhập Mã giao dịch (Transaction ID).

AC4: Hệ thống cập nhật trạng thái lệnh thành "Đã thanh toán" và gửi email thông báo kèm biên lai cho Giảng viên.

Priority: High | Story Points: 5

## EPIC 7: Báo cáo & Thống kê (Reporting & Analytics)
(Tương ứng với phân hệ Báo cáo Thống kê)

### US 7.1: Dashboard Tổng quan dành cho Admin (Platform Metrics)
As an Admin,

I want to xem bảng điều khiển (Dashboard) chứa các chỉ số quan trọng của toàn hệ thống,

So that tôi có thể nắm bắt tình hình kinh doanh và sự tăng trưởng của nền tảng.

Acceptance Criteria (AC):

AC1: Hiển thị các thẻ chỉ số (Scorecards) theo tháng hiện tại: Tổng GMV (Doanh thu), Số người dùng mới, Số khóa học mới.

AC2: Hiển thị biểu đồ đường (Line chart) thể hiện xu hướng tăng trưởng doanh thu trong 30 ngày gần nhất.

AC3: Liệt kê Top 5 Khóa học bán chạy nhất (Best-selling courses) trong tháng.

Priority: Medium | Story Points: 8

### US 7.2: Bảng Thống kê Hiệu suất Giảng viên (Instructor Dashboard)
As an Giảng viên,

I want to xem các chỉ số tương tác và doanh thu của riêng các khóa học do tôi sở hữu,

So that tôi biết được khóa học nào đang hiệu quả để tối ưu nội dung.

Acceptance Criteria (AC):

AC1: Hiển thị Tổng số học viên, Tổng số lượt đánh giá (Reviews), và Điểm đánh giá trung bình (Rating).

AC2: Biểu đồ cột thể hiện lượt mua mới theo từng ngày/tuần.

Priority: Medium | Story Points: 5

## Cấu trúc Cơ sở Dữ liệu theo Microservices Architecture (Database Schema - Microservices)

**Lưu ý chung:**
- Mỗi service sở hữu database riêng biệt (Database per Service pattern)
- **KHÔNG** sử dụng Foreign Key giữa các database của các service khác nhau
- Sử dụng **user_id**, **course_id** như các trường reference (không có FK constraint)
- Đồng bộ dữ liệu giữa services thông qua:
  - **REST API calls** (Synchronous)
  - **Event-driven architecture** với Message Queue (Asynchronous): RabbitMQ/Kafka
- Mỗi service có thể **cache/replicate** thông tin cần thiết từ service khác để giảm dependency
- Tất cả các bảng đều có trường `created_at`, `updated_at` để audit và tracking

---

### SERVICE 1: USER SERVICE (Quản lý Người dùng & Xác thực)
**Database**: `user_service_db`

**Chức năng**: Quản lý tài khoản, xác thực JWT, phân quyền, hồ sơ người dùng.

#### Bảng `users` (Lưu trữ thông tin tài khoản)
| Trường dữ liệu (Field) | Kiểu dữ liệu (Type) | Mô tả & Ràng buộc (Description & Constraints) |
| :--- | :--- | :--- |
| id | UUID | Khóa chính (PK). Sử dụng UUID để tránh xung đột khi scale. |
| email | VARCHAR(255) | Unique, Not Null, Index. Dùng để đăng nhập. |
| password_hash | VARCHAR(255) | Mật khẩu đã mã hóa bcrypt. Null nếu login qua OAuth. |
| role | ENUM | 'LEARNER', 'INSTRUCTOR', 'ADMIN'. Index để query nhanh. |
| full_name | VARCHAR(100) | Tên hiển thị của người dùng. |
| avatar_url | VARCHAR(255) | URL ảnh đại diện (lưu trên S3/CDN). |
| bio | TEXT | Giới thiệu bản thân (Dành cho Giảng viên, US 1.2). |
| status | ENUM | 'ACTIVE', 'INACTIVE', 'BANNED'. Default: 'ACTIVE'. |
| email_verified | BOOLEAN | Đã xác thực email hay chưa. Default: false. |
| last_login_at | TIMESTAMP | Timestamp đăng nhập gần nhất. |

#### Bảng `user_sessions` (Quản lý phiên đăng nhập - Optional JWT blacklist)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | UUID | PK. |
| user_id | UUID | Reference tới users.id (không có FK). Index. |
| token_jti | VARCHAR(255) | JWT Token ID để revoke token khi cần. |
| expires_at | TIMESTAMP | Thời điểm token hết hạn. |
| ip_address | VARCHAR(50) | IP đăng nhập để audit. |
| user_agent | VARCHAR(255) | Browser/Device thông tin. |

#### Events phát ra (Published Events):
- `UserRegistered` → Gửi tới Notification Service (gửi email xác thực)
- `UserProfileUpdated` → Gửi tới các service cần cache user info
- `UserRoleChanged` → Gửi tới Course Service, Enrollment Service

---

### SERVICE 2: COURSE SERVICE (Quản lý Khóa học & Nội dung LMS)
**Database**: `course_service_db`

**Chức năng**: Quản lý danh mục, khóa học, chương, bài học, quiz. Kiểm duyệt khóa học.

#### Bảng `categories` (Danh mục khóa học)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| name | VARCHAR(100) | Tên danh mục (VD: Lập trình, Marketing). Unique. |
| slug | VARCHAR(100) | URL-friendly slug. Unique, Index. |
| description | TEXT | Mô tả danh mục. |
| is_active | BOOLEAN | Hiển thị hay ẩn danh mục. Default: true. |

#### Bảng `courses` (Thông tin tổng quan khóa học)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| instructor_id | UUID | ID Giảng viên (Reference tới User Service, KHÔNG có FK). Index. |
| instructor_name | VARCHAR(100) | Cache tên giảng viên để giảm API call. |
| instructor_avatar | VARCHAR(255) | Cache avatar giảng viên. |
| category_id | INT | FK trỏ tới categories.id (nội bộ service). |
| title | VARCHAR(255) | Tên khóa học. Index full-text search. |
| slug | VARCHAR(255) | URL slug. Unique, Index. |
| description | TEXT | Mô tả chi tiết khóa học. |
| thumbnail_url | VARCHAR(255) | Link ảnh bìa khóa học (S3/CDN). |
| price | DECIMAL(12,2) | Giá bán (VNĐ). Default: 0 nếu miễn phí. Index. |
| discount_price | DECIMAL(12,2) | Giá sau khi giảm giá (nếu có). |
| status | ENUM | 'DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'REJECTED'. Index. |
| published_at | TIMESTAMP | Ngày xuất bản khóa học. |
| reject_reason | TEXT | Lý do Admin từ chối (US 6.1). |
| total_duration | INT | Tổng thời lượng video (giây) - tính toán từ lessons. |
| total_lessons | INT | Tổng số bài học - denormalized để query nhanh. |
| total_students | INT | Tổng số học viên - sync từ Enrollment Service qua events. |
| avg_rating | DECIMAL(3,2) | Điểm trung bình (1-5) - sync từ Review events. |
| total_reviews | INT | Tổng số đánh giá. |

#### Bảng `chapters` (Chương học - US 2.1)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| course_id | INT | FK trỏ tới courses.id (nội bộ service). Index. |
| title | VARCHAR(255) | Tên chương. |
| order_index | INT | Thứ tự sắp xếp (Drag & Drop). Index. |
| is_published | BOOLEAN | Cho phép ẩn/hiện chương. Default: true. |

#### Bảng `lessons` (Bài học - Video/Tài liệu - US 2.1 & 2.2)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| chapter_id | INT | FK trỏ tới chapters.id (nội bộ service). Index. |
| title | VARCHAR(255) | Tên bài học. |
| type | ENUM | 'VIDEO', 'DOCUMENT', 'QUIZ'. Index. |
| content_url | VARCHAR(500) | Link video HLS/MP4 hoặc PDF (S3/CloudFront). |
| duration | INT | Thời lượng video (giây). Null nếu type = DOCUMENT. |
| order_index | INT | Thứ tự sắp xếp bài học trong chương. Index. |
| is_preview | BOOLEAN | Cho phép xem trước miễn phí. Default: false. |
| is_published | BOOLEAN | Ẩn/hiện bài học. Default: true. |

#### Bảng `quizzes` (Ngân hàng câu hỏi trắc nghiệm - US 4.2)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| lesson_id | INT | FK trỏ tới lessons.id (nội bộ service). Index. |
| passing_score | INT | Điểm tối thiểu để pass (%). Default: 70. |

#### Bảng `quiz_questions` (Câu hỏi quiz)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| quiz_id | INT | FK trỏ tới quizzes.id. Index. |
| question_text | TEXT | Nội dung câu hỏi. |
| question_type | ENUM | 'SINGLE_CHOICE', 'MULTIPLE_CHOICE'. Default: 'SINGLE_CHOICE'. |
| options | JSON | Các đáp án: `{"A": "...", "B": "...", "C": "...", "D": "..."}`. |
| correct_option | VARCHAR(10) | Đáp án đúng (VD: "A" hoặc "A,C" nếu multiple). |
| explanation | TEXT | Giải thích đáp án đúng (hiển thị sau khi submit). |
| order_index | INT | Thứ tự câu hỏi. |

#### Events phát ra (Published Events):
- `CoursePublished` → Gửi tới Notification Service (thông báo cho followers)
- `CourseUpdated` → Cache invalidation cho các service khác
- `CoursePriceChanged` → Gửi tới Payment Service để cập nhật

#### Events lắng nghe (Consumed Events):
- `OrderPaid` (từ Payment Service) → Cập nhật `total_students` của course
- `ReviewCreated` (từ Enrollment Service) → Cập nhật `avg_rating`, `total_reviews`

---

### SERVICE 3: ENROLLMENT SERVICE (Quản lý Đăng ký & Tiến độ Học tập)
**Database**: `enrollment_service_db`

**Chức năng**: Ghi nhận đăng ký khóa học, tracking tiến độ video, quản lý quiz results, đánh giá khóa học.

#### Bảng `enrollments` (Ghi nhận Học viên tham gia Khóa học)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| learner_id | UUID | ID Học viên (Reference tới User Service). Index. |
| course_id | INT | ID Khóa học (Reference tới Course Service). Index. |
| course_title | VARCHAR(255) | Cache tên khóa học để giảm API call. |
| instructor_id | UUID | Cache instructor ID để query nhanh. |
| progress_pct | DECIMAL(5,2) | Tiến độ hoàn thành (%). Default: 0. |
| status | ENUM | 'IN_PROGRESS', 'COMPLETED'. Default: 'IN_PROGRESS'. Index. |
| enrolled_at | TIMESTAMP | Ngày đăng ký khóa học. |
| completed_at | TIMESTAMP | Ngày hoàn thành khóa học (xem 100%). |
| last_access_at | TIMESTAMP | Lần truy cập gần nhất. |
| **Constraint** | UNIQUE | Unique(learner_id, course_id) - 1 user không mua trùng 1 khóa. |

#### Bảng `lesson_progress` (Theo dõi tiến độ từng bài học - US 4.1)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| enrollment_id | INT | FK trỏ tới enrollments.id (nội bộ service). Index. |
| user_id | UUID | Duplicate từ enrollment để query nhanh. Index. |
| lesson_id | INT | ID bài học (Reference tới Course Service). Index. |
| last_timestamp | INT | Thời gian dừng video gần nhất (giây). Default: 0. |
| watch_duration | INT | Tổng thời gian đã xem (giây) - để chống fake view. |
| is_completed | BOOLEAN | Đánh dấu True nếu xem > 90%. Default: false. |
| completed_at | TIMESTAMP | Thời điểm hoàn thành bài học. |
| **Constraint** | UNIQUE | Unique(enrollment_id, lesson_id). |

#### Bảng `quiz_attempts` (Lịch sử làm quiz)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| enrollment_id | INT | FK trỏ tới enrollments.id. Index. |
| user_id | UUID | User ID (duplicate để query). Index. |
| quiz_id | INT | ID Quiz (Reference tới Course Service). Index. |
| score | DECIMAL(5,2) | Điểm số đạt được (%). |
| total_questions | INT | Tổng số câu hỏi. |
| correct_answers | INT | Số câu trả lời đúng. |
| answers | JSON | Chi tiết câu trả lời: `{"q1": "A", "q2": "B", ...}`. |
| passed | BOOLEAN | Pass hay Fail (dựa trên passing_score). |
| attempt_number | INT | Lần làm bài thứ mấy. |
| started_at | TIMESTAMP | Thời điểm bắt đầu làm. |
| submitted_at | TIMESTAMP | Thời điểm nộp bài. |

#### Bảng `reviews` (Đánh giá khóa học)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| course_id | INT | ID Khóa học (Reference tới Course Service). Index. |
| learner_id | UUID | ID Học viên (Reference tới User Service). Index. |
| learner_name | VARCHAR(100) | Cache tên học viên. |
| learner_avatar | VARCHAR(255) | Cache avatar học viên. |
| enrollment_id | INT | FK tới enrollments.id - đảm bảo chỉ review khi đã mua. |
| rating | INT | Điểm đánh giá (1-5 sao). Check constraint: rating BETWEEN 1 AND 5. |
| comment | TEXT | Nội dung nhận xét. |
| is_published | BOOLEAN | Admin có thể ẩn review spam. Default: true. |
| **Constraint** | UNIQUE | Unique(learner_id, course_id) - 1 user chỉ review 1 lần. |

#### Bảng `certificates` (Chứng chỉ hoàn thành - Optional Phase 2)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | UUID | PK. Dùng UUID làm mã chứng chỉ. |
| enrollment_id | INT | FK tới enrollments.id. Unique. |
| user_id | UUID | ID Học viên. Index. |
| course_id | INT | ID Khóa học. Index. |
| certificate_url | VARCHAR(500) | Link PDF chứng chỉ (S3). |
| issued_at | TIMESTAMP | Ngày cấp chứng chỉ. |

#### Events phát ra (Published Events):
- `EnrollmentCreated` (từ OrderPaid) → Gửi tới Course Service cập nhật `total_students`
- `CourseCompleted` → Gửi tới Notification Service (gửi chúc mừng + certificate)
- `ReviewCreated` → Gửi tới Course Service cập nhật rating
- `LessonCompleted` → Gửi tới Analytics Service

#### Events lắng nghe (Consumed Events):
- `OrderPaid` (từ Payment Service) → Tạo enrollment mới
- `CourseDeleted` (từ Course Service) → Xử lý orphan enrollments

---

### SERVICE 4: PAYMENT SERVICE (Quản lý Đơn hàng, Thanh toán & Ví tiền)
**Database**: `payment_service_db`

**Chức năng**: Xử lý checkout, tích hợp VNPAY/MoMo, quản lý ví giảng viên, lệnh rút tiền.

#### Bảng `orders` (Đơn hàng mua khóa học - US 3.1)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | VARCHAR(50) | PK. Mã đơn hàng (VD: ORD-20260309-12345). |
| learner_id | UUID | ID Học viên (Reference tới User Service). Index. |
| learner_email | VARCHAR(255) | Cache email học viên để gửi hóa đơn. |
| course_id | INT | ID Khóa học (Reference tới Course Service). Index. |
| course_title | VARCHAR(255) | Cache tên khóa học. |
| instructor_id | UUID | Cache instructor ID để phân chia doanh thu. Index. |
| amount | DECIMAL(12,2) | Số tiền thanh toán cuối cùng. |
| original_price | DECIMAL(12,2) | Giá gốc khóa học. |
| discount_amount | DECIMAL(12,2) | Số tiền giảm giá (nếu có mã). Default: 0. |
| platform_fee_pct | DECIMAL(5,2) | % phí nền tảng thu (VD: 20.00). |
| platform_fee | DECIMAL(12,2) | Số tiền phí nền tảng = amount * platform_fee_pct / 100. |
| instructor_earning | DECIMAL(12,2) | Số tiền giảng viên nhận = amount - platform_fee. |
| status | ENUM | 'PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED'. Index. |
| payment_method | VARCHAR(50) | 'VNPAY', 'MOMO', 'BANK_TRANSFER'. |
| transaction_id | VARCHAR(100) | Mã giao dịch trả về từ Cổng thanh toán. Unique. |
| paid_at | TIMESTAMP | Thời điểm thanh toán thành công. |
| refunded_at | TIMESTAMP | Thời điểm hoàn tiền (nếu có). |
| refund_reason | TEXT | Lý do hoàn tiền. |

#### Bảng `wallets` (Ví điện tử của Giảng viên - US 5.1)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| instructor_id | UUID | ID Giảng viên (Reference tới User Service). Unique, Index. |
| instructor_name | VARCHAR(100) | Cache tên giảng viên. |
| instructor_email | VARCHAR(255) | Cache email để gửi thông báo. |
| balance | DECIMAL(12,2) | Số dư khả dụng hiện tại. Default: 0. |
| total_earned | DECIMAL(12,2) | Tổng doanh thu trọn đời. Default: 0. |
| total_withdrawn | DECIMAL(12,2) | Tổng số tiền đã rút. Default: 0. |
| pending_balance | DECIMAL(12,2) | Số tiền đang chờ xử lý (đơn PENDING). Default: 0. |
| last_payout_at | TIMESTAMP | Lần rút tiền gần nhất. |

#### Bảng `wallet_transactions` (Lịch sử giao dịch ví - Audit log)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| wallet_id | INT | FK trỏ tới wallets.id. Index. |
| instructor_id | UUID | Duplicate để query. Index. |
| transaction_type | ENUM | 'EARNING', 'PAYOUT', 'REFUND', 'ADJUSTMENT'. Index. |
| amount | DECIMAL(12,2) | Số tiền (Dương: cộng vào, Âm: trừ ra). |
| balance_before | DECIMAL(12,2) | Số dư trước giao dịch. |
| balance_after | DECIMAL(12,2) | Số dư sau giao dịch. |
| reference_id | VARCHAR(50) | Order ID hoặc Payout Request ID. Index. |
| description | VARCHAR(255) | Mô tả giao dịch. |
| transaction_at | TIMESTAMP | Thời điểm giao dịch. Index. |

#### Bảng `payout_requests` (Lệnh rút tiền của Giảng viên - US 5.2 & 6.2)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| instructor_id | UUID | ID Giảng viên (Reference tới User Service). Index. |
| instructor_name | VARCHAR(100) | Cache tên giảng viên. |
| instructor_email | VARCHAR(255) | Cache email. |
| wallet_id | INT | FK trỏ tới wallets.id. Index. |
| amount | DECIMAL(12,2) | Số tiền yêu cầu rút. Check: amount > 0. |
| bank_info | JSON | Thông tin nhận tiền: `{"bank_code": "VCB", "account_no": "...", "account_name": "..."}`. |
| status | ENUM | 'PENDING', 'PROCESSING', 'PAID', 'REJECTED', 'CANCELLED'. Index. |
| requested_at | TIMESTAMP | Thời điểm gửi yêu cầu. |
| processed_by | UUID | Admin ID người xử lý (Reference tới User Service). |
| processed_at | TIMESTAMP | Thời điểm Admin xử lý. |
| proof_url | VARCHAR(255) | Link ảnh bill chuyển khoản (Admin upload). |
| transaction_ref | VARCHAR(100) | Mã giao dịch chuyển khoản ngân hàng. |
| admin_note | TEXT | Ghi chú của Admin (lý do từ chối, v.v.). |

#### Bảng `discount_codes` (Mã giảm giá - Optional Phase 2)
| Trường dữ liệu | Kiểu dữ liệu | Mô tả & Ràng buộc |
| :--- | :--- | :--- |
| id | INT | PK, Auto Increment. |
| code | VARCHAR(50) | Mã giảm giá. Unique, Index. |
| discount_type | ENUM | 'PERCENTAGE', 'FIXED_AMOUNT'. |
| discount_value | DECIMAL(12,2) | Giá trị giảm (% hoặc số tiền VNĐ). |
| min_order_amount | DECIMAL(12,2) | Đơn hàng tối thiểu để áp dụng. |
| max_discount | DECIMAL(12,2) | Giảm tối đa (cho type PERCENTAGE). |
| usage_limit | INT | Số lượt sử dụng tối đa. Null = không giới hạn. |
| used_count | INT | Số lần đã sử dụng. Default: 0. |
| valid_from | TIMESTAMP | Ngày bắt đầu hiệu lực. |
| valid_until | TIMESTAMP | Ngày hết hạn. |
| is_active | BOOLEAN | Kích hoạt hay tắt mã. Default: true. |

#### Events phát ra (Published Events):
- `OrderPaid` → Gửi tới Enrollment Service (tạo enrollment), Course Service (tăng total_students)
- `PayoutProcessed` → Gửi tới Notification Service (thông báo giảng viên)
- `WalletBalanceUpdated` → Audit log, Analytics

#### Events lắng nghe (Consumed Events):
- `CourseDeleted` (từ Course Service) → Xử lý refund cho orders chưa hoàn thành
- `UserBanned` (từ User Service) → Tạm dừng payout requests

---

## Chiến lược đồng bộ dữ liệu giữa các Services (Data Consistency Strategy)

### 1. API Gateway Pattern
- Frontend chỉ gọi tới **API Gateway** (NestJS/Kong/AWS API Gateway)
- API Gateway routing request tới đúng service backend
- Implement **Circuit Breaker** (Hystrix/Resilience4j) để xử lý service down

### 2. Event-Driven Architecture với Message Queue
**Công nghệ**: RabbitMQ hoặc Apache Kafka

**Ví dụ luồng mua khóa học:**
1. User thanh toán → Payment Service nhận callback từ VNPAY → Tạo Order với status = 'PAID'
2. Payment Service **publish event** `OrderPaid` (chứa: order_id, learner_id, course_id, instructor_id)
3. **Enrollment Service** subscribe event `OrderPaid` → Tạo enrollment mới
4. **Course Service** subscribe event `OrderPaid` → Cập nhật `total_students += 1`
5. **Notification Service** subscribe event `OrderPaid` → Gửi email "Cảm ơn bạn đã mua khóa học"
6. **Wallet Service** (Payment Service) → Cập nhật số dư ví giảng viên

### 3. Cache dữ liệu giữa các service (Denormalization)
- Course Service cache `instructor_name`, `instructor_avatar` từ User Service → Giảm API call khi hiển thị danh sách khóa học
- Enrollment Service cache `course_title` → Hiển thị "Khóa học của tôi" không cần gọi Course Service
- Payment Service cache `learner_email`, `course_title` → Gửi hóa đơn không dependency

**Cập nhật cache:** Khi User Service publish event `UserProfileUpdated`, các service khác update cache tương ứng

### 4. Saga Pattern cho Distributed Transactions
**Ví dụ: Hoàn tiền (Refund)**
- Admin yêu cầu hoàn tiền cho 1 đơn hàng
- **Orchestration Saga:**
  1. Payment Service: Cập nhật Order status = 'REFUNDED', trừ tiền ví giảng viên
  2. Nếu thành công → Enrollment Service: Xóa enrollment hoặc đánh dấu revoked
  3. Nếu thất bại → **Compensating transaction**: Rollback trạng thái Order, hoàn lại số dư ví

### 5. CQRS (Command Query Responsibility Segregation) - Phase 2
- Service **Analytics/Reporting** có database riêng (Read Model)
- Replicate dữ liệu từ Payment, Course, Enrollment qua CDC (Change Data Capture) hoặc Events
- Tối ưu query phức tạp không ảnh hưởng tới core services

# Danh sách API Endpoints chi tiết (Standard RESTful API)

Lưu ý dành cho Backend & Frontend Developer:

Base URL: https://api.elearning-domain.com/api/v1

Authentication: Sử dụng JWT (JSON Web Token). Truyền qua header Authorization: Bearer <token> cho các private endpoints.

Standard Response: Mọi API đều trả về chuẩn JSON với format:
{ "success": boolean, "message": string, "data": object/array, "errors": array/null }

9.0. Danh sách Mã lỗi chung (Error Codes)

RespCode / Status

Description

Mô tả

200

SUCCESS

Xử lý thành công

400

BAD_REQUEST

Tham số đầu vào sai hoặc thiếu (Parameter is error)

401

UNAUTHORIZED

Không có quyền truy cập (Token hết hạn/Không hợp lệ)

403

FORBIDDEN

Không đủ thẩm quyền thực hiện hành động

404

NOT_FOUND

Không tìm thấy dữ liệu (No existed data)

500

SYSTEM_ERROR

Lỗi hệ thống nội bộ

9.1. API Đăng nhập (Auth Login)

9.1.1. Purpose: Xác thực người dùng (Học viên, Giảng viên, Admin) và cấp phát Token.

9.1.2. Prototype:
| Category | Parameter |
| :--- | :--- |
| Method | POST |
| Link API | /auth/login |
| Header | Content-Type: application/json |
| Body | JSON, Xem thông tin bên dưới |

9.1.3. Input Parameters:
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| email | String | M | 255 | Email đăng nhập của người dùng. |
| password | String | M | 255 | Mật khẩu (plaintext để gửi lên, BE tự hash). |

9.1.4. Output Parameters (Data Object):
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| token | String | M | - | Chuỗi JWT dùng để xác thực cho các request sau. |
| expires_in | Int | M | - | Thời gian sống của token (tính bằng giây). |
| user_info | Object | M | - | Object chứa thông tin cơ bản của user. |
| user_info.id | String | M | 36 | ID người dùng (UUID). |
| user_info.role | String | M | 20 | Enum: LEARNER, INSTRUCTOR, ADMIN. |

9.1.5. Example data:
Request:

{
  "email": "hocvien@example.com",
  "password": "Password123!"
}


Response (Success):

{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 86400,
    "user_info": {
      "id": "123e4567-e89b-12d3-a456-426614174000",
      "full_name": "Nguyễn Văn Học",
      "role": "LEARNER"
    }
  },
  "errors": null
}


9.2. API Tạo mới Khóa học (Create Course)

9.2.1. Purpose: Cho phép Giảng viên tạo mới thông tin tổng quan của một khóa học.

9.2.2. Prototype:
| Category | Parameter |
| :--- | :--- |
| Method | POST |
| Link API | /instructor/courses |
| Header | Authorization: Bearer <token> |
| Body | JSON |

9.2.3. Input Parameters:
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| title | String | M | 255 | Tên khóa học. |
| category_id | Int | M | - | ID của danh mục khóa học. |
| description | String | M | - | Mô tả chi tiết nội dung khóa học. |
| price | Decimal | M | - | Giá bán (VNĐ). Truyền 0 nếu là khóa miễn phí. |
| thumbnail_url | String | O | 255 | Đường dẫn ảnh bìa khóa học. |

9.2.4. Output Parameters (Data Object):
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| course_id | Int | M | - | ID của khóa học vừa được tạo trong DB. |
| status | String | M | 20 | Trạng thái mặc định: DRAFT. |

9.2.5. Example data:
Request:

{
  "title": "Khóa học Lập trình ReactJS từ số 0",
  "category_id": 1,
  "description": "Nắm vững ReactJS trong 30 ngày...",
  "price": 500000,
  "thumbnail_url": "[https://s3.amazonaws.com/bucket/thumb1.jpg](https://s3.amazonaws.com/bucket/thumb1.jpg)"
}


Response (Success):

{
  "success": true,
  "message": "Tạo khóa học thành công",
  "data": {
    "course_id": 105,
    "status": "DRAFT"
  },
  "errors": null
}


9.3. API Thanh toán Mua Khóa học (Checkout Order)

9.3.1. Purpose: Học viên tạo đơn hàng và nhận về đường link thanh toán (VNPAY/MoMo).

9.3.2. Prototype:
| Category | Parameter |
| :--- | :--- |
| Method | POST |
| Link API | /orders |
| Header | Authorization: Bearer <token> |
| Body | JSON |

9.3.3. Input Parameters:
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| course_id | Int | M | - | ID khóa học muốn mua. |
| payment_method | String | M | 50 | Phương thức thanh toán (Enum: VNPAY, MOMO). |

9.3.4. Output Parameters (Data Object):
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| order_id | String | M | 50 | Mã đơn hàng nội bộ (VD: ORD-12345). |
| amount | Decimal | M | - | Số tiền cần thanh toán. |
| payment_url | String | M | 500 | Link redirect khách hàng sang cổng thanh toán. |

9.3.5. Example data:
Request:

{
  "course_id": 105,
  "payment_method": "VNPAY"
}


Response (Success):

{
  "success": true,
  "message": "Tạo đơn hàng thành công",
  "data": {
    "order_id": "ORD-20260825-105",
    "amount": 500000,
    "payment_url": "[https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=50000000&vnp_Command=pay](https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=50000000&vnp_Command=pay)..."
  },
  "errors": null
}


9.4. API Yêu cầu Rút tiền (Payout Request - Tương tự API Chi hộ)

9.4.1. Purpose: Giảng viên gửi yêu cầu rút tiền từ ví (Wallet) về tài khoản ngân hàng (Chi hộ).

9.4.2. Prototype:
| Category | Parameter |
| :--- | :--- |
| Method | POST |
| Link API | /instructor/payouts |
| Header | Authorization: Bearer <token> |
| Body | JSON |

9.4.3. Input Parameters:
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| amount | Decimal | M | - | Số tiền yêu cầu rút khoản (Phải <= Số dư khả dụng). |
| bank_code | String | M | 20 | Mã ngân hàng nhận (VD: VCB, TCB, LPB). |
| account_no | String | M | 50 | Số tài khoản nhận tiền. |
| account_name | String | M | 100 | Tên chủ tài khoản nhận (Tiếng Việt không dấu). |
| remark | String | O | 200 | Ghi chú rút tiền. |

9.4.4. Output Parameters (Data Object):
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| payout_id | Int | M | - | ID của lệnh yêu cầu rút tiền. |
| amount | Decimal | M | - | Số tiền đã ghi nhận yêu cầu rút. |
| status | String | M | 20 | Trạng thái lệnh (Mặc định: PENDING). |
| remaining_balance | Decimal| M | - | Số dư khả dụng còn lại trong Ví sau khi trừ khoản rút. |

9.4.5. Example data:
Request:

{
  "amount": 2500000,
  "bank_code": "VCB",
  "account_no": "0987654321",
  "account_name": "NGUYEN VAN GIANG VIEN",
  "remark": "Rut tien doanh thu thang 8"
}


Response (Success):

{
  "success": true,
  "message": "Gửi yêu cầu rút tiền thành công. Vui lòng chờ Admin xử lý.",
  "data": {
    "payout_id": 39006,
    "amount": 2500000,
    "status": "PENDING",
    "remaining_balance": 1500000
  },
  "errors": null
}


Response (Fail - Không đủ số dư):

{
  "success": false,
  "message": "Số dư khả dụng không đủ để thực hiện giao dịch.",
  "data": null,
  "errors": [
    {
      "code": "INSUFFICIENT_BALANCE",
      "detail": "Requested 2500000 but balance is 1500000"
    }
  ]
}


9.5. API Cập nhật Tiến độ Bài học (Update Lesson Progress)

9.5.1. Purpose: Ghi nhận thời gian xem video của học viên (Call định kỳ từ phía Client).

9.5.2. Prototype:
| Category | Parameter |
| :--- | :--- |
| Method | PUT |
| Link API | /learner/lessons/{lesson_id}/progress |
| Header | Authorization: Bearer <token> |
| Body | JSON |

9.5.3. Input Parameters:
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| lesson_id | Int | M | - | Truyền qua URL path: ID của bài học. |
| last_timestamp | Int | M | - | Dấu thời gian video đang xem (tính bằng giây). |
| is_completed | Boolean | M | - | Gửi true nếu video đã xem quá 90%. |

9.5.4. Output Parameters (Data Object):
| Parameter | Data Type | M/O | Length | Description |
| :--- | :--- | :--- | :--- | :--- |
| enrollment_id | Int | M | - | ID đăng ký khóa học của user. |
| course_progress_pct| Decimal| M | - | % hoàn thành của toàn bộ khóa học được tính toán lại. |

9.5.5. Example data:
Request:

{
  "last_timestamp": 120,
  "is_completed": false
}


Response (Success):

{
  "success": true,
  "message": "Cập nhật tiến độ thành công",
  "data": {
    "enrollment_id": 450,
    "course_progress_pct": 15.5
  },
  "errors": null
}

# Kiến trúc Công nghệ & Tech Stack (Technology Stack)

**Định hướng kiến trúc**: **Microservices Architecture** (Kiến trúc vi dịch vụ)

Hệ thống được thiết kế theo mô hình Microservices với 4 services chính:
1. **User Service** - Quản lý người dùng & xác thực
2. **Course Service** - Quản lý khóa học & nội dung LMS
3. **Enrollment Service** - Quản lý đăng ký & tiến độ học
4. **Payment Service** - Quản lý thanh toán & ví tiền

Mỗi service độc lập về database, deployment và có thể scale riêng biệt.

---

## 10.0. Kiến trúc Tổng quan (Architecture Overview)

### 10.0.1. API Gateway
**Công nghệ**: Kong Gateway hoặc AWS API Gateway hoặc NestJS Gateway

**Chức năng**:
- Single entry point cho tất cả API calls từ Frontend
- Routing requests tới đúng service backend
- Authentication & Authorization (verify JWT token)
- Rate Limiting (chống DDoS, spam request)
- Request/Response logging và monitoring
- API versioning (v1, v2, ...)

**Base URL**: `https://api.elearning.com/api/v1`

### 10.0.2. Service Discovery & Load Balancing
**Công nghệ**: 
- **Service Registry**: Consul hoặc Eureka (nếu dùng Spring Cloud)
- **Load Balancer**: AWS ALB (Application Load Balancer) hoặc NGINX

**Chức năng**:
- Tự động phát hiện các service instances đang chạy
- Health check định kỳ
- Phân phối traffic đồng đều giữa các instances

### 10.0.3. Message Queue / Event Bus
**Công nghệ**: **RabbitMQ** (đơn giản, dễ setup) hoặc **Apache Kafka** (nếu cần throughput cao)

**Chức năng**:
- Event-driven communication giữa các services
- Asynchronous processing (gửi email, encode video)
- Đảm bảo eventual consistency giữa databases
- Replay events khi cần

**Ví dụ Events**:
- `UserRegistered`, `UserProfileUpdated`
- `CoursePublished`, `CourseUpdated`
- `OrderPaid`, `EnrollmentCreated`
- `ReviewCreated`, `PayoutProcessed`

### 10.0.4. Distributed Tracing & Monitoring
**Công nghệ**:
- **Tracing**: Jaeger hoặc Zipkin (theo dõi request flow qua các services)
- **Logging**: ELK Stack (Elasticsearch + Logstash + Kibana) hoặc AWS CloudWatch
- **Metrics**: Prometheus + Grafana
- **APM**: New Relic hoặc Datadog (cho production enterprise)

**Chức năng**:
- Debug lỗi xuyên services
- Performance monitoring (response time, throughput)
- Alert khi service down hoặc lỗi tăng đột biến

---

## 10.1. Frontend (Giao diện người dùng)

**Framework chính**: Next.js 14+ (React.js với App Router)

**Lý do**: 
- Hỗ trợ SSR (Server-Side Rendering) cho SEO trang chi tiết khóa học
- Hiệu năng tải trang cực nhanh (NFR: Page load < 3s)
- Image optimization tự động
- API routes cho BFF (Backend For Frontend) pattern

**Ngôn ngữ**: TypeScript (type-safe, giảm thiểu bug)

**UI/UX & Styling**: 
- Tailwind CSS (utility-first CSS)
- Radix UI hoặc shadcn/ui (headless components)
- Material Icons hoặc Lucide Icons

**State Management**: 
- Zustand (lightweight, đơn giản) hoặc 
- Redux Toolkit (nếu cần complex state logic)
- TanStack Query (React Query) cho API data caching

**Trình phát Video (Video Player)**: 
- Video.js hoặc Plyr.io
- Hỗ trợ phát luồng HLS (.m3u8)
- Tùy chỉnh tốc độ (0.5x - 2x)
- Watermark overlay (chống piracy)
- Picture-in-Picture mode

**Form Handling**: React Hook Form + Zod (validation)

---

## 10.2. Backend Microservices (Hệ thống máy chủ)

### 10.2.1. Service Framework
**Công nghệ**: Node.js với NestJS (TypeScript)

**Lý do đề xuất NestJS**:
- Cấu trúc modular theo microservices patterns
- Built-in support cho microservices transport (TCP, gRPC, MQTT, RabbitMQ)
- Dependency Injection (DI) giúp testing dễ dàng
- Đồng bộ ngôn ngữ với Frontend (TypeScript)
- Tích hợp sẵn Swagger, GraphQL, WebSocket

**Ngôn ngữ**: TypeScript

**Alternative**: Java Spring Boot + Spring Cloud (nếu team Java) với Netflix OSS stack

### 10.2.2. Communication Patterns

**Synchronous (REST/gRPC)**:
- Frontend → API Gateway: REST API (JSON over HTTP)
- Service-to-Service: gRPC (Protocol Buffers) cho performance cao
- Alternative: REST nếu team chưa quen gRPC

**Asynchronous (Event-driven)**:
- Service → Message Queue → Service: RabbitMQ/Kafka
- Pattern: Publish-Subscribe, CQRS, Saga

### 10.2.3. Authentication & Security
- **JWT (JSON Web Token)**: Access Token (15 phút) + Refresh Token (7 ngày)
- **bcrypt**: Hash password (salt rounds = 10)
- **Helmet**: Bảo mật HTTP headers
- **CORS**: Whitelist frontend domains
- **Rate Limiting**: Redis-based (100 requests/minute per IP)
- **API Key**: Cho admin tools và internal services

### 10.2.4. API Documentation
- **Swagger / OpenAPI 3.0**: Tự động generate từ NestJS decorators
- **Postman Collection**: Export từ Swagger cho testing

### 10.2.5. Background Jobs & Task Queue
**Công nghệ**: BullMQ (Redis-backed queue)

**Use cases**:
- Gửi email hàng loạt (welcome, payment confirmation)
- Encode video (MP4 → HLS transcoding)
- Generate certificates PDF
- Webhook callbacks từ payment gateways
- Scheduled jobs (tính lương giảng viên hàng tháng)

---

## 10.3. Database & Caching (Cơ sở dữ liệu)

### 10.3.1. Database per Service (Microservices Pattern)
**Công nghệ**: MySQL 8.0+ (RDBMS)

**Database instances**:
1. `user_service_db` - User Service
2. `course_service_db` - Course Service
3. `enrollment_service_db` - Enrollment Service
4. `payment_service_db` - Payment Service

**Lý do chọn MySQL**:
- Hỗ trợ ACID tuyệt đối (bắt buộc cho payment transactions)
- JSON data type (quiz options, bank_info)
- Replication & Clustering cho High Availability
- Familiar SQL syntax cho developers

**Alternative**: PostgreSQL (nếu cần advanced features như Full-Text Search, Partitioning)

### 10.3.2. ORM (Object-Relational Mapping)
**Công nghệ**: Prisma ORM

**Lý do**:
- Type-safe database queries tự động generate
- Migration tool tích hợp
- Supports multiple databases
- Excellent TypeScript integration
- Auto-completion trong IDE

**Alternative**: TypeORM (nếu cần Active Record pattern)

### 10.3.3. Caching Layer
**Công nghệ**: Redis 7.0+

**Use cases**:
- Session storage (JWT token blacklist)
- Cache bảng categories (ít thay đổi)
- Cache danh sách khóa học trang chủ (TTL: 5 phút)
- Rate limiting counters
- Real-time leaderboard (sorted sets)
- Pub/Sub cho real-time notifications

**Caching Strategy**:
- Cache-Aside (Lazy Loading): Đọc từ cache trước, nếu miss thì query DB
- Write-Through: Update cả cache và DB đồng thời
- TTL: 5-15 phút cho dynamic data, 1 giờ cho static data

### 10.3.4. Database High Availability
- **Master-Slave Replication**: 1 Master (write) + 2 Slaves (read)
- **Connection Pooling**: HikariCP hoặc Prisma built-in pool
- **Automated Backup**: Daily backup sang S3, retention 30 ngày

---

## 10.4. Xử lý Video & Lưu trữ (Video Processing & Storage)

### 10.4.1. Object Storage
**Công nghệ**: AWS S3 (Simple Storage Service)

**Buckets**:
- `elearning-videos-raw`: Video gốc upload từ giảng viên (.mp4)
- `elearning-videos-hls`: Video sau khi transcode (HLS playlists)
- `elearning-documents`: PDF tài liệu, thumbnails
- `elearning-avatars`: Avatar người dùng

**Security**:
- Pre-signed URLs (có thời hạn 1 giờ) cho upload/download
- Bucket policy chặn public access
- Server-side encryption (SSE-S3)

### 10.4.2. Video Transcoding
**Công nghệ**: AWS Elemental MediaConvert

**Pipeline**:
1. Giảng viên upload .mp4 → S3 raw bucket
2. Trigger Lambda function → Start MediaConvert job
3. MediaConvert output:
   - HLS playlist (.m3u8)
   - Multiple bitrates: 360p, 480p, 720p, 1080p (adaptive streaming)
   - Thumbnails (VTT file cho preview)
4. Output → S3 HLS bucket
5. Update lesson `content_url` trong database

**DRM (Digital Rights Management)**:
- HLS AES-128 encryption
- Per-user key rotation
- Watermark overlay (user email) để chống piracy

### 10.4.3. CDN (Content Delivery Network)
**Công nghệ**: AWS CloudFront

**Chức năng**:
- Cache video ở edge locations gần user
- Giảm latency (NFR: Video Start Time < 2s)
- HTTPS only
- Signed URLs/Cookies để bảo vệ video chỉ người đã mua mới xem được

**Alternative**: Cloudflare CDN (giá rẻ hơn) hoặc Bunny CDN

---

## 10.5. Infrastructure & DevOps

### 10.5.1. Containerization
**Công nghệ**: Docker + Docker Compose (local dev) + Kubernetes (production)

**Container images**:
- `user-service:latest`
- `course-service:latest`
- `enrollment-service:latest`
- `payment-service:latest`
- `api-gateway:latest`

**Orchestration**: Kubernetes (K8s)
- AWS EKS (Elastic Kubernetes Service) hoặc
- Self-managed K8s cluster trên EC2
- Helm Charts cho deployment configs

### 10.5.2. CI/CD Pipeline
**Công nghệ**: GitHub Actions hoặc GitLab CI/CD

**Stages**:
1. **Build**: Install dependencies, compile TypeScript
2. **Test**: Unit tests (Jest), Integration tests
3. **Lint**: ESLint, Prettier
4. **Build Docker Image**: Tag với commit SHA
5. **Push to Registry**: DockerHub hoặc AWS ECR
6. **Deploy**: 
   - Dev environment: Auto-deploy mỗi khi merge vào `develop`
   - Staging: Manual approval
   - Production: Manual approval + Blue-Green deployment

### 10.5.3. Hosting & Compute
**Công nghệ**: AWS

**Services**:
- **Frontend**: Vercel (tối ưu cho Next.js) hoặc AWS Amplify
- **API Gateway**: AWS API Gateway + Lambda (serverless) hoặc EC2
- **Microservices**: AWS EKS (Kubernetes pods)
- **Databases**: AWS RDS for MySQL (managed service)
- **Redis**: AWS ElastiCache
- **Message Queue**: AWS MQ (managed RabbitMQ) hoặc Amazon MSK (Kafka)

**Auto-scaling**:
- Horizontal Pod Autoscaler (HPA) trong K8s
- Target: CPU 70%, Memory 80%
- Min replicas: 2, Max replicas: 10

### 10.5.4. Monitoring & Alerting
- **Uptime Monitoring**: UptimeRobot hoặc Pingdom
- **APM**: Datadog hoặc New Relic
- **Error Tracking**: Sentry
- **Alerts**: Slack/Discord webhook khi error rate > 5%

---

## 10.6. Tích hợp bên thứ 3 (3rd Party Integrations)

### 10.6.1. Payment Gateway (Thanh toán - Payment In)
**Công nghệ**: VNPAY / MoMo API

**Luồng thanh toán**:
1. User click "Thanh toán" → Payment Service tạo Order
2. Payment Service gọi VNPAY API → Nhận về `payment_url`
3. Redirect user sang VNPAY payment page
4. User thanh toán xong → VNPAY gọi webhook callback về Payment Service
5. Payment Service verify signature → Cập nhật Order status = 'PAID'
6. Publish event `OrderPaid` → Enrollment Service tạo enrollment

**Webhook Security**:
- HMAC signature verification (secret key)
- IP whitelist (chỉ nhận request từ IP VNPAY)

### 10.6.2. Bank Transfer (Chi hộ - Payout)
**Công nghệ**: Bank API (Vietcombank, Techcombank) hoặc Napas Gateway

**Luồng rút tiền giảng viên**:
1. Instructor gửi payout request → Payment Service
2. Admin duyệt → Payment Service gọi Bank API transfer
3. Bank API trả về transaction_id
4. Payment Service cập nhật payout status = 'PAID'
5. Publish event `PayoutProcessed` → Notification Service gửi email

**Fallback**: Manual bank transfer nếu chưa tích hợp API

### 10.6.3. Email Service
**Công nghệ**: SendGrid hoặc AWS SES (Simple Email Service)

**Email templates**:
- Đăng ký tài khoản (verification link)
- Đặt lại mật khẩu
- Thông báo mua khóa học thành công
- Giảng viên: Khóa học được duyệt/từ chối
- Rút tiền thành công (invoice PDF)

**Email Queue**: BullMQ để gửi email asynchronously

### 10.6.4. Storage & CDN
- **AWS S3**: Object storage
- **AWS CloudFront**: CDN
- **Cloudinary**: Alternative cho image optimization và transformation

### 10.6.5. Analytics & Tracking
- **Google Analytics 4**: User behavior tracking
- **Mixpanel**: Product analytics (funnel, cohort analysis)
- **Hotjar**: Heatmap và session recording

---

## 10.7. Security Best Practices

1. **Secrets Management**: AWS Secrets Manager hoặc HashiCorp Vault
2. **Environment Variables**: Không commit .env files vào Git
3. **SQL Injection Prevention**: Sử dụng ORM parameterized queries
4. **XSS Prevention**: Sanitize user input, CSP headers
5. **HTTPS Everywhere**: SSL/TLS certificates (Let's Encrypt)
6. **Regular Security Audits**: npm audit, Snyk, Dependabot

