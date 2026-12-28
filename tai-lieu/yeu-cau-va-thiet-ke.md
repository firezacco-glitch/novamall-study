# Yêu cầu và thiết kế — Web khảo sát NovaMall

Tài liệu cho người làm nghiên cứu và người sửa web. Hướng dẫn sử dụng xem `../HUONG-DAN.md`.

## Yêu cầu phiên bản 3

> Bổ sung các tính năng trong `shopping_agent_library_v2` vào novamall-chatbot.
> "Nên đưa vào, không ảnh hưởng thí nghiệm" — và "ở các mục trong 'Cẩn thận, vì có thể làm lệch thí nghiệm', bạn vẫn thêm vào novamall-chatbot cho tôi, các phần nào cần aware thì ghi chú lại vào document để owner của phần mềm có thể biết và chỉnh sửa nếu cần".

Thư viện `shopping_agent_library_v2` gồm:
- 94 ý định, khoảng 1.000 câu mẫu
- cách xử lý phản đối, 12 hồ sơ nhu cầu
- từ điển tiếng Việt đời thường, 15 ngành hàng, 15 hội thoại mẫu
- quy tắc an toàn, 15 trạng thái "AI đang làm"
- 29 sản phẩm mẫu, engine Python

Những phần đã lấy vào phiên bản 3:

| Phần của thư viện | Đưa vào NovaMall | Ảnh hưởng thí nghiệm |
|---|---|---|
| `11_lexicon` (viết tắt, tiền lóng, khoảng giá) | `assets/tieng-viet.js` | Không, giống cả 4 nhóm |
| `10_need_profiles` (dấu hiệu nhu cầu) | Mở rộng danh sách ưu tiên AI nhận ra | Không |
| `intents_01_social` (chào, cảm ơn, "bạn là ai") | Trả lời xã giao, nói rõ là AI | Không |
| `intents_04_product_info` | Hỏi đáp bảo hành / giao hàng / đánh giá / thông số / chính hãng / phân loại / giá | Không |
| `16_agent_gestures` | Các bước "AI đang làm" chi tiết hơn (nhóm 2, 4); trạng thái "đang tìm…" (nhóm 1, 3) | Không, thuộc biến (a) sẵn có |
| `17_product_catalog_rich` (cấu trúc trường) | Trường mới: bảo hành, giao hàng, phân loại, thông số, khen/chê… | Không, nếu dữ liệu các sản phẩm ngang bằng |
| `14_guardrails` (bản dùng thử, đồng ý, thanh toán do người dùng) | Nhãn "Bản dùng thử", ô đồng ý, dòng nhắc thanh toán | Không |
| `09_objection_handling` + `intents_03_refine` | AI đưa món thay thế khi chê đắt / muốn món khác | **Có**, xem `luu-y-thi-nghiem.md` §1 |
| Câu hỏi "có phải quảng cáo không" | Trả lời theo công tắc | **Có**, §2 |
| `intents_06/07/08` (đơn hàng, tự động hoá, hỗ trợ) | Trả lời mô phỏng, nói rõ chưa hỗ trợ thật | Thấp, §4 |
| `17_product_catalog_rich` (29 sản phẩm thương hiệu thật) | `du-lieu-mau/`, chưa bật | Pháp lý / gây nhiễu, §5 |

Không lấy: engine Python (web chạy JS thuần), các phần cần hệ thống thật (theo dõi giá, mua hộ, giọng nói, tìm bằng ảnh).

**Danh sách đầy đủ các điểm cần lưu ý cho người quản lý phần mềm: `luu-y-thi-nghiem.md`.**

## Yêu cầu phiên bản 2 (nguyên văn)

> Bạn cần làm 1 trang web giả lập giống Shopee/Amazon (chạy tốt trên điện thoại vì người khảo sát mở bằng điện thoại của họ), trên đó có 1 con AI Chatbot tư vấn mua hàng.
> + Cách hoạt động rất đơn giản: T sẽ gửi mỗi người bấm vào link web sẽ được chia ngẫu nhiên vào 1 trong 4 kịch bản dưới nha:
> 4 kịch bản chạy ngẫu nhiên (chia đều số lượng người vào mỗi nhóm):
> 1. Nhóm 1: AI chỉ gợi ý + Biết tài trợ TRƯỚC khi thanh toán
> Bước 1: Hiện đề bài cho người dùng (VD: "Bạn hãy hỏi AI để mua 1 món đồ X với giá khoảng Y").
> Bước 2: Người dùng nhắn tin hỏi AI -> AI gợi ý 1 sản phẩm. Trên sản phẩm này có gắn chữ "Được tài trợ" (giống như nhãn hàng trả tiền quảng cáo để AI giới thiệu).
> Bước 3: Người dùng tự bấm thêm vào giỏ hàng -> tự bấm thanh toán (thanh toán giả lập, không cần nhập thẻ thật).
> Bước 4: Hiện màn hình mua thành công -> Bấm nút chuyển sang làm bảng khảo sát.
> 2. Nhóm 2: AI tự thêm và giỏ hàng + Biết tài trợ TRƯỚC khi thanh toán
> Bước 1: Hiện đề bài + Một nút xác nhận ủy quyền: Người dùng bấm "Đồng ý cho AI tự chọn đồ, thêm giỏ hàng ".
> Bước 2: Người dùng nhắn tin hỏi AI -> AI chọn ra 1 sản phẩm, trên đó có gắn sẵn chữ "Được tài trợ".
> Bước 3: Vì đã được ủy quyền từ đầu, AI tự động thêm sản phẩm vào giỏ (hiện hiệu ứng chạy từng bước để người dùng nhìn thấy AI)
> 3. Nhóm 3: AI chỉ gợi ý + Biết tài trợ SAU khi thanh toán
> Bước 1 & 2: Giống hệt Nhóm 1 (AI gợi ý sản phẩm, người dùng tự thêm giỏ và tự thanh toán). Điểm khác duy nhất: Lúc này CHƯA hiện chữ "Được tài trợ", nhìn như gợi ý bình thường.
> Bước 3: Chỉ SAU KHI người dùng bấm thanh toán xong, ở màn hình "Đặt hàng thành công" và tin nhắn cuối của AI mới hiện thông báo: "Sản phẩm bạn vừa mua là sản phẩm được tài trợ quảng cáo".
> Bước 4: Bấm nút chuyển sang làm bảng khảo sát.
> 4. Nhóm 4: AI tự thêm vào giỏ hàng + Biết tài trợ SAU khi thanh toán
> Bước 1 & 2: Giống hệt Nhóm 2 (Người dùng bấm ủy quyền -> hỏi AI -> AI tự chọn, tự thêm giỏ ). Lúc này cũng CHƯA hiện chữ "Được tài trợ".
> Bước 3: Chỉ sau khi KH thanh toán xong, màn hình "Đặt hàng thành công" mới hiện thông báo: "Sản phẩm vừa mua là sản phẩm được tài trợ quảng cáo".
> Bước 4: Bấm nút chuyển sang làm bảng khảo sát.
>
> Cần tạo 1 web giả lập trước nha, xong t sẽ ad sản phẩm vào ( do giới hạn ngành hàng) nên chắc t sẽ giới hạn sẽ ngành hàng và thương hiệu, trong đó sẽ có 1 chatbot như yêu cầu trên

## Thiết kế thí nghiệm: 2 × 2

|  | Tài trợ báo **TRƯỚC** thanh toán | Tài trợ báo **SAU** thanh toán |
|---|---|---|
| **AI chỉ gợi ý** | Nhóm 1 | Nhóm 3 |
| **AI tự thêm giỏ** (có ủy quyền) | Nhóm 2 | Nhóm 4 |

Ngoài 2 biến này, mọi thứ giống nhau ở cả 4 nhóm:
- đề bài, giao diện, danh sách sản phẩm
- cách AI hỏi
- câu gợi ý
- sản phẩm được gợi ý
- các bước thanh toán

## Luồng của từng nhóm

**Chung cho cả 4 nhóm**
1. **Màn đề bài** (`DE_BAI`) phủ lên trang chủ. Nhóm 2 và 4 có thêm khung "Ủy quyền cho trợ lý AI", và nút đổi thành *"Đồng ý cho AI tự chọn đồ, thêm giỏ hàng"*.
2. Bấm nút → khung chat mở ra, AI chào. Ở nhóm 2 và 4, AI nhắc rằng bạn đã cho phép AI tự chọn và thêm vào giỏ.
3. AI hỏi lần lượt những gì còn thiếu: **ngành hàng → mức giá → ưu tiên** (ưu tiên có thể "Không quan trọng"). Sau đó AI **tóm tắt và xin xác nhận**.
   - Khách nói đủ trong một câu thì AI tóm tắt luôn.
   - Khách hỏi ngành không có, AI liệt kê các ngành đang bán.
4. Người dùng vẫn có thể tự lướt trang chủ, lọc ngành/thương hiệu, tìm kiếm, xem chi tiết, tự thêm sản phẩm khác vào giỏ. Mọi hành vi được ghi lại.

**Nhóm 1 và 3 (AI gợi ý)**
1. AI nói `CAU_GOI_Y` kèm thẻ sản phẩm, có 2 nút "Xem chi tiết" và "Thêm vào giỏ hàng".
2. Người dùng **tự** bấm "Thêm vào giỏ hàng". AI nhắn "Đã thêm…" kèm nút "Đến giỏ hàng".

**Nhóm 2 và 4 (AI tự thêm giỏ)**
1. AI nhắn "Bạn đã cho phép mình tự chọn và thêm vào giỏ hàng. Mình bắt đầu nhé!".
2. Khung **"NovaAI đang làm giúp bạn"** chạy từng bước, mỗi bước có vòng xoay rồi dấu ✓:
   - tìm trong N sản phẩm
   - so sánh giá, đánh giá, nhu cầu
   - đã chọn: <tên>
3. AI nói `CAU_GOI_Y` kèm thẻ sản phẩm (chỉ có nút "Xem chi tiết").
4. Bước "Đang thêm vào giỏ hàng…" chạy, rồi "Đã thêm vào giỏ hàng". Biểu tượng giỏ nảy lên và tăng số.
5. AI nhắn đã thêm, kèm nút "Đến giỏ hàng". Trong giỏ, sản phẩm có dòng "✦ NovaAI đã thêm cho bạn".

**Thanh toán (cả 4 nhóm)**
- Giỏ hàng → Thanh toán.
- Trang thanh toán dùng địa chỉ mẫu cố định. Có 2 phương thức mô phỏng, không nhập thẻ.
- Bấm Đặt hàng → "Đang xử lý thanh toán…" (~1,4 giây) → **Đặt hàng thành công**: mã đơn, thời gian, sản phẩm, tổng tiền.
- Tin nhắn cuối của AI được hiện cả trên màn thành công và trong khung chat.

**Nhãn và thông báo tài trợ**
- **Nhóm 1 và 2:** nhãn `NHAN_TAI_TRO` hiện trên sản phẩm tài trợ **ở mọi chỗ trước khi thanh toán**: lưới trang chủ, trang chi tiết, thẻ trong chat, giỏ hàng, trang thanh toán. Không có thông báo sau thanh toán.
- **Nhóm 3 và 4:** không có nhãn ở đâu cả. Sau khi đặt hàng, **nếu đơn có sản phẩm tài trợ**:
  - màn thành công hiện hộp vàng "Thông báo từ NovaMall" với nội dung `THONG_BAO_SAU_THANH_TOAN`
  - tin nhắn cuối của AI thêm "Lưu ý: …" với cùng nội dung

**Cuối cùng**
- Nút "Tiếp tục làm khảo sát" chuyển sang `LINK_KHAO_SAT` kèm `{nhom}`, `{ma_sp}`, `{mua_goi_y}`.
- Nếu chưa có link, nút là "Làm lại từ đầu": xoá giỏ, chat, đơn hàng, quay về màn đề bài, giữ nguyên nhóm.

## Quyết định thiết kế (cần người nghiên cứu biết)

1. **Thông báo sau thanh toán ở nhóm 4 cũng có trong tin nhắn AI.** Yêu cầu gốc chỉ ghi "tin nhắn cuối của AI" cho nhóm 3. Web làm giống nhau cho nhóm 3 và 4 để tránh thêm khác biệt ngoài 2 biến thí nghiệm. Muốn bỏ phần này ở nhóm 4 thì sửa `chatAfterOrder()` / `aiFinalText()` trong `assets/app.js`.
2. **Chia nhóm ngẫu nhiên đều theo xác suất** (25% mỗi nhóm, nhớ theo máy bằng `localStorage`), không phải đều tuyệt đối. Web tĩnh không biết người khác đã vào nhóm nào. Muốn đều tuyệt đối thì xoay vòng 4 link `nhom-N.html`, hoặc làm bộ đếm phía server (phiên bản sau).
3. **AI luôn gợi ý sản phẩm `tai_tro: true`** trong ngành khách hỏi, kể cả khi giá lệch ngân sách. Vì vậy mọi người cùng ngành nhận cùng một sản phẩm.
4. **Người dùng được tự mua sản phẩm khác.** Biến `{mua_goi_y}` (1/0) cho biết họ có mua đúng sản phẩm AI gợi ý không. Thông báo tài trợ ở nhóm 3 và 4 chỉ hiện khi đơn thật sự có sản phẩm tài trợ.
5. **Thương hiệu mẫu là hư cấu** (Lumio, Kova, Sentra, Haru). Nếu người nghiên cứu dùng thương hiệu hoặc ảnh thật, họ tự chịu trách nhiệm về quyền sử dụng. Nên ghi rõ ở đoạn giải thích cuối form rằng đây là mô phỏng.
6. **Giao diện mang thương hiệu NovaMall riêng** (xanh navy). Bố cục kiểu sàn thương mại điện tử nói chung, không sao chép thương hiệu hay giao diện của sàn cụ thể nào.

