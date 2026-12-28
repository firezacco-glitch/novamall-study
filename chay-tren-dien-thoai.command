#!/bin/bash
# Bấm đúp file này (Mac) để mở chatbot trên điện thoại cùng mạng Wi-Fi.
# Giữ cửa sổ này mở trong lúc dùng. Đóng cửa sổ (hoặc bấm Ctrl+C) để tắt.
cd "$(dirname "$0")" || exit 1

if ! command -v python3 >/dev/null 2>&1; then
  echo "Máy chưa có python3. Hãy cài 'Command Line Tools' khi Mac hỏi, rồi bấm đúp lại file này."
  echo "Hoặc dùng cách Netlify trong HUONG-DAN.md (không cần cài gì)."
  read -r -p "Bấm Enter để đóng..."
  exit 1
fi

PORT=8000
while lsof -iTCP:"$PORT" -sTCP:LISTEN >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done

IP=$(ipconfig getifaddr en0 2>/dev/null)
if [ -z "$IP" ]; then
  IP=$(ipconfig getifaddr en1 2>/dev/null)
fi

clear
echo "=============================================================="
echo "  WEB NOVAMALL ĐANG CHẠY — GIỮ CỬA SỔ NÀY MỞ"
echo "=============================================================="
if [ -n "$IP" ]; then
  echo ""
  echo "  Trên ĐIỆN THOẠI (cùng Wi-Fi với máy này), mở trình duyệt và gõ:"
  echo ""
  echo "    Ngẫu nhiên : http://$IP:$PORT/"
  echo "    Nhóm 1     : http://$IP:$PORT/nhom-1.html"
  echo "    Nhóm 2     : http://$IP:$PORT/nhom-2.html"
  echo "    Nhóm 3     : http://$IP:$PORT/nhom-3.html"
  echo "    Nhóm 4     : http://$IP:$PORT/nhom-4.html"
  echo ""
  echo "  Nếu Mac hỏi cho phép kết nối mạng: bấm Allow / Cho phép."
  open "http://localhost:$PORT/BAT-DAU.html?lan=$IP:$PORT"
else
  echo ""
  echo "  Máy chưa kết nối Wi-Fi nên điện thoại không vào được."
  echo "  Trên máy này vẫn mở được: http://localhost:$PORT/BAT-DAU.html"
  open "http://localhost:$PORT/BAT-DAU.html"
fi
echo ""
echo "  Muốn tắt: đóng cửa sổ này (hoặc bấm Ctrl+C)."
echo "=============================================================="
echo ""
python3 -m http.server "$PORT" --bind 0.0.0.0 2>/dev/null
