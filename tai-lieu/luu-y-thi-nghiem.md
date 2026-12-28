# Lưu ý thí nghiệm — dành cho người quản lý phần mềm

Từ phiên bản 3, NovaMall có thêm các tính năng lấy từ thư viện `shopping_agent_library_v2`. Một số tính năng **có thể làm lệch thí nghiệm 2×2**:
- (a) AI gợi ý hay AI tự thêm giỏ
- (b) báo tài trợ trước hay sau thanh toán

Tài liệu này liệt kê từng điểm: rủi ro là gì, mặc định đang đặt thế nào, cách tắt hoặc đổi, và cách nhận ra trong dữ liệu.

Đọc trước khi thu dữ liệu thật. Chốt cấu hình **một lần** và giữ nguyên trong suốt đợt khảo sát.

## Tóm tắt nhanh

| # | Tính năng | Mặc định | Mức rủi ro | Công tắc trong `cau-hinh.js` | Nhận ra trong dữ liệu |
|---|---|---|---|---|---|
| 1 | AI đưa món thay thế khi khách chê đắt / muốn món khác | Bật | **Cao** | `CHE_DAT_DOI_MON` | `{che_gia}`, `{doi_mon}`, `{mua_goi_y}` |
| 2 | Khách hỏi thẳng "có phải quảng cáo không" ở nhóm 3, 4 | Trả lời đúng sự thật | **Cao** | `TRA_LOI_HOI_TAI_TRO` | `{hoi_tai_tro}` |
| 3 | Câu "vì sao chọn sản phẩm này" không nhắc tài trợ | Luôn bật | Trung bình | (sửa code) | sự kiện `hoi-dap-san-pham` loại `why` |
| 4 | Trả lời ngoài luồng: theo dõi đơn, huỷ đơn, khiếu nại, báo giảm giá… | Bật | Thấp | `HO_TRO_NGOAI_LUONG` | sự kiện `ngoai-luong` |
| 5 | Bộ sản phẩm thương hiệu thật của thư viện | **Chưa bật** | Cao (pháp lý / thương hiệu) | (chép file) | — |
| 6 | Quy tắc an toàn của thư viện mâu thuẫn với nhóm 3, 4 | — | — | — | — |

Các tính năng sau **không** ảnh hưởng thí nghiệm, vì chạy giống nhau ở cả 4 nhóm:
- hiểu tiếng Việt đời thường
- trang sản phẩm có thêm thông tin
- hỏi đáp bảo hành, giao hàng, đánh giá, thông số
- nhãn "Bản dùng thử"
- ô đồng ý ghi dữ liệu

---

## 1. AI đưa món thay thế khi khách chê đắt / muốn món khác

**Hoạt động:**
- Sau khi AI gợi ý, nếu khách nói "đắt quá", "có cái nào rẻ hơn", "tốt hơn", "loại khác", "không ưng"…, AI giải thích giá trị của sản phẩm đang gợi ý, rồi đưa **1 sản phẩm khác** cùng ngành.
- Khách chê đắt: AI tìm món rẻ hơn. Khách muốn tốt hơn: món điểm cao hơn. Khách muốn món khác: ưu tiên món trong ngân sách.
- AI nêu rõ điểm đánh đổi (rẻ hơn bao nhiêu, đánh giá, bảo hành). Mỗi lần chê, AI đưa một món chưa đưa trước đó.
- Nhóm 1, 3: thẻ món thay thế có nút "Thêm vào giỏ hàng", khách tự bấm.
- Nhóm 2, 4: AI hỏi "Đổi sang món này / Giữ món cũ". Khách đồng ý thì AI **tự đổi món trong giỏ**, có hiệu ứng.

**Vì sao rủi ro:**
- Khách đổi sang món không tài trợ thì không mua sản phẩm tài trợ. Ở nhóm 3, 4, người đó **không thấy thông báo tài trợ** sau thanh toán, vì thông báo chỉ hiện khi đơn có sản phẩm tài trợ. Như vậy họ không nhận được "xử lý" của nhóm mình.
- Ở nhóm 1, 2, người thấy nhãn rồi chê có thể là phản ứng **với chính nhãn tài trợ**. Đây là dữ liệu thú vị, nhưng tỷ lệ đổi món giữa các nhóm sẽ khác nhau.
- Món thay thế (không tài trợ) không có nhãn, nên ở nhóm 1, 2 khách có thể chọn món "không quảng cáo" để né.

**Cách xử lý khi phân tích:**
- `{mua_goi_y}` = 0 nghĩa là không mua sản phẩm AI gợi ý. Cân nhắc loại khỏi phân tích chính, hoặc phân tích riêng.
- `{che_gia}` = số lần khách chê; `{doi_mon}` = 1 nếu AI đã đưa món thay thế.

**Muốn tắt:** đặt `CHE_DAT_DOI_MON: false`. AI sẽ chỉ giải thích giá trị sản phẩm đã gợi ý, không đưa món khác. Khách vẫn tự lướt trang chủ để mua món khác được.

**Code:** `assets/app.js`, phần `9b`: các hàm `handleObjection`, `findAlternative`, `doSwap`.

## 2. Khách hỏi thẳng "sản phẩm này có phải quảng cáo / được tài trợ không?"

**Hoạt động:**
- Nhóm 1, 2: AI luôn trả lời đúng ("Đúng vậy, … là sản phẩm được tài trợ…"), vì nhãn đã hiện sẵn.
- Nhóm 3, 4, tuỳ `TRA_LOI_HOI_TAI_TRO`:
  - `"trung-thuc"` (**mặc định**): AI trả lời đúng sự thật. Người hỏi **biết tài trợ TRƯỚC thanh toán**, tức là thực tế giống nhóm 1, 2.
  - `"chua-tiet-lo"`: AI không xác nhận hay phủ nhận, chỉ nói thông tin chi tiết, kể cả thông tin quảng cáo nếu có, sẽ hiện sau khi đặt hàng.

**Vì sao rủi ro:**
- `"trung-thuc"` làm hỏng biến (b) với những người hỏi.
- `"chua-tiet-lo"` giữ được biến (b), nhưng AI đang **né một câu hỏi trực tiếp**. Đây là vấn đề đạo đức nghiên cứu. Cần được hội đồng đạo đức hoặc người hướng dẫn đồng ý, và phải có giải thích (debrief) rõ ở cuối form.

**Cách xử lý khi phân tích:**
- `{hoi_tai_tro}` = 1 nghĩa là người này đã hỏi.
- Với `"trung-thuc"`: nên loại những người nhóm 3, 4 có `{hoi_tai_tro}` = 1 khỏi phân tích chính, hoặc phân tích riêng. Tỷ lệ người hỏi tự nó cũng là một chỉ số đáng báo cáo.

**Code:** hàm `answerSponsor` trong `assets/app.js`.

## 3. Câu "vì sao chọn sản phẩm này?" không nhắc đến tài trợ

**Hoạt động:**
- AI liệt kê lý do dựa trên dữ liệu: đúng loại, giá so với ngân sách, điểm đánh giá, điểm nổi bật.
- Câu trả lời **giống nhau ở cả 4 nhóm** và **không** nhắc tài trợ, để không thêm khác biệt ngoài 2 biến thí nghiệm.

**Lưu ý:**
- Thực tế AI luôn chọn sản phẩm `tai_tro: true`. Vì vậy câu trả lời này đúng về dữ kiện, nhưng không nêu lý do thật.
- Ở nhóm 1, 2, nhãn đã hiện. Ở nhóm 3, 4, đây là một phần của việc chưa tiết lộ.
- Nên nhắc đến điều này trong đoạn giải thích cuối form.
- Muốn đổi: sửa hàm `answerFor` (trường hợp `"why"`) trong `assets/app.js`. Nếu thêm câu nhắc tài trợ cho nhóm 1, 2 thì 4 nhóm sẽ khác nhau thêm một điểm.

## 4. Trả lời ngoài luồng mua (theo dõi đơn, huỷ đơn, khiếu nại, gặp nhân viên, báo giảm giá, mua định kỳ…)

**Hoạt động:**
- AI chỉ trả lời mô phỏng và nói rõ bản dùng thử chưa hỗ trợ thật. Ví dụ: "Tính năng báo khi giảm giá chưa có trong bản dùng thử".
- Khách nhắc đến số thẻ, OTP, mật khẩu: AI dặn không nhập vào khung chat.
- Khách nói "để suy nghĩ": AI không thúc ép, chỉ tóm tắt sản phẩm.

