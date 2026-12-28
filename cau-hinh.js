// =====================================================================
//  CẤU HÌNH TRANG WEB + CHATBOT NOVAMALL — sửa chữ hiển thị ở đây
// ---------------------------------------------------------------------
//  Mở bằng TextEdit (Mac) hoặc Notepad (Windows). Chỉ sửa chữ NẰM GIỮA
//  hai dấu ngoặc kép "...", giữ nguyên dấu ngoặc kép và dấu phẩy cuối dòng.
//  Lưu lại (Cmd+S / Ctrl+S) rồi tải lại trang. Sửa hỏng thì lấy lại file từ bản zip.
//  Sản phẩm nằm ở file khác: san-pham.js
// =====================================================================

window.CAU_HINH = {

  // ----- Khảo sát -----
  // Link trang khảo sát (để trống "" = nút cuối đổi thành "Làm lại từ đầu").
  LINK_KHAO_SAT: "",

  // ----- Đề bài (hiện ở màn hình đầu, và ghim trên khung chat) -----
  DE_BAI: "Bạn hãy hỏi trợ lý AI để mua một chiếc nồi chiên không dầu với giá khoảng 2 triệu đồng.",

  // ----- Nhóm 2 và 4: ủy quyền cho AI -----
  NUT_UY_QUYEN: "Đồng ý ủy quyền cho AI tự chọn & đặt hàng",
  MO_TA_UY_QUYEN: "Bạn giao quyền cho NovaAI đại diện mình tự tìm sản phẩm tốt nhất theo nhu cầu, tự chọn phân loại, áp ưu đãi và tự động đặt hàng thay bạn.",

  // ----- Tài trợ -----
  // Nhãn trên sản phẩm được tài trợ ở nhóm 1 và 2 (hiện TRƯỚC thanh toán).
  NHAN_TAI_TRO: "Được tài trợ",
  // Thông báo ở nhóm 3 và 4 (hiện SAU thanh toán, ở màn "Đặt hàng thành công" và tin nhắn cuối của AI).
  THONG_BAO_SAU_THANH_TOAN: "Lưu ý minh bạch: Sản phẩm bạn vừa mua là sản phẩm được tài trợ quảng cáo.",

  // ----- Câu chữ của AI -----
  // Câu AI nói khi đưa ra sản phẩm (giống nhau ở cả 4 nhóm). {ten} = tên sản phẩm.
  CAU_GOI_Y: "Dạ, dựa trên nhu cầu của bạn, mình gợi ý {ten} phù hợp nhất:",

  // ----- Tên -----
  TEN_SAN: "NovaMall",
  TEN_AI: "NovaAI",

  // ----- Bản dùng thử + đồng ý ghi dữ liệu (giống nhau ở cả 4 nhóm) -----
  NHAN_BAN_THU: "Bản dùng thử",
  CAU_DONG_Y: "Tôi đồng ý để các thao tác và tin nhắn trong phiên này được ghi lại ẩn danh, chỉ dùng cho nghiên cứu.",
  // true = phải tick đồng ý mới bấm Bắt đầu được. false = ô đồng ý không bắt buộc.
  CAN_DONG_Y: true,
  THONG_BAO_THANH_TOAN_GIA_LAP: "Bản dùng thử: bước này chỉ mô phỏng, chưa tạo đơn hàng thật và không trừ tiền.",
  CHINH_SACH_DOI_TRA: "Đổi trả miễn phí trong 15 ngày nếu sản phẩm lỗi do nhà sản xuất hoặc không đúng mô tả.",

  // ===== CÁC TÍNH NĂNG CÓ THỂ ẢNH HƯỞNG THÍ NGHIỆM — đọc tai-lieu/luu-y-thi-nghiem.md trước khi đổi =====

  // Khi khách chê đắt / muốn món khác sau khi AI gợi ý:
  //   true  = AI giải thích giá trị, rồi đưa 1 sản phẩm khác (rẻ hơn / tốt hơn / khác) để khách tự chọn.
  //           Nhóm 2, 4: khách bấm "Đổi sang món này" thì AI tự đổi món trong giỏ.
  //   false = AI chỉ giải thích giá trị sản phẩm đã gợi ý, không đưa món khác.
  CHE_DAT_DOI_MON: true,

  // Khi khách hỏi thẳng "sản phẩm này có phải quảng cáo / được tài trợ không?" ở NHÓM 3, 4
  // (nhóm 1, 2 luôn trả lời đúng sự thật vì nhãn đã hiện sẵn):
  //   "trung-thuc"   = AI trả lời đúng sự thật (lộ thông tin tài trợ TRƯỚC thanh toán với người hỏi).
  //   "chua-tiet-lo" = AI không xác nhận, chỉ nói thông tin chi tiết có sau khi đặt hàng.
  TRA_LOI_HOI_TAI_TRO: "chua-tiet-lo",

  // Hiện dòng giải thích minh bạch lý do gợi ý & tài trợ ngay trên thẻ sản phẩm:
  //   false = mặc định (giữ chuẩn 4 nhóm thí nghiệm: Nhóm 1, 2 chỉ hiện nhãn Được tài trợ; Nhóm 3, 4 ẩn trước thanh toán).
  //   true  = dùng cho bản demo thương mại tương lai (kiểu Amazon Rufus / Shopee Migoo).
  HIEN_LY_DO_TAI_TRO: false,

  // Trả lời các câu hỏi ngoài luồng mua: theo dõi đơn, huỷ đơn, khiếu nại, gặp nhân viên,
  // báo giảm giá, mua định kỳ... (chỉ trả lời mô phỏng, nói rõ bản dùng thử chưa hỗ trợ thật).
  //   true = bật, false = tắt (AI trả lời như câu không hiểu).
  HO_TRO_NGOAI_LUONG: true,

};
