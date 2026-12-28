---
name: novamall-tinh-nang
description: Chỉnh sửa hoặc thêm tính năng cho web khảo sát NovaMall (sàn mua sắm giả lập + chatbot NovaAI, 4 nhóm thí nghiệm 2×2), đổi câu chữ / công tắc trong cau-hinh.js, dạy AI hiểu thêm cách nói, sửa giao diện, sửa lỗi, chạy thử 4 nhóm và ra phiên bản mới (zip). Trigger khi người dùng nói "thêm tính năng", "sửa chatbot", "AI trả lời sai / không hiểu", "đổi đề bài / câu chữ / nhãn tài trợ", "bật / tắt đổi món, trả lời câu hỏi tài trợ", "sửa giao diện", "trang bị lỗi", "thêm bước thanh toán", "ra phiên bản mới", "đóng gói lại", hoặc gọi "/novamall-tinh-nang".
---

# NovaMall — chỉnh sửa / thêm tính năng

Người dùng thường **không biết lập trình**.
- Họ mô tả điều muốn có bằng lời. Bạn tự sửa code, chạy thử, rồi báo lại bằng tiếng Việt đơn giản.
- Thư mục gốc là thư mục chứa `BAT-DAU.html`. Không dùng đường dẫn tuyệt đối.

## Đọc trước khi sửa

1. `tai-lieu/yeu-cau-va-thiet-ke.md`: yêu cầu gốc v1/v2/v3, luồng từng nhóm, kỹ thuật.
2. `tai-lieu/luu-y-thi-nghiem.md`: các tính năng có thể làm lệch thí nghiệm, và công tắc của chúng.
3. `PHIEN-BAN.md`: đang ở phiên bản mấy, đã có gì.

## Nguyên tắc thí nghiệm (quan trọng nhất)

- 4 nhóm chỉ được khác nhau ở **2 biến**:
  - (a) `auto`: AI chỉ gợi ý (nhóm 1, 3) hay AI tự thêm giỏ sau khi được ủy quyền (nhóm 2, 4)
  - (b) `tagBefore`: nhãn tài trợ hiện trước thanh toán (nhóm 1, 2) hay chỉ báo sau thanh toán (nhóm 3, 4)
- Mọi thay đổi khác phải **giống nhau ở cả 4 nhóm**.
- Nếu yêu cầu làm lệch thí nghiệm:
  1. Giải thích ngắn gọn rủi ro, rồi hỏi người dùng có chắc không.
  2. Họ vẫn muốn thì làm, và nếu được thì thêm **công tắc** trong `cau-hinh.js`.
  3. **Ghi một mục mới vào `tai-lieu/luu-y-thi-nghiem.md`**: hoạt động thế nào, vì sao rủi ro, mặc định, cách tắt, cách nhận ra trong dữ liệu (biến log / biến khảo sát).
- AI luôn gợi ý sản phẩm `tai_tro: true` của ngành khách hỏi. Đừng đổi điều này nếu người dùng không yêu cầu rõ.
- Không bịa dữ liệu: AI chỉ nói những gì có trong `san-pham.js`, thiếu thì nói "chưa có thông tin".

## Bản đồ code

| File | Nội dung |
|---|---|
| `cau-hinh.js` | `window.CAU_HINH`: câu chữ + công tắc. Thêm cấu hình mới ở đây, kèm chú thích tiếng Việt cho người không code. |
| `san-pham.js` | Dữ liệu sản phẩm. Việc sửa sản phẩm dùng skill `novamall-san-pham`. |
| `index.html` | Khung trang: header, khung chat, màn đề bài, ô đồng ý. |
| `assets/app.css` | Giao diện. Thiết kế cho điện thoại trước, `.app` tối đa 480px. |
| `assets/tieng-viet.js` | `window.TV`: `expand` (thay viết tắt, còn dấu), `norm` (bỏ dấu để so khớp), `parseBudget` → `{value, kind: approx/max/min/range, lo, hi}`. AI không hiểu một kiểu viết tắt thì thêm vào `ABBR`. |
| `assets/app.js` | Toàn bộ logic, chia theo mục đánh số. Xem bảng dưới. |

Các mục trong `assets/app.js`:

| Mục | Nội dung |
|---|---|
| 1 | Đọc cấu hình (`cfgStr`, các hằng số như `ALLOW_ALT`, `SPONSOR_ANSWER`, `SUPPORT_ON`) |
| 2 | `GROUPS`, `pickGroup()`. Thứ tự chọn nhóm: `?nhom=` → localStorage `novamall_v2_nhom` → ngẫu nhiên |
| 3 | `loadData()`: đọc và kiểm tra `san-pham.js`; `showTag(p)` = `p.tai_tro && G.tagBefore` |
| 4 | Tiện ích (`esc`, `fmtPrice`, `imgHtml`, `tagHtml`, `badgesHtml`, `ratingShort`) |
| 5 | Trạng thái `S` và nhật ký `LOG` / `log()` |
| 6 | Giỏ hàng: dòng giỏ `{ma, pl, sl, by}`, khoá `ma\|pl`; `shipFee`, `swapInCart` |
| 7 | Các trang hash: `#/`, `#/sp/MA`, `#/gio`, `#/thanh-toan`, `#/thanh-cong`; `placeOrder`, `goSurvey` (biến `{nhom}` `{ma_sp}` `{mua_goi_y}` `{che_gia}` `{doi_mon}` `{hoi_tai_tro}`) |
| 8 | Bắt sự kiện bấm trên trang |
| 9 | Chatbot: `C` (stage collect → confirm → recommended → done), `aiSay(text, quick, delay, extra, cls, status)`, `parseMessage`, `PREF_RULES`, `QA_RULES` / `answerFor`, `nextStep`, `recommend`, `autoFlow`, `chatCard` |
| 9b | Tính năng có rủi ro: `handleObjection` / `findAlternative` / `doSwap`, `answerSponsor`, `answerSupport` |
| — | `handleUser`, theo thứ tự: xã giao → hỏi tài trợ → chờ đổi món → ngoài luồng → chê đắt → hỏi đáp sản phẩm → luồng thu nhu cầu |
| 10–11 | Màn đề bài, ô đồng ý, `restart()`, `boot()` |

