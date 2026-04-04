# Tài liệu Hệ thống Thiết kế: The Intelligent Canvas (Bản Canvas Thông Minh)

Hệ thống thiết kế này được xây dựng dành riêng cho **TalentOS**, một nền tảng tuyển dụng tích hợp AI cao cấp. Mục tiêu cốt lõi không chỉ là tạo ra một giao diện "sạch sẽ" (clean), mà là thiết lập một trải nghiệm **Digital Editorial** (Biên tập Kỹ thuật số) đầy uy quyền, tinh tế và minh bạch. 

Chúng ta không xây dựng những bảng biểu khô khan; chúng ta tạo ra một không gian làm việc thông minh, nơi dữ liệu được trình bày như một tác phẩm nghệ thuật có tính toán.

---

## 1. Tầm nhìn Sáng tạo (Creative North Star)

**"Bản Canvas Thông Minh"** là kim chỉ nam của chúng ta. Thay vì tuân theo các lưới (grid) cứng nhắc và các đường kẻ chia cắt truyền thống, hệ thống này tập trung vào:
- **Tính bất đối xứng có chủ đích:** Sử dụng khoảng trắng lớn để dẫn dắt thị giác.
- **Sự phân tầng mềm mại:** Chiều sâu được tạo ra từ sự chuyển tông màu thay vì đổ bóng nặng nề.
- **Cảm giác thủ công:** Các chi tiết được chăm chút để tạo cảm giác "custom-made" (đo ni đóng giày) cho người dùng cao cấp.

---

## 2. Bảng màu & Hệ thống Phân cấp Bề mặt (Color & Surface)

Chúng ta loại bỏ hoàn toàn tư duy "đóng khung" bằng đường kẻ.

### Nguyên tắc "Không đường kẻ" (The No-Line Rule)
Cấm sử dụng các đường kẻ 1px để phân chia các phần trong giao diện. Ranh giới phải được xác định thông qua sự thay đổi nhẹ nhàng của màu nền:
- **Surface (`#faf8ff`):** Nền chính của ứng dụng, tạo cảm giác thoáng đãng.
- **Surface Container Low (`#f2f3ff`):** Sử dụng cho các phân đoạn phụ hoặc thanh bên (sidebar).
- **Surface Container Lowest (`#ffffff`):** Sử dụng cho các thẻ (cards) chính để tạo hiệu ứng nổi bật tự nhiên trên nền.

### Cấu trúc đa tầng (Surface Hierarchy)
Hãy coi giao diện là các tấm kính mờ xếp chồng lên nhau.
- **Primary (`#0058be`):** Điểm chạm của sự tin tưởng. Sử dụng cho các hành động chính.
- **Glassmorphism:** Đối với các phần tử lơ lửng (modals, dropdowns), sử dụng màu `surface` với độ trong suốt 80% và hiệu ứng `backdrop-blur (20px)`.
- **Chất liệu đặc trưng:** Sử dụng gradient chuyển từ `primary` sang `primary_container` (`#2170e4`) cho các nút bấm quan trọng nhất để tạo độ sâu khối thay vì màu phẳng đơn điệu.

---

## 3. Hệ thống Typography (Biên tập cao cấp)

Sự kết hợp giữa **Plus Jakarta Sans** (Headline) và **Inter** (Body) tạo ra sự tương phản giữa tính thẩm mỹ hiện đại và sự chính xác kỹ thuật.

- **Display & Headline (Plus Jakarta Sans):** Sử dụng cho tiêu đề lớn, thông báo AI. Khoảng cách chữ (letter-spacing) nên được giảm nhẹ (-0.02em) để tạo cảm giác chuyên nghiệp, chặt chẽ như tiêu đề tạp chí.
- **Body & Label (Inter):** Ưu tiên khả năng đọc tuyệt đối. Với tiếng Việt, hãy chú ý khoảng cách dòng (line-height) ở mức 1.5 - 1.6 để các dấu thanh không bị dính vào nhau.
- **Phân cấp:** Sử dụng `title-lg` (`1.375rem`) cho tên ứng viên và `body-sm` (`0.75rem`) cho các chú thích dữ liệu AI để tạo độ tương phản thông tin rõ rệt.