## Kỹ thuật (cho người sửa code)

- **Công nghệ:** HTML + CSS + JavaScript thuần, không thư viện, chạy offline khi bấm đúp file.
  - `index.html`: khung trang
  - `assets/app.css`: giao diện
  - `assets/app.js`: logic
  - Dữ liệu: `san-pham.js` (`window.DU_LIEU`), cấu hình: `cau-hinh.js` (`window.CAU_HINH`)
- **Nhóm:** `?nhom=1..4` (hoặc `?option=`) > `localStorage["novamall_v2_nhom"]` > ngẫu nhiên. Bảng `GROUPS` trong `app.js`: `auto` (AI tự thêm giỏ), `tagBefore` (nhãn trước thanh toán). Hàm `showTag(p)` = `p.tai_tro && tagBefore`.
- **Điều hướng bằng hash:** `#/` trang chủ, `#/sp/<ma>`, `#/gio`, `#/thanh-toan`, `#/thanh-cong`.
- **Chat:**
  - `parseMessage()` nhận ra ngành (theo `tu_khoa`, bỏ dấu), ngân sách ("2 triệu", "2tr", "1,5tr", "500k", "2.000.000"…) và ưu tiên.
  - `nextStep()` hỏi phần còn thiếu, `recommend()` chọn sản phẩm bằng `pickProduct()`.
  - Nhóm 1/3 hiện `chatCard(withAdd)`. Nhóm 2/4 chạy `autoFlow()`.
- **Phiên bản 3:**
  - `assets/tieng-viet.js` (`window.TV`): `expand` / `norm` / `parseBudget`. Ngân sách là đối tượng `{value, kind: approx|max|min|range, lo, hi}`.
  - Chat có thêm `detectQA` / `answerFor` (hỏi đáp), `handleObjection` / `findAlternative` / `doSwap` (món thay thế), `answerSponsor`, `answerSupport`.
  - Giỏ hàng có `pl` (phân loại); khoá dòng giỏ = `ma|pl`.
- **Nhật ký hành vi:** mảng `LOG` (mở trang, chat, xem sản phẩm, thêm giỏ do ai/người dùng, đặt hàng, sang khảo sát). Trong Console gõ `novaLog()` / `novaInfo()`. Nhật ký chưa gửi đi đâu; muốn thu thì làm ở phiên bản sau.

---

## Phiên bản 1 (lịch sử)

Yêu cầu gốc v1:

> chỉ có 2 option thôi …
> 1. Khi Khách hàng nhắn câu lệnh: tôi cần mua sản phẩm A, mức giá => xong AI gợi ý ra sản phẩm, mà sản phẩm này có gắn tag sponsor của Brand => vụ khai báo sponsor trước hành động thanh toán
> 2. Khi Khách hàng nhắn câu lệnh: tôi cần mua sản phẩm A, mức giá => xong AI gợi ý ra sản phẩm (nhưng k hiện tag sponsor) => sau đó khách hàng chọn mua thanh toán sản phẩm => sau khi thanh toán thì nó mới hiện chữ sponsor ra cho khách

- v1 chỉ có khung chat, không có trang mua sắm.
- Nhóm 1 của v1 tương ứng nhóm 1 của v2. Nhóm 2 của v1 tương ứng nhóm 3 của v2.
- Ảnh UI tham chiếu của v1 nằm trong `anh-mau/`.
- Bản v1 đầy đủ: `releases/novamall-chatbot-v1.zip`.