## Phong cách code (giữ nguyên)

- JavaScript thuần, **không thư viện, không gọi mạng, không build**. Web phải chạy được khi bấm đúp file (`file://`).
- **Không dùng toán tử 3 ngôi `? :`.** Luôn viết `if / else` rõ ràng.
- Chú thích bằng tiếng Việt.
- Chuỗi hiển thị cho người dùng: đưa vào `cau-hinh.js` nếu người nghiên cứu có thể muốn đổi.
- Mọi hành vi mới của người dùng hoặc AI đều `log("ten-su-kien", {...})`, để phân tích sau.

## Các việc thường gặp

- **Đổi câu chữ / công tắc:** sửa `cau-hinh.js`. Giữ dấu `"` và `,`. Dấu `"` nằm trong chuỗi phải viết `\"`.
- **AI không hiểu một câu:**
  - Hỏi người dùng câu đó.
  - Thêm từ khoá vào `tu_khoa` của ngành, hoặc `ABBR` trong `tieng-viet.js`, hoặc regex trong `PREF_RULES` / `QA_RULES` / `OBJ_RULES` / `SUPPORT_RULES`.
  - So khớp trên chữ **không dấu** (`chatNorm`). Chỉ dùng chữ có dấu (`accented: true` / `chatLower`) khi bỏ dấu sẽ bị nhầm, ví dụ "đắt"/"đặt", "quà"/"quá".
- **Thêm câu hỏi AI trả lời được:** thêm một mục vào `QA_RULES` và một nhánh trong `answerFor`. Dữ liệu cần thêm thì thêm trường vào `san-pham.js` (trường mới phải **không bắt buộc**), đọc trường đó trong `loadData()`, và thêm kiểm tra vào `BAT-DAU.html`.
- **Thêm bước giao diện:** thêm route trong `render()` và hàm `renderXxx()`. Đảm bảo `restart()` xoá được trạng thái mới.

## Kiểm tra sau khi sửa (bắt buộc)

1. Kiểm tra cú pháp: `node --check assets/app.js` và `node --check assets/tieng-viet.js`.
2. Tìm toán tử 3 ngôi lỡ dùng: `grep -n " ? " assets/*.js`. Không được có kết quả nào là toán tử `? :`.
3. Chạy server tạm **ở chế độ nền**: `python3 -m http.server 8765` (Windows: `python` hoặc `py`). Mở trong trình duyệt với khung điện thoại khoảng 390×844:
   - Chạy đủ `index.html?nhom=1` … `?nhom=4`: tick đồng ý → chat ("nồi chiên tầm 2tr") → xác nhận → giỏ hàng → thanh toán → màn thành công.
   - Nhóm 1, 2: nhãn tài trợ hiện ở thẻ chat, giỏ hàng, thanh toán.
   - Nhóm 3, 4: không có nhãn nào. Sau thanh toán có hộp thông báo, và tin nhắn cuối của AI có "Lưu ý".
   - Nhóm 2, 4: các bước "AI đang làm" chạy xong và sản phẩm tự vào giỏ.
4. Nếu tạm đặt `LINK_KHAO_SAT` để thử thì **đặt lại `""`** sau khi thử. Dừng đúng server bạn đã mở.
5. Báo người dùng: đã đổi gì, đã thử những gì, điều gì chưa thử được (điện thoại thật, Windows…).

## Ra phiên bản mới

Mỗi đợt yêu cầu mới của người dùng là **một phiên bản mới**. Bản zip cũ là bản chốt, không sửa.

1. Tăng số phiên bản ở:
   - `window.NOVA_VERSION` trong `assets/app.js`
   - `<meta name="novamall-version">` trong `index.html`
   - chân trang `BAT-DAU.html`
2. Thêm mục ở đầu `PHIEN-BAN.md`, chia rõ "không ảnh hưởng thí nghiệm" và "có thể ảnh hưởng thí nghiệm".
3. Cập nhật `tai-lieu/yeu-cau-va-thiet-ke.md` (ghi nguyên văn yêu cầu) và `HUONG-DAN.md` nếu cách dùng thay đổi.
4. Chạy thử đủ 4 nhóm như mục trên.
5. Đóng gói, chạy tại thư mục **cha** của thư mục web:
   ```bash
   zip -r -X releases/novamall-chatbot-vN.zip novamall-chatbot -x '*.DS_Store'
   ```
   Không có thư mục `releases/` thì zip ra cạnh thư mục web. Trên Windows: chuột phải thư mục → Send to → Compressed (zipped) folder.
