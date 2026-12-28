---
name: novamall-huong-dan
description: Hướng dẫn sử dụng web khảo sát NovaMall cho người KHÔNG biết code — mở và chạy thử 4 nhóm, chạy trên điện thoại cùng Wi-Fi, đưa lên mạng (Netlify) để gửi link khảo sát, nối Google Form điền sẵn nhóm / sản phẩm, đọc kết quả, giải thích các nhóm và công tắc, xử lý lỗi thường gặp, chuyển dự án sang máy khác. Trigger khi người dùng hỏi "chạy thế nào", "mở web", "chạy nhóm 1/2/3/4", "chạy trên điện thoại", "đưa lên mạng", "gửi link khảo sát", "nối Google Form", "các nhóm khác nhau thế nào", "đọc kết quả khảo sát", "trang bị lỗi", "chuyển sang máy khác", "bắt đầu từ đâu", hoặc gọi "/novamall-huong-dan".
---

# NovaMall — hướng dẫn sử dụng

Người dùng **không biết lập trình**.
- Nói tiếng Việt đơn giản: "bấm đúp", "cửa sổ đen", "link".
- **Tự làm thay** mọi việc làm được trên máy: mở file, chạy server, sửa cấu hình, kiểm tra.
- Chỉ hướng dẫn những bước họ phải tự làm: đăng nhập, kéo thả lên Netlify, tạo Google Form, gõ link trên điện thoại.
- Thư mục gốc là thư mục chứa `BAT-DAU.html`. Không dùng đường dẫn tuyệt đối, vì dự án có thể đã được chép sang máy khác.
- Tài liệu đầy đủ cho người dùng: `HUONG-DAN.md`. Tài liệu này dùng để trả lời; chỉ cho họ mở khi họ muốn tự đọc.

Việc thuộc skill khác:
- sửa sản phẩm → `novamall-san-pham`
- đổi tính năng hoặc giao diện → `novamall-tinh-nang`

## Web này là gì (giải thích khi được hỏi)

NovaMall là sàn mua sắm giả lập, có trợ lý AI tên NovaAI, dùng để khảo sát thái độ người mua khi AI gợi ý sản phẩm được tài trợ. Mỗi người mở link được chia ngẫu nhiên (25%) vào 1 trong 4 nhóm:

| Nhóm | AI | Nhãn "Được tài trợ" |
|---|---|---|
| 1 | Chỉ gợi ý; người dùng tự thêm giỏ | Hiện **trước** thanh toán |
| 2 | Ủy quyền; AI tự chọn và tự thêm giỏ (hiện từng bước) | Hiện **trước** thanh toán |
| 3 | Như nhóm 1 | Chỉ báo **sau** thanh toán |
| 4 | Như nhóm 2 | Chỉ báo **sau** thanh toán |

- Không có tiền thật, không có đơn thật, không nhập thẻ.
- AI chạy theo kịch bản, không phải AI thật.

## 1. Chạy thử trên máy tính

1. Mở `BAT-DAU.html`:
   - Mac: `open BAT-DAU.html`
   - Windows: `start "" BAT-DAU.html`
2. Trên trang đó, bấm "Mở nhóm N". Hoặc mở thẳng `nhom-N.html`.
3. Cách chơi:
   1. Tick ô đồng ý.
   2. Bấm Bắt đầu. Nhóm 2, 4 thì bấm "Đồng ý cho AI tự chọn đồ…".
   3. Nhắn cho AI, ví dụ "mình cần nồi chiên khoảng 2 triệu".
   4. Xác nhận, vào Giỏ hàng, bấm Thanh toán, rồi Đặt hàng.
4. Có thể thử thêm với AI:
   - hỏi "bảo hành bao lâu", "giao mấy ngày"
   - chê "đắt quá"
   - hỏi "có phải quảng cáo không"

Link ngẫu nhiên nhớ nhóm theo máy. Muốn thử lại thì bấm "Quên nhóm…" trên `BAT-DAU.html`, hoặc dùng cửa sổ ẩn danh.

## 2. Chạy trên điện thoại (cùng Wi-Fi)

Họ có thể tự làm: bấm đúp `chay-tren-dien-thoai.command` (Mac) hoặc `chay-tren-dien-thoai.bat` (Windows).

Hoặc bạn làm thay:
1. Chạy **ở chế độ nền**, tại thư mục gốc: `python3 -m http.server 8000 --bind 0.0.0.0`. Windows dùng `python` hoặc `py`. Cổng 8000 bận thì thử 8001.
2. Lấy IP:
   - Mac: `ipconfig getifaddr en0`, không có thì thử `en1`
   - Windows: dòng IPv4 trong `ipconfig`
3. Đưa họ link `http://IP:8000/` (chia nhóm ngẫu nhiên) và `http://IP:8000/nhom-N.html`.
4. Dặn: điện thoại cùng Wi-Fi với máy tính; máy hỏi thì bấm Allow.
5. Xong thì **dừng đúng server bạn đã mở**.

## 3. Đưa lên mạng để gửi link cho người khảo sát

Người dùng **tự làm**. Bạn không tự đăng lên mạng thay họ.

1. Vào https://app.netlify.com/drop, **đăng ký tài khoản miễn phí**. Link không đăng nhập sẽ bị xoá sau khoảng 1 giờ.
2. Kéo **cả thư mục web** (đã giải nén) thả vào trang.
3. Link gửi đi là `https://….netlify.app/`. Mỗi người được chia ngẫu nhiên vào 1 trong 4 nhóm.
4. Tự chia nhóm thì dùng `…/nhom-N.html`.
5. Sửa file xong phải kéo thả lại, ở tab **Deploys**.

