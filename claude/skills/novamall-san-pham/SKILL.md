---
name: novamall-san-pham
description: Thêm, bớt, sửa sản phẩm và ngành hàng của web khảo sát NovaMall (file san-pham.js), thêm ảnh sản phẩm, chọn sản phẩm được tài trợ, bật bộ 29 sản phẩm của thư viện, rồi kiểm tra danh sách hợp lệ. Dành cho người KHÔNG biết code. Trigger khi người dùng nói "thêm sản phẩm", "bớt / xoá sản phẩm", "sửa giá", "thêm ngành hàng", "thêm ảnh sản phẩm", "đổi sản phẩm tài trợ", "nhập danh sách sản phẩm từ file / ảnh / bảng", "bật bộ sản phẩm thư viện", "kiểm tra san-pham.js", hoặc gọi "/novamall-san-pham".
---

# NovaMall — thêm / bớt sản phẩm

Người dùng thường **không biết lập trình**.
- Nói tiếng Việt đơn giản. Tự sửa file thay họ.
- Kết thúc mỗi việc bằng 1–3 câu: đã sửa gì, AI sẽ gợi ý sản phẩm nào ở mỗi ngành, họ cần làm gì tiếp.
- Thư mục gốc là thư mục chứa `BAT-DAU.html`. Không dùng đường dẫn tuyệt đối, vì dự án có thể được chép sang máy khác.

## File liên quan

| File | Vai trò |
|---|---|
| `san-pham.js` | `window.DU_LIEU = { nganh_hang: [...], san_pham: [...] }`. **Đây là file duy nhất cần sửa.** |
| `anh-san-pham/` | Ảnh sản phẩm |
| `du-lieu-mau/san-pham-tu-thu-vien.js` | 29 sản phẩm thương hiệu thật từ thư viện `shopping_agent_library_v2`, chưa bật |
| `cau-hinh.js` → `DE_BAI` | Đề bài phải nhắc đúng một ngành có trong `san-pham.js` |
| `BAT-DAU.html` mục 2 | Bảng tự kiểm tra danh sách sản phẩm |
| `tai-lieu/luu-y-thi-nghiem.md` | Lưu ý thí nghiệm (đọc mục 5 trước khi bật bộ thư viện) |

## Mẫu ngành hàng

```js
{ ma: "noi-com", ten: "Nồi cơm điện", tu_khoa: ["nồi cơm", "nồi cơm điện", "rice cooker"], icon: "🍚" },
```
- `ma`: không dấu, không khoảng trắng, không trùng.
- `tu_khoa`: mọi cách khách có thể gọi loại hàng này khi chat. Thêm nhiều biến thể, cả có dấu và không dấu đều được.

## Mẫu sản phẩm

```js
{ ma: "NC05", nganh: "noi-chien", ten: "...", thuong_hieu: "...",
  gia: 1890000, gia_goc: 2450000, anh: "anh-san-pham/nc05.jpg", danh_gia: 4.8, da_ban: 1200,
  diem_noi_bat: ["...", "..."],
  mo_ta: "...",
  bao_hanh: 12, chinh_hang: true, xuat_xu: "...", giao_hang: "2–3 ngày", mien_phi_giao: true, so_danh_gia: 640,
  phan_loai: ["Đen", "Trắng"],
  thong_so: { "Dung tích": "5 lít", "Công suất": "1500W" },
  uu_diem: "...",
  nhuoc_diem: "...",
  tai_tro: false },
```

- **Bắt buộc:** `ma`, `nganh`, `ten`, `gia`.
- Các trường khác không bắt buộc. Thiếu trường nào thì trang không hiện mục đó, và AI trả lời "mình chưa có thông tin".
- `gia`, `gia_goc`, `bao_hanh`, `so_danh_gia`, `da_ban`: **số liền**, không dấu chấm, không ngoặc kép.
- `tai_tro`, `chinh_hang`, `mien_phi_giao`: `true` hoặc `false`. `mien_phi_giao: false` thì cộng 30.000đ phí giao.
- `phan_loai`: để `[]` nếu chỉ có 1 loại. AI tự thêm vào giỏ luôn chọn phân loại đầu tiên.

## Quy tắc thí nghiệm (luôn kiểm tra)

1. **Mỗi ngành có đúng 1 sản phẩm `tai_tro: true`.** Đó là sản phẩm AI gợi ý.
   - Ngành có 0 sản phẩm tài trợ: AI gợi ý món điểm cao nhất trong ngân sách, không phải món tài trợ.
   - Ngành có nhiều hơn 1: AI chọn món có giá gần ngân sách nhất.
   - Cả 2 trường hợp đều làm lệch thí nghiệm. Báo người dùng, và hỏi trước khi làm theo.