---

## 4. Độ nổi khối & Chiều sâu (Elevation)

Chúng ta đạt được chiều sâu thông qua **Tonal Layering** (Lớp phủ tông màu) thay vì cấu trúc vật lý.

- **Nguyên tắc xếp chồng:** Đặt một thẻ `surface-container-lowest` lên trên một vùng `surface-container-low` để tạo sự nâng lên tự nhiên.
- **Ambient Shadows (Bóng đổ môi trường):** Khi cần dùng bóng đổ cho các phần tử nổi (floating elements), bóng phải cực kỳ khuếch tán: `blur: 40px`, `spread: -5px`, `opacity: 4-8%`. Màu của bóng phải là phiên bản đậm hơn của `on-surface` thay vì màu đen thuần túy.
- **Ghost Border (Đường viền bóng ma):** Nếu thực sự cần đường viền (ví dụ: Input field), chỉ sử dụng mã `outline_variant` với độ trong suốt 15-20%. Tuyệt đối không dùng viền 100% độ đục.

---

## 5. Thành phần UI (Components)

### Thẻ (Cards) & Danh sách (Lists)
- **Tuyệt đối không dùng đường chia (dividers).** Sử dụng khoảng cách (Spacing Scale 6 hoặc 8) để tách biệt các mục.
- Card nên có bo góc `xl` (`1.5rem`) cho container lớn và `lg` (`1rem`) cho các phần tử bên trong.

### Nút bấm (Buttons)
- **Primary:** Sử dụng gradient nhẹ từ `primary` đến `primary_container`. Bo góc `full` (9999px) hoặc `xl`.
- **Tertiary (Action):** Sử dụng mã `tertiary` (`#924700`) cho các gợi ý AI quan trọng để thu hút sự chú ý mà không lấn át màu thương hiệu chính.

### Thành phần AI đặc thù (AI-Powered Components)
- **Gợi ý thông minh (AI Insights):** Sử dụng `surface_container_highest` với một lớp phủ gradient mờ để biểu thị đây là nội dung được tạo ra bởi trí tuệ nhân tạo.
- **Trạng thái nhập liệu (Input Fields):** Khi focus, không chỉ đổi màu viền, hãy thêm một lớp đổ bóng `surface_tint` nhẹ để tạo cảm giác trường điện từ xung quanh ô nhập liệu.

---

## 6. Quy tắc Nên & Không nên (Do's & Don'ts)

### Nên (Do)
- **Sử dụng tối đa khoảng trắng:** Hãy để thiết kế "thở". Khoảng cách giữa các khối lớn nên dùng `spacing-16` (`5.5rem`).
- **Phân tầng bằng màu nền:** Luôn ưu tiên thay đổi sắc thái màu nền trước khi nghĩ đến việc thêm đường kẻ hoặc bóng đổ.
- **Ưu tiên sự rõ ràng của tiếng Việt:** Kiểm tra kỹ các font-weight đậm của Plus Jakarta Sans để đảm bảo các dấu (hỏi, ngã) không bị mất nét.

### Không nên (Don't)
- **Không dùng bóng đổ mặc định:** Tránh xa các kiểu đổ bóng cứng, tối và hẹp.
- **Không dùng quá nhiều màu sắc:** Giữ bảng màu tối giản. Chỉ dùng `tertiary` cho các điểm nhấn AI thực sự giá trị.
- **Không nhồi nhét:** Nếu một màn hình cảm thấy quá chật chội, hãy đẩy bớt thông tin vào các lớp `surface_variant` hoặc dùng cơ chế "Hover to Reveal".

---
*Ghi chú: Hệ thống thiết kế này tập trung vào sự tinh tế. Hãy nhớ rằng sự sang trọng nằm ở những thứ chúng ta loại bỏ, chứ không phải những thứ chúng ta thêm vào.*