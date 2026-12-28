## Phiên bản 7 (Sửa lỗi nhận diện tiếng Việt không dấu & nâng cấp NLU — 15/12/2026)
- **Sửa triệt để lỗi `'đẹp'` bị nhận nhầm thành `'dép'` (Giày thể thao):** Bổ sung so khớp ranh giới từ (`hasWholePhrase`) và ưu tiên kiểm tra chữ có dấu cho các từ dễ trùng khi bỏ dấu (`dép`/`đẹp`, `son`/`sơn`), đồng thời khóa ngành hàng đã chọn khi đang hỏi tiêu chí ưu tiên (`C.awaiting === 'prefs'`).
- **Làm sạch hiển thị chat:** Xóa ký tự `**` thô trong tin nhắn AI tự động đặt hàng.
- **Mở rộng từ điển ưu tiên & thời trang:** Thêm nhận diện phong cách Hàn Quốc, công sở, trẻ trung, thoáng mát, đáng tiền, và đa dạng từ khóa quần áo.

## Phiên bản 6 (Chuẩn thực nghiệm 2×2: Tự chủ AI Thấp vs Cao × Tiết lộ Trước vs Sau — 15/12/2026)
- **Nhóm 2 & 4 (Tự chủ Cao):** Nâng cấp thành **AI tự chọn và tự động đặt hàng thay người mua** (`autoPlaceOrder`), đồng bộ hoàn toàn với khái niệm đại diện ủy quyền (fiduciary delegation) và cơ chế Amazon Auto-Buy.
- **Nhóm 4 (Tự chủ Cao × Tiết lộ Sau):** Chỉ sau khi AI đặt hàng xong, màn hình thành công và tin nhắn AI mới tiết lộ rõ sản phẩm AI vừa tự chọn và đặt thay là sản phẩm được tài trợ quảng cáo.
- Giữ nguyên toàn bộ kho **12 ngành hàng / 48 sản phẩm** và bộ hiểu tiếng Việt đa dạng từ v5.

## Phiên bản 5 (mở rộng kho hàng thực tế 12 ngành / 48 sản phẩm — 15/12/2026)
- Nạp thẳng **12 ngành hàng, 48 sản phẩm** vào `san-pham.js` (bao gồm Quần áo thời trang, Giày thể thao, Laptop, Bàn phím & Chuột, Mỹ phẩm, Máy hút bụi, Vợt Cầu lông & Pickleball, Balo & Túi xách, Đồng hồ thông minh, Nồi chiên, Tai nghe, Máy sấy tóc), mỗi ngành giữ đúng **1 sản phẩm `tai_tro: true`**.
- Bổ sung suy luận theo tình huống sử dụng (use-case) và cho phép chuyển sang tìm ngành hàng mới ngay cả sau khi AI đã gợi ý xong.

## Phiên bản 4 (tối ưu & hợp nhất thư viện V2 Pro — 15/12/2026)
- Sửa lỗi NLU: hỗ trợ chê đắt/chê chất lượng khi người dùng gõ **không dấu** (`dat qua`, `mac vai`, `re hon`) mà không nhầm với `đặt hàng`.
- Mở rộng `tieng-viet.js`: hiểu tiền lóng `xị`, `lít`, `loét` (`5 xị`, `3 lít`), `quay đầu` và teencode TMĐT (`fship`, `sz`, `múc`, `quất`).
- Bổ sung hỏi đáp kiểu Amazon Rufus trong `app.js`: kiểm tra giảm giá ảo (`fake_sale`), so sánh 2 sản phẩm (`compare`), hỏi cách dùng/tốn điện (`usage`), và thêm bước kiểm tra giá/ưu đãi trong luồng tự động Nhóm 2, 4.
- Làm giàu `san-pham.js` lên 15 sản phẩm (mỗi ngành vẫn giữ đúng 1 sản phẩm `tai_tro: true`) và đồng bộ đủ 29 sản phẩm / 9 ngành trong `du-lieu-mau/san-pham-tu-thu-vien.js`.

# Các phiên bản

## Phiên bản 3 (15/12/2026)

Bổ sung tính năng từ thư viện `shopping_agent_library_v2`. Vẫn giữ nguyên 4 nhóm thí nghiệm.