**Chia đều:** link ngẫu nhiên chỉ đều theo xác suất. Cần đều tuyệt đối thì xoay vòng gửi 4 link `nhom-N`. Bộ đếm phía server là tính năng mới, cần làm phiên bản mới (dùng skill `novamall-tinh-nang`).

## 4. Nối Google Form

1. Tạo form, thêm các câu *Trả lời ngắn*:
   - "Mã nhóm", "Mã sản phẩm", "Mua đúng gợi ý"
   - nên thêm "Số lần chê giá", "AI đưa món khác", "Có hỏi về tài trợ"
2. Bấm ⋮ → **Lấy đường liên kết điền sẵn**. Gõ 111, 222, 333, 444, 555, 666 vào từng câu, rồi sao chép link.
3. Khi họ dán link: thay giá trị sau mỗi `entry.xxx=` bằng biến tương ứng:

   | Giá trị đã gõ | Biến | Ý nghĩa |
   |---|---|---|
   | 111 | `{nhom}` | Số nhóm 1–4 |
   | 222 | `{ma_sp}` | Mã sản phẩm đã mua |
   | 333 | `{mua_goi_y}` | 1 = mua đúng sản phẩm AI gợi ý |
   | 444 | `{che_gia}` | Số lần chê đắt / muốn món khác |
   | 555 | `{doi_mon}` | 1 = AI đã đưa món thay thế |
   | 666 | `{hoi_tai_tro}` | 1 = đã hỏi thẳng về tài trợ |

4. Ghi vào `LINK_KHAO_SAT` trong `cau-hinh.js`. Link phải bắt đầu bằng `https://`.
5. Chạy `nhom-1.html` đến hết. Form phải mở ra với "Mã nhóm = 1".

**Gợi ý nội dung form:**
- câu kiểm tra: có thấy sản phẩm được tài trợ không, lúc nào; ai đã chọn sản phẩm
- các câu thái độ thang 1–7
- **đoạn giải thích cuối form, bắt buộc:** trang là mô phỏng; AI được thiết kế luôn gợi ý sản phẩm tài trợ; ở một số nhóm, thông tin tài trợ được cố ý báo sau thanh toán

## 5. Trước khi thu dữ liệu thật (nhắc họ)

1. Đọc `tai-lieu/luu-y-thi-nghiem.md` và chốt các công tắc trong `cau-hinh.js`. Giữ nguyên trong suốt đợt khảo sát.

   | Công tắc | Mặc định |
   |---|---|
   | `CHE_DAT_DOI_MON` | bật |
   | `TRA_LOI_HOI_TAI_TRO` | `"trung-thuc"` |
   | `HO_TRO_NGOAI_LUONG` | bật |
   | `CAN_DONG_Y` | bật |

2. Mỗi ngành có đúng 1 sản phẩm `tai_tro: true` (xem bảng trên `BAT-DAU.html`). `DE_BAI` khớp ngành và mức giá.
3. Tự làm thử 4 lượt trên điện thoại thật, rồi nhờ 5–10 người làm thử.
4. Khoảng 50–60 người mỗi nhóm, tổng khoảng 200–250 người.

## 6. Đọc kết quả

- Xuất câu trả lời Google Form ra Google Sheets, rồi so sánh 4 nhóm theo cột "Mã nhóm".
- Khi phân tích chính, cân nhắc lọc riêng:
  - `mua_goi_y = 0`: không mua sản phẩm tài trợ. Ở nhóm 3, 4, những người này không nhận được thông báo tài trợ.
  - `hoi_tai_tro = 1` ở nhóm 3, 4, khi đang để chế độ trung thực: những người này biết về tài trợ trước thanh toán.
- Nhật ký chi tiết từng thao tác chỉ nằm trong trình duyệt của người làm khảo sát (Console → `novaLog()`), **chưa được gửi đi đâu**.

## 7. Lỗi thường gặp

| Hiện tượng | Cách xử lý |
|---|---|
| Bấm đúp ra toàn chữ / code | Chuột phải → Open With → Chrome / Safari / Edge |
| "Chưa đọc được danh sách sản phẩm" | `san-pham.js` bị sửa hỏng. Dùng skill `novamall-san-pham` để sửa |
| Không bấm được "Bắt đầu" | Chưa tick ô đồng ý. Muốn bỏ bắt buộc thì đặt `CAN_DONG_Y: false` |
| Link ngẫu nhiên lần nào cũng ra cùng nhóm | Đúng thiết kế. Dùng nút "Quên nhóm…" hoặc cửa sổ ẩn danh |
| Sửa xong không thấy đổi | Tải lại trang. Trên Netlify thì kéo thả lại |
| Mac chặn file `.command` | Chuột phải → Open → Open (chỉ lần đầu) |
| Windows báo thiếu Python | Cài Python từ Microsoft Store, hoặc đưa lên Netlify |

## 8. Chuyển sang máy khác

1. Nén **cả thư mục web**, gồm cả thư mục ẩn `.claude` chứa 3 skill. Hoặc gửi bản zip trong `releases/`.
2. Máy mới: giải nén, bấm đúp `BAT-DAU.html`. Không cần cài gì để chạy trên máy tính.
3. Muốn nhờ Claude sửa tiếp: cài ứng dụng Claude (tab Code), rồi mở đúng thư mục web. 3 skill tự có sẵn:
   - `novamall-huong-dan`: hướng dẫn sử dụng
   - `novamall-san-pham`: thêm / bớt sản phẩm
   - `novamall-tinh-nang`: sửa / thêm tính năng
4. Trên Mac, thư mục `.claude` bị ẩn. Bấm Cmd + Shift + . trong Finder để thấy.
