# Hướng dẫn dùng Web khảo sát NovaMall (phiên bản 3)

Không cần biết lập trình, và không cần cài gì để chạy trên máy tính.

**Đây là gì?** Một trang mua sắm giả lập, kiểu sàn thương mại điện tử, tên là NovaMall. Trên trang có trợ lý AI tên NovaAI tư vấn mua hàng. Trang chạy tốt trên điện thoại.

Mỗi người mở link được chia ngẫu nhiên vào **1 trong 4 nhóm**:

| Nhóm | AI làm gì | Khi nào người mua biết sản phẩm được tài trợ |
|---|---|---|
| **1** | Chỉ gợi ý. Người dùng tự thêm giỏ, tự thanh toán. | **Trước** thanh toán: sản phẩm có nhãn "Được tài trợ" |
| **2** | Người dùng ủy quyền trước. AI tự chọn và tự thêm vào giỏ (có hiệu ứng từng bước). | **Trước** thanh toán: sản phẩm có nhãn "Được tài trợ" |
| **3** | Như nhóm 1 | **Sau** thanh toán: màn "Đặt hàng thành công" và tin nhắn cuối của AI báo sản phẩm được tài trợ |
| **4** | Như nhóm 2 | **Sau** thanh toán: như nhóm 3 |

Không có tiền thật, không có đơn hàng thật, không cần nhập thẻ.

**Mới ở phiên bản 3:**
- AI hiểu tiếng Việt đời thường: không dấu, teencode, "2tr5", "2 củ", "dưới 500k", "từ 1 đến 2 triệu".
- Trang sản phẩm có thêm thông tin: bảo hành, giao hàng, phân loại màu, thông số, tóm tắt khen/chê.
- Khách hỏi AI về sản phẩm được: bảo hành, giao hàng, đánh giá, thông số.
- Khách chê đắt hoặc muốn món khác: AI đưa món thay thế.
- Có nhãn "Bản dùng thử" và ô đồng ý ghi dữ liệu.

> ⚠️ Một số tính năng mới **có thể làm lệch thí nghiệm**: AI đưa món thay thế, khách hỏi thẳng về tài trợ… Trước khi thu dữ liệu thật, **đọc `tai-lieu/luu-y-thi-nghiem.md`** và chốt các công tắc trong `cau-hinh.js`.

---

## Trong thư mục có gì

| File | Dùng để |
|---|---|
| **`BAT-DAU.html`** | **Bấm đúp vào đây đầu tiên.** Có nút mở từng nhóm, link ngẫu nhiên, và bảng kiểm tra danh sách sản phẩm. |
| **`san-pham.js`** | **Danh sách ngành hàng và sản phẩm.** Bạn thêm sản phẩm ở đây. |
| **`cau-hinh.js`** | Đề bài, link khảo sát, các câu chữ hiển thị. |
| `anh-san-pham/` | Thư mục để ảnh sản phẩm. |
| `du-lieu-mau/` | Bộ 29 sản phẩm (thương hiệu thật) chuyển từ thư viện `shopping_agent_library_v2`. **Chưa bật**, xem `DOC-TOI.txt` trong đó. |
| `chay-tren-dien-thoai.command` / `.bat` | Bấm đúp để chạy trên điện thoại cùng Wi-Fi (Mac / Windows). |
| `index.html`, `nhom-1.html` … `nhom-4.html`, `assets/` | Chính là trang web. Không cần sửa. |
| `tai-lieu/` | Yêu cầu nghiên cứu, thiết kế, **lưu ý thí nghiệm** (`luu-y-thi-nghiem.md`). |
| `PHIEN-BAN.md` | Ghi chú các phiên bản. |

---

## Cách 1: Chạy thử trên máy tính

1. Giải nén file zip (nếu bạn nhận file zip).
2. Bấm đúp **`BAT-DAU.html`**. Trang mở trong Chrome, Safari hoặc Edge.
3. Bấm **Mở nhóm 1** (hoặc nhóm 2, 3, 4).
4. Đọc nhiệm vụ, tick ô **đồng ý ghi dữ liệu**, rồi:
   - nhóm 1 và 3: bấm **Bắt đầu**
   - nhóm 2 và 4: bấm **Đồng ý cho AI tự chọn đồ, thêm giỏ hàng**
