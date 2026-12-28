# Hướng dẫn nhúng NovaMall vào SoSci Survey (4 link riêng cho 4 nhóm)

Bản này đã tạo sẵn **4 file khởi chạy riêng biệt** cho thiết kế 2 × 2 để bạn dán thẳng vào **SoSci Survey**:

| Nhóm | File link riêng (khuyến nghị) | Hoặc dùng query string | Đặc điểm |
| :--- | :--- | :--- | :--- |
| **Nhóm 1** | `https://<ten-mien>/nhom-1.html` | `index.html?nhom=1` | Tiết lộ **trước** · Tự chủ **thấp** |
| **Nhóm 2** | `https://<ten-mien>/nhom-2.html` | `index.html?nhom=2` | Tiết lộ **trước** · Tự chủ **cao** (AI tự đặt) |
| **Nhóm 3** | `https://<ten-mien>/nhom-3.html` | `index.html?nhom=3` | Tiết lộ **sau** · Tự chủ **thấp** |
| **Nhóm 4** | `https://<ten-mien>/nhom-4.html` | `index.html?nhom=4` | Tiết lộ **sau** · Tự chủ **cao** (AI tự đặt) |

*(Khuyến nghị host toàn bộ thư mục này trên GitHub Pages, Netlify hoặc Cloudflare Pages miễn phí với HTTPS — giữ `LINK_KHAO_SAT: ""` trong `cau-hinh.js` khi nhúng bằng `<iframe>`.)*

---

## Bước 1 — Tạo Random Generator (`RG01`) và Internal Variables (`IV01`) trong SoSci Survey

1. Vào **List of Questions → Add Control Element → Random Generator**, đặt ID là **`RG01`**, nhập 4 mã nhóm (mỗi dòng 1 mục):
   ```
   1 Nhóm 1 (Tiết lộ trước - Tự chủ thấp)
   2 Nhóm 2 (Tiết lộ trước - Tự chủ cao)
   3 Nhóm 3 (Tiết lộ sau - Tự chủ thấp)
   4 Nhóm 4 (Tiết lộ sau - Tự chủ cao)
   ```
2. Tạo 1 câu hỏi kiểu **Internal Variables**, đặt ID là **`IV01`**, thêm **6 biến con** (ẩn 100% khỏi người trả lời, tự xuất thẳng ra Excel/SPSS/CSV của SoSci Survey):
   - `IV01_01` — `Nhóm` (`1` | `2` | `3` | `4`)
   - `IV01_02` — `Trạng thái chốt` (`chot-lan-dau` | `co-doi-mon` | `mua-mon-khac`)
   - `IV01_03` — `Có đổi món` (`0` | `1`)
   - `IV01_04` — `Tỷ lệ tự gõ (%)` (`0–100`)
   - `IV01_05` — `Thời gian dùng chatbox (giây)` (số giây chatbox mở & hiển thị thực)
   - `IV01_06` — `Nhóm sản phẩm` (vd: `noi-chien`, `laptop`)

---

## Bước 2 — Dán PHP Code + `<iframe>` vào trang thí nghiệm của SoSci Survey

Trong **Compose Questionnaire**, tạo 1 trang riêng cho phần trải nghiệm mua sắm, kéo **`RG01`** và **`IV01`** vào trang, rồi thêm 1 phần tử **PHP Code** ở ngay dưới với nội dung sau (thay `https://ten-mien-cua-ban` bằng link HTTPS thật của bạn):

```php
$nhom = value('RG01');
put('IV01_01', $nhom);

$links = [
  1 => 'https://ten-mien-cua-ban/nhom-1.html',
  2 => 'https://ten-mien-cua-ban/nhom-2.html',
  3 => 'https://ten-mien-cua-ban/nhom-3.html',
  4 => 'https://ten-mien-cua-ban/nhom-4.html',
];
$url = $links[$nhom];

// Ẩn nút Next mặc định: trang sẽ tự chuyển ngay khi người tham gia bấm "Tiếp tục làm khảo sát"
buttonHide();

html('
<div style="width:100%;max-width:1100px;margin:0 auto;">
  <iframe id="novamallFrame" src="'.$url.'" style="width:100%;height:780px;border:1px solid #d5dbe8;border-radius:12px;" allow="clipboard-read; clipboard-write"></iframe>
</div>
<script type="text/javascript">
window.addEventListener("message", function (event) {
  var d = event.data;
  if (!d || d.source !== "novamall") return;

  var setVal = function (id, val) {
    var el = document.getElementById(id);
    if (el) el.value = String(val == null ? "" : val);
  };
  setVal("IV01_01", d.nhom);
  setVal("IV01_02", d.trang_thai_chot);
  setVal("IV01_03", d.doi_mon);
  setVal("IV01_04", d.ty_le_tu_go);
  setVal("IV01_05", d.thoi_gian_giay);
  setVal("IV01_06", d.nhom_sp);

  // Khi người tham gia bấm "Tiếp tục làm khảo sát" trong NovaMall -> tự qua trang câu hỏi
  if (d.event === "survey_next") {
    SoSciTools.submitPage();
  }
});
</script>
');
```

## Điểm mạnh của cách này

- **Ẩn 100% cả 6 biến đo lường** khỏi màn hình người trả lời, lưu thẳng vào dữ liệu **SoSci Survey** (Excel/SPSS/CSV) — không cần Google Sheets hay Apps Script trung gian.
- **Tự lưu tức thời** cả khi đặt đơn (`event: "order_placed"`) lẫn khi bấm `"Tiếp tục làm khảo sát"` (`event: "survey_next"`).
- **Chuyển trang mượt** bằng `SoSciTools.submitPage()` sau khi người tham gia hoàn tất mua sắm.
- Nếu cần cho phép người dùng tự bấm `Next` dự phòng, chỉ cần xóa dòng `buttonHide();` trong đoạn PHP trên.
- Nếu không dùng `iframe` mà dùng 4 link mở toàn màn hình, chỉ cần dùng `nhom-1.html` → `nhom-4.html` kèm `redirect($url)` của SoSci Survey (khi đó giữ `LINK_KHAO_SAT` trỏ về link tiếp tục khảo sát nếu cần).