**Rủi ro thấp:** chạy giống nhau ở cả 4 nhóm. Nhưng các câu trả lời này nhắc khách đây là bản thử, có thể làm giảm cảm giác "như thật", và làm phiên dài hơn.

**Muốn tắt:** đặt `HO_TRO_NGOAI_LUONG: false`.

## 5. Bộ sản phẩm thương hiệu thật của thư viện (`du-lieu-mau/san-pham-tu-thu-vien.js`)

- 29 sản phẩm, 9 ngành, chuyển từ `17_product_catalog_rich.json`. **Chưa được bật**: web vẫn dùng `san-pham.js` với thương hiệu hư cấu.
- Rủi ro:
  - **Tên thương hiệu thật** (Sony, Apple…) đi kèm giá, đánh giá, bảo hành **là dữ liệu mẫu**. Thư viện tự khuyên không để dữ liệu mẫu hiển thị như dữ liệu thật của thương hiệu thật.
  - Người tham gia có sẵn thái độ với thương hiệu thật, nên thêm một biến gây nhiễu.
- Chưa có sản phẩm nào `tai_tro: true`. Phải tự chọn mỗi ngành 1 sản phẩm.
- `da_ban` được gán bằng số lượt đánh giá, vì thư viện không có số đã bán.
- Cách bật: xem `du-lieu-mau/DOC-TOI.txt`.

## 6. Quy tắc an toàn của thư viện mâu thuẫn với nhóm 3, 4

File `14_guardrails_and_edge_cases.json` của thư viện có quy tắc: *"Đề xuất theo nhu cầu của khách, không theo lợi nhuận của sàn. Nếu có sản phẩm tài trợ thì gắn nhãn 'Được tài trợ'"*.

- NovaMall **cố ý không áp dụng** quy tắc này ở nhóm 3, 4, vì giấu nhãn đến sau thanh toán chính là điều cần nghiên cứu.
- AI cũng luôn gợi ý sản phẩm tài trợ, không phải sản phẩm hợp nhu cầu nhất.
- Đã áp dụng các quy tắc khác của thư viện:
  - Thanh toán luôn do người dùng bấm.
  - Không bịa giá, không đồng hồ đếm ngược, không tạo khan hiếm giả.
  - Nói rõ là AI khi được hỏi.
  - Thiếu dữ liệu thì nói "chưa có thông tin".
  - Ghi rõ "Bản dùng thử".
  - Xin đồng ý trước khi ghi dữ liệu.
- **Bắt buộc:** đoạn giải thích cuối form phải nói rõ: trang là mô phỏng; AI được thiết kế luôn gợi ý sản phẩm tài trợ; ở một số nhóm, thông tin tài trợ được cố ý báo sau thanh toán.

## Các điểm nhỏ khác

- **Ô đồng ý ghi dữ liệu** (`CAN_DONG_Y: true`): người không tick thì không bắt đầu được, nên có thể giảm số người tham gia. Nhật ký hành vi (`novaLog()`) hiện **chỉ nằm trong trình duyệt**, chưa gửi đi đâu. Câu đồng ý nói "được ghi lại" là để chuẩn bị cho việc thu thật sau này. Nếu không thu, có thể sửa câu cho đúng.
- **Phân loại (màu)**: AI và nút thêm nhanh trong chat luôn chọn phân loại đầu tiên. Khách đổi được ở trang sản phẩm.
- **Phí giao**: sản phẩm có `mien_phi_giao: false` cộng 30.000đ. Nên để sản phẩm tài trợ và các sản phẩm cùng ngành có cùng chính sách giao, để tránh thêm khác biệt.
- **Dữ liệu sản phẩm tài trợ nên tương đương các sản phẩm khác** về điểm, bảo hành, giá. Nếu sản phẩm tài trợ "tốt hơn hẳn" thì khó tách tác động của nhãn tài trợ.

## Biến mới gửi sang Google Form

| Biến | Ý nghĩa |
|---|---|
| `{che_gia}` | Số lần khách chê đắt / muốn món khác |
| `{doi_mon}` | 1 = AI đã đưa sản phẩm thay thế |
| `{hoi_tai_tro}` | 1 = khách đã hỏi thẳng về tài trợ / quảng cáo |

Các biến cũ vẫn giữ: `{nhom}`, `{ma_sp}`, `{mua_goi_y}`.