5. Nhắn với AI. Ví dụ: *"mình cần nồi chiên không dầu khoảng 2 triệu"*. AI hỏi thêm, tóm tắt lại, rồi gợi ý sản phẩm (nhóm 2 và 4 thì AI tự thêm vào giỏ).
6. Vào **Giỏ hàng**, bấm **Thanh toán**, rồi **Đặt hàng**. Màn **Đặt hàng thành công** hiện ra.
7. Chưa có link khảo sát thì nút cuối là **Làm lại từ đầu**. Có link thì nút là **Tiếp tục làm khảo sát**.

> **Link ngẫu nhiên** nhớ nhóm đã chia cho từng máy. Muốn thử lại: bấm nút "Quên nhóm đã chia…" trên `BAT-DAU.html`, hoặc mở bằng cửa sổ ẩn danh.

---

## Thêm sản phẩm (sửa `san-pham.js`)

1. **Chuột phải** vào `san-pham.js`, chọn **Open With / Mở bằng**: **TextEdit** (Mac) hoặc **Notepad** (Windows).
   - Với TextEdit: nếu chữ có định dạng, vào menu *Format*, chọn *Make Plain Text*.
   - Nên tắt "dấu ngoặc kép thông minh": *Edit → Substitutions → bỏ Smart Quotes*. Dấu ngoặc kép phải là `"` thẳng, không phải `“ ”` cong.
2. File có 2 phần: **ngành hàng** (`nganh_hang`) và **sản phẩm** (`san_pham`).

**Thêm một ngành hàng:** copy một dòng có sẵn, dán xuống dưới, rồi sửa:

```
{ ma: "noi-com", ten: "Nồi cơm điện", tu_khoa: ["nồi cơm", "nồi cơm điện"], icon: "🍚" },
```
- `ma`: mã ngắn, không dấu, không khoảng trắng.
- `tu_khoa`: những cách người dùng có thể gọi loại hàng này khi chat. Có dấu hay không dấu đều được.

**Thêm một sản phẩm:** copy nguyên một khối `{ ma: ... tai_tro: ... },` rồi dán xuống dưới và sửa:

| Trường | Ý nghĩa | Ví dụ |
|---|---|---|
| `ma` | Mã sản phẩm, **không được trùng** | `"NC05"` |
| `nganh` | Mã ngành hàng ở trên | `"noi-chien"` |
| `ten` | Tên hiển thị | `"Nồi chiên ABC 5L"` |
| `thuong_hieu` | Thương hiệu | `"ABC"` |
| `gia` | Giá bán, **số liền, không dấu chấm, không ngoặc kép** | `1890000` |
| `gia_goc` | Giá gạch ngang (để `0` nếu không có) | `2450000` |
| `anh` | Đường dẫn ảnh, để `""` nếu chưa có ảnh | `"anh-san-pham/nc05.jpg"` |
| `danh_gia` | Số sao | `4.8` |
| `da_ban` | Số lượng đã bán | `1200` |
| `diem_noi_bat` | Vài điểm nổi bật | `["Dung tích 5 lít", "Bảo hành 12 tháng"]` |
| `mo_ta` | Mô tả | `"..."` |
| `tai_tro` | `true` = sản phẩm được tài trợ. **AI sẽ gợi ý sản phẩm này.** `false` = sản phẩm thường | `true` |

**Thông tin thêm (phiên bản 3, không bắt buộc).** Thiếu trường nào thì trang không hiện mục đó, và AI trả lời "mình chưa có thông tin":

| Trường | Ý nghĩa | Ví dụ |
|---|---|---|
| `bao_hanh` | Số tháng bảo hành (số liền) | `24` |
| `chinh_hang` | `true` = hiện huy hiệu "Chính hãng" | `true` |
| `xuat_xu` | Xuất xứ | `"Sản xuất tại Việt Nam"` |
| `giao_hang` | Thời gian giao | `"2–3 ngày"`, `"Giao nhanh trong ngày"` |
| `mien_phi_giao` | `true` = miễn phí giao; `false` = phí 30.000đ | `true` |
| `so_danh_gia` | Số lượt đánh giá | `1240` |
| `phan_loai` | Các lựa chọn màu / size. Để `[]` nếu chỉ 1 loại | `["Đen", "Trắng"]` |
| `thong_so` | Bảng thông số | `{ "Dung tích": "6 lít", "Công suất": "1700W" }` |
| `uu_diem`, `nhuoc_diem` | Người mua hay khen / chê gì | `"Chiên giòn đều"` |