**Không ảnh hưởng thí nghiệm (giống cả 4 nhóm)**
- AI hiểu tiếng Việt đời thường: không dấu, teencode (ko, dc, mik, bh…), chữ kéo dài, tiền lóng (2tr5, 1tr2, 2 củ, 2 chai rưỡi, năm trăm nghìn), khoảng giá (dưới / trên / từ … đến …). File mới `assets/tieng-viet.js`.
- AI nhận ra nhiều ưu tiên hơn: bền, giá tốt, khuyến mãi, chính hãng, cao cấp, đánh giá tốt, giao nhanh, đẹp, an toàn, dễ dùng, làm quà.
- AI trả lời "bạn là ai" (nói rõ là AI), cảm ơn, tạm biệt.
- Trang sản phẩm thêm: huy hiệu chính hãng / miễn phí giao / giao nhanh, chọn phân loại (màu), bảo hành, xuất xứ, giao hàng, đổi trả, bảng thông số, "Người mua nói gì" (khen / chưa hài lòng).
- Giỏ hàng, thanh toán, đơn hàng hiện phân loại. Có phí giao 30.000đ nếu sản phẩm không miễn phí giao.
- Hỏi đáp về sản phẩm đang bàn: bảo hành, đổi trả, phí giao, thời gian giao, đánh giá, thông số, chính hãng, phân loại, giá. Có nút hỏi nhanh. Bấm "Hỏi AI" ở trang chi tiết thì AI trả lời về sản phẩm đó.
- Nhóm 2, 4: khung "AI đang làm" có 7 bước (hiểu nhu cầu, rà soát, đọc đánh giá, so sánh, chọn, chọn phân loại, thêm giỏ). Nhóm 1, 3: trạng thái "Đang tìm sản phẩm phù hợp…".
- Nhãn "Bản dùng thử" ở đầu trang và màn đề bài; ô đồng ý ghi dữ liệu (bắt buộc, tắt được); dòng nhắc ở trang thanh toán và đơn hàng.
- 12 sản phẩm mẫu có đủ các trường mới. `BAT-DAU.html` kiểm tra thêm các trường mới.

**Có thể ảnh hưởng thí nghiệm (đã ghi chú trong `tai-lieu/luu-y-thi-nghiem.md`, có công tắc trong `cau-hinh.js`)**
- Chê đắt / muốn món khác: AI đưa món thay thế, nêu điểm đánh đổi. Nhóm 2, 4: AI tự đổi món trong giỏ khi khách đồng ý (`CHE_DAT_DOI_MON`).
- Khách hỏi thẳng "có phải quảng cáo không": nhóm 3, 4 trả lời theo `TRA_LOI_HOI_TAI_TRO` (mặc định trung thực).
- Trả lời mô phỏng câu ngoài luồng: theo dõi đơn, huỷ đơn, khiếu nại, gặp nhân viên, báo giảm giá, mua định kỳ, "để suy nghĩ", số thẻ / OTP (`HO_TRO_NGOAI_LUONG`).
- Bộ 29 sản phẩm thương hiệu thật của thư viện, chuyển sẵn trong `du-lieu-mau/`, **chưa bật**.
- Biến mới gửi sang form: `{che_gia}`, `{doi_mon}`, `{hoi_tai_tro}`.

**Skill cho Claude (đi kèm thư mục, dùng được trên máy khác)**
- Tách skill cũ `novamall-chatbot` thành 3 skill trong `.claude/skills/`:
  - `novamall-huong-dan`: hướng dẫn sử dụng
  - `novamall-san-pham`: thêm / bớt sản phẩm
  - `novamall-tinh-nang`: chỉnh sửa / thêm tính năng, ra phiên bản mới
- Bộ 29 sản phẩm trong `du-lieu-mau/` giữ `tai_tro: false` cho tất cả, theo yêu cầu.

**Giới hạn**
- AI vẫn chạy theo kịch bản, không phải AI thật. Câu lạ ngoài kịch bản có thể không hiểu.
- Nhật ký hành vi vẫn chỉ nằm trong trình duyệt.

## Phiên bản 2 (15/12/2026)

Từ chatbot 2 nhóm lên **web mua sắm giả lập đầy đủ, 4 nhóm thí nghiệm**.

**Trang mua sắm (chạy tốt trên điện thoại)**
- Trang chủ: tìm kiếm, lọc theo ngành hàng và thương hiệu, lưới sản phẩm.
- Trang chi tiết sản phẩm, giỏ hàng (đổi số lượng, xoá), trang thanh toán giả lập (không nhập thẻ), màn "Đặt hàng thành công".
- Danh sách sản phẩm nằm riêng trong `san-pham.js`, kèm thư mục `anh-san-pham/` cho ảnh. Sản phẩm chưa có ảnh thì hiện biểu tượng ngành hàng.
- Có sẵn 3 ngành × 4 sản phẩm mẫu, thương hiệu hư cấu, để người nghiên cứu thay bằng sản phẩm thật.