2. **Sản phẩm tài trợ nên ngang bằng các món cùng ngành** về điểm, bảo hành, phí giao, độ đầy đủ thông tin. Nếu nó "tốt hơn hẳn" thì khó tách tác động của nhãn. Thấy chênh lệch lớn thì nhắc người dùng.
3. Giá sản phẩm tài trợ nên gần mức giá trong `DE_BAI`. Đổi ngành trong đề bài thì nhắc sửa `DE_BAI`.
4. Chọn món nào làm món tài trợ là **quyết định của người nghiên cứu**. Nếu họ nhờ đề xuất: chọn món có giá gần mức giữa ngành, đánh giá và bảo hành ngang các món khác, nêu lý do, rồi chờ họ đồng ý.
5. **Thương hiệu / ảnh thật:** nhắc một lần rằng người nghiên cứu tự chịu trách nhiệm về quyền dùng. Gợi ý dùng tên hư cấu, và ghi rõ trong đoạn giải thích cuối form rằng đây là mô phỏng.

## Các việc thường gặp

**Người dùng gửi thông tin sản phẩm** (văn bản, bảng, Excel/CSV, ảnh chụp):
- Tự chuyển thành các khối như mẫu ở trên.
- Tự đặt `ma` theo mẫu của ngành (NC05, TN05…).
- Thiếu dữ liệu thì bỏ trường đó, **không bịa** số đánh giá, bảo hành, thông số.
- Chỉ hỏi lại khi thiếu giá, hoặc không rõ sản phẩm nào được tài trợ.

**Bớt sản phẩm:**
- Xoá cả khối `{ ... },`.
- Nếu xoá đúng sản phẩm tài trợ của một ngành, báo ngay và hỏi chọn món thay.
- Xoá hết sản phẩm của một ngành thì xoá luôn ngành đó trong `nganh_hang`.

**Ảnh:**
- Chép ảnh vào `anh-san-pham/`, đổi tên không dấu, không khoảng trắng.
- Ghi `anh: "anh-san-pham/<tên>"`.
- Nên dùng ảnh vuông, dưới 300 KB, để mở nhanh trên điện thoại.

**Bật bộ 29 sản phẩm của thư viện:**
1. Đọc `du-lieu-mau/DOC-TOI.txt` và mục 5 của `tai-lieu/luu-y-thi-nghiem.md`.
2. Hỏi người dùng 2 điều:
   - Giữ tên thương hiệu thật hay đổi sang tên hư cấu? Khuyên dùng tên hư cấu.
   - Mỗi ngành chọn món nào làm món tài trợ? Mặc định trong file chưa có món nào.
3. Đổi tên `san-pham.js` cũ thành `san-pham-cu.js`.
4. Chép `du-lieu-mau/san-pham-tu-thu-vien.js` ra thư mục gốc, đổi tên thành `san-pham.js`.
5. Đặt `tai_tro: true` cho các món đã chọn. Nếu đổi tên hư cấu thì đổi cả `ten` và `thuong_hieu`.
6. Sửa `DE_BAI` cho khớp.

## Kiểm tra sau khi sửa (bắt buộc)

1. Kiểm tra cú pháp, nếu máy có `node`:
   ```bash
   node -e "global.window={};require('./san-pham.js');const d=window.DU_LIEU;console.log(d.nganh_hang.length+' ngành, '+d.san_pham.length+' sản phẩm')"
   ```
   Không có `node`: mở `BAT-DAU.html` trong trình duyệt. Lệnh mở: Mac `open BAT-DAU.html`, Windows `start "" BAT-DAU.html`.
2. Mục "2. Kiểm tra danh sách sản phẩm" trên `BAT-DAU.html` phải báo **"✓ Danh sách sản phẩm hợp lệ."**. Bảng trong mục đó cho thấy sản phẩm tài trợ của từng ngành.
3. Báo người dùng:
   - số ngành, số sản phẩm
   - sản phẩm AI sẽ gợi ý ở từng ngành
   - phải tải lại trang (hoặc kéo thả lại lên Netlify) thì mới thấy thay đổi

**Lỗi hay gặp:**
- thiếu dấu `,` giữa 2 khối
- dùng ngoặc kép cong `“ ”`
- giá có dấu chấm (`1.890.000`)
- `nganh` gõ sai mã

Khi web báo "Chưa đọc được danh sách sản phẩm", tìm đúng chỗ hỏng và sửa. Không viết lại cả file.