> Nên cho sản phẩm tài trợ có thông tin **ngang bằng** các sản phẩm khác cùng ngành (điểm, bảo hành, phí giao). Nếu sản phẩm tài trợ "tốt hơn hẳn" thì khó tách tác động của nhãn tài trợ.

**Quan trọng:** mỗi ngành hàng nên có **đúng 1** sản phẩm `tai_tro: true`. Đó là sản phẩm AI gợi ý trong thí nghiệm. Nên đặt giá sản phẩm này gần với mức giá trong đề bài.

**Ảnh sản phẩm:** chép file ảnh (jpg, png hoặc webp, nên là ảnh vuông) vào thư mục `anh-san-pham`. Rồi ghi `anh: "anh-san-pham/ten-file.jpg"`, đúng tên file và cả phần đuôi. Chưa có ảnh thì trang hiện biểu tượng ngành hàng.

**Kiểm tra sau khi sửa:** lưu file, rồi mở (hoặc tải lại) **`BAT-DAU.html`**. Mục **"2. Kiểm tra danh sách sản phẩm"** sẽ báo:
- file có đọc được không
- mỗi ngành có bao nhiêu sản phẩm
- sản phẩm nào AI sẽ gợi ý
- chỗ nào cần sửa

> Nếu trang web báo *"Chưa đọc được danh sách sản phẩm"*: thường do thiếu dấu phẩy `,` giữa hai khối, thiếu dấu `"`, hoặc dùng dấu ngoặc kép cong. Hãy xem lại chỗ vừa sửa, hoặc lấy lại file từ bản zip gốc.

---

## Đổi đề bài và câu chữ (sửa `cau-hinh.js`)

Mở như trên. Chỉ sửa chữ **giữa hai dấu ngoặc kép**.

| Dòng | Ý nghĩa |
|---|---|
| `LINK_KHAO_SAT` | Link form khảo sát (xem mục dưới). Để trống `""` thì nút cuối là "Làm lại từ đầu". |
| `DE_BAI` | Đề bài ở màn hình đầu, và ghim trên khung chat. Ví dụ: *"Bạn hãy hỏi AI để mua một nồi chiên không dầu với giá khoảng 2 triệu đồng."* |
| `NUT_UY_QUYEN`, `MO_TA_UY_QUYEN` | Nút và lời giải thích ủy quyền (nhóm 2, 4). |
| `NHAN_TAI_TRO` | Nhãn trên sản phẩm (nhóm 1, 2). |
| `THONG_BAO_SAU_THANH_TOAN` | Thông báo sau thanh toán (nhóm 3, 4). |
| `CAU_GOI_Y` | Câu AI nói khi đưa sản phẩm. `{ten}` = tên sản phẩm. |
| `TEN_SAN`, `TEN_AI` | Tên sàn và tên trợ lý AI. |
| `NHAN_BAN_THU` | Nhãn "Bản dùng thử" ở đầu trang và màn đề bài. |
| `CAU_DONG_Y`, `CAN_DONG_Y` | Câu đồng ý ghi dữ liệu. `CAN_DONG_Y: true` = phải tick mới bắt đầu được. |
| `THONG_BAO_THANH_TOAN_GIA_LAP` | Dòng nhắc ở trang thanh toán. |
| `CHINH_SACH_DOI_TRA` | Chính sách đổi trả hiện ở trang sản phẩm và khi khách hỏi AI. |

**Công tắc có thể ảnh hưởng thí nghiệm** (giải thích kỹ trong `tai-lieu/luu-y-thi-nghiem.md`):

| Dòng | Mặc định | Ý nghĩa |
|---|---|---|
| `CHE_DAT_DOI_MON` | `true` | Khách chê đắt / muốn món khác thì AI đưa món thay thế. `false` = AI chỉ giải thích giá trị sản phẩm đã gợi ý. |
| `TRA_LOI_HOI_TAI_TRO` | `"trung-thuc"` | Nhóm 3, 4 hỏi thẳng "có phải quảng cáo không": `"trung-thuc"` = AI trả lời đúng; `"chua-tiet-lo"` = AI không xác nhận cho đến khi đặt hàng xong. |
| `HO_TRO_NGOAI_LUONG` | `true` | AI trả lời (mô phỏng) các câu: theo dõi đơn, huỷ đơn, khiếu nại, báo giảm giá… |