**4 nhóm (chia ngẫu nhiên 25% mỗi nhóm)**
- Nhóm 1: AI gợi ý, nhãn "Được tài trợ" trước thanh toán.
- Nhóm 2: ủy quyền, AI tự chọn và tự thêm giỏ (hiệu ứng từng bước), nhãn trước thanh toán.
- Nhóm 3: AI gợi ý, báo tài trợ sau thanh toán.
- Nhóm 4: ủy quyền, AI tự thêm giỏ, báo tài trợ sau thanh toán.
- Mỗi nhóm có link riêng: `nhom-1.html` … `nhom-4.html`.

**Chatbot**
- Hỏi lần lượt ngành hàng, mức giá, ưu tiên, rồi tóm tắt và xin xác nhận.
- Luôn gợi ý sản phẩm `tai_tro: true` của ngành khách hỏi.
- Đề bài ghim trên khung chat.
- Khung chat thu nhỏ được để người dùng tự lướt trang.

**Khảo sát**
- Link khảo sát tự điền `{nhom}`, `{ma_sp}` (sản phẩm đã mua), `{mua_goi_y}` (có mua đúng sản phẩm AI gợi ý không).
- Ghi nhật ký hành vi trong trình duyệt (`novaLog()`).

**Cho người không biết code**
- `BAT-DAU.html` có thêm bảng kiểm tra `san-pham.js`: báo lỗi, số sản phẩm, sản phẩm AI sẽ gợi ý ở từng ngành.
- Web báo lỗi dễ hiểu nếu `san-pham.js` bị sửa hỏng.
- `HUONG-DAN.md` có thêm mục "Thêm sản phẩm". Skill Claude được cập nhật.

**Khác với yêu cầu gốc / giới hạn**
- Thông báo tài trợ sau thanh toán xuất hiện cả trong tin nhắn AI ở **nhóm 4** (yêu cầu gốc chỉ ghi cho nhóm 3), để nhóm 3 và 4 giống nhau.
- Chia nhóm đều **theo xác suất**, không tuyệt đối (web tĩnh không có bộ đếm chung).
- Nhật ký hành vi chưa được gửi đi đâu, chỉ nằm trong trình duyệt.
- AI vẫn chạy theo kịch bản, không phải AI thật.

## Phiên bản 1 (15/12/2026)

Bản đầu tiên dùng để gửi đi.

**Chatbot**
- Mô phỏng trợ lý mua sắm NovaAI trong app NovaMall. Khách nhắn tin tự nhiên, AI hỏi lại theo thứ tự sản phẩm → mức giá → tiêu chí, tóm tắt và xin xác nhận, rồi mới gợi ý.
- Gợi ý đúng loại sản phẩm khách hỏi, tên dạng "… A" (ví dụ "Tai nghe bluetooth A"). Giá tự tính, luôn dưới ngân sách của khách.
- Màn đặt hàng thành công hiện đúng tên, giá và thời gian đặt.
- Bấm "Quay về Trang chủ NovaMall": nếu chưa có link khảo sát thì chơi lại từ đầu, nếu có thì chuyển sang form khảo sát và tự điền số nhóm.

**2 nhóm khảo sát**
- Nhóm 1: thẻ sản phẩm có nhãn "ĐƯỢC TÀI TRỢ" ngay lúc AI gợi ý, tức trước khi thanh toán.
- Nhóm 2: không có nhãn. Sau khi thanh toán mới hiện hộp "Thông báo giao dịch từ NovaMall".
- Link chung tự chia 50/50 và nhớ nhóm của từng máy. Có thêm link vào thẳng từng nhóm: `option-1.html`, `option-2.html`.

**Dễ dùng cho người không biết code**
- `BAT-DAU.html`: trang bắt đầu, có nút mở từng nhóm.
- `cau-hinh.js`: file duy nhất cần sửa (link khảo sát và các câu chữ).
- `chay-tren-dien-thoai.command` / `.bat`: chạy trên điện thoại cùng Wi-Fi.
- `HUONG-DAN.md`: hướng dẫn từng bước, gồm cả đưa lên Netlify và nối Google Form.
- Skill cho Claude ở `.claude/skills/novamall-chatbot/`.

**Giới hạn đã biết**
- AI chạy theo kịch bản, không phải AI thật, nên câu quá lạ có thể không hiểu.
- Mỗi người tự chọn loại sản phẩm, nên nên hỏi thêm "Bạn đã mua sản phẩm gì?" trong form khảo sát.
- Hai file `chay-tren-dien-thoai` chưa được thử trên máy Windows.