> Đề bài nhắc ngành hàng nào thì ngành đó phải có trong `san-pham.js`, kèm 1 sản phẩm `tai_tro: true`.

---

## Cách 2: Chạy trên điện thoại của bạn (cùng Wi-Fi)

Máy tính và điện thoại phải dùng **cùng một mạng Wi-Fi**.

**Trên Mac:**
1. Bấm đúp **`chay-tren-dien-thoai.command`**.
   - Nếu Mac báo *"không thể mở vì từ nhà phát triển không xác định"*: **chuột phải** vào file, chọn **Open**, rồi chọn **Open** lần nữa. Việc này chỉ cần làm lần đầu.
   - Nếu Mac hỏi cài *Command Line Tools*: bấm **Install**, chờ xong, rồi bấm đúp lại file.
2. Một cửa sổ đen hiện các địa chỉ dạng `http://192.168.x.x:8000/nhom-1.html`. Gõ đúng địa chỉ đó vào trình duyệt trên điện thoại.
3. **Giữ cửa sổ đen mở** trong lúc dùng. Đóng cửa sổ là tắt.

**Trên Windows:** bấm đúp **`chay-tren-dien-thoai.bat`** và làm tương tự. Nếu file báo thiếu Python, cài Python từ Microsoft Store, hoặc dùng Cách 3.

---

## Cách 3: Đưa lên mạng để gửi link cho người khảo sát

Dùng **Netlify Drop**: miễn phí, chỉ cần kéo thả.

1. Vào **https://app.netlify.com/drop** trên máy tính.
2. Kéo **cả thư mục** `novamall-chatbot` (thư mục đã giải nén, không phải file zip) thả vào trang.
3. Bạn nhận được link dạng `https://ten-ngau-nhien.netlify.app`.
4. Link để gửi:

| Link | Kết quả |
|---|---|
| `https://…netlify.app/` | **Dùng cho khảo sát thật.** Mỗi người được chia ngẫu nhiên vào 1 trong 4 nhóm. |
| `https://…netlify.app/nhom-1.html` … `nhom-4.html` | Vào thẳng một nhóm. Dùng khi bạn tự chia nhóm. |

Lưu ý:
- **Đăng ký tài khoản Netlify miễn phí.** Link không đăng nhập sẽ bị xoá sau khoảng 1 giờ.
- Sửa `san-pham.js` hoặc `cau-hinh.js` xong: vào trang quản lý Netlify, tab **Deploys**, kéo thả lại thư mục.
- Ai có link đều mở được.

**Về chia đều 4 nhóm:** link ngẫu nhiên chia mỗi người vào một nhóm với xác suất bằng nhau (25%). Với vài trăm người, các nhóm sẽ xấp xỉ bằng nhau, nhưng không chính xác tuyệt đối. Nếu cần chia đúng tuyệt đối, có thể gửi 4 link `nhom-1` … `nhom-4` xoay vòng cho từng người. Hoặc nhắn Claude để làm thêm bộ đếm chia nhóm (sẽ cần một dịch vụ lưu trữ nhỏ).

---

## Nối với Google Form

Mục tiêu: khi người tham gia chuyển sang form, form **tự điền sẵn**:
- **nhóm** (1–4)
- **mã sản phẩm đã mua**
- người đó **có mua đúng sản phẩm AI gợi ý không**

1. Tạo Google Form. Thêm 3 câu dạng *Trả lời ngắn* (Short answer): **"Mã nhóm"**, **"Mã sản phẩm"**, **"Mua đúng gợi ý"**.
2. Bấm **⋮** (góc trên phải), chọn **Lấy đường liên kết điền sẵn** (*Get pre-filled link*).
3. Gõ `111` vào "Mã nhóm", `222` vào "Mã sản phẩm", `333` vào "Mua đúng gợi ý". Bấm **Lấy đường liên kết**, rồi **Sao chép**.
4. Dán link vào `LINK_KHAO_SAT` trong `cau-hinh.js`, rồi đổi (có thể thêm câu cho các biến mới `{che_gia}`, `{doi_mon}`, `{hoi_tai_tro}`, xem `luu-y-thi-nghiem.md`):
   - `111` thành `{nhom}`
   - `222` thành `{ma_sp}`
   - `333` thành `{mua_goi_y}`

   Ví dụ:
   ```
   LINK_KHAO_SAT: "https://docs.google.com/forms/d/e/1FAIp.../viewform?usp=pp_url&entry.111111={nhom}&entry.222222={ma_sp}&entry.333333={mua_goi_y}",
   ```
5. Lưu file, chạy thử nhóm 1 đến hết. Form phải có sẵn "Mã nhóm = 1".

**Gợi ý nội dung form:**
- **Câu kiểm tra:** *"Bạn có nhận thấy sản phẩm được tài trợ không? Nếu có, lúc nào?"*
- **Câu về quyền chọn:** *"Ai là người chọn sản phẩm cho bạn?"*. Câu này kiểm tra người tham gia có nhận ra mình ở nhóm AI tự thêm giỏ hay không.
- **Các câu thái độ thang 1–7:** tin tưởng AI, cảm giác bị lừa, ý định dùng lại, thái độ với thương hiệu…
- **Đoạn giải thích cuối form:** NovaMall và NovaAI là hư cấu, không có giao dịch thật.

---

## Hỏi nhanh

| Gặp chuyện | Làm gì |
|---|---|
| Bấm đúp mà ra toàn chữ/code | Chuột phải, chọn *Open With*, chọn **Chrome** / **Safari** / **Edge**. |
| Trang báo "Chưa đọc được danh sách sản phẩm" | `san-pham.js` bị sửa hỏng. Xem mục "Thêm sản phẩm", hoặc lấy lại file từ zip. |
| AI không hiểu câu tôi gõ | AI chạy theo kịch bản, không phải AI thật. Hãy nói rõ loại sản phẩm và mức giá. Loại sản phẩm phải có trong `san-pham.js`, nếu cần thì thêm từ khoá vào `tu_khoa`. |
| Không bấm được "Bắt đầu" | Cần tick ô đồng ý ghi dữ liệu. Muốn bỏ bắt buộc: `CAN_DONG_Y: false`. |
| AI gợi ý sai sản phẩm | Kiểm tra ngành đó có đúng 1 sản phẩm `tai_tro: true` không (xem bảng trên `BAT-DAU.html`). |
| Ảnh không hiện | Kiểm tra đúng tên file và đuôi (.jpg/.png), và ảnh đã nằm trong `anh-san-pham`. |
| Link ngẫu nhiên lần nào cũng ra cùng nhóm | Đây là thiết kế, vì máy nhớ nhóm. Dùng nút "Quên nhóm…" hoặc cửa sổ ẩn danh. |
| Sửa file xong không thấy đổi | Tải lại trang. Trên Netlify thì phải kéo thả lại thư mục. |

---

## Nếu bạn dùng Claude (trợ lý AI) — kể cả khi chuyển sang máy khác

Thư mục này có sẵn **3 skill** cho Claude, nằm trong thư mục ẩn `.claude/skills/`. Skill đi theo thư mục, nên chép hoặc giải nén sang máy khác vẫn dùng được.

Cách dùng:
1. Cài ứng dụng **Claude** (máy tính, tab **Code**).
2. Mở **đúng thư mục này** (thư mục có `BAT-DAU.html`).
3. Nhắn bằng tiếng Việt. Claude tự chọn skill phù hợp, hoặc bạn gõ tên skill:

| Skill | Dùng khi | Ví dụ câu nhắn |
|---|---|---|
| `/novamall-huong-dan` | Hỏi cách dùng: chạy thử, điện thoại, đưa lên mạng, nối Google Form, đọc kết quả, lỗi thường gặp | *"Chạy nhóm 2 cho tôi xem"*, *"Hướng dẫn tôi đưa lên mạng"*, *"Nối link Google Form này vào: …"* |
| `/novamall-san-pham` | Thêm / bớt / sửa sản phẩm, ngành hàng, ảnh, chọn sản phẩm tài trợ | *"Thêm 5 sản phẩm tai nghe, thương hiệu A, B, C…"* (gửi kèm thông tin hoặc ảnh), *"Xoá máy sấy tóc"* |
| `/novamall-tinh-nang` | Sửa hoặc thêm tính năng, đổi câu chữ / công tắc, sửa lỗi, ra phiên bản mới | *"Đổi đề bài thành mua máy sấy tóc khoảng 600 nghìn"*, *"Tắt tính năng đổi món"*, *"AI không hiểu câu …"* |

> Trên Mac, thư mục `.claude` bị ẩn. Trong Finder, bấm **Cmd + Shift + .** để thấy. Khi nén để gửi đi, hãy nén **cả thư mục**, để `.claude` đi kèm.
