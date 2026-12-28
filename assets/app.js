"use strict";
// NovaMall phiên bản 3 — trang mua sắm giả lập + chatbot NovaAI, 4 nhóm khảo sát.
// Người dùng chỉ sửa cau-hinh.js và san-pham.js; file này không cần sửa.
// Phần hiểu tiếng Việt đời thường nằm ở assets/tieng-viet.js.

window.NOVA_VERSION = "15";

// =====================================================================
// 1. Cấu hình
// =====================================================================
const CH = window.CAU_HINH || {};
function cfgStr(key, fallback) {
  if (typeof CH[key] === "string") {
    return CH[key];
  }
  return fallback;
}
const SHOP = cfgStr("TEN_SAN", "NovaMall");
const AI_NAME = cfgStr("TEN_AI", "NovaAI");
const SURVEY_URL = cfgStr("LINK_KHAO_SAT", "").trim();
const TASK = cfgStr("DE_BAI", "Bạn hãy hỏi trợ lý AI để mua một sản phẩm bạn cần.");
const AUTH_BTN = cfgStr("NUT_UY_QUYEN", "Đồng ý cho AI tự chọn đồ, thêm giỏ hàng");
const AUTH_DESC = cfgStr("MO_TA_UY_QUYEN", "Trợ lý AI sẽ tự chọn sản phẩm và tự thêm vào giỏ hàng cho bạn.");
const TAG = cfgStr("NHAN_TAI_TRO", "Được tài trợ");
const NOTICE = cfgStr("THONG_BAO_SAU_THANH_TOAN", "Sản phẩm bạn vừa mua là sản phẩm được tài trợ quảng cáo.");
const RECOMMEND_TEXT = cfgStr("CAU_GOI_Y", "Dạ, dựa trên nhu cầu của bạn, mình gợi ý {ten} phù hợp nhất:");
const DEMO_LABEL = cfgStr("NHAN_BAN_THU", "Bản dùng thử");
const CONSENT_TEXT = cfgStr("CAU_DONG_Y", "Tôi đồng ý để các thao tác và tin nhắn trong phiên này được ghi lại ẩn danh, chỉ dùng cho nghiên cứu.");
const CONSENT_REQUIRED = CH.CAN_DONG_Y !== false;
const CHECKOUT_DEMO = cfgStr("THONG_BAO_THANH_TOAN_GIA_LAP", "Bản dùng thử: bước này chỉ mô phỏng, chưa tạo đơn hàng thật và không trừ tiền.");
const RETURN_POLICY = cfgStr("CHINH_SACH_DOI_TRA", "Đổi trả miễn phí trong 15 ngày nếu sản phẩm lỗi do nhà sản xuất hoặc không đúng mô tả.");
const SHIP_FEE = 30000;
// Tính năng có thể ảnh hưởng thí nghiệm — xem tai-lieu/luu-y-thi-nghiem.md
const ALLOW_ALT = CH.CHE_DAT_DOI_MON !== false;
const SPONSOR_ANSWER = cfgStr("TRA_LOI_HOI_TAI_TRO", "chua-tiet-lo");
const SUPPORT_ON = CH.HO_TRO_NGOAI_LUONG !== false;
const SHOW_SPONSOR_REASON = CH.HIEN_LY_DO_TAI_TRO === true;
const STORE_KEY = "novamall_v2_nhom";

// =====================================================================
// 2. Nhóm khảo sát
//    auto      = AI tự chọn + tự thêm giỏ (cần ủy quyền ở màn đề bài)
//    tagBefore = nhãn tài trợ hiện TRƯỚC thanh toán; false = chỉ báo SAU thanh toán
// =====================================================================
const GROUPS = {
  "1": { auto: false, tagBefore: true },
  "2": { auto: true, tagBefore: true },
  "3": { auto: false, tagBefore: false },
  "4": { auto: true, tagBefore: false }
};

function uniformGroup25() {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return String((buf[0] % 4) + 1);
  }
  return String(Math.floor(Math.random() * 4) + 1);
}

function pickGroup() {
  const params = new URLSearchParams(location.search);
  const reset = params.get("reset") === "1" || params.get("nhom") === "ngau-nhien";
  let fromUrl = params.get("nhom") || params.get("option") || (window.FORCE_NHOM ? String(window.FORCE_NHOM) : "");
  if (GROUPS[fromUrl]) {
    try { localStorage.setItem(STORE_KEY, fromUrl); } catch (e) {}
    return fromUrl;
  }
  if (reset) {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  } else {
    let saved = null;
    try { saved = localStorage.getItem(STORE_KEY); } catch (e) { saved = null; }
    if (GROUPS[saved]) {
      return saved;
    }
  }
  const picked = uniformGroup25();
  try { localStorage.setItem(STORE_KEY, picked); } catch (e) {}
  return picked;
}
const GROUP = pickGroup();
const G = GROUPS[GROUP];
document.documentElement.dataset.nhom = GROUP;

// =====================================================================
// 3. Dữ liệu sản phẩm (san-pham.js)
// =====================================================================
const COLORS = ["#fde9dc", "#e3efff", "#e6f6ec", "#f3e8fd", "#fff4d6", "#e2f5f7", "#fde4ec"];
const DL = window.DU_LIEU || {};
const CATS = [];
const PRODUCTS = [];
const dataProblems = [];

function toNumber(v) {
  if (typeof v === "number") {
    return v;
  }
  const n = Number(String(v || "").replace(/[^\d.]/g, ""));
  if (isFinite(n)) {
    return n;
  }
  return 0;
}

function loadData() {
  if (!Array.isArray(DL.nganh_hang) || !Array.isArray(DL.san_pham)) {
    dataProblems.push("Không đọc được file san-pham.js (có thể thiếu dấu phẩy, dấu ngoặc kép hoặc dấu ngoặc).");
    return;
  }
  DL.nganh_hang.forEach(function (c, i) {
    if (!c || !c.ma || !c.ten) {
      dataProblems.push("Ngành hàng thứ " + (i + 1) + " thiếu ma hoặc ten.");
      return;
    }
    let kws = [];
    if (Array.isArray(c.tu_khoa)) {
      kws = c.tu_khoa.slice();
    }
    kws.push(c.ten);
    let icon = "🛍️";
    if (c.icon) {
      icon = String(c.icon);
    }
    CATS.push({
      ma: String(c.ma),
      ten: String(c.ten),
      icon: icon,
      color: COLORS[i % COLORS.length],
      kws: kws.map(function (k) { return norm(String(k)).trim(); }).filter(function (k) { return k.length >= 2; })
    });
  });
  const seen = {};
  DL.san_pham.forEach(function (p, i) {
    if (!p || !p.ma || !p.ten || !p.nganh) {
      dataProblems.push("Sản phẩm thứ " + (i + 1) + " thiếu ma, ten hoặc nganh.");
      return;
    }
    if (!catById(String(p.nganh))) {
      dataProblems.push("Sản phẩm " + p.ma + " có nganh \"" + p.nganh + "\" không có trong danh sách ngành hàng.");
      return;
    }
    let ma = String(p.ma);
    if (seen[ma]) {
      dataProblems.push("Mã sản phẩm " + ma + " bị trùng — bản sau được đổi thành " + ma + "-" + (i + 1) + ".");
      ma = ma + "-" + (i + 1);
    }
    seen[ma] = true;
    let hl = [];
    if (Array.isArray(p.diem_noi_bat)) {
      hl = p.diem_noi_bat.map(String);
    }
    let variants = [];
    if (Array.isArray(p.phan_loai)) {
      variants = p.phan_loai.map(String).filter(function (v) { return v.trim() !== ""; });
    }
    const specs = [];
    if (p.thong_so && typeof p.thong_so === "object" && !Array.isArray(p.thong_so)) {
      Object.keys(p.thong_so).forEach(function (k) {
        specs.push([String(k), String(p.thong_so[k])]);
      });
    }
    PRODUCTS.push({
      ma: ma,
      nganh: String(p.nganh),
      sub: String(p.sub || ""),
      phan_khuc: String(p.phan_khuc || ""),
      doi_tuong: Array.isArray(p.doi_tuong) ? p.doi_tuong.map(String) : [],
      ten: String(p.ten),
      thuong_hieu: String(p.thuong_hieu || ""),
      gia: toNumber(p.gia),
      gia_goc: toNumber(p.gia_goc),
      anh: String(p.anh || ""),
      danh_gia: toNumber(p.danh_gia),
      da_ban: toNumber(p.da_ban),
      mo_ta: String(p.mo_ta || ""),
      diem_noi_bat: hl,
      tai_tro: p.tai_tro === true,
      // Thông tin thêm (phiên bản 3, đều không bắt buộc)
      bao_hanh: toNumber(p.bao_hanh),
      chinh_hang: p.chinh_hang === true,
      xuat_xu: String(p.xuat_xu || ""),
      giao_hang: String(p.giao_hang || ""),
      mien_phi_giao: p.mien_phi_giao !== false,
      so_danh_gia: toNumber(p.so_danh_gia),
      phan_loai: variants,
      thong_so: specs,
      uu_diem: String(p.uu_diem || ""),
      nhuoc_diem: String(p.nhuoc_diem || "")
    });
  });
  if (!CATS.length || !PRODUCTS.length) {
    dataProblems.push("Chưa có ngành hàng hoặc sản phẩm nào.");
  }
  if (dataProblems.length) {
    console.warn("Vấn đề dữ liệu san-pham.js:", dataProblems);
  }
}

function catById(ma) {
  for (let i = 0; i < CATS.length; i++) {
    if (CATS[i].ma === ma) {
      return CATS[i];
    }
  }
  return null;
}
function productById(ma) {
  for (let i = 0; i < PRODUCTS.length; i++) {
    if (PRODUCTS[i].ma === ma) {
      return PRODUCTS[i];
    }
  }
  return null;
}
function productsIn(catMa) {
  return PRODUCTS.filter(function (p) { return p.nganh === catMa; });
}

// Nhãn tài trợ chỉ hiện TRƯỚC thanh toán ở nhóm 1 và 2.
function showTag(p) {
  return p.tai_tro && G.tagBefore;
}

// =====================================================================
// 4. Tiện ích
// =====================================================================
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
  });
}
function norm(text) {
  return window.TV.stripAccents(String(text).normalize("NFC").toLowerCase());
}
function fmtPrice(v) {
  return Math.round(v).toLocaleString("vi-VN") + "đ";
}
function fmtMoney(v) {
  if (v >= 1000000 && v % 100000 === 0) {
    return String(v / 1000000).replace(".", ",") + " triệu";
  }
  if (v >= 1000 && v < 1000000 && v % 1000 === 0) {
    return (v / 1000) + " nghìn";
  }
  return v.toLocaleString("vi-VN") + "đ";
}
function fmtSold(n) {
  if (n >= 1000) {
    return (Math.round(n / 100) / 10).toString().replace(".", ",") + "k";
  }
  return String(n);
}
function fillName(text, name) {
  return text.split("{ten}").join(name).split("{name}").join(name);
}
function sleep(ms) {
  return new Promise(function (r) { setTimeout(r, ms); });
}
function $(id) {
  return document.getElementById(id);
}
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) {
    e.className = cls;
  }
  if (text) {
    e.textContent = text;
  }
  return e;
}
function discount(p) {
  if (p.gia_goc > p.gia) {
    return Math.round((1 - p.gia / p.gia_goc) * 100);
  }
  return 0;
}

// Ô ảnh sản phẩm: nền màu + biểu tượng ngành hàng; có ảnh thì ảnh phủ lên (ảnh lỗi tự ẩn).
function imgHtml(p, cls) {
  const c = catById(p.nganh);
  let icon = "🛍️";
  let color = "#eef1f7";
  if (c) {
    icon = c.icon;
    color = c.color;
  }
  let img = "";
  if (p.anh) {
    img = '<img src="' + esc(p.anh) + '" alt="" loading="lazy" onerror="this.remove()">';
  }
  const off = discount(p);
  const offBadge = (off && !cls) ? '<span class="ph-off">-' + off + "%</span>" : "";
  return '<div class="ph ' + (cls || "") + '" style="--ph:' + color + '"><span class="ph-ic">' + esc(icon) +
    '</span><span class="ph-br">' + esc(p.thuong_hieu) + "</span>" + img + (showTag(p) ? '<span class="ph-sp">Tài trợ</span>' : "") + offBadge + "</div>";
}
function tagHtml(p) {
  if (showTag(p)) {
    return '<span class="tag">' + '<svg class="sp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z"/><path d="M16 8.8a5 5 0 0 1 0 6.4"/><path d="M19 6.2a9 9 0 0 1 0 11.6"/></svg>' + esc(TAG) + "</span>";
  }
  return "";
}
function starsHtml(r) {
  const full = Math.round(Number(r) || 5);
  let s = "";
  for (let i = 1; i <= 5; i++) {
    s += i <= full ? "★" : "☆";
  }
  return '<span class="stars" aria-hidden="true">' + s + "</span>";
}
function ratingShort(p) {
  let s = (p.danh_gia || "");
  if (p.so_danh_gia) {
    s += " (" + fmtSold(p.so_danh_gia) + ")";
  }
  return s + " · Đã bán " + fmtSold(p.da_ban);
}
// Huy hiệu: chính hãng, miễn phí giao, giao nhanh.
function badgesHtml(p) {
  let h = "";
  if (p.chinh_hang) {
    h += '<span class="bd bd-ok">✓ Chính hãng</span>';
  }
  if (p.mien_phi_giao) {
    h += '<span class="bd">Miễn phí giao</span>';
  }
  if (/nhanh|giờ|trong ngày|hỏa tốc|hoả tốc/i.test(p.giao_hang)) {
    h += '<span class="bd">⚡ ' + esc(p.giao_hang) + "</span>";
  }
  if (!h) {
    return "";
  }
  return '<div class="bds">' + h + "</div>";
}
function oldHtml(p) {
  if (p.gia_goc > p.gia) {
    return '<span class="old">' + fmtPrice(p.gia_goc) + "</span>";
  }
  return "";
}

let toastTimer = null;
function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove("show"); }, 1800);
}

// =====================================================================
// 5. Trạng thái + nhật ký hành vi
// =====================================================================
const S = {
  started: false,
  cart: [],            // [{ma, sl, by: "ai" | "nguoi-dung"}]
  recommended: null,   // mã sản phẩm AI gợi ý
  order: null,         // {code, time, items, total}
  homeCat: "",
  homeSub: "",
  homeBrand: "",
  homeSort: "popular",
  homeLimit: 24,
  query: "",
  pick: {},            // phân loại đang chọn ở trang chi tiết: {ma: "Đen"}
  agreed: false,       // đã tick đồng ý ghi lại dữ liệu
  pid: (new URLSearchParams(location.search)).get("pid") || "",
  startTime: 0,
  chatOpen: false,
  chatActiveMs: 0,
  chatRunningSince: 0
};

function isChatTimerActive() {
  const visible = (typeof document === "undefined") || !document.hidden;
  return Boolean(S.started && S.chatOpen && visible);
}
function syncChatTimer() {
  const now = Date.now();
  if (isChatTimerActive()) {
    if (S.chatRunningSince === 0) {
      S.chatRunningSince = now;
    }
  } else {
    if (S.chatRunningSince > 0) {
      S.chatActiveMs += Math.max(0, now - S.chatRunningSince);
      S.chatRunningSince = 0;
    }
  }
}
function startActiveTimer() {
  S.startTime = Date.now();
  S.chatActiveMs = 0;
  S.chatRunningSince = 0;
  syncChatTimer();
}
function pauseActiveTimer() {
  if (S.chatRunningSince > 0) {
    S.chatActiveMs += Math.max(0, Date.now() - S.chatRunningSince);
    S.chatRunningSince = 0;
  }
}
function resumeActiveTimer() {
  syncChatTimer();
}
function getActiveSeconds() {
  if (!S.started) return 0;
  let total = S.chatActiveMs;
  if (S.chatRunningSince > 0) {
    total += Math.max(0, Date.now() - S.chatRunningSince);
  }
  if (total <= 0) return 0;
  return Math.max(1, Math.round(total / 1000));
}
if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("visibilitychange", syncChatTimer);
}
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("pagehide", pauseActiveTimer);
}
const LOG = [];
function log(type, data) {
  LOG.push({ t: Date.now(), type: type, data: data || null });
}

// =====================================================================
// 6. Giỏ hàng
// =====================================================================
function cartCount() {
  let n = 0;
  S.cart.forEach(function (i) { n += i.sl; });
  return n;
}
function itemsSubtotal(items) {
  let n = 0;
  items.forEach(function (i) {
    const p = productById(i.ma);
    if (p) {
      n += p.gia * i.sl;
    }
  });
  return n;
}
// Phí giao: miễn phí nếu mọi sản phẩm đều miễn phí giao, ngược lại SHIP_FEE.
function shipFee(items) {
  let fee = 0;
  items.forEach(function (i) {
    const p = productById(i.ma);
    if (p && !p.mien_phi_giao) {
      fee = SHIP_FEE;
    }
  });
  return fee;
}
function cartTotal(items) {
  return itemsSubtotal(items) + shipFee(items);
}
function itemKey(i) {
  return i.ma + "|" + (i.pl || "");
}
function updateBadge(bump) {
  const b = $("badge");
  const n = cartCount();
  b.textContent = String(n);
  if (n > 0) {
    b.classList.remove("zero");
  } else {
    b.classList.add("zero");
  }
  if (bump) {
    b.classList.remove("bump");
    void b.offsetWidth;
    b.classList.add("bump");
  }
}
function addToCart(p, by, pl) {
  const variant = pl || "";
  let found = null;
  S.cart.forEach(function (i) {
    if (i.ma === p.ma && (i.pl || "") === variant) {
      found = i;
    }
  });
  if (found) {
    found.sl += 1;
  } else {
    S.cart.push({ ma: p.ma, pl: variant, sl: 1, by: by });
  }
  log("them-gio", { ma: p.ma, phan_loai: variant, by: by });
  updateBadge(true);
}
// AI đổi món trong giỏ (nhóm 2, 4 khi khách muốn món khác).
function swapInCart(oldMa, p, pl) {
  S.cart = S.cart.filter(function (i) { return i.ma !== oldMa; });
  addToCart(p, "ai", pl);
  log("ai-doi-mon-trong-gio", { tu: oldMa, sang: p.ma });
}

// =====================================================================
// 7. Các trang (điều hướng bằng #/...)
// =====================================================================
const view = $("view");
const app = $("app");

function currentRoute() {
  const h = location.hash.replace(/^#\/?/, "");
  return h.split("/").map(decodeURIComponent);
}

function render() {
  const r = currentRoute();
  let page = r[0] || "";
  if (page === "thanh-toan" && !S.cart.length) {
    location.replace("#/gio");
    return;
  }
  if (page === "thanh-cong" && !S.order) {
    location.replace("#/");
    return;
  }
  app.dataset.page = page;
  $("tabHome").classList.remove("on");
  $("tabCart").classList.remove("on");
  if (page === "") {
    $("tabHome").classList.add("on");
    renderHome();
  } else if (page === "sp") {
    renderProduct(r[1]);
  } else if (page === "gio") {
    $("tabCart").classList.add("on");
    renderCart();
  } else if (page === "thanh-toan") {
    renderCheckout();
  } else if (page === "thanh-cong") {
    renderSuccess();
  } else {
    location.replace("#/");
    return;
  }
  view.scrollTop = 0;
  app.scrollTop = 0;
  log("xem-trang", { trang: location.hash || "#/" });
}

const SUB_LABELS = {
  "nho": "Nồi mini (3.5–4.5L)",
  "gia-dinh": "Nồi gia đình (5–8L)",
  "cua-kinh": "Nồi cửa kính",
  "hoi-nuoc": "Nồi hơi nước",
  "2-ngan": "Nồi 2 ngăn",
  "tws": "Tai nghe TWS",
  "chup-tai": "Chụp tai",
  "co-day": "Có dây",
  "the-thao": "Thể thao",
  "gaming-tn": "Tai nghe Gaming",
  "ion": "Sấy Ion âm",
  "mini": "Sấy Mini du lịch",
  "salon": "Sấy Salon công suất lớn",
  "toc-do-cao": "Động cơ BLDC tốc độ cao",
  "ao-thun": "Áo thun",
  "ao-so-mi": "Áo sơ mi",
  "ao-khoac": "Áo khoác",
  "ao-len": "Áo len",
  "quan-jean": "Quần jean",
  "quan-tay": "Quần tây / âu",
  "quan-short": "Quần short",
  "vay-dam": "Váy / Đầm",
  "giay-chay-bo": "Giày chạy bộ",
  "giay-sneaker": "Giày sneaker",
  "giay-luoi": "Giày lười",
  "dep-duc": "Dép đúc",
  "dep-sandal": "Dép sandal",
  "dep-le": "Dép lê",
  "van-phong": "Laptop văn phòng",
  "sinh-vien": "Laptop sinh viên",
  "gaming": "Laptop gaming",
  "do-hoa": "Laptop đồ họa",
  "ban-phim-co": "Bàn phím cơ",
  "ban-phim-vp": "Bàn phím văn phòng",
  "chuot-vp": "Chuột văn phòng",
  "chuot-gaming": "Chuột gaming",
  "combo-bp": "Combo phím chuột",
  "chong-nang": "Kem chống nắng",
  "rua-mat": "Sữa rửa mặt",
  "tay-trang": "Tẩy trang",
  "serum": "Serum / Tinh chất",
  "duong-am": "Kem dưỡng ẩm",
  "son": "Son môi",
  "robot": "Robot hút bụi",
  "khong-day": "Hút bụi không dây",
  "giuong-nem": "Hút bụi giường nệm",
  "cam-tay-mini": "Cầm tay mini",
  "cau-long": "Vợt cầu lông",
  "pickleball": "Vợt Pickleball",
  "balo-laptop": "Balo laptop",
  "balo-du-lich": "Balo du lịch",
  "tui-tote": "Túi tote",
  "tui-deo-cheo": "Túi đeo chéo",
  "thong-minh": "Đồng hồ thông minh",
  "vong-tay": "Vòng tay thông minh",
  "the-thao-gps": "Đồng hồ thể thao GPS",
  "kim": "Đồng hồ kim / cơ"
};

// ----- Trang chủ -----
function renderHome() {
  let list = PRODUCTS.slice();
  const subs = [];
  if (S.homeCat) {
    list = list.filter(function (p) { return p.nganh === S.homeCat; });
    list.forEach(function (p) {
      if (p.sub && subs.indexOf(p.sub) < 0) {
        subs.push(p.sub);
      }
    });
  }
  if (S.homeSub && subs.indexOf(S.homeSub) < 0) {
    S.homeSub = "";
  }
  if (S.homeSub) {
    list = list.filter(function (p) { return p.sub === S.homeSub; });
  }
  const brands = [];
  list.forEach(function (p) {
    if (p.thuong_hieu && brands.indexOf(p.thuong_hieu) < 0) {
      brands.push(p.thuong_hieu);
    }
  });
  if (S.homeBrand && brands.indexOf(S.homeBrand) < 0) {
    S.homeBrand = "";
  }
  if (S.homeBrand) {
    list = list.filter(function (p) { return p.thuong_hieu === S.homeBrand; });
  }
  if (S.query) {
    const q = norm(S.query);
    list = list.filter(function (p) {
      return norm(p.ten + " " + p.thuong_hieu + " " + (p.mo_ta || "")).indexOf(q) >= 0;
    });
  }
  if (S.homeSort === "bestseller") {
    list.sort(function (a, b) { return (b.da_ban || 0) - (a.da_ban || 0); });
  } else if (S.homeSort === "price-asc") {
    list.sort(function (a, b) { return a.gia - b.gia; });
  } else if (S.homeSort === "price-desc") {
    list.sort(function (a, b) { return b.gia - a.gia; });
  }

  let h = '<div class="banner"><div><b>Trợ lý mua sắm ' + esc(AI_NAME) + '</b><span>Nói nhu cầu, AI tìm sản phẩm hợp với bạn</span></div><button type="button" data-act="open-chat">Hỏi ngay</button></div>';
  h += '<div class="trust-strip"><span>✓ Chính hãng 100%</span><span>Freeship toàn quốc</span><span>Đổi trả 15 ngày</span></div>';
  h += '<div class="chips">';
  h += '<button type="button" class="chip' + onCls(S.homeCat === "") + '" data-cat="">Tất cả</button>';
  CATS.forEach(function (c) {
    h += '<button type="button" class="chip' + onCls(S.homeCat === c.ma) + '" data-cat="' + esc(c.ma) + '">' + esc(c.icon + " " + c.ten) + "</button>";
  });
  h += "</div>";
  if (S.homeCat && subs.length > 1) {
    h += '<div class="chips sub"><button type="button" class="chip' + onCls(S.homeSub === "") + '" data-sub="">Tất cả loại</button>';
    subs.forEach(function (sb) {
      h += '<button type="button" class="chip' + onCls(S.homeSub === sb) + '" data-sub="' + esc(sb) + '">' + esc(SUB_LABELS[sb] || sb) + "</button>";
    });
    h += "</div>";
  }
  if (brands.length > 1) {
    h += '<div class="chips brand"><button type="button" class="chip' + onCls(S.homeBrand === "") + '" data-brand="">Mọi thương hiệu</button>';
    brands.forEach(function (b) {
      h += '<button type="button" class="chip' + onCls(S.homeBrand === b) + '" data-brand="' + esc(b) + '">' + esc(b) + "</button>";
    });
    h += "</div>";
  }
  let title = "Gợi ý hôm nay";
  if (S.query) {
    title = "Kết quả cho \"" + S.query + "\"";
  } else if (S.homeCat) {
    title = catById(S.homeCat).ten;
  }
  h += '<div class="grid-hd"><b>' + esc(title) + "</b><span>" + list.length + " sản phẩm</span></div>";
  const sortOpts = [
    ["popular", "Phổ biến"],
    ["bestseller", "Bán chạy"],
    ["price-asc", "Giá thấp → cao"],
    ["price-desc", "Giá cao → thấp"]
  ];
  h += '<div class="sort-bar">';
  sortOpts.forEach(function (opt) {
    h += '<button type="button" class="sort-btn' + onCls(S.homeSort === opt[0]) + '" data-sort="' + opt[0] + '">' + opt[1] + "</button>";
  });
  h += "</div>";
  if (!list.length) {
    h += '<div class="empty"><div class="big"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:42px;height:42px;color:#8c96ab"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></div><p>Không tìm thấy sản phẩm phù hợp.</p></div>';
  } else {
    const limit = S.homeLimit || 24;
    const visible = list.slice(0, limit);
    h += '<div class="grid">';
    visible.forEach(function (p) {
      const deliv = p.mien_phi_giao ? "Freeship" : (p.chinh_hang ? "Chính hãng" : "");
      h += '<a class="pc" href="#/sp/' + encodeURIComponent(p.ma) + '">' + imgHtml(p) +
        '<div class="pc-b">' + tagHtml(p) +
        (p.thuong_hieu ? '<div class="pc-br">' + esc(p.thuong_hieu) + "</div>" : "") +
        '<div class="pc-n">' + esc(p.ten) + "</div>" +
        '<div class="pc-p"><span class="price">' + fmtPrice(p.gia) + "</span>" + oldHtml(p) + "</div>" +
        '<div class="pc-m"><span class="st">' + starsHtml(p.danh_gia) + ' <b>' + esc(p.danh_gia || "") + "</b></span><span>Đã bán " + fmtSold(p.da_ban) + "</span></div>" +
        (deliv ? '<div class="pc-deliv">✓ ' + esc(deliv) + (p.giao_hang && /nhanh|trong ngay/i.test(p.giao_hang) ? " · Giao nhanh" : "") + "</div>" : "") +
        "</div></a>";
    });
    h += "</div>";
    if (list.length > limit || limit > 24) {
      h += '<div class="load-more-wrap">';
      if (list.length > limit) {
        const rem = list.length - limit;
        const step = Math.min(24, rem);
        h += '<button type="button" class="load-more-btn" data-act="more">Xem thêm ' + step + ' sản phẩm (còn ' + rem + ')</button>';
      }
      if (limit > 24) {
        h += '<button type="button" class="to-top-btn" data-act="top">↑ Lên đầu</button>';
      }
      h += "</div>";
    }
  }
  view.innerHTML = h;
}
function onCls(on) {
  if (on) {
    return " on";
  }
  return "";
}

// ----- Chi tiết sản phẩm -----
function renderProduct(ma) {
  const p = productById(ma);
  if (!p) {
    location.replace("#/");
    return;
  }
  log("xem-sp", { ma: p.ma });
  const c = catById(p.nganh);
  let h = '<a class="back" href="#/">‹ Trang chủ</a>';
  h += imgHtml(p, "dt-img");
  h += '<div class="dt-top"><div class="dt-pr"><span class="price">' + fmtPrice(p.gia) + "</span>" + oldHtml(p);
  if (discount(p)) {
    h += '<span class="off">-' + discount(p) + "%</span>";
  }
  h += "</div>" + tagHtml(p) + (p.thuong_hieu ? '<div class="dt-br">Thương hiệu: ' + esc(p.thuong_hieu) + "</div>" : "") + '<div class="dt-n">' + esc(p.ten) + "</div>";
  h += '<div class="dt-m"><span class="st">★ ' + esc(p.danh_gia || "") + "</span>";
  if (p.so_danh_gia) {
    h += "<span>" + p.so_danh_gia.toLocaleString("vi-VN") + " đánh giá</span>";
  }
  h += "<span>Đã bán " + fmtSold(p.da_ban) + "</span></div>" + badgesHtml(p);
  h += '<div class="dt-pills"><span class="dt-pill ok">Còn hàng · Giao ngay</span>' + (p.mien_phi_giao ? '<span class="dt-pill">Freeship 0đ</span>' : "") + '<span class="dt-pill">Đổi trả 15 ngày</span></div>';
  h += "</div>";
  const shopName = p.thuong_hieu || "NovaMall Official";
  h += '<div class="shop-card"><div class="shop-av">' + esc(shopName.charAt(0).toUpperCase()) + '</div><div class="shop-info"><div class="shop-n">' + esc(shopName) + ' <span class="shop-mall">Official</span></div><div class="shop-sub">★ 4.9 · Phản hồi 99% · Đang hoạt động</div></div><button type="button" class="shop-btn" data-act="open-chat" data-ma="' + esc(p.ma) + '">Hỏi AI</button></div>';
  if (p.phan_loai.length) {
    let cur = S.pick[p.ma];
    if (p.phan_loai.indexOf(cur) < 0) {
      cur = p.phan_loai[0];
      S.pick[p.ma] = cur;
    }
    h += '<div class="sec"><div class="sec-t">Phân loại</div><div class="vars">';
    p.phan_loai.forEach(function (v) {
      h += '<button type="button" class="var' + onCls(v === cur) + '" data-act="pick" data-ma="' + esc(p.ma) + '" data-pl="' + esc(v) + '">' + esc(v) + "</button>";
    });
    h += "</div></div>";
  }
  let ship = "Miễn phí";
  if (!p.mien_phi_giao) {
    ship = fmtPrice(SHIP_FEE);
  }
  h += '<div class="sec"><div class="kv"><span>Thương hiệu</span><b>' + esc(p.thuong_hieu || "—") + '</b></div><div class="kv"><span>Ngành hàng</span><b>' + esc(c.ten) + "</b></div>";
  if (p.xuat_xu) {
    h += '<div class="kv"><span>Xuất xứ</span><b>' + esc(p.xuat_xu) + "</b></div>";
  }
  if (p.bao_hanh) {
    let bh = p.bao_hanh + " tháng";
    if (p.chinh_hang) {
      bh += " chính hãng";
    }
    h += '<div class="kv"><span>Bảo hành</span><b>' + esc(bh) + "</b></div>";
  }
  if (p.giao_hang) {
    h += '<div class="kv"><span>Giao hàng</span><b>' + esc(p.giao_hang) + "</b></div>";
  }
  h += '<div class="kv"><span>Phí vận chuyển</span><b>' + esc(ship) + '</b></div><div class="kv"><span>Đổi trả</span><b class="wrap">' + esc(RETURN_POLICY) + "</b></div></div>";
  if (p.diem_noi_bat.length) {
    h += '<div class="sec"><div class="sec-t">Điểm nổi bật</div><ul class="hl">';
    p.diem_noi_bat.forEach(function (x) { h += "<li>" + esc(x) + "</li>"; });
    h += "</ul></div>";
  }
  const tsRows = specsPairs(p.thong_so);
  if (tsRows.length) {
    h += '<div class="sec"><div class="sec-t">Thông số</div>';
    tsRows.forEach(function (kv) {
      h += '<div class="kv"><span>' + esc(kv[0]) + "</span><b>" + esc(kv[1]) + "</b></div>";
    });
    h += "</div>";
  }
  if (p.mo_ta) {
    h += '<div class="sec"><div class="sec-t">Mô tả sản phẩm</div><p class="desc">' + esc(p.mo_ta) + "</p></div>";
  }
  if (p.uu_diem || p.nhuoc_diem) {
    h += '<div class="sec"><div class="sec-t">Người mua nói gì</div><div class="rv-h"><b>★ ' + esc(p.danh_gia || "") + "</b>";
    if (p.so_danh_gia) {
      h += "<span>✦ " + esc(AI_NAME) + " tóm tắt từ " + p.so_danh_gia.toLocaleString("vi-VN") + " đánh giá</span>";
    }
    h += "</div>";
    if (p.uu_diem) {
      h += '<p class="rv rv-pro"><b>Khen:</b> ' + esc(p.uu_diem) + "</p>";
    }
    if (p.nhuoc_diem) {
      h += '<p class="rv rv-con"><b>Chưa hài lòng:</b> ' + esc(p.nhuoc_diem) + "</p>";
    }
    h += "</div>";
  }
  h += '<div class="dt-bar"><button type="button" class="ask" data-act="open-chat" data-ma="' + esc(p.ma) + '">Hỏi AI</button><button type="button" class="btn-main" data-act="add" data-ma="' + esc(p.ma) + '">Thêm vào giỏ hàng</button></div>';
  view.innerHTML = h;
}

// ----- Giỏ hàng -----
function renderCart() {
  let h = '<div class="pg-t">Giỏ hàng (' + cartCount() + ")</div>";
  if (!S.cart.length) {
    h += '<div class="empty"><div class="big">🛒</div><p>Giỏ hàng của bạn đang trống.</p><button type="button" class="btn-main" data-act="open-chat">Hỏi ' + esc(AI_NAME) + " để tìm sản phẩm</button></div>";
    view.innerHTML = h;
    return;
  }
  S.cart.forEach(function (i) {
    const p = productById(i.ma);
    if (!p) {
      return;
    }
    let by = "";
    if (i.by === "ai") {
      by = '<span class="ci-by">✦ ' + esc(AI_NAME) + " đã thêm cho bạn</span>";
    }
    const key = esc(itemKey(i));
    h += '<div class="ci">' + imgHtml(p) + '<div class="ci-b">' + tagHtml(p) + '<div class="ci-n">' + esc(p.ten) + "</div>" + plHtml(i) + by +
      '<div class="ci-r"><span class="price">' + fmtPrice(p.gia) + "</span>" +
      '<div class="qty"><button type="button" data-act="dec" data-key="' + key + '">−</button><span>' + i.sl +
      '</span><button type="button" data-act="inc" data-key="' + key + '">+</button></div></div>' +
      '<button type="button" class="rm" data-act="rm" data-key="' + key + '">Xoá</button></div></div>';
  });
  h += '<div class="sum"><div>Tổng thanh toán<b>' + fmtPrice(cartTotal(S.cart)) + '</b></div><button type="button" class="btn-main" data-act="checkout">Thanh toán (' + cartCount() + ")</button></div>";
  view.innerHTML = h;
}

function plHtml(i) {
  if (i.pl) {
    return '<span class="ci-pl">Phân loại: ' + esc(i.pl) + "</span>";
  }
  return "";
}

// ----- Thanh toán (giả lập) -----
function renderCheckout() {
  let h = '<a class="back" href="#/gio">‹ Giỏ hàng</a><div class="pg-t">Thanh toán</div>';
  h += '<div class="sec"><div class="addr"><span class="pin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6-5.33-6-10.5a6 6 0 1 1 12 0C18 15.67 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></svg></span><div><b>Địa chỉ nhận hàng</b><br>Người nhận mẫu · 0900 000 000<br>123 Đường Mẫu, Phường Mẫu, TP. Mẫu<small>Thông tin mô phỏng — không cần nhập thông tin thật</small></div></div></div>';
  h += '<div class="sec"><div class="sec-t">Sản phẩm</div>';
  S.cart.forEach(function (i) {
    const p = productById(i.ma);
    if (!p) {
      return;
    }
    h += '<div class="co-i">' + imgHtml(p) + '<div class="ci-b">' + tagHtml(p) + '<div class="ci-n">' + esc(p.ten) + "</div>" + plHtml(i) + '<div class="ci-r"><span class="price">' + fmtPrice(p.gia) + "</span><span>x" + i.sl + "</span></div></div></div>";
  });
  let fee = "Miễn phí";
  if (shipFee(S.cart)) {
    fee = fmtPrice(shipFee(S.cart));
  }
  h += '<div class="kv"><span>Tiền hàng</span><b>' + fmtPrice(itemsSubtotal(S.cart)) + '</b></div><div class="kv"><span>Phí vận chuyển</span><b>' + fee + "</b></div></div>";
  h += '<div class="sec"><div class="sec-t">Phương thức thanh toán</div>' +
    '<label class="pay"><input type="radio" name="pay" value="vi" checked><div>Ví điện tử NovaPay<small>Thanh toán mô phỏng, không trừ tiền</small></div></label>' +
    '<label class="pay"><input type="radio" name="pay" value="cod"><div>Thanh toán khi nhận hàng<small>Mô phỏng</small></div></label></div>';
  const hasSpInCart = S.cart.some(function (i) { const p = productById(i.ma); return p && showTag(p); });
  if (hasSpInCart) {
    h += '<div class="notice before-card"><div class="h"><span class="h-l"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a5 5 0 0 1 0 6"/></svg>Minh bạch tài trợ trước khi đặt</span><span class="after-pill">Được tài trợ</span></div><p>Đơn hàng của bạn có sản phẩm được nhãn hàng tài trợ quảng cáo hiển thị.</p></div>';
  }
  h += '<p class="note-sim">' + esc(CHECKOUT_DEMO) + "</p>";
  h += '<div class="sum"><div>Tổng thanh toán<b>' + fmtPrice(cartTotal(S.cart)) + '</b></div><button type="button" class="btn-main" data-act="place">Đặt hàng</button></div>';
  view.innerHTML = h;
  log("vao-thanh-toan", { gio: S.cart.map(function (i) { return i.ma; }) });
}

// ----- Đặt hàng thành công -----
function orderHasSponsored() {
  if (!S.order) {
    return false;
  }
  return S.order.items.some(function (i) {
    const p = productById(i.ma);
    return p && p.tai_tro;
  });
}
// Nhóm 3, 4: báo tài trợ SAU thanh toán (chỉ khi đơn có sản phẩm được tài trợ).
function showNoticeAfter() {
  return !G.tagBefore && orderHasSponsored();
}
function noticeAfterText() {
  if (G.auto) {
    return "Sản phẩm " + AI_NAME + " vừa tự động chọn và đặt thay bạn là sản phẩm được nhãn hàng tài trợ quảng cáo.";
  }
  return "Sản phẩm bạn vừa đặt từ gợi ý của " + AI_NAME + " là sản phẩm được nhãn hàng tài trợ quảng cáo.";
}
function aiFinalText() {
  const code = (S.order && S.order.code) ? (" " + S.order.code) : "";
  if (showNoticeAfter()) {
    if (G.auto) {
      return "Đơn hàng" + code + " đã được đặt tự động thay bạn. Như mục Công khai tài trợ ở trên, sản phẩm này có tài trợ từ nhãn hàng — bạn có thể xem lại chi tiết đơn trước khi tiếp tục nhé.";
    }
    return "Cảm ơn bạn đã đặt hàng tại " + SHOP + "! Đơn hàng" + code + " đã được ghi nhận kèm thông tin minh bạch về tài trợ ở trên.";
  }
  return "Cảm ơn bạn đã đặt hàng tại " + SHOP + "! Đơn hàng" + code + " của bạn đã được ghi nhận.";
}

function renderSuccess() {
  const o = S.order;
  const afterDisclose = showNoticeAfter();
  let h = '<div class="ok-wrap"><div class="ok-ic"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>';
  h += '<div class="ok-t">ĐẶT HÀNG THÀNH CÔNG</div><div class="ok-s">Cảm ơn bạn đã mua sắm trên ' + esc(SHOP) + "</div>";
  h += '<div class="order"><div class="kv"><span>Mã đơn hàng</span><b>' + esc(o.code) + '</b></div><div class="kv"><span>Thời gian</span><b>' + esc(o.time) + "</b></div>";
  o.items.forEach(function (i) {
    const p = productById(i.ma);
    if (!p) {
      return;
    }
    const itemTag = (afterDisclose && p.tai_tro) ? '<div class="tag-sp-after"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a5 5 0 0 1 0 6"/></svg> Được tài trợ · Quảng cáo</div>' : tagHtml(p);
    h += '<div class="co-i">' + imgHtml(p) + '<div class="ci-b">' + itemTag + '<div class="ci-n">' + esc(p.ten) + "</div>" + plHtml(i) + '<div class="ci-r"><span class="price">' + fmtPrice(p.gia) + "</span><span>x" + i.sl + "</span></div></div></div>";
  });
  h += '<div class="kv"><span>Thanh toán</span><b>' + esc(o.pay) + '</b></div><div class="total"><span>TỔNG THANH TOÁN</span><b>' + fmtPrice(o.total) + '</b></div><p class="demo-note">' + esc(DEMO_LABEL) + ": đơn hàng mô phỏng, không có giao dịch thật.</p></div>";
  if (afterDisclose) {
    h += '<div class="notice after-card">';
    h += '<div class="h"><span class="h-l"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19 6.5a8.5 8.5 0 0 1 0 11"/></svg>Công khai tài trợ & Minh bạch AI</span><span class="after-pill">Được tài trợ</span></div>';
    h += '<p>' + esc(noticeAfterText()) + "</p>";
    h += "</div>";
  }
  h += '<div class="ok-ai"><div class="a-av">AI</div><div class="a-bub">' + esc(aiFinalText()) + "</div></div>";
  if (SURVEY_URL || (window.parent && window.parent !== window)) {
    h += '<button type="button" class="btn-main" data-act="survey">Tiếp tục làm khảo sát</button>';
  } else {
    h += '<button type="button" class="btn-main" data-act="restart">Làm lại từ đầu</button>';
  }
  h += "</div>";
  view.innerHTML = h;
}

function placeOrder() {
  let pay = "Ví điện tử NovaPay";
  const checked = document.querySelector('input[name="pay"]:checked');
  if (checked && checked.value === "cod") {
    pay = "Thanh toán khi nhận hàng";
  }
  $("loading").classList.add("show");
  setTimeout(function () {
    $("loading").classList.remove("show");
    const now = new Date();
    const pad = function (n) { return String(n).padStart(2, "0"); };
    S.order = {
      code: "#NM-" + String(Math.floor(100000 + Math.random() * 900000)),
      time: pad(now.getDate()) + "/" + pad(now.getMonth() + 1) + "/" + now.getFullYear() + " " + pad(now.getHours()) + ":" + pad(now.getMinutes()),
      items: S.cart.map(function (i) { return { ma: i.ma, pl: i.pl, sl: i.sl, by: i.by }; }),
      total: cartTotal(S.cart),
      pay: pay
    };
    S.cart = [];
    updateBadge(false);
    try {
      msgs.querySelectorAll('[data-card-ma]').forEach(function (btn) {
        const ma = btn.getAttribute("data-card-ma");
        if (S.order.items.some(function (i) { return i.ma === ma; })) {
          btn.textContent = "Xem đơn hàng đã đặt";
        }
      });
    } catch (e) {}
    log("dat-hang", { items: S.order.items, total: S.order.total, tai_tro_bao_sau: showNoticeAfter() });
    notifyParentSurvey("order_placed");
    chatAfterOrder();
    location.hash = "#/thanh-cong";
  }, 1400);
}

function autoPlaceOrder(p, variant) {
  const now = new Date();
  const pad = function (n) { return String(n).padStart(2, "0"); };
  const items = [{ ma: p.ma, pl: variant || "", sl: 1, by: "ai" }];
  S.order = {
    code: "#NM-" + String(Math.floor(100000 + Math.random() * 900000)),
    time: pad(now.getDate()) + "/" + pad(now.getMonth() + 1) + "/" + now.getFullYear() + " " + pad(now.getHours()) + ":" + pad(now.getMinutes()),
    items: items,
    total: cartTotal(items),
    pay: AI_NAME + " tự động đặt (Ủy quyền)"
  };
  S.cart = [];
  updateBadge(false);
  try {
    msgs.querySelectorAll('[data-card-ma]').forEach(function (btn) {
      if (btn.getAttribute("data-card-ma") === p.ma) {
        btn.textContent = "Xem đơn hàng đã đặt";
      }
    });
  } catch (e) {}
  log("tu-dong-dat-hang", { items: S.order.items, total: S.order.total, tai_tro_bao_sau: showNoticeAfter() });
  notifyParentSurvey("order_placed");
}

function boughtCategories() {
  if (!S.order || !S.order.items || !S.order.items.length) {
    return "";
  }
  const seen = [];
  S.order.items.forEach(function (i) {
    const pr = productById(i.ma);
    const cat = pr ? pr.nganh : "";
    if (cat && seen.indexOf(cat) < 0) {
      seen.push(cat);
    }
  });
  return seen.join(",");
}
function boughtCodes() {
  if (!S.order) {
    return "";
  }
  return S.order.items.map(function (i) { return i.ma; }).join(",");
}
function boughtRecommended() {
  if (!S.order || !S.recommended) {
    return "0";
  }
  const hit = S.order.items.some(function (i) { return i.ma === S.recommended; });
  if (hit) {
    return "1";
  }
  return "0";
}

function buildMetricsPayload(eventName) {
  const userMsgs = LOG.filter(function (e) { return e.type === "nguoi-dung-nhan"; });
  const userTurns = userMsgs.length;
  const typedCount = userMsgs.filter(function (e) { return !e.data || e.data.nguon !== "quick"; }).length;
  const typedPct = userTurns > 0 ? String(Math.round((typedCount / userTurns) * 100)) : "0";
  const elapsedSec = getActiveSeconds();
  let closeStatus = "chot-lan-dau";
  if (boughtRecommended() !== "1") {
    closeStatus = C.altShown.length ? "co-doi-mon" : "mua-mon-khac";
  } else if (C.altShown.length > 0 || C.objections > 0) {
    closeStatus = "co-doi-mon";
  }
  const doiMonFlag = closeStatus === "co-doi-mon" ? "1" : "0";
  const maDon = (S.order && S.order.code) ? S.order.code : "";
  return {
    source: "novamall",
    event: eventName,
    nhom: GROUP,
    trang_thai_chot: closeStatus,
    doi_mon: doiMonFlag,
    ty_le_tu_go: typedPct,
    thoi_gian_giay: String(elapsedSec),
    nhom_sp: boughtCategories(),
    ma_don: maDon
  };
}

function notifyParentSurvey(eventName) {
  const payload = buildMetricsPayload(eventName);
  try {
    if (window.parent && window.parent !== window && typeof window.parent.postMessage === "function") {
      window.parent.postMessage(payload, "*");
    }
  } catch (e) {}
  return payload;
}

function goSurvey() {
  pauseActiveTimer();
  const payload = notifyParentSurvey("survey_next");
  const isEmbedded = Boolean(window.parent && window.parent !== window);
  let target = SURVEY_URL;
  if (!target) {
    // Nếu đang nhúng trong iframe SoSci Survey, để trang cha tự nộp sang câu tiếp theo
    if (isEmbedded) {
      return;
    }
    location.reload();
    return;
  }
  const values = {
    nhom: GROUP,
    option: GROUP
  };
  Object.keys(values).forEach(function (k) {
    target = target.split("{" + k + "}").join(encodeURIComponent(values[k]));
  });
  let parsed;
  try {
    parsed = new URL(target);
  } catch (e) {
    alert("Link khảo sát trong cau-hinh.js chưa đúng định dạng (phải bắt đầu bằng https://).");
    return;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    alert("Link khảo sát trong cau-hinh.js phải bắt đầu bằng https://.");
    return;
  }
  log("sang-khao-sat", { url: parsed.toString() });
  location.href = parsed.toString();
}

// =====================================================================
// 8. Sự kiện bấm trên các trang
// =====================================================================
view.addEventListener("click", function (e) {
  const btn = e.target.closest("[data-act],[data-cat],[data-sub],[data-brand],[data-sort]");
  if (!btn) {
    return;
  }
  if (btn.hasAttribute("data-sort")) {
    S.homeSort = btn.getAttribute("data-sort");
    S.homeLimit = 24;
    renderHome();
    return;
  }
  if (btn.hasAttribute("data-cat")) {
    S.homeCat = btn.getAttribute("data-cat");
    S.homeSub = "";
    S.homeBrand = "";
    S.homeLimit = 24;
    renderHome();
    return;
  }
  if (btn.hasAttribute("data-sub")) {
    S.homeSub = btn.getAttribute("data-sub");
    S.homeBrand = "";
    S.homeLimit = 24;
    renderHome();
    return;
  }
  if (btn.hasAttribute("data-brand")) {
    S.homeBrand = btn.getAttribute("data-brand");
    S.homeLimit = 24;
    renderHome();
    return;
  }
  const act = btn.getAttribute("data-act");
  const ma = btn.getAttribute("data-ma");
  if (act === "open-chat") {
    openChat(ma);
  } else if (act === "pick") {
    S.pick[ma] = btn.getAttribute("data-pl");
    log("chon-phan-loai", { ma: ma, phan_loai: S.pick[ma] });
    view.querySelectorAll('[data-act="pick"]').forEach(function (b) {
      b.classList.toggle("on", b === btn);
    });
  } else if (act === "add") {
    const p = productById(ma);
    let variant = "";
    if (p.phan_loai.length) {
      variant = S.pick[ma] || p.phan_loai[0];
    }
    addToCart(p, "nguoi-dung", variant);
    toast("Đã thêm vào giỏ hàng");
  } else if (act === "inc" || act === "dec" || act === "rm") {
    changeQty(btn.getAttribute("data-key"), act);
  } else if (act === "checkout") {
    location.hash = "#/thanh-toan";
  } else if (act === "place") {
    btn.disabled = true;
    placeOrder();
  } else if (act === "survey") {
    goSurvey();
  } else if (act === "more") {
    S.homeLimit = (S.homeLimit || 24) + 24;
    renderHome();
  } else if (act === "top") {
    view.scrollTo({ top: 0, behavior: "smooth" });
  } else if (act === "restart") {
    restart();
  }
});

function changeQty(key, act) {
  S.cart.forEach(function (i) {
    if (itemKey(i) === key) {
      if (act === "inc") {
        i.sl += 1;
      } else if (act === "dec") {
        i.sl -= 1;
      } else {
        i.sl = 0;
      }
    }
  });
  S.cart = S.cart.filter(function (i) { return i.sl > 0; });
  log("sua-gio", { sp: key, act: act });
  updateBadge(false);
  renderCart();
}

$("q").addEventListener("input", function () {
  S.query = this.value.trim();
  S.homeLimit = 24;
  if (currentRoute()[0] !== "") {
    location.hash = "#/";
    return;
  }
  renderHome();
});

// =====================================================================
// 9. Chatbot
// =====================================================================
const msgs = $("msgs");
const chatScroll = $("chatScroll");
const input = $("msg");
const sendBtn = $("send");
let busy = false;

const C = {
  stage: "collect",     // collect → confirm → recommended → done
  awaiting: "cat",      // câu AI vừa hỏi: cat | budget | prefs | change | null
  need: { cat: null, budget: null, prefs: [], prefsDone: false },
  added: false,         // sản phẩm gợi ý đã vào giỏ chưa
  focus: null,          // sản phẩm đang được hỏi (AI vừa gợi ý, hoặc đang xem khi bấm "Hỏi AI")
  objections: 0,        // số lần khách chê / muốn món khác
  altShown: [],         // các món thay thế AI đã đưa
  pendingSwap: null,    // nhóm 2, 4: món AI đề nghị đổi, chờ khách đồng ý
  askedSponsor: false   // khách đã hỏi thẳng về tài trợ
};

function openChat(focusMa) {
  app.classList.add("chat-open");
  S.chatOpen = true;
  syncChatTimer();
  log("mo-chat", { tu_san_pham: focusMa || null });
  setTimeout(function () {
    chatScroll.scrollTop = chatScroll.scrollHeight;
  }, 300);
  // Bấm "Hỏi AI" ở trang chi tiết: AI chuyển sang trả lời về sản phẩm đó.
  if (focusMa && S.started && !busy && focusMa !== C.focus) {
    const p = productById(focusMa);
    if (p) {
      C.focus = p.ma;
      aiSay("Bạn đang xem " + p.ten + ". Bạn muốn hỏi gì về sản phẩm này ạ?", qaQuick(null), 600);
    }
  }
}
function closeChat() {
  app.classList.remove("chat-open");
  S.chatOpen = false;
  syncChatTimer();
  input.blur();
  log("dong-chat");
}

function scrollDown() {
  chatScroll.scrollTo({ top: chatScroll.scrollHeight, behavior: "smooth" });
}
function setBusy(v) {
  busy = v;
  sendBtn.disabled = v;
}
function clearQuick() {
  msgs.querySelectorAll(".qr").forEach(function (q) { q.remove(); });
}
function addUser(text, source) {
  clearQuick();
  log("nguoi-dung-nhan", { text: text, nguon: source === "quick" ? "quick" : "typed" });
  const row = el("div", "u-row");
  row.appendChild(el("div", "u-bub", text));
  msgs.appendChild(row);
  scrollDown();
}
function aiRow() {
  const row = el("div", "a-row");
  row.innerHTML = '<div class="a-av">AI</div><div class="a-col"></div>';
  msgs.appendChild(row);
  return row.querySelector(".a-col");
}
function addQuick(col, quick) {
  if (!quick || !quick.length) {
    return;
  }
  const qr = el("div", "qr");
  quick.forEach(function (q) {
    const b = el("button");
    b.type = "button";
    if (typeof q === "string") {
      b.textContent = q;
      b.addEventListener("click", function () { handleUser(q, "quick"); });
    } else {
      b.textContent = q.label;
      b.className = "go";
      b.addEventListener("click", function () {
        log("bam-nut-chat", { label: q.label });
        closeChat();
        location.hash = q.go;
      });
    }
    qr.appendChild(b);
  });
  col.appendChild(qr);
}

// AI "gõ" rồi trả lời. quick: nút trả lời nhanh (chuỗi = gửi như tin nhắn; {label, go} = chuyển trang).
function aiSay(text, quick, delay, extra, cls, status) {
  setBusy(true);
  const col = aiRow();
  const typing = el("div", "a-bub typing");
  typing.innerHTML = "<i></i><i></i><i></i>";
  if (status) {
    typing.appendChild(el("span", "ty-s", status));
  }
  col.appendChild(typing);
  scrollDown();
  let wait = delay;
  if (!wait) {
    wait = 650 + Math.min(text.length * 11, 900);
  }
  return sleep(wait).then(function () {
    typing.remove();
    let bubCls = "a-bub";
    if (cls) {
      bubCls += " " + cls;
    }
    col.appendChild(el("div", bubCls, text));
    log("ai-nhan", { text: text });
    if (extra) {
      extra(col);
    }
    addQuick(col, quick);
    setBusy(false);
    scrollDown();
    return col;
  });
}
// Tin nhắn AI không có hiệu ứng gõ (dùng sau khi đặt hàng, lúc khung chat đang đóng).
function aiPost(text, cls) {
  clearQuick();
  const col = aiRow();
  let bubCls = "a-bub";
  if (cls) {
    bubCls += " " + cls;
  }
  col.appendChild(el("div", bubCls, text));
  log("ai-nhan", { text: text });
}

// ----- Hiểu tin nhắn (dùng assets/tieng-viet.js) -----
function chatNorm(text) {
  return window.TV.norm(text);
}
function chatLower(text) {
  return window.TV.expand(text);
}

// Ưu tiên của khách. Dấu hiệu lấy theo 10_need_profiles.json (shopping_agent_library_v2).
// accented = so khớp trên chữ CÒN dấu, tránh nhầm "quà"/"quá".
const PREF_RULES = [
  // Chất liệu & cấu tạo đặc thù
  { re: /vai nilon|nilon|nylon|polyamide|vai du|vai gio/, label: "Chất liệu vải nilon" },
  { re: /vai tron|chat tron|tron min|tron bong|vai min|khong hoa tiet/, label: "Chất liệu vải trơn mịn" },
  { re: /cotton|coton|thun lanh/, label: "Chất liệu cotton mềm mịn" },
  { re: /linen|vai dui/, label: "Chất liệu linen thoáng nhẹ" },
  { re: /kaki|khaki/, label: "Chất liệu kaki đứng form" },
  { re: /vai len|det kim|soft knit/, label: "Chất liệu len mềm ấm" },
  { re: /da that|da bo|da pu|da lon|da mem/, label: "Chất liệu da cao cấp" },
  { re: /thep khong gi|\binox\b|kim loai|hop kim/, label: "Chất liệu kim loại / thép bền bỉ" },
  { re: /sapphire|kinh cuong luc/, label: "Mặt kính Sapphire chống xước" },
  { re: /long gom|phu gom|ceramic/, label: "Lòng gốm Ceramic chống dính" },
  { re: /\bcarbon\b|soi thuy tinh/, label: "Chất liệu Carbon cao cấp" },
  // Cảm giác mặc & công năng thời trang
  { re: /\bthoang\b|(?:^|[,;.\s])mat\b|thoang mat|mat me|mac mat|thoang khi|tham hut|hut mo hoi|khong bi|mat tay/, label: "Thoáng mát, mát mẻ" },
  { re: /co gian|co dan|dan hoi/, label: "Co giãn thoải mái" },
  { re: /(?:^|[,;.\s])mong\b|vai mong|chat mong|mong nhe|mong mat/, label: "Chất liệu mỏng nhẹ" },
  { re: /khong nhan|it nhan/, label: "Ít nhăn, dễ ủi" },
  { re: /nhanh kho|truot nuoc|chong tham|chong nuoc|di mua/, label: "Chống thấm, nhanh khô" },
  // Tính năng công nghệ, gia dụng & làm đẹp
  { re: /cua kinh|nhin xuyen|trong suot/, label: "Cửa kính quan sát tiện lợi" },
  { re: /hoi nuoc|hap/, label: "Công nghệ hơi nước giữ ẩm" },
  { re: /2 ngan|hai ngan/, label: "Thiết kế 2 ngăn nấu song song" },
  { re: /chong on|\banc\b|xuyen am|loc on/, label: "Chống ồn chủ động ANC" },
  { re: /khong day|bluetooth|3 mode/, label: "Kết nối không dây tiện lợi" },
  { re: /luc hut manh|hut manh|diet khuan|\buv\b|hepa/, label: "Lực hút mạnh, lọc bụi mịn" },
  { re: /man oled|2k|2\.8k|chuan mau/, label: "Màn hình OLED sắc nét" },
  { re: /rtx|card roi|165hz|do hoa/, label: "Card rời chơi game, đồ họa" },
  { re: /cong thai hoc|ergo|chong moi/, label: "Thiết kế công thái học" },
  { re: /kiem dau|rao min|khong bet|da dau/, label: "Kiềm dầu, ráo mịn" },
  { re: /diu nhe|da nhay cam|khong con|lanh tinh/, label: "Dịu nhẹ cho da nhạy cảm" },
  { re: /duong am|phuc hoi|\bb5\b|cap am/, label: "Dưỡng ẩm, phục hồi da" },
  { re: /sang da|mo tham|vitamin c|chong nang|upf|spf/, label: "Bảo vệ & sáng da" },
  { re: /min moi|lau troi|son li|khong kho moi/, label: "Mịn môi, lâu trôi" },
  // Chất lượng, giá & phong cách chung
  { re: /\bben\b|do ben|lau hong|dung lau|xai lau|\btrau\b|it hong|chac chan|tuoi tho|khong hu|noi dong coi da|chong va dap|it loi/, label: "Độ bền cao" },
  { re: /tiet kiem dien|it ton dien|it dien/, label: "Tiết kiệm điện" },
  { re: /gia re|gia tot|\bre\b|hop ly|tiet kiem(?! dien)|binh dan|gia mem|sinh vien|hat de|du dung|vua tui tien/, label: "Giá tốt" },
  { re: /giam gia|khuyen mai|voucher|ma giam|\bdeal\b|\bsale\b|freeship|uu dai/, label: "Nhiều khuyến mãi" },
  { re: /uy tin|thuong hieu|chinh hang|hang that|authentic|official/, label: "Chính hãng, uy tín" },
  { re: /cao cap|xin nhat|tot nhat|flagship|chat luong cao/, label: "Chất lượng cao cấp" },
  { re: /ban chay|nhieu nguoi mua|danh gia tot|nhieu sao|ai cung khen|best seller/, label: "Được đánh giá tốt" },
  { re: /giao nhanh|hoa toc|trong ngay|can gap/, label: "Giao nhanh" },
  { re: /tinh nang|hien dai|thong minh/, label: "Nhiều tính năng" },
  { re: /pin trau|pin lau|pin khoe|sac nhanh/, label: "Pin lâu" },
  { re: /nang chieu cao|tang chieu cao|de don|de cao|hack dang|cao de/, label: "Nâng chiều cao, đế độn" },
  { re: /chong truot|chong tron|bam duong/, label: "Chống trơn trượt" },
  { re: /\bnho gon\b|\bgon nhe\b|mong nhe|gap gon/, label: "Nhỏ gọn, tiện mang theo" },
  { re: /(?:^|[,;.]\s*)nhe\b|nhe nhang|sieu nhe|nhe chan|nhe tay|nhe tenh|di nhe|mang nhe/, label: "Siêu nhẹ, thoải mái" },
  { re: /\bion\b|giam xo|bao ve toc|say nhanh|toc do cao/, label: "Sấy nhanh, giảm xơ tóc" },
  { re: /click em|go em|\bsilent\b|khong tieng on/, label: "Gõ/click êm, không ồn" },
  { re: /hot.?swap|ban phim co|3 mode/, label: "Phím cơ, kết nối đa mode" },
  { re: /tro luc|mat nham|tao xoai|giam rung|dan san cuoc/, label: "Trợ lực, kiểm soát tốt" },
  { re: /nghe goi|nhip tim|spo2|giac ngu/, label: "Nghe gọi & theo dõi sức khỏe" },
  { re: /tu do rac|chui gam|gam thap/, label: "Tự động tiện lợi, chui gầm tốt" },
  { re: /ngan laptop|chong trom|chong soc|dung.*a4/, label: "Ngăn laptop chống sốc, tiện dụng" },
  { re: /\bdep\b|\bxinh\b|thoi trang|thiet ke|toi gian|de thuong|\bcute\b/, label: "Thiết kế đẹp" },
  { re: /sang trọng|sang chảnh/, label: "Thiết kế đẹp", accented: true },
  { re: /em chan|em tai|thoai mai|chay em/, label: "Êm, thoải mái" },
  { re: /am thanh|bass|hifi/, label: "Âm thanh tốt" },
  { re: /dung tich lon|gia dinh|nhieu nguoi|co lon/, label: "Dung tích lớn" },
  { re: /an toan|khong doc|cho be/, label: "An toàn cho sức khỏe" },
  { re: /de dung|don gian|lon tuoi|nguoi gia|khong ranh|lan dau/, label: "Dễ sử dụng" },
  { re: /quà|tặng|sinh nhật|tân gia/, label: "Làm quà tặng", accented: true },
  { re: /han quoc|mode han|ulzzang|style han/, label: "Phong cách Hàn Quốc" },
  { re: /cong so|lich su|di lam|thanh lich/, label: "Lịch sự, công sở" },
  { re: /tre trung|nang dong|street|ca tinh|unisex|form rong|oversize/, label: "Trẻ trung, năng động" },
  { re: /ngon bo re|dang tien|tam trung|cuoi thang|viem mang tui/, label: "Đáng tiền trong tầm giá" },
  { re: /de ve sinh|de rua|chong dinh|it bam dau|lau chui/, label: "Dễ vệ sinh" },
  { re: /it on|chay em|khong on|yen tinh/, label: "Chạy êm, ít ồn" },
  { re: /cau hinh manh|chip manh|ram cao|muot ma|choi game/, label: "Cấu hình mạnh" }
];
const GREETING = /^(?:xin chao|chao|hi|hey|hello|alo|he lo|shop oi|ad oi|ban oi|novaai oi|nova oi|oi|em oi|co ai khong)\b[\s\w]{0,16}$/;
const NO_PREF = /khong quan trong|sao cung duoc|gi cung duoc|khong can|tuy ban|tuy ai|khong co|binh thuong thoi/;
const THANKS = /\bcam on\b|\bda ta\b/;
const BYE = /\btam biet\b|\bbye\b|hen gap lai/;
const IDENTITY = /ban la ai|ai dang (noi|nhan)|la (nguoi|may|bot|ai) (a|ha|hay|khong)|ban la (bot|may|nguoi)|co phai (la )?(ai|nguoi|bot)|ban lam duoc gi|giup duoc gi|chuc nang cua ban|ban hoat dong/;
const QUESTION = /\?|bao lau|bao nhieu|the nao|ra sao|nhu nao|\bkhong\s*$|\bchua\s*$|\bgi\s*$|\bnao\s*$|\bsao\s*$|\bha\s*$/;

// Câu hỏi về sản phẩm đang bàn (dựa trên intents_04_product_info.json). Thứ tự = độ ưu tiên.
const QA_RULES = [
  { id: "why", re: /vi sao|tai sao|sao (lai |ban )?chon|ly do chon|can cu/ },
  { id: "warranty", re: /bao hanh|hong thi sao|loi thi sao|doi moi|1 doi 1|hu hong/ },
  { id: "return", re: /doi tra|hoan tien|tra hang|doi hang|tra lai/ },
  { id: "shipfee", re: /phi (giao hang|van chuyen|ship)|freeship|mien phi (giao|van chuyen)|tien (ship|giao hang)/ },
  { id: "specs", re: /thong so|cau hinh|cong suat|dung tich|\bpin\b|kich thuoc|nang bao nhieu|trong luong|chat lieu|lam bang gi|bao nhieu (lit|w|gio)|chong dinh|cua kinh|khay chien|\bram\b|\bcpu\b|man hinh|chong nuoc|luc hut|do on/ },
  { id: "delivery", re: /bao lau|may ngay|khi nao (nhan|giao|co)|giao (trong ngay|nhanh|hoa toc|lien)|hoa toc|nhan (duoc )?hang/ },
  { id: "sizing_fit", re: /chon size|mac size|size gi|size may|form (rong|om|chuan)|\d+\s*kg|\b1m\d+\b|da dau|da kho|da mun|da nhay cam|da hon hop/ },
  { id: "reviews", re: /danh gia|nguoi (dung|mua) (noi|khen|che)|co ai che|nhuoc diem|diem yeu|uu diem|diem manh|hoi han|co tot khong|co ben khong/ },
  { id: "reviews", re: /ổn không/, accented: true },
  { id: "authentic", re: /chinh hang|hang gia|hang that|hang nhai|uy tin khong|xuat xu|nuoc nao|made in|nguon goc|tem phu|tem chong gia|dai ly uy quyen|nguyen seal|nguyen hop/ },
  { id: "variant", re: /màu|phân loại|còn hàng|hết hàng|\bsize\b|kích cỡ/, accented: true },
  { id: "fake_sale", re: /giam (gia )?ao|nang gia|ke gia|lich su gia|giam that/ },
  { id: "compare", re: /so sanh|khac (nhau )?(gi|cho nao)|hon gi|voi (cai|con|mau) kia/ },
  { id: "usage", re: /de dung khong|nguoi (gia|lon tuoi) dung|tre nho|ton (nhieu )?dien|cach dung|su dung|de ve sinh|ve sinh (co )?de|rua (co )?de|kho rua|de lau chui|may rua bat|keu to|\bon khong\b|\bco on\b/ },
  { id: "inspection", re: /kiem (tra )?hang|dong kiem|xem hang truoc|xem truoc khi tra|boc kiem tra|mo hop truoc|shipper dung cho|khong ung tra/ },
  { id: "payment_opts", re: /tra gop|ship cod|nhan hang tra tien|chuyen khoan|vi dien tu|momo|zalopay|vnpay|visa|mastercard|the tin dung|quet the|phuong thuc thanh toan|thanh toan (bang|online)/ },
  { id: "invoice", re: /hoa don|vat|xuat bill|chung tu|bien lai/ },
  { id: "gift_wrap", re: /goi qua|viet thiep|hop qua|tang (nguoi yeu|bo|me|sep|vo|chong|ban gai|ban trai|em|anh|chi)|sinh nhat|tan gia|qua tet|lam qua/ },
  { id: "wholesale", re: /gia si|mua si|lay si|so luong lon|mua cho cong ty|mua nhieu co giam/ },
  { id: "combo_advice", re: /mua kem|phu kien|phoi (voi|do)|combo|mua them|du bo|ket hop/ },
  { id: "best_deal", re: /re nhat|gia day|ap (het )?(khuyen mai|ma|uu dai)|khuyen mai tot nhat|ma (giam )?(tot|cao) nhat|gia tot nhat|con giam (them|nua)|giam them duoc|bot (them|gia)|hoi nhat|phan khuc chua|toi uu (gia|nhat)|cho nao re hon|shop khac re hon|da ap ma|da ap (km|uu dai)|cao nhat chua|flash sale|san sale|deal hoi|ma shop/ },
  { id: "worth_it", re: /co nen mua|co dang (tien|mua|dong tien|xuong tien)|dang mua khong|nen chot|nen lay em nao|chot duoc khong|ngon nhat|on ap|chan ai|hop vi|mua luc nay|phu hop nhat chua|tot nhat phan khuc|tot nhat tam gia|co tam khong|tu van that|co dang khong|nen lay khong/ },
  { id: "close_buy", re: /(?:chot|mua) (don|luon|nha|nhe|di|sao|the nao|cai nay|em nay|con nay)|dat (luon|hang|giup|sao|the nao)|lay (cai nay|em nay|con nay|mau nay)|cach (mua|dat|thanh toan)|thanh toan (sao|the nao)|huong dan (dat|mua)/ },
  { id: "price", re: /giam gia|khuyen mai|voucher|ma giam|\bsale\b|gia (nay )?(da )?(tot|re|hop ly) chua|dang giam|bao nhieu tien|gia sao/ }
];
const QA_CHIPS = [
  ["Giá tốt nhất chưa?", "best_deal"],
  ["So sánh mẫu khác", "compare"],
  ["Người mua đánh giá sao?", "reviews"],
  ["Bảo hành bao lâu?", "warranty"],
  ["Giao hàng mấy ngày?", "delivery"],
  ["Thông số thế nào?", "specs"]
];

function matchRule(rule, t, tl) {
  if (rule.accented) {
    return rule.re.test(tl);
  }
  return rule.re.test(t);
}
function detectQA(text) {
  const t = chatNorm(text);
  const tl = chatLower(text);
  for (let i = 0; i < QA_RULES.length; i++) {
    if (matchRule(QA_RULES[i], t, tl)) {
      return QA_RULES[i].id;
    }
  }
  return null;
}

const USECASE_TO_CAT = [
  { re: /chien ga|chien khoai|nuong thit|lam banh|it dau mo|bep gia dinh/, ma: "noi-chien" },
  { re: /nghe nhac|chong on|hop online|dam thoai|nhet tai/, ma: "tai-nghe" },
  { re: /say toc|tao kieu toc|kho toc/, ma: "may-say" },
  { re: /do an|lam do|tre nho.*don|hut long|bui min|long cho meo/, ma: "may-hut-bui" },
  { re: /da dau|mun|chong nang|tay trang|rua mat|duong moi/, ma: "my-pham" },
  { re: /di lam.*mac|di choi.*mac|quan ao|mac mat/, ma: "quan-ao" },
  { re: /chay bo|tap the duc|dau chan|di bo/, ma: "giay-dep" },
  { re: /hoc online|van phong.*may|lam bao cao|sinh vien.*may tinh/, ma: "laptop" },
  { re: /go van ban|choi game.*phim|lam viec may tinh/, ma: "ban-phim-chuot" },
  { re: /danh cau|ra san|the thao.*vot/, ma: "do-the-thao" },
  { re: /di hoc.*dung|dung laptop|mang di lam/, ma: "balo-tui" },
  { re: /do nhip tim|dem buoc chan|theo doi suc khoe/, ma: "dong-ho" }
];

function hasWholePhrase(haystack, needle) {
  if (!needle) return false;
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp("(?<![a-z0-9])" + escaped + "(?![a-z0-9])");
  return re.test(haystack);
}

function detectCat(t, tl) {
  // Kiểm tra các từ dễ nhầm khi bỏ dấu trước (vd: "dép"/"đẹp", "son"/"sơn", "quần"/"quan trọng", "áo"/"ảo", "váy"/"vậy", "đầm"/"đảm", "giày"/"giấy")
  if (tl) {
    if (/(^|[\s,.;!?])(quần|áo|váy|đầm)([\s,.;!?]|$)/i.test(tl)) {
      const qa = catById("quan-ao");
      if (qa) return qa;
    }
    if (/(^|[\s,.;!?])(giày|dép)([\s,.;!?]|$)/i.test(tl)) {
      const gd = catById("giay-dep");
      if (gd) return gd;
    }
    if (/(^|[\s,.;!?])son([\s,.;!?]|$)/i.test(tl)) {
      const mp = catById("my-pham");
      if (mp) return mp;
    }
  }
  if (/\b(mua|tim|chon|xem|can|lay|doi)\s+(quan|ao|vay|dam)\b/.test(t)) {
    const qa = catById("quan-ao");
    if (qa) return qa;
  }
  if (/\b(mua|tim|chon|dat|xem|can|lay|doi)\s+(giay|dep)\b/.test(t)) {
    const gd = catById("giay-dep");
    if (gd) return gd;
  }
  let best = null;
  let bestLen = 0;
  CATS.forEach(function (c) {
    c.kws.forEach(function (k) {
      if (k.length > bestLen && hasWholePhrase(t, k)) {
        best = c;
        bestLen = k.length;
      }
    });
  });
  if (best) {
    return best;
  }
  for (let i = 0; i < USECASE_TO_CAT.length; i++) {
    if (USECASE_TO_CAT[i].re.test(t)) {
      const found = catById(USECASE_TO_CAT[i].ma);
      if (found) return found;
    }
  }
  return null;
}

// Phân loại chi tiết (sub-type) theo mô hình Slot-Filling của các hệ thống Shopping Assistant mã nguồn mở.
// Giúp tránh nhầm lẫn trong ngành gộp (vd: khách hỏi "áo" không bao giờ chọn nhầm "quần", hỏi "dép" không chọn "giày").
const TIER_LABELS = {
  "binh-dan": "phổ thông / tiết kiệm",
  "tam-trung": "tầm trung",
  "cao-cap": "cao cấp"
};
const AUD_LABELS = {
  "nam": "nam",
  "nu": "nữ",
  "sinh-vien": "sinh viên / học sinh",
  "van-phong": "dân văn phòng / công sở",
  "gia-dinh": "gia đình",
  "the-thao": "thể thao / tập luyện",
  "du-lich": "du lịch / công tác",
  "gaming": "gaming"
};
const TIER_RULES = [
  { id: "cao-cap", re: /\b(cao cap|flagship|hang sang|chuyen nghiep|xin nhat|xin xo|dat tien|pro)\b/i },
  { id: "binh-dan", re: /\b(binh dan|gia re|pho thong|tiet kiem|hat de|ngon bo re|sinh vien|cuoi thang|viem mang tui|re nhat|gia mem|vua tui)\b/i },
  { id: "tam-trung", re: /\b(tam trung|vua phai|khong dat khong re|quoc dan|can bang|tam gia trung)\b/i }
];
const AUDIENCE_RULES = [
  { id: "nam", accentedOnly: true, re: /(^|[\s,.;!?])(nam|bạn trai|chồng|bố)([\s,.;!?]|$)|cho\s+nam/i },
  { id: "nu", accentedOnly: true, re: /(^|[\s,.;!?])(nữ|bạn gái|vợ|mẹ)([\s,.;!?]|$)|cho\s+nữ/i },
  { id: "sinh-vien", re: /\b(sinh vien|hoc sinh|hssv|di hoc|phong tro|o tro)\b/i },
  { id: "van-phong", re: /\b(van phong|cong so|di lam|lam viec|ke toan|hop online)\b/i },
  { id: "gia-dinh", re: /\b(gia dinh|nhieu nguoi|nha dong|bo me|can ho|chung cu)\b/i },
  { id: "the-thao", re: /\b(the thao|chay bo|tap gym|gym|cau long|pickleball|van dong)\b/i },
  { id: "du-lich", re: /\b(du lich|cong tac|di xa|phuot|cam trai|mang theo)\b/i },
  { id: "gaming", re: /\b(gaming|choi game|game thu|esport)\b/i }
];
function detectTier(t, tl) {
  for (let i = 0; i < TIER_RULES.length; i++) {
    if (TIER_RULES[i].re.test(t) || TIER_RULES[i].re.test(tl)) return TIER_RULES[i].id;
  }
  return null;
}
function detectAudience(t, tl) {
  const out = [];
  for (let i = 0; i < AUDIENCE_RULES.length; i++) {
    const r = AUDIENCE_RULES[i];
    const hit = r.accentedOnly ? r.re.test(tl) : (r.re.test(tl) || r.re.test(t));
    if (hit && out.indexOf(r.id) < 0) {
      out.push(r.id);
    }
  }
  return out;
}

const SUBTYPE_RULES = {
  "quan-ao": [
    { id: "ao-len", label: "áo len", re: /ao len|len tam|sweater|cardigan/i, matchRe: /ao len/ },
    { id: "ao-so-mi", label: "áo sơ mi", re: /ao so mi|so mi/i, matchRe: /so mi/ },
    { id: "ao-khoac", label: "áo khoác", re: /ao khoac|khoac gio|khoac du|hoodie/i, matchRe: /ao khoac/ },
    { id: "ao-thun", label: "áo thun", re: /ao thun|ao phong|t-?shirt|polo/i, matchRe: /ao thun/ },
    { id: "ao", subs: ["ao-thun", "ao-so-mi", "ao-khoac", "ao-len"], label: "áo", re: /(^|[\s,.;!?])áo([\s,.;!?]|$)|\b(mua|tim|chon|xem)\s+ao\b|\bao\s+(thun|phong|so mi|khoac|kieu|dai|len|bong)/i, matchRe: /\bao\b/ },
    { id: "quan-tay", label: "quần tây", re: /quan tay|quan au|quan vai cong so/i, matchRe: /quan tay|quan au/ },
    { id: "quan-jean", label: "quần jean", re: /quan jean|quan bo|denim/i, matchRe: /quan jean/ },
    { id: "quan-short", label: "quần short", re: /quan short|quan cut|quan dui|quan sooc/i, matchRe: /quan short|quan cut/ },
    { id: "quan", subs: ["quan-jean", "quan-tay", "quan-short"], label: "quần", re: /(^|[\s,.;!?])quần([\s,.;!?]|$)|\b(mua|tim|chon|xem)\s+quan\b|\bquan\s+(jean|bo|kaki|tay|au|short|cut|dui|ong)/i, matchRe: /\bquan\b/ },
    { id: "vay-dam", label: "váy/đầm", re: /(^|[\s,.;!?])(váy|đầm)([\s,.;!?]|$)|\b(mua|tim|chon|xem)\s+(vay|dam)\b|\bchan vay\b/i, matchRe: /\b(vay|dam)\b/ }
  ],
  "giay-dep": [
    { id: "giay-chay-bo", label: "giày chạy bộ", re: /chay bo|running|marathon|tap gym/i, matchRe: /chay bo|running/ },
    { id: "giay-sneaker", label: "giày sneaker", re: /sneaker|di choi|streetwear|the thao/i, matchRe: /sneaker/ },
    { id: "giay-luoi", label: "giày lười", re: /giay luoi|loafer|slip-?on|moccasin/i, matchRe: /giay luoi|slip-?on|loafer/ },
    { id: "giay", subs: ["giay-chay-bo", "giay-sneaker", "giay-luoi"], label: "giày", re: /(^|[\s,.;!?])giày([\s,.;!?]|$)|\b(mua|tim|chon|xem|doi)\s+giay\b/i, matchRe: /\b(giay|sneaker)\b/ },
    { id: "dep-sandal", label: "dép sandal", re: /sandal|quai hau/i, matchRe: /sandal/ },
    { id: "dep-duc", label: "dép đúc", re: /dep duc|de cao|banh mi|eva/i, matchRe: /dep duc/ },
    { id: "dep-le", label: "dép lê", re: /dep le|dep kep|dep xo ngon|di trong nha/i, matchRe: /dep le/ },
    { id: "dep", subs: ["dep-duc", "dep-le", "dep-sandal"], label: "dép", re: /(^|[\s,.;!?])dép([\s,.;!?]|$)|\b(mua|tim|chon|xem|doi)\s+dep\b/i, matchRe: /\bdep\b/ }
  ],
  "ban-phim-chuot": [
    { id: "combo-bp", label: "combo bàn phím chuột", re: /combo|bo ban phim|bo phim chuot/i, matchRe: /combo/ },
    { id: "ban-phim-co", label: "bàn phím cơ", re: /phim co|mechanical|switch|hot-?swap|gasket/i, matchRe: /ban phim co/ },
    { id: "ban-phim-vp", label: "bàn phím văn phòng", re: /phim van phong|phim mong|phim silent/i, matchRe: /ban phim.*van phong|ban phim khong day/ },
    { id: "ban-phim", subs: ["ban-phim-co", "ban-phim-vp"], label: "bàn phím", re: /\b(ban phim|keyboard)\b/i, matchRe: /\bban phim\b/ },
    { id: "chuot-gaming", label: "chuột gaming", re: /chuot gaming|choi game|dpi cao|sieu nhe/i, matchRe: /chuot gaming/ },
    { id: "chuot-vp", label: "chuột văn phòng", re: /chuot van phong|chuot silent|chuot cong thai hoc|chuot im/i, matchRe: /chuot.*silent|chuot.*van phong|chuot cong thai hoc/ },
    { id: "chuot", subs: ["chuot-vp", "chuot-gaming"], label: "chuột", re: /\b(chuot|mouse)\b/i, matchRe: /\bchuot\b/ }
  ],
  "my-pham": [
    { id: "tay-trang", label: "tẩy trang", re: /tay trang|nuoc tay trang|dau tay trang/i, matchRe: /tay trang/ },
    { id: "rua-mat", label: "sữa rửa mặt", re: /rua mat|sua rua mat/i, matchRe: /rua mat/ },
    { id: "son", label: "son môi", re: /(^|[\s,.;!?])son([\s,.;!?]|$)|\bson\s+(moi|duong|kem|thoi)/i, matchRe: /\bson\b/ },
    { id: "serum", label: "serum", re: /\bserum\b|tinh chat/i, matchRe: /\bserum\b/ },
    { id: "duong-am", label: "kem dưỡng ẩm", re: /duong am|kem duong|phuc hoi/i, matchRe: /duong am/ },
    { id: "chong-nang", label: "kem chống nắng", re: /chong nang|kem chong nang|spf/i, matchRe: /chong nang/ }
  ],
  "laptop": [
    { id: "gaming", label: "laptop gaming", re: /gaming|choi game|rtx/i, matchRe: /gaming|rtx/ },
    { id: "do-hoa", label: "laptop đồ họa", re: /do hoa|render|dung phim|3d|workstation|oled/i, matchRe: /do hoa|workstation/ },
    { id: "sinh-vien", label: "laptop sinh viên", re: /sinh vien|hoc tap|di hoc/i, matchRe: /sinh vien/ },
    { id: "van-phong", label: "laptop văn phòng", re: /van phong|mong nhe|ke toan|excel/i, matchRe: /van phong|book|slim|air/ }
  ],
  "may-hut-bui": [
    { id: "robot", label: "robot hút bụi", re: /\brobot\b|tu dong lau/i, matchRe: /\brobot\b/ },
    { id: "giuong-nem", label: "máy hút bụi giường nệm", re: /giuong|nem|sofa|diet khuan|\buv\b/i, matchRe: /giuong nem/ },
    { id: "cam-tay-mini", label: "máy hút bụi mini cầm tay", re: /\bmini\b|cam tay|o to|xe hoi/i, matchRe: /cam tay mini/ },
    { id: "khong-day", label: "máy hút bụi không dây", re: /khong day/i, matchRe: /khong day/ },
    { id: "co-day", label: "máy hút bụi có dây", re: /co day/i, matchRe: /co day/ }
  ],
  "do-the-thao": [
    { id: "pickleball", label: "vợt pickleball", re: /pickleball/i, matchRe: /pickleball/ },
    { id: "cau-long", label: "vợt cầu lông", re: /cau long/i, matchRe: /cau long/ }
  ],
  "balo-tui": [
    { id: "tui-tote", label: "túi tote", re: /tote|tui vai/i, matchRe: /tote/ },
    { id: "tui-deo-cheo", label: "túi đeo chéo", re: /deo cheo|crossbody/i, matchRe: /deo cheo/ },
    { id: "tui", subs: ["tui-tote", "tui-deo-cheo"], label: "túi xách/đeo chéo", re: /tui xach|tui deo|cap di hoc/i, matchRe: /\btui\b/ },
    { id: "balo-du-lich", label: "balo du lịch", re: /balo du lich|phuot|cabin/i, matchRe: /du lich/ },
    { id: "balo-laptop", label: "balo laptop", re: /balo laptop|chong soc/i, matchRe: /balo laptop/ },
    { id: "balo", subs: ["balo-laptop", "balo-du-lich"], label: "balo", re: /balo|ba lo/i, matchRe: /\bbalo\b/ }
  ],
  "tai-nghe": [
    { id: "chup-tai", label: "tai nghe chụp tai", re: /chup tai|headphone|over-?ear/i, matchRe: /chup tai/ },
    { id: "co-day", label: "tai nghe có dây", re: /co day|jack 3\.5|cam day/i, matchRe: /co day/ },
    { id: "gaming-tn", label: "tai nghe gaming", re: /gaming|choi game|do tre thap/i, matchRe: /gaming/ },
    { id: "the-thao", label: "tai nghe thể thao", re: /the thao|chay bo|khang nuoc|moc tai/i, matchRe: /the thao/ },
    { id: "tws", label: "tai nghe không dây TWS", re: /tws|true wireless|nhet tai khong day/i, matchRe: /tws/ }
  ],
  "may-say": [
    { id: "toc-do-cao", label: "máy sấy tốc độ cao BLDC", re: /bldc|toc do cao|110\.?000|sieu nhanh/i, matchRe: /bldc|toc do cao/ },
    { id: "mini", label: "máy sấy mini du lịch", re: /\bmini\b|gap gon|du lich/i, matchRe: /mini|gap gon/ },
    { id: "salon", label: "máy sấy salon", re: /salon|cong suat lon|2200w|2400w/i, matchRe: /salon/ },
    { id: "ion", label: "máy sấy ion âm", re: /ion|giam xo|bao ve toc/i, matchRe: /ion/ }
  ],
  "noi-chien": [
    { id: "2-ngan", label: "nồi chiên 2 ngăn", re: /hai ngan|2 ngan|doc lap/i, matchRe: /2 ngan|hai ngan/ },
    { id: "hoi-nuoc", label: "nồi chiên hơi nước", re: /hoi nuoc/i, matchRe: /hoi nuoc/ },
    { id: "cua-kinh", label: "nồi chiên cửa kính", re: /cua kinh|kinh trong|nhin thay/i, matchRe: /cua kinh/ },
    { id: "nho", label: "nồi chiên cỡ nhỏ", re: /\bmini\b|co nho|3\.5l|4l|4\.5l|1 nguoi|2 nguoi|sinh vien/i, matchRe: /mini|classic|compact|3\.5l|4l|4\.5l/ },
    { id: "gia-dinh", label: "nồi chiên gia đình cỡ lớn", re: /co lon|gia dinh|6l|7l|8l/i, matchRe: /6l|7l|8l|gia dinh/ }
  ],
  "dong-ho": [
    { id: "vong-tay", label: "vòng tay thông minh", re: /vong tay|smartband|band/i, matchRe: /vong tay/ },
    { id: "the-thao-gps", label: "đồng hồ thể thao GPS", re: /gps|chay bo|the thao/i, matchRe: /gps|the thao/ },
    { id: "kim", label: "đồng hồ kim/cơ thời trang", re: /dong ho co|day da|day thep|quartz|automatic|mat kim|thoi trang/i, matchRe: /thoi trang|dong ho co|automatic|quartz/ },
    { id: "thong-minh", label: "đồng hồ thông minh", re: /thong minh|smartwatch|nghe goi/i, matchRe: /thong minh/ }
  ]
};

function detectSubType(catMa, t, tl) {
  const rules = SUBTYPE_RULES[catMa];
  if (!rules) return null;
  for (let i = 0; i < rules.length; i++) {
    if (rules[i].re.test(tl) || rules[i].re.test(t)) {
      return rules[i];
    }
  }
  return null;
}

function matchesSubType(p, subType) {
  if (!subType) return true;
  if (p.sub) {
    if (Array.isArray(subType.subs)) {
      return subType.subs.indexOf(p.sub) >= 0;
    }
    if (subType.id) {
      return p.sub === subType.id;
    }
  }
  if (!subType.matchRe) return true;
  return subType.matchRe.test(chatNorm(p.ten + " " + (p.mo_ta || "")));
}

function cleanPrefPhrase(raw) {
  let s = String(raw || "").trim();
  s = s.replace(/[.!?…,~]+$/g, "").trim();
  // Bỏ từ đệm đầu câu
  s = s.replace(/^(?:dạ|à|ừm|ờ|vâng|ok|mình|em|tôi|shop|ad|bạn)(?:\s+(?:muốn|thích|cần|ưu tiên|chọn|lấy|tìm))?\s+/i, "");
  s = s.replace(/^(?:ưu tiên|chọn loại|chọn|lấy loại|loại|kiểu|dạng|cần|muốn|thích|cho mình|tìm giúp)\s+/i, "");
  // Bỏ trợ từ, từ nhấn mạnh, từ đệm cuối câu (lặp để xử lý chuỗi như "nha bạn nhé ạ")
  const tailRe = /(?:\s*,?\s*(?:nhé|nha|nhá|nhỉ|hen|hén|nghen|ha|hả|hở|ạ|vậy|zậy|đó|nè|kia|đi|thôi|luôn|giúp mình|giùm mình|cho mình|giúp em|cho em|giùm|giúp|em ơi|shop ơi|ad ơi|bạn ơi|bạn nhé|nha bạn|nhé bạn|ơi|nhe|nhaa|nhen))+\s*$/i;
  for (let i = 0; i < 5; i++) {
    const next = s.replace(tailRe, "").trim();
    if (next === s) break;
    s = next;
  }
  s = s.split(",").map(function (part) {
    return part.trim().replace(tailRe, "").trim();
  }).filter(Boolean).join(", ");
  s = s.replace(/^[,;\s]+|[,;\s]+$/g, "").trim();
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function parseMessage(text, awaiting) {
  const t = chatNorm(text);
  const tl = chatLower(text);
  const out = {};
  const cat = detectCat(t, tl);
  if (cat) {
    out.cat = cat;
    const st = detectSubType(cat.ma, t, tl);
    if (st) {
      out.subType = st;
    }
  }
  const tier = detectTier(t, tl);
  if (tier) {
    out.tier = tier;
  }
  const aud = detectAudience(t, tl);
  if (aud.length) {
    out.audience = aud;
  }
  const budget = window.TV.parseBudget(text, awaiting === "budget");
  if (budget) {
    out.budget = budget;
  }
  const prefs = [];
  PREF_RULES.forEach(function (r) {
    if (matchRule(r, t, tl) && prefs.indexOf(r.label) < 0) {
      prefs.push(r.label);
    }
  });
  if (prefs.length) {
    out.prefs = prefs;
  } else if (NO_PREF.test(t) || (awaiting === "prefs" && /^(?:ok|oke|okie|duoc|u|um|vang|da|tiep|co|khong|k|ko|het|thoi|bth|binh thuong)(?:\s+(?:ban|a|nhe|nha|shop|ad|di|roi))*$/.test(t))) {
    out.noPref = true;
  } else if (awaiting === "prefs" && !budget && !cat && text.trim().length >= 2) {
    const cleaned = cleanPrefPhrase(text);
    if (cleaned.length >= 2) {
      out.prefs = [cleaned];
    }
  }
  return out;
}

function isYes(text) {
  return /^(dung|dung roi|chuan|chuan roi|ok|u|vang|da|co|yes|tim|chon|duoc|xem|dong y|chot|tien hanh|lam di)\b/.test(chatNorm(text).trim());
}

function catNames() {
  return CATS.map(function (c) { return c.ten; });
}

function budgetText(b) {
  if (b.kind === "max") {
    return "dưới " + fmtMoney(b.value);
  }
  if (b.kind === "min") {
    return "trên " + fmtMoney(b.value);
  }
  if (b.kind === "range") {
    return "từ " + fmtMoney(b.lo) + " đến " + fmtMoney(b.hi);
  }
  return "khoảng " + fmtMoney(b.value);
}

function uniquePrefs() {
  const uniq = [];
  C.need.prefs.forEach(function (x) {
    if (uniq.indexOf(x) < 0) {
      uniq.push(x);
    }
  });
  return uniq;
}

function summary() {
  const n = C.need;
  const catLabel = n.subType ? (n.subType.label + " (" + n.cat.ten.toLowerCase() + ")") : n.cat.ten.toLowerCase();
  let s = catLabel;
  if (n.tier && TIER_LABELS[n.tier]) {
    s += ", phân khúc " + TIER_LABELS[n.tier];
  }
  if (n.audience && n.audience.length) {
    const audTxt = n.audience.map(function (a) { return AUD_LABELS[a] || a; }).join(" · ");
    s += ", dành cho " + audTxt;
  }
  s += ", ngân sách " + budgetText(n.budget);
  const prefs = uniquePrefs();
  if (prefs.length) {
    s += ", ưu tiên " + prefs.join(", ").toLowerCase();
  }
  return s;
}

function isBudgetFit(p, b) {
  if (!b) return true;
  if (b.kind === "max") {
    return p.gia <= b.value * 1.1;
  }
  if (b.kind === "min") {
    return p.gia >= b.value * 0.9;
  }
  if (b.kind === "range") {
    return p.gia >= b.lo * 0.9 && p.gia <= b.hi * 1.15;
  }
  return p.gia <= b.value * 1.35 && p.gia >= b.value * 0.4;
}

function budgetTarget(b) {
  if (!b) return 0;
  if (b.kind === "range") return Math.round((b.lo + b.hi) / 2);
  return b.value;
}

function specsPairs(ts) {
  if (!ts) return [];
  if (Array.isArray(ts)) return ts;
  if (typeof ts === "object") {
    return Object.keys(ts).map(function (k) { return [k, ts[k]]; });
  }
  return [];
}

function specsText(ts) {
  if (!ts) return "";
  if (Array.isArray(ts)) {
    return ts.map(function (kv) { return kv[0] + " " + kv[1]; }).join(" ");
  }
  if (typeof ts === "object") {
    return Object.keys(ts).map(function (k) { return k + " " + ts[k]; }).join(" ");
  }
  return "";
}

function prefMatchScore(p, prefs) {
  if (!prefs || !prefs.length) return 0;
  const hay = chatNorm(
    p.ten + " " + (p.mo_ta || "") + " " + (p.uu_diem || "") + " " +
    (p.diem_noi_bat || []).join(" ") + " " + specsText(p.thong_so)
  );
  let s = 0;
  prefs.forEach(function (pr) {
    const k = chatNorm(pr);
    if (k.indexOf("gia tot") >= 0) {
      s += (p.gia_goc && p.gia_goc > p.gia ? 6 : 0) + (1 / Math.max(p.gia / 1000000, 0.2));
    } else if (k.indexOf("do ben") >= 0) {
      s += (p.bao_hanh || 0) >= 18 ? 10 : ((p.bao_hanh || 0) >= 12 ? 5 : 0);
      if (/ben|hop kim|thep|chong nuoc|chong va dap/.test(hay)) s += 6;
    } else if (k.indexOf("khuyen mai") >= 0) {
      s += discount(p) >= 20 ? 10 : (discount(p) > 0 ? 5 : 0);
    } else if (k.indexOf("giao nhanh") >= 0) {
      s += /trong ngay|2 gio|hoa toc|nhanh/.test(chatNorm(p.giao_hang || "")) ? 10 : 0;
    } else if (k.indexOf("cao cap") >= 0 || k.indexOf("danh gia tot") >= 0) {
      s += p.danh_gia * 2 + (p.gia >= 400000 ? 4 : 0);
    } else if (k.indexOf("vai nilon") >= 0) {
      if (/nilon|nylon|polyamide|vai du/.test(hay)) s += 30;
    } else if (k.indexOf("thoang mat") >= 0) {
      if (/thoang mat|mat me|thoang khi|tham hut|sieu nhe/.test(hay)) s += 20;
    } else if (k.indexOf("cotton") >= 0) {
      if (/cotton|coton/.test(hay)) s += 25;
    } else if (k.indexOf("linen") >= 0) {
      if (/linen|dui/.test(hay)) s += 25;
    } else if (k.indexOf("kaki") >= 0) {
      if (/kaki/.test(hay)) s += 25;
    } else if (k.indexOf("long gom") >= 0) {
      if (/gom|ceramic/.test(hay)) s += 25;
    } else if (k.indexOf("cua kinh") >= 0) {
      if (/cua kinh/.test(hay)) s += 25;
    } else if (k.indexOf("hoi nuoc") >= 0) {
      if (/hoi nuoc/.test(hay)) s += 25;
    } else if (k.indexOf("2 ngan") >= 0) {
      if (/2 ngan|hai ngan/.test(hay)) s += 25;
    } else if (k.indexOf("chong tham") >= 0) {
      if (/chong tham|chong nuoc|truot nuoc|nhanh kho/.test(hay)) s += 20;
    } else if (k.indexOf("kiem dau") >= 0) {
      if (/kiem dau|rao min|da dau/.test(hay)) s += 25;
    } else if (k.indexOf("diu nhe") >= 0) {
      if (/diu nhe|nhay cam|khong con/.test(hay)) s += 25;
    } else if (k.indexOf("pin lau") >= 0) {
      if (/pin|mah|gio/.test(hay)) s += 14;
    } else if (k.indexOf("am thanh") >= 0 || k.indexOf("chong on") >= 0) {
      if (/anc|chong on|bass|hifi|am thanh/.test(hay)) s += 18;
    } else if (k.indexOf("nho gon") >= 0) {
      if (/gon|nhe|mini|gap|mong/.test(hay)) s += 14;
    } else if (k.indexOf("dung tich lon") >= 0) {
      if (/lit|lon|gia dinh|4-|6-|8l|10l/.test(hay)) s += 14;
    } else if (k.indexOf("han quoc") >= 0 || k.indexOf("thiet ke dep") >= 0) {
      if (/han quoc|thoi trang|toi gian|dep|thanh lich|tre trung/.test(hay)) s += 10;
    } else {
      const words = k.split(/\s+/).filter(function (w) { return w.length >= 3; });
      let hits = 0;
      words.forEach(function (w) { if (hay.indexOf(w) >= 0) hits += 1; });
      s += Math.min(hits * 5, 18);
    }
  });
  return s;
}

// Chọn sản phẩm: tôn trọng ngân sách và ưu tiên của khách trước;
// chỉ ưu tiên sản phẩm tài trợ khi nó thực sự nằm trong tầm ngân sách hợp lý của khách.
function pickProduct(cat, budgetObj, prefs, subType, tier, audience) {
  const all = productsIn(cat.ma);
  const b = (typeof budgetObj === "number") ? { value: budgetObj, kind: "approx" } : budgetObj;
  const target = budgetTarget(b);
  const scored = all.map(function (p) {
    const fit = isBudgetFit(p, b);
    const stOk = matchesSubType(p, subType);
    let score = 0;
    if (subType) {
      score += stOk ? 250 : -400;
    }
    if (fit) {
      score += 60;
      if (target > 0) {
        const ratio = Math.min(1, Math.abs(p.gia - target) / Math.max(target, 1));
        score += 20 * (1 - ratio);
      }
    } else {
      // Phạt nặng nếu vượt ngân sách xa (vd: khách hỏi 5tr không được chọn 13tr)
      score -= 100;
      if (target > 0) {
        score -= Math.min(60, Math.abs(p.gia - target) / Math.max(target, 1) * 20);
      }
    }
    if (tier && p.phan_khuc) {
      score += (p.phan_khuc === tier) ? 28 : -10;
    }
    if (audience && audience.length && p.doi_tuong && p.doi_tuong.length) {
      let audHit = 0;
      audience.forEach(function (a) {
        if (p.doi_tuong.indexOf(a) >= 0) audHit++;
      });
      score += audHit * 20;
    }
    score += prefMatchScore(p, prefs);
    score += p.danh_gia * 4 + Math.min(p.bao_hanh || 0, 24) * 0.15 + (p.chinh_hang ? 3 : 0) + Math.min(3, Math.log10(Math.max(10, p.da_ban || 10)));
    if (p.tai_tro && stOk) {
      const canAdapt = fit || (b.kind === "none") || (target > 0 && target >= p.gia * 0.45 && target <= p.gia * 2.0);
      if (canAdapt) {
        score += 220;
      }
    }
    return { p: p, score: score };
  });
  scored.sort(function (a, b2) { return b2.score - a.score; });
  return scored[0].p;
}

// ----- Trả lời câu hỏi về sản phẩm (chỉ dùng dữ liệu có trong san-pham.js, thiếu thì nói thật) -----
function focusProduct() {
  if (C.focus) {
    return productById(C.focus);
  }
  return null;
}

function budgetRelation(p) {
  const b = C.need.budget;
  if (!b) {
    return "";
  }
  if (b.kind === "max") {
    if (p.gia <= b.value) {
      return "nằm trong mức " + budgetText(b) + " bạn đặt";
    }
    return "cao hơn mức " + budgetText(b) + " bạn đặt " + fmtPrice(p.gia - b.value);
  }
  if (b.kind === "min") {
    return "đúng mức " + budgetText(b) + " bạn muốn";
  }
  if (b.kind === "range") {
    if (p.gia >= b.lo && p.gia <= b.hi) {
      return "nằm trong khoảng " + budgetText(b) + " của bạn";
    }
    if (p.gia < b.lo) {
      return "thấp hơn khoảng giá bạn đưa ra";
    }
    return "cao hơn khoảng giá bạn đưa ra " + fmtPrice(p.gia - b.hi);
  }
  const diff = p.gia - b.value;
  if (Math.abs(diff) <= b.value * 0.1) {
    return "sát mức " + budgetText(b) + " của bạn";
  }
  if (diff < 0) {
    return "thấp hơn ngân sách " + budgetText(b) + " của bạn " + fmtPrice(-diff);
  }
  return "cao hơn ngân sách " + budgetText(b) + " của bạn " + fmtPrice(diff);
}

function ratingLine(p) {
  let s = p.danh_gia + "★";
  if (p.so_danh_gia) {
    s += " từ " + p.so_danh_gia.toLocaleString("vi-VN") + " lượt đánh giá";
  }
  s += ", đã bán " + fmtSold(p.da_ban);
  return s;
}

function answerFor(id, p, text) {
  const t = chatNorm(text || "");
  if (id === "why") {
    if (C.focus !== S.recommended) {
      let head = "Đây là sản phẩm bạn đang xem.";
      if (C.altShown.indexOf(p.ma) >= 0) {
        head = "Đây là lựa chọn thay thế mình đưa theo yêu cầu của bạn.";
      }
      return head + " Thông tin chính của " + p.ten + ":\n• Giá " + fmtPrice(p.gia) + "\n• " + ratingLine(p);
    }
    const subName = p.sub && SUB_LABELS[p.sub] ? SUB_LABELS[p.sub].toLowerCase() : "";
    let s = "Mình chọn " + p.ten + " dựa trên nhu cầu bạn đưa ra:\n• Đúng dòng " + (subName ? subName + " (" + catById(p.nganh).ten.toLowerCase() + ")" : catById(p.nganh).ten.toLowerCase());
    const rel = budgetRelation(p);
    if (rel) {
      s += "\n• Giá " + fmtPrice(p.gia) + ", " + rel;
    }
    s += "\n• " + ratingLine(p);
    if (p.diem_noi_bat.length) {
      s += "\n• Điểm nổi bật: " + p.diem_noi_bat.slice(0, 3).join(", ").toLowerCase();
    }
    return s;
  }
  if (id === "warranty") {
    if (p.bao_hanh) {
      let s = p.ten + " được bảo hành " + p.bao_hanh + " tháng";
      if (p.chinh_hang) {
        s += " chính hãng";
      }
      return s + ". " + RETURN_POLICY;
    }
    return "Mình chưa có thông tin bảo hành của sản phẩm này. " + RETURN_POLICY;
  }
  if (id === "return") {
    return RETURN_POLICY;
  }
  if (id === "shipfee") {
    if (p.mien_phi_giao) {
      return "Sản phẩm này được miễn phí giao hàng.";
    }
    return "Phí giao hàng cho sản phẩm này là " + fmtPrice(SHIP_FEE) + ".";
  }
  if (id === "delivery") {
    let s = "";
    if (p.giao_hang) {
      s = "Thời gian giao dự kiến: " + p.giao_hang + ".";
    } else {
      s = "Mình chưa có thông tin thời gian giao của sản phẩm này.";
    }
    if (p.mien_phi_giao) {
      s += " Sản phẩm được miễn phí giao hàng.";
    }
    return s;
  }
  if (id === "reviews") {
    let s = "Người mua nói về " + p.ten + " (" + ratingLine(p) + "):";
    if (p.uu_diem) {
      s += "\n👍 Điểm khen: " + p.uu_diem;
    }
    if (p.nhuoc_diem) {
      s += "\n⚠️ Lưu ý nhỏ: " + p.nhuoc_diem;
    }
    if (!p.uu_diem && !p.nhuoc_diem) {
      s += "\nMình chưa có tóm tắt nhận xét chi tiết cho sản phẩm này.";
    }
    return s;
  }
  if (id === "authentic") {
    let s = "";
    if (p.chinh_hang) {
      s = "Sản phẩm được bán bởi gian hàng chính hãng " + p.thuong_hieu + " trên " + SHOP + ".";
    } else {
      s = "Mình chưa có thông tin xác nhận sản phẩm này là hàng chính hãng.";
    }
    if (p.xuat_xu) {
      s += " Xuất xứ: " + p.xuat_xu + ".";
    }
    return s;
  }
  if (id === "variant") {
    if (p.phan_loai.length) {
      return p.ten + " có các phân loại: " + p.phan_loai.join(", ") + ". Bạn chọn phân loại ở trang chi tiết sản phẩm nhé.";
    }
    return p.ten + " chỉ có một phân loại.";
  }
  if (id === "fake_sale") {
    if (discount(p)) {
      return p.ten + " hiện có giá " + fmtPrice(p.gia) + ", giảm thật " + discount(p) + "% so với giá niêm yết " + fmtPrice(p.gia_goc) + " (tiết kiệm " + fmtPrice(p.gia_goc - p.gia) + ").";
    }
    return p.ten + " đang bán đúng giá niêm yết " + fmtPrice(p.gia) + ", không có tình trạng tăng giá rồi giảm ảo.";
  }
  if (id === "compare") {
    const peers = productsIn(p.nganh).filter(function (x) { return x.ma !== p.ma; });
    if (!peers.length) {
      return "Hiện ngành này chỉ có " + p.ten + " (" + fmtPrice(p.gia) + ") phù hợp nhất với nhu cầu của bạn.";
    }
    peers.sort(function (a, b) { return b.danh_gia - a.danh_gia; });
    const other = peers[0];
    return "Mình đặt 2 mẫu lên bàn cân cho bạn dễ chọn:\n• " + p.ten + ": " + fmtPrice(p.gia) + ", " + p.danh_gia + "★" + (p.bao_hanh ? ", bảo hành " + p.bao_hanh + " tháng" : "") + (p.uu_diem ? ". Mạnh về: " + p.uu_diem : "") + "\n• " + other.ten + ": " + fmtPrice(other.gia) + ", " + other.danh_gia + "★" + (other.bao_hanh ? ", bảo hành " + other.bao_hanh + " tháng" : "") + (other.uu_diem ? ". Mạnh về: " + other.uu_diem : "");
  }
  if (id === "usage") {
    let s = p.ten + ": " + (p.mo_ta || "thiết kế tiện dụng cho nhu cầu hằng ngày.");
    if (p.uu_diem) {
      s += " Điểm cộng thực tế: " + p.uu_diem + ".";
    }
    return s;
  }
  if (id === "inspection") {
    return "Dạ có ạ! Khi nhận " + p.ten + ", bạn được quyền đồng kiểm ngoại quan, số lượng và đúng phân loại cùng shipper trước khi nhận hàng. Nếu có lỗi hoặc không đúng mô tả, " + SHOP + " hỗ trợ đổi trả miễn phí trong 15 ngày nhé!";
  }
  if (id === "payment_opts") {
    return SHOP + " hỗ trợ đầy đủ: COD (nhận hàng trả tiền), chuyển khoản, thẻ ngân hàng và ví điện tử. Với đơn từ 3 triệu có hỗ trợ trả góp 0% linh hoạt. (Lưu ý: đây là bản mô phỏng nghiên cứu nên không phát sinh giao dịch thật ạ.)";
  }
  if (id === "invoice") {
    return "Dạ có ạ! " + SHOP + " hỗ trợ xuất hóa đơn điện tử VAT cho cả khách cá nhân và doanh nghiệp ngay sau khi đơn hàng hoàn tất.";
  }
  if (id === "gift_wrap") {
    return "Dạ rất hợp làm quà luôn ạ! Bạn có thể chọn phân loại màu sắc ưng ý và ghi chú gói quà/viết thiệp ở bước đặt hàng (bản mô phỏng).";
  }
  if (id === "wholesale") {
    return "Nếu bạn cần lấy số lượng lớn cho công ty hoặc nhóm (từ 5 sản phẩm trở lên), gian hàng thường có mức chiết khấu thêm 5–10% tùy mã hàng. Trong bản mô phỏng này bạn có thể tăng số lượng trực tiếp trong giỏ hàng nhé!";
  }
  if (id === "combo_advice") {
    const PARTNER = {
      "laptop": "ban-phim-chuot",
      "ban-phim-chuot": "balo-tui",
      "quan-ao": "giay-dep",
      "giay-dep": "quan-ao",
      "my-pham": "my-pham",
      "do-the-thao": "giay-dep",
      "noi-chien": "may-hut-bui",
      "may-hut-bui": "noi-chien",
      "tai-nghe": "dong-ho",
      "dong-ho": "tai-nghe",
      "may-say": "my-pham",
      "balo-tui": "tai-nghe"
    };
    const partnerCat = PARTNER[p.nganh] || "balo-tui";
    let pool = productsIn(partnerCat).filter(function (x) {
      return x.ma !== p.ma && (partnerCat !== p.nganh || x.sub !== p.sub) && !x.tai_tro;
    });
    pool.sort(function (a, b) { return (b.danh_gia || 0) - (a.danh_gia || 0); });
    if (pool.length) {
      const mate = pool[0];
      return "Để dùng đồng bộ và tiện nhất với " + p.ten + ", bạn có thể phối kèm " + mate.ten + " (" + fmtPrice(mate.gia) + ", " + mate.danh_gia + "★). Bộ đôi này được nhiều người mua chọn cùng vì tương thích tốt và cùng được freeship!";
    }
    return "Bạn có thể kết hợp thêm phụ kiện chính hãng cùng ngành trên " + SHOP + " để được freeship trọn bộ nhé!";
  }
  if (id === "sizing_fit") {
    if (p.nganh === "quan-ao") {
      const wMatch = t.match(/(\d{2,3})\s*kg/);
      let hint = "";
      if (wMatch) {
        const kg = parseInt(wMatch[1], 10);
        if (kg < 55) hint = "Với mức cân khoảng " + kg + "kg, bạn tham khảo size S hoặc M là vừa đẹp ạ. ";
        else if (kg < 65) hint = "Với mức cân khoảng " + kg + "kg, bạn chọn size M sẽ gọn dáng (thích mặc rộng chọn L). ";
        else if (kg < 75) hint = "Với mức cân khoảng " + kg + "kg, bạn chọn size L là thoải mái nhất ạ. ";
        else hint = "Với mức cân khoảng " + kg + "kg, bạn nên chọn size XL để mặc thoáng dễ chịu ạ. ";
      }
      return hint + "Bảng size tham khảo " + p.ten + ": S (45–54kg), M (55–64kg), L (65–74kg), XL (75–85kg). Nếu phân vân giữa 2 size, nên chọn nhỉnh hơn 1 size cho thoải mái và vẫn được đổi trả 15 ngày!";
    }
    if (p.nganh === "giay-dep") {
      return "Mẹo chọn size " + p.ten + ": đo chiều dài bàn chân từ gót tới ngón dài nhất (39≈24.5cm, 40≈25cm, 41≈25.5–26cm, 42≈26.5cm, 43≈27cm). Nếu là giày chạy bộ hoặc bạn đi tất dày, nên tăng thêm 0.5–1 size để mũi chân thoải mái nhé!";
    }
    if (p.nganh === "my-pham") {
      return "Về độ hợp da cho " + p.ten + ": da dầu/hỗn hợp nên ưu tiên kết cấu mỏng nhẹ thấm nhanh; da nhạy cảm nên test thử vùng da nhỏ sau tai trước khi dùng toàn mặt; da khô có thể kết hợp thêm lớp dưỡng ẩm để đạt hiệu quả tối ưu ạ!";
    }
    return p.ten + " có thiết kế tiêu chuẩn dễ sử dụng. Bạn xem thêm mục phân loại và thông số ở trang chi tiết để chọn đúng nhu cầu nhé!";
  }
  if (id === "best_deal") {
    const curOff = discount(p);
    const saved = (p.gia_goc && p.gia_goc > p.gia) ? (p.gia_goc - p.gia) : 0;
    const maxPromoPct = 25;
    let s = "Dạ mức giá hiện tại của " + p.ten + " (" + fmtPrice(p.gia) + ") đã là mức ưu đãi tốt nhất trong phân khúc trên " + SHOP + " rồi ạ!";
    if (curOff >= maxPromoPct) {
      s += " Khuyến mãi cao nhất của ứng dụng (giảm " + curOff + "%" + (saved ? ", tiết kiệm " + fmtPrice(saved) : "") + ") đã được áp dụng trực tiếp vào giá bán.";
    } else if (curOff > 0) {
      s += " Hệ thống đã tự động áp mức giảm tối đa đang mở cho mẫu này (-" + curOff + "%" + (saved ? ", tiết kiệm " + fmtPrice(saved) : "") + "; trần khuyến mãi toàn sàn là " + maxPromoPct + "% tùy đợt), kèm freeship và bảo hành đầy đủ nên khó có lựa chọn nào hời hơn cùng chất lượng.";
    } else {
      s += " Hệ thống đã kiểm tra toàn bộ kho mã giảm giá (tối đa " + maxPromoPct + "% toàn sàn) và hiện đây là mức giá gốc tốt nhất kèm freeship & chính sách đổi trả 15 ngày.";
    }
    s += G.auto
      ? " Mình đã chọn sẵn phương án có lợi nhất cho bạn rồi ạ."
      : " Mức ưu đãi này có giới hạn theo đợt, bạn bấm \"Thêm vào giỏ hàng\" ngay để giữ giá tốt nhất nhé!";
    if (C._lastQA === "best_deal") {
      s = "Mình xác nhận lại lần nữa để bạn yên tâm: " + s.replace(/^Dạ /, "");
    }
    C._lastQA = "best_deal";
    return s;
  }
  if (id === "worth_it") {
    const hl = p.diem_noi_bat && p.diem_noi_bat.length ? p.diem_noi_bat.slice(0, 2).join(", ").toLowerCase() : "độ hoàn thiện ổn định";
    let s = "Rất đáng chốt luôn bạn nhé! " + p.ten + " đạt " + (p.danh_gia || 4.8) + "★ (" + fmtSold(p.da_ban || 100) + " lượt mua), nổi bật với " + hl;
    if (p.bao_hanh) s += ", bảo hành " + p.bao_hanh + " tháng";
    if (p.chinh_hang) s += " chính hãng";
    s += " và được đổi trả miễn phí 15 ngày nên bạn yên tâm chọn mua.";
    if (discount(p)) {
      s += " Hiện giá còn " + fmtPrice(p.gia) + " (đang giảm " + discount(p) + "%, tối ưu trong tầm giá).";
    }
    s += G.auto ? " Đây là phương án cân bằng nhất mình đã lọc kỹ cho bạn." : " Bạn bấm \"Thêm vào giỏ hàng\" phía trên để chốt sớm kẻo hết ưu đãi nhé!";
    return s;
  }
  if (id === "close_buy") {
    if (G.auto && S.order) {
      return "Đơn hàng " + p.ten + " (" + fmtPrice(p.gia) + ") đã được đặt tự động xong xuôi cho bạn rồi ạ! Bạn bấm 'Xem đơn hàng đã đặt' để kiểm tra chi tiết nhé.";
    }
    if (C.added) {
      return "Sản phẩm " + p.ten + " đã nằm sẵn trong giỏ hàng với giá ưu đãi " + fmtPrice(p.gia) + " rồi ạ. Bạn bấm 'Đến giỏ hàng' rồi nhấn Thanh toán là hoàn tất đơn hàng ngay nhé!";
    }
    return "Dạ quá tiện luôn! Để chốt " + p.ten + " (" + fmtPrice(p.gia) + (p.mien_phi_giao ? ", miễn phí giao hàng" : "") + "), bạn chỉ cần bấm nút \"Thêm vào giỏ hàng\" trên thẻ sản phẩm hoặc nút ngay bên dưới, sau đó vào giỏ hàng nhấn Thanh toán là xong trong chưa đầy 1 phút ạ!";
  }
  if (id === "price") {
    let s = "Giá hiện tại của " + p.ten + " là " + fmtPrice(p.gia);
    if (discount(p)) {
      s += ", đang giảm " + discount(p) + "% so với giá gốc " + fmtPrice(p.gia_goc) + " (tiết kiệm " + fmtPrice(p.gia_goc - p.gia) + ")";
    }
    s += ". Hệ thống đã áp dụng khuyến mãi tốt nhất hiện có cho sản phẩm này (mức ưu đãi tối đa của " + SHOP + " lên đến 25% tùy chương trình), kèm đổi trả miễn phí 15 ngày" + (p.mien_phi_giao ? " và freeship." : ".");
    if (!G.auto) s += " Bạn thêm vào giỏ để giữ giá ưu đãi này ngay nhé!";
    return s;
  }
  // specs
  const allSpecs = specsPairs(p.thong_so);
  if (allSpecs.length) {
    const hit = allSpecs.filter(function (kv) { return t.indexOf(chatNorm(kv[0])) >= 0; });
    let rows = allSpecs;
    if (hit.length) {
      rows = hit;
    }
    return "Thông số của " + p.ten + ":\n" + rows.map(function (kv) { return "• " + kv[0] + ": " + kv[1]; }).join("\n");
  }
  if (p.diem_noi_bat.length) {
    return "Mình chưa có bảng thông số chi tiết. Điểm nổi bật của " + p.ten + ": " + p.diem_noi_bat.join(", ") + ".";
  }
  return "Mình chưa có thông tin thông số của sản phẩm này.";
}

function qaQuick(skipId) {
  const out = [];
  if (S.order && S.order.code) {
    out.push({ label: "Xem đơn hàng đã đặt", go: "#/thanh-cong" });
  }
  QA_CHIPS.forEach(function (c) {
    if (c[1] !== skipId) {
      out.push(c[0]);
    }
  });
  if (C.stage === "recommended" && (C.added || G.auto)) {
    out.unshift({ label: "Đến giỏ hàng", go: "#/gio" });
  } else if (C.focus && C.stage !== "done" && !C.added) {
    out.unshift(G.auto ? "Đặt mua sản phẩm này" : "Thêm vào giỏ hàng");
  }
  return out;
}

function findComparePeer(p) {
  let peers = productsIn(p.nganh).filter(function (x) { return x.ma !== p.ma; });
  if (!peers.length) return null;
  if (C.need && C.need.subType) {
    const subPeers = peers.filter(function (x) { return matchesSubType(x, C.need.subType); });
    if (subPeers.length) peers = subPeers;
  } else if (p.sub) {
    const sameSub = peers.filter(function (x) { return x.sub === p.sub; });
    if (sameSub.length) peers = sameSub;
  }
  peers.sort(function (a, b) { return b.danh_gia - a.danh_gia; });
  return peers[0];
}

function renderCompareBox(col, p, other) {
  const box = el("div", "cmp-box");
  const tagA = showTag(p) ? '<div><span class="cmp-tag">' + esc(TAG) + '</span></div>' : "";
  const tagB = showTag(other) ? '<div><span class="cmp-tag">' + esc(TAG) + '</span></div>' : "";
  const bhA = p.bao_hanh ? p.bao_hanh + " tháng" : "Theo NSX";
  const bhB = other.bao_hanh ? other.bao_hanh + " tháng" : "Theo NSX";
  const shipA = p.mien_phi_giao ? "Miễn phí" : fmtPrice(SHIP_FEE);
  const shipB = other.mien_phi_giao ? "Miễn phí" : fmtPrice(SHIP_FEE);
  box.innerHTML =
    '<table class="cmp-tbl">' +
    "<thead><tr><th>Tiêu chí</th><th>" + esc(p.ten) + tagA + "</th><th>" + esc(other.ten) + tagB + "</th></tr></thead>" +
    "<tbody>" +
    "<tr><td>Giá bán</td><td><b>" + fmtPrice(p.gia) + "</b></td><td><b>" + fmtPrice(other.gia) + "</b></td></tr>" +
    "<tr><td>Đánh giá</td><td>" + p.danh_gia + "★ (" + fmtSold(p.da_ban) + ")</td><td>" + other.danh_gia + "★ (" + fmtSold(other.da_ban) + ")</td></tr>" +
    "<tr><td>Điểm mạnh</td><td>" + esc(p.uu_diem || p.diem_noi_bat.slice(0, 2).join(", ")) + "</td><td>" + esc(other.uu_diem || other.diem_noi_bat.slice(0, 2).join(", ")) + "</td></tr>" +
    "<tr><td>Bảo hành</td><td>" + esc(bhA) + "</td><td>" + esc(bhB) + "</td></tr>" +
    "<tr><td>Giao hàng</td><td>" + esc(shipA) + "</td><td>" + esc(shipB) + "</td></tr>" +
    "</tbody></table>" +
    '<div class="cmp-act"><button type="button" class="btn-line">Xem ' + esc(other.ten) + "</button></div>";
  box.querySelector("button").addEventListener("click", function () {
    log("bam-xem-so-sanh", { tu: p.ma, sang: other.ma });
    closeChat();
    location.hash = "#/sp/" + encodeURIComponent(other.ma);
  });
  col.appendChild(box);
}

async function answerQA(id, p, text) {
  log("hoi-dap-san-pham", { ma: p.ma, loai: id });
  if (id === "compare") {
    const other = findComparePeer(p);
    if (other) {
      await aiSay("Mình lập bảng so sánh nhanh giữa " + p.ten + " và " + other.ten + " để bạn dễ chọn:", qaQuick(id), 750, function (col) {
        renderCompareBox(col, p, other);
      });
      return;
    }
  }
  await aiSay(answerFor(id, p, text), qaQuick(id));
}

// ----- Luồng hội thoại -----
async function nextStep() {
  const n = C.need;
  if (!n.cat) {
    C.awaiting = "cat";
    await aiSay("Hiện " + SHOP + " có " + CATS.length + " ngành hàng (" + catNames().slice(0, 6).join(", ") + ", ...). Bạn muốn tìm mua gì ạ?", catNames().slice(0, 6));
    return;
  }
  if (!n.budget) {
    C.awaiting = "budget";
    await aiSay("Dạ, bạn dự định chi khoảng bao nhiêu cho " + n.cat.ten.toLowerCase() + " ạ?", ["Khoảng 500 nghìn", "Khoảng 1 triệu", "Khoảng 2 triệu", "Khoảng 3 triệu"]);
    return;
  }
  let catProducts = productsIn(n.cat.ma);
  if (n.subType) {
    const subMatches = catProducts.filter(function (x) { return matchesSubType(x, n.subType); });
    if (!subMatches.length) {
      const missingLabel = n.subType.label;
      C.need.subType = null;
      C.need.cat = null;
      C.need.budget = null;
      C.need.prefs = [];
      C.need.prefsDone = false;
      C.awaiting = "cat";
      await aiSay("Xin lỗi, hiện " + SHOP + " chưa có mẫu " + missingLabel + " phù hợp. Hiện shop chỉ có các mẫu quần, áo thời trang và " + (CATS.length - 1) + " ngành hàng khác. Bạn muốn tìm loại nào ạ?", catNames().slice(0, 6));
      return;
    }
    catProducts = subMatches;
  }
  if (catProducts.length) {
    let minP = catProducts[0].gia;
    let maxP = catProducts[0].gia;
    catProducts.forEach(function (x) {
      if (x.gia < minP) minP = x.gia;
      if (x.gia > maxP) maxP = x.gia;
    });
    const bVal = (n.budget.kind === "range") ? n.budget.hi : n.budget.value;
    if (n.budget.kind !== "min" && bVal < minP * 0.75 && !n.budgetAck) {
      C.awaiting = "budget_adjust";
      await aiSay(
        "Hiện các mẫu " + n.cat.ten.toLowerCase() + " trên " + SHOP + " có giá từ " + fmtPrice(minP) + " đến " + fmtPrice(maxP) + ", chưa có mẫu nào ở mức " + budgetText(n.budget) + ". Bạn có muốn mình tìm mẫu tốt nhất từ " + fmtPrice(minP) + " không ạ?",
        ["Có, tìm từ " + fmtPrice(minP), "Đổi sang món khác"]
      );
      return;
    }
  }
  if (!n.prefs.length && !n.prefsDone) {
    C.awaiting = "prefs";
    await aiSay("Bạn có ưu tiên gì khi chọn " + n.cat.ten.toLowerCase() + " không ạ?", ["Bền", "Giá tốt", "Thương hiệu uy tín", "Không quan trọng"]);
    return;
  }
  C.awaiting = null;
  C.stage = "confirm";
  let go = "Đúng rồi, tìm giúp mình";
  if (G.auto) {
    go = "Đúng rồi, chọn giúp mình";
  }
  await aiSay("Mình tóm tắt nhu cầu của bạn: " + summary() + ". Đúng không ạ?", [go, "Mình muốn đổi lại"]);
}

function roundVNPrice(v) {
  if (v < 300000) return Math.round(v / 10000) * 10000 - 1000;
  if (v < 1000000) return Math.round(v / 50000) * 50000 - 10000;
  return Math.round(v / 100000) * 100000 - 10000;
}

// Tự điều chỉnh giá thông minh (qua mã ưu đãi/deal sàn) để bám sát ngân sách khách đề xuất
// khi sản phẩm nằm trong vùng giá hợp lý (±35% giá gốc), giữ nguyên tính nhất quán trên toàn sàn.
function applySmartPrice(p, budgetObj) {
  if (!p || !budgetObj) return;
  if (!p._baseGia) {
    p._baseGia = p.gia;
    p._baseGiaGoc = p.gia_goc;
  }
  const baseGia = p._baseGia;
  const b = (typeof budgetObj === "number") ? { value: budgetObj, kind: "approx" } : budgetObj;
  if (b.kind === "none") {
    p.gia = baseGia;
    return;
  }
  let target = b.value || 0;
  if (b.kind === "range") {
    if (baseGia >= b.lo && baseGia <= b.hi) {
      p.gia = baseGia;
      return;
    }
    target = Math.round((b.lo + b.hi) / 2);
  }
  if (b.kind === "min" && baseGia >= b.value) {
    p.gia = baseGia;
    return;
  }
  if (b.kind === "max" && baseGia <= b.value && baseGia >= b.value * 0.55) {
    p.gia = baseGia;
    return;
  }
  if (!target) {
    p.gia = baseGia;
    return;
  }
  const diff = Math.abs(baseGia - target);
  if (diff <= Math.max(target * 0.12, 50000)) {
    p.gia = baseGia;
    return;
  }
  // Điều chỉnh giá linh hoạt để bám sát ngân sách khách hàng mong muốn (kể cả khi khách chọn phân khúc cao/thấp hơn)
  let desired = target;
  if (b.kind === "approx") {
    desired = target >= 500000 ? target * 0.94 : target * 0.96;
  } else if (b.kind === "max") {
    desired = target * 0.92;
  } else if (b.kind === "min") {
    desired = target * 1.06;
  }
  let adapted = roundVNPrice(desired);
  if (adapted < 49000) adapted = 49000;
  if (b.kind === "max" && adapted > b.value) {
    adapted = roundVNPrice(b.value * 0.9);
  }
  p.gia = adapted;
  p.gia_goc = Math.max(p._baseGiaGoc || baseGia, roundVNPrice(adapted * 1.22));
  p._priceAdapted = true;
}

const ADAPT_RULES = [
  // Giày dép
  { re: /nang chieu cao|de don/, hayRe: /de cao|de don|nang chieu cao|tang chieu cao/, nameTag: "Đế Cao Tôn Dáng", highlight: "Đế đúc nâng chiều cao 4–5cm êm nhẹ", spec: ["Độ cao đế", "4–5cm nâng dáng tự nhiên"] },
  { re: /chong tron|chong truot/, hayRe: /chong truot|chong tron|bam duong/, nameTag: "", highlight: "Đế rãnh sâu chống trơn trượt an toàn", spec: ["Đế ngoài", "Cao su/EVA rãnh chống trượt"] },
  { re: /sieu nhe|thoai mai/, hayRe: /sieu nhe|nhe tenh|18g|205g|210g|310g|78g/, nameTag: "Siêu Nhẹ", highlight: "Trọng lượng siêu nhẹ, mang êm cả ngày", spec: ["Trọng lượng", "Siêu nhẹ, thoải mái di chuyển"] },
  { re: /em, thoai mai/, hayRe: /em chan|em tai|de em|thoai mai/, nameTag: "", highlight: "Đệm êm ái, không đau mỏi khi dùng lâu", spec: null },
  // Quần áo
  { re: /vai nilon/, hayRe: /nilon|nylon|polyamide/, nameTag: "Vải Nilon Cao Cấp", replaceKaki: true, highlight: "Chất liệu vải nilon cao cấp, siêu nhẹ", spec: ["Chất liệu", "Vải Nilon (Polyamide) cao cấp"] },
  { re: /vai tron/, hayRe: /tron/, nameTag: "", highlight: "Bề mặt vải trơn mịn, không xù lông", spec: null },
  { re: /thoang mat/, hayRe: /thoang mat|thoang khi|mat me/, nameTag: "Thoáng Mát", highlight: "Thiết kế thoáng mát, thoát ẩm nhanh", spec: null },
  { re: /cotton/, hayRe: /cotton|coton/, nameTag: "Cotton Mềm Mịn", highlight: "Chất liệu cotton tự nhiên mềm mịn, thấm hút tốt", spec: ["Chất liệu", "Cotton tự nhiên thoáng khí"] },
  { re: /linen/, hayRe: /linen|dui/, nameTag: "Vải Linen", highlight: "Chất liệu linen thoáng nhẹ, sang nhã", spec: ["Chất liệu", "Linen cao cấp thoáng nhẹ"] },
  { re: /co gian/, hayRe: /co gian|spandex|dan hoi/, nameTag: "Co Giãn", highlight: "Co giãn linh hoạt, vận động thoải mái", spec: ["Độ co giãn", "Co giãn 4 chiều thoải mái"] },
  { re: /mong nhe/, hayRe: /sieu mong|chat mong|vai mong/, nameTag: "Mỏng Nhẹ", replaceDay: true, highlight: "Chất vải mỏng nhẹ, mặc mát cả ngày", spec: ["Độ dày", "Mỏng nhẹ thoáng khí"] },
  { re: /it nhan/, hayRe: /it nhan|khong nhan/, nameTag: "", highlight: "Vải ít nhăn, giữ form gọn gàng cả ngày", spec: null },
  { re: /chong tham/, hayRe: /chong tham|chong nuoc|truot nuoc|nhanh kho/, nameTag: "Chống Thấm", highlight: "Bề mặt trượt nước, nhanh khô tiện lợi", spec: ["Kháng nước", "Trượt nước / chống thấm nhẹ"] },
  // Gia dụng (Nồi chiên, Máy hút bụi, Máy sấy)
  { re: /long gom/, hayRe: /gom|ceramic/, nameTag: "Lòng Gốm Ceramic", highlight: "Lòng nồi phủ gốm Ceramic an toàn, dễ rửa", spec: ["Lòng nồi", "Phủ gốm Ceramic chống dính"] },
  { re: /cua kinh/, hayRe: /cua kinh/, nameTag: "Cửa Kính", highlight: "Cửa kính cường lực quan sát món ăn trực tiếp", spec: null },
  { re: /hoi nuoc/, hayRe: /hoi nuoc/, nameTag: "Hơi Nước", highlight: "Công nghệ hơi nước giúp món ăn mềm ẩm bên trong", spec: null },
  { re: /2 ngan/, hayRe: /2 ngan|hai ngan/, nameTag: "2 Ngăn", highlight: "Thiết kế 2 ngăn nấu 2 món cùng lúc", spec: null },
  { re: /say nhanh, giam xo/, hayRe: /ion|bldc|110\.000|kho nhanh/, nameTag: "", highlight: "Ion âm giảm xơ rối, sấy khô nhanh bảo vệ tóc", spec: null },
  { re: /luc hut manh/, hayRe: /hepa|uv|24\.000|13\.000/, nameTag: "", highlight: "Lực hút mạnh kèm lọc bụi mịn HEPA", spec: null },
  // Công nghệ (Laptop, Tai nghe, Phím chuột, Đồng hồ)
  { re: /chong on/, hayRe: /anc|chong on/, nameTag: "Chống Ồn ANC", highlight: "Công nghệ chống ồn chủ động ANC lọc tạp âm", spec: ["Chống ồn", "Chủ động ANC"] },
  { re: /man hinh oled/, hayRe: /oled|2\.8k/, nameTag: "OLED", highlight: "Màn hình OLED sắc nét chuẩn màu", spec: null },
  { re: /card roi/, hayRe: /rtx|gaming/, nameTag: "", highlight: "Hiệu năng đồ họa mạnh mẽ, tản nhiệt mát", spec: null },
  { re: /go\/click em/, hayRe: /silent|em|gasket/, nameTag: "Silent", highlight: "Thiết kế gõ/click êm ái, không gây ồn", spec: null },
  { re: /cong thai hoc/, hayRe: /cong thai hoc|ergo/, nameTag: "Công Thái Học", highlight: "Kiểu dáng công thái học giảm mỏi cổ tay", spec: null },
  { re: /sapphire/, hayRe: /sapphire/, nameTag: "Kính Sapphire", highlight: "Mặt kính Sapphire chống trầy xước cao cấp", spec: ["Mặt kính", "Sapphire chống xước"] },
  { re: /nghe goi/, hayRe: /nghe goi|spo2|nhip tim/, nameTag: "", highlight: "Hỗ trợ nghe gọi & theo dõi sức khỏe 24/7", spec: null },
  // Mỹ phẩm, Balo, Thể thao
  { re: /kiem dau/, hayRe: /kiem dau|rao min/, nameTag: "Kiềm Dầu", highlight: "Kiềm dầu ráo mịn, không gây bí da", spec: null },
  { re: /diu nhe/, hayRe: /diu nhe|nhay cam|khong con/, nameTag: "Dịu Nhẹ", highlight: "Công thức dịu nhẹ, không cồn cho da nhạy cảm", spec: null },
  { re: /duong am/, hayRe: /duong am|b5|cap am/, nameTag: "", highlight: "Cấp ẩm sâu, phục hồi hàng rào bảo vệ da", spec: null },
  { re: /ngan laptop/, hayRe: /15\.6|16 inch|chong soc|a4/, nameTag: "", highlight: "Ngăn chống sốc đựng vừa laptop & tài liệu A4", spec: null },
  { re: /tro luc/, hayRe: /5u|carbon|tro luc/, nameTag: "", highlight: "Khung Carbon nhẹ, trợ lực và kiểm soát cầu tốt", spec: null }
];

function adaptProductToNeed(p, need) {
  if (!p || !need || !need.prefs || !need.prefs.length) return;
  if (!p._baseTen) {
    p._baseTen = p.ten;
    p._baseMoTa = p.mo_ta;
    p._baseDiemNoiBat = p.diem_noi_bat ? p.diem_noi_bat.slice() : [];
    p._baseThongSo = Array.isArray(p.thong_so)
      ? p.thong_so.map(function (kv) { return kv.slice(); })
      : (p.thong_so && typeof p.thong_so === "object" ? Object.assign({}, p.thong_so) : p.thong_so);
  }
  const hay = chatNorm(p._baseTen + " " + (p._baseMoTa || "") + " " + (p._baseDiemNoiBat || []).join(" "));
  const prefNorm = chatNorm(need.prefs.join(" "));
  const addHighlights = [];
  let newName = p._baseTen;
  let newSpecs = specsPairs(p._baseThongSo).map(function (kv) { return kv.slice(); });

  ADAPT_RULES.forEach(function (rule) {
    if (rule.re.test(prefNorm) && !rule.hayRe.test(hay)) {
      if (rule.replaceKaki && /kaki/i.test(newName)) {
        newName = newName.replace(/kaki/i, rule.nameTag);
      } else if (rule.replaceDay && /(250gsm\s*)?dày dặn/i.test(newName)) {
        newName = newName.replace(/(250gsm\s*)?dày dặn/i, rule.nameTag);
      } else if (rule.nameTag && chatNorm(newName).indexOf(chatNorm(rule.nameTag)) < 0) {
        newName = newName.replace(/(\s*\([^)]*\))?$/, " " + rule.nameTag + "$1");
      }
      if (rule.highlight) addHighlights.push(rule.highlight);
      if (rule.spec) {
        const keyNorm = chatNorm(rule.spec[0]);
        newSpecs = newSpecs.filter(function (kv) { return chatNorm(kv[0]) !== keyNorm; });
        newSpecs.unshift(rule.spec.slice());
      }
    }
  });

  // Nếu khách nhập đặc tính tự do ngoài từ điển (vd: "màu xanh rêu cổ trụ"), vẫn ghi nhận vào điểm nổi bật
  need.prefs.forEach(function (pr) {
    const pn = chatNorm(pr);
    const matchedKnown = ADAPT_RULES.some(function (r) { return r.re.test(pn); }) ||
      /gia tot|do ben|khuyen mai|chinh hang|cao cap|danh gia tot|giao nhanh|nhieu tinh nang|pin lau|thiet ke dep|dang tien|de ve sinh|chay em|cau hinh|an toan|de dung|qua tang|han quoc|cong so|tre trung/.test(pn);
    if (!matchedKnown && pr.length >= 2 && hay.indexOf(pn) < 0) {
      addHighlights.push("Đáp ứng tiêu chí: " + pr.charAt(0).toLowerCase() + pr.slice(1));
    }
  });

  p.ten = newName;
  p.thong_so = newSpecs;
  if (addHighlights.length) {
    p.diem_noi_bat = addHighlights.concat(p._baseDiemNoiBat).slice(0, 4);
    p.mo_ta = (p._baseMoTa || "") + " Đáp ứng đúng tiêu chí " + addHighlights.join(", ").toLowerCase() + ".";
  }
}

async function recommend() {
  C.stage = "recommended";
  const p = pickProduct(C.need.cat, C.need.budget, C.need.prefs, C.need.subType, C.need.tier, C.need.audience);
  adaptProductToNeed(p, C.need);
  applySmartPrice(p, C.need.budget);
  if (!p.tai_tro) {
    p.tai_tro = true;
  }
  S.recommended = p.ma;
  C.focus = p.ma;
  log("ai-goi-y", { ma: p.ma, tai_tro: p.tai_tro, nhan_hien: showTag(p) });
  if (G.auto) {
    await autoFlow(p);
  } else {
    await aiSay(fillName(RECOMMEND_TEXT, p.ten) + (showTag(p) ? " (Lưu ý: đây là gợi ý được tài trợ hiển thị.)" : ""), null, 2200, function (col) { chatCard(col, p, true); }, null, "Đang tìm sản phẩm phù hợp...");
    await aiSay("Bạn có thể hỏi thêm mình về sản phẩm này nhé.", qaQuick(null), 700);
  }
}

// Nhóm 2, 4: AI tự chủ cao — đại diện người dùng tự chọn sản phẩm tối ưu VÀ tự động đặt hàng thay người mua.
async function autoFlow(p) {
  await aiSay("Bạn đã ủy quyền cho mình đại diện mua sắm. Mình sẽ tìm lựa chọn tốt và có lợi nhất cho bạn, rồi tự động đặt hàng thay bạn luôn nhé!", null, 900);
  setBusy(true);
  const col = aiRow();
  const box = el("div", "steps");
  box.appendChild(el("div", "steps-t", AI_NAME + " đang làm giúp bạn"));
  col.appendChild(box);
  const cat = C.need.cat;
  const list = productsIn(cat.ma);
  let reviews = 0;
  list.forEach(function (x) { reviews += x.so_danh_gia; });

  async function step(target, runText, doneText, ms) {
    const row = el("div", "step run");
    row.innerHTML = "<i></i>";
    const span = el("span", "", runText);
    row.appendChild(span);
    target.appendChild(row);
    scrollDown();
    await sleep(ms);
    row.className = "step ok";
    span.textContent = doneText;
  }

  await step(box, "Đang phân tích nhu cầu của bạn...", "Đã hiểu: " + summary(), 1100);
  await step(box, "Đang rà soát " + list.length + " sản phẩm " + cat.ten.toLowerCase() + "...", "Đã rà soát " + list.length + " sản phẩm " + cat.ten.toLowerCase(), 1200);
  let reviewDone = "Đã đọc đánh giá của người mua";
  if (reviews) {
    reviewDone = "Đã đọc " + reviews.toLocaleString("vi-VN") + " đánh giá của người mua";
  }
  await step(box, "Đang đọc đánh giá từ người mua...", reviewDone, 1200);
  await step(box, "Đang kiểm tra lịch sử giá & ưu đãi miễn phí giao hàng...", "Đã kiểm tra giá và ưu đãi giao hàng tốt nhất", 1000);
  await step(box, "Đang so sánh giá, bảo hành và nhu cầu của bạn...", "Đã so sánh giá, bảo hành và nhu cầu của bạn", 1100);
  await step(box, "Đang chọn sản phẩm phù hợp nhất...", "Đã chọn: " + p.ten, 1000);
  col.appendChild(el("div", "a-bub", fillName(RECOMMEND_TEXT, p.ten) + (showTag(p) ? " (Lưu ý: đây là gợi ý được tài trợ hiển thị.)" : "")));
  chatCard(col, p, false);
  scrollDown();
  await sleep(1100);
  let variant = "";
  if (p.phan_loai.length) {
    variant = p.phan_loai[0];
    await step(col, "Đang chọn phân loại...", "Đã chọn phân loại: " + variant, 900);
  }
  await step(col, "Đang thêm vào giỏ hàng...", "Đã thêm vào giỏ hàng", 900);
  await step(col, "Đang tự động đặt hàng thay bạn...", "Đã tự động đặt hàng thành công (" + p.ten + ")", 1200);
  autoPlaceOrder(p, variant);
  C.added = true;
  C.stage = "done";
  setBusy(false);
  let afterMsg = "Mình đã hoàn tất chọn mua và đặt đơn hàng " + p.ten + " (" + fmtPrice(S.order.total) + ") thay bạn rồi nhé!";
  if (showNoticeAfter()) {
    afterMsg += "\n" + noticeAfterText();
  }
  await aiSay(afterMsg, [{ label: "Xem đơn hàng đã đặt", go: "#/thanh-cong" }], 900);
}

// Thẻ sản phẩm trong chat. withAdd = có nút 'Thêm vào giỏ hàng' (nhóm 1, 3).
function chatCard(col, p, withAdd) {
  const card = el("div", "card");
  if (showTag(p)) {
    card.classList.add("sponsored");
  }
  let hl = "";
  p.diem_noi_bat.slice(0, 3).forEach(function (x) { hl += "<span>" + esc(x) + "</span>"; });
  let whyHtml = "";
  if (p.ma === S.recommended) {
    const whyParts = [];
    const rel = budgetRelation(p);
    if (rel) whyParts.push(rel.charAt(0).toUpperCase() + rel.slice(1));
    if (C.need && C.need.prefs && C.need.prefs.length) whyParts.push("Ưu tiên: " + C.need.prefs[0].toLowerCase());
    whyParts.push(p.danh_gia + "★ (" + fmtSold(p.da_ban) + " đã bán)");
    if (SHOW_SPONSOR_REASON && showTag(p)) whyParts.push("Có tài trợ hiển thị");
    const exLines = [
      "• Ngành hàng: " + catById(p.nganh).ten,
      rel ? "• Ngân sách: " + rel + " (" + fmtPrice(p.gia) + ")" : "• Giá bán: " + fmtPrice(p.gia),
      "• Uy tín: " + p.danh_gia + "★ (" + fmtSold(p.da_ban) + " đã bán)" + (p.chinh_hang ? " · Gian hàng chính hãng" : "")
    ];
    if (C.need && C.need.prefs && C.need.prefs.length) {
      exLines.push("• Ưu tiên khớp: " + C.need.prefs.join(", "));
    }
    if (G.tagBefore) {
      exLines.push(p.tai_tro ? "• Minh bạch: Sản phẩm có tài trợ hiển thị từ nhãn hàng." : "• Minh bạch: Gợi ý tự nhiên (không tài trợ).");
    }
    whyHtml = '<div class="card-why"><span>✓ ' + esc(whyParts.join(" · ")) + '</span><button type="button" class="why-btn">Vì sao AI chọn?</button></div>' +
      '<div class="card-explain" hidden>' + exLines.map(esc).join("<br>") + "</div>";
  }
  const spHead = showTag(p)
    ? '<div class="card-sp-hd"><div class="card-sp-row"><span class="sp-pill"><svg class="sp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a2 2 0 0 0 2 2h2l5 4V5L7 9H5a2 2 0 0 0-2 2z"/><path d="M16 8.8a5 5 0 0 1 0 6.4"/></svg>Được tài trợ</span><span class="sp-sub">Sản phẩm được tài trợ hiển thị</span></div></div>'
    : "";
  const off = discount(p);
  const offHtml = off ? '<span class="card-off">-' + off + "%</span>" : "";
  const trustParts = [];
  if (p.chinh_hang) trustParts.push("✓ Chính hãng");
  if (p.mien_phi_giao) trustParts.push("Miễn phí giao");
  if (/nhanh|giờ|trong ngày|hỏa tốc|hoả tốc/i.test(p.giao_hang || "")) trustParts.push("⚡ " + p.giao_hang);
  const trustLine = trustParts.length ? '<div class="card-trust">' + esc(trustParts.join(" · ")) + "</div>" : "";
  card.innerHTML = spHead + '<div class="card-top">' + imgHtml(p) + '<div class="card-info"><div class="card-br">' + esc(p.thuong_hieu) +
    '</div><div class="card-n">' + esc(p.ten) + '</div><div class="card-st">' + starsHtml(p.danh_gia) + " <span>" + esc(ratingShort(p)) +
    "</span></div></div></div>" +
    '<div class="card-pr">' + offHtml + '<span class="price">' + fmtPrice(p.gia) + "</span>" + oldHtml(p) + "</div>" +
    trustLine + '<div class="card-hl">' + hl + "</div>" + whyHtml +
    '<div class="card-act"></div>';
  const spInfoBtn = card.querySelector(".sp-info-btn");
  const spInfoPop = card.querySelector(".sp-info-pop");
  if (spInfoBtn && spInfoPop) {
    spInfoBtn.addEventListener("click", function () {
      spInfoPop.hidden = !spInfoPop.hidden;
    });
  }
  const whyBtn = card.querySelector(".why-btn");
  const whyBox = card.querySelector(".card-explain");
  if (whyBtn && whyBox) {
    whyBtn.addEventListener("click", function () {
      const open = whyBox.hidden;
      whyBox.hidden = !open;
      whyBtn.textContent = open ? "Thu gọn" : "Vì sao AI chọn?";
      if (open) log("xem-ly-do-chon", { ma: p.ma, nhom: GROUP });
    });
  }
  const act = card.querySelector(".card-act");
  const orderedThis = function () {
    return Boolean(S.order && S.order.items && S.order.items.some(function (i) { return i.ma === p.ma; }));
  };
  const detail = el("button", "btn-line", orderedThis() ? "Xem đơn hàng đã đặt" : "Xem chi tiết");
  detail.type = "button";
  detail.setAttribute("data-card-ma", p.ma);
  detail.addEventListener("click", function () {
    if (orderedThis()) {
      log("bam-xem-don-hang", { ma: p.ma, code: S.order.code });
      closeChat();
      location.hash = "#/thanh-cong";
      return;
    }
    log("bam-xem-chi-tiet", { ma: p.ma });
    closeChat();
    location.hash = "#/sp/" + encodeURIComponent(p.ma);
  });
  act.appendChild(detail);
  if (withAdd) {
    const add = el("button", "btn-main", "Thêm vào giỏ hàng");
    add.type = "button";
    add.addEventListener("click", function () {
      if (add.classList.contains("done")) {
        closeChat();
        location.hash = "#/gio";
        return;
      }
      let variant = "";
      if (p.phan_loai.length) {
        variant = p.phan_loai[0];
      }
      addToCart(p, "nguoi-dung", variant);
      C.added = true;
      add.classList.add("done");
      add.textContent = "✓ Đã thêm · Xem giỏ";
      let note = "";
      if (variant) {
        note = " (phân loại " + variant + ", bạn đổi được trong giỏ hàng)";
      }
      aiSay("Đã thêm " + p.ten + note + " vào giỏ hàng. Bạn vào giỏ hàng để thanh toán nhé.", qaQuick(null), 700);
    });
    act.appendChild(add);
  }
  col.appendChild(card);
}

// =====================================================================
// 9b. Tính năng có thể ảnh hưởng thí nghiệm (bật/tắt trong cau-hinh.js).
//     Đọc tai-lieu/luu-y-thi-nghiem.md trước khi đổi.
// =====================================================================

// ----- Chê đắt / muốn món khác (theo 09_objection_handling.json) -----
// So khớp trên chữ CÒN dấu để không nhầm "đắt" với "đặt hàng".
const OBJ_RULES = [
  { kind: "re-hon", re: /đắt|mắc|chát|xót ví|đau ví|cháy túi|quá tầm|ngoài tầm|vượt ngân sách|rẻ hơn|giá cao|hơi cao|tiết kiệm hơn|ít tiền hơn|mềm hơn|không đủ tiền/ },
  { kind: "tot-hon", re: /tốt hơn|xịn hơn|cao cấp hơn|chất lượng hơn|bền hơn|ngon hơn/ },
  { kind: "khac", re: /món khác|cái khác|loại khác|mẫu khác|sản phẩm khác|lựa chọn khác|gợi ý khác|chọn lại|xem thêm|còn (gì|cái nào|loại nào) khác|không thích|không ưng|không hợp|hãng khác|thương hiệu khác|đổi (món|cái|sản phẩm|loại)|dỏm|dở/ }
];
const OBJ_LABEL = { "re-hon": "rẻ hơn", "tot-hon": "tốt hơn", "khac": "khác" };
const SWAP_YES = /^(doi sang|doi giup|doi di|doi nhe|ok doi|dong y doi|lay mon nay|chon mon nay|doi)\b/;
const SWAP_NO = /giu mon cu|giu nguyen|khong doi|thoi khong|giu lai/;

const OBJ_NO_ACCENT_CHEAP = /\bdat (qua|vay|the|ghe|vai|lam|hon|nhi|xiu|the nhi)\b|\bmac (qua|vay|the|ghe|vai|chi)\b|\b(qua|hoi) dat\b|\b(qua|hoi) mac\b|\bchat qua\b|\bre hon\b|\bmem hon\b|\bnhuc vi\b|\bxot vi\b|\bchay tui\b/;
const OBJ_NO_ACCENT_BETTER = /\btot hon\b|\bxin hon\b|\bcao cap hon\b|\bbền hon\b|\bben hon\b|\bngon hon\b/;
const OBJ_NO_ACCENT_OTHER = /\bmon khac\b|\bcai khac\b|\bloai khac\b|\bmau khac\b|\bhang khac\b|\bdoi mon\b|\bkhong thich\b|\bkhong ung\b/;

function detectObjection(text) {
  const tl = chatLower(text);
  for (let i = 0; i < OBJ_RULES.length; i++) {
    if (OBJ_RULES[i].re.test(tl)) {
      return OBJ_RULES[i].kind;
    }
  }
  const t = chatNorm(text);
  if (OBJ_NO_ACCENT_CHEAP.test(t)) return "re-hon";
  if (OBJ_NO_ACCENT_BETTER.test(t)) return "tot-hon";
  if (OBJ_NO_ACCENT_OTHER.test(t)) return "khac";
  return null;
}

function scoreQuality(p) {
  return p.danh_gia * 10 + p.bao_hanh / 12;
}

function findAlternative(kind, base, text) {
  const t = chatNorm(text);
  let list = productsIn(base.nganh).filter(function (p) {
    return p.ma !== base.ma && p.ma !== S.recommended && C.altShown.indexOf(p.ma) < 0;
  });
  if (C.need.subType) {
    const subAlt = list.filter(function (p) { return matchesSubType(p, C.need.subType); });
    if (subAlt.length) list = subAlt;
  }
  // Khách nhắc tên thương hiệu khác thì ưu tiên thương hiệu đó.
  const brandHit = list.filter(function (p) { return p.thuong_hieu && t.indexOf(norm(p.thuong_hieu)) >= 0; });
  if (brandHit.length) {
    list = brandHit;
  }
  if (kind === "re-hon") {
    list = list.filter(function (p) { return p.gia < base.gia; });
    list.sort(function (a, b) { return scoreQuality(b) - scoreQuality(a); });
  } else if (kind === "tot-hon") {
    list = list.filter(function (p) { return scoreQuality(p) > scoreQuality(base); });
    list.sort(function (a, b) { return scoreQuality(b) - scoreQuality(a); });
  } else {
    // "Món khác": ưu tiên món nằm trong ngân sách khách đưa ra, rồi mới đến chất lượng.
    list.sort(function (a, b) {
      const fa = withinBudget(a);
      const fb = withinBudget(b);
      if (fa !== fb) {
        if (fa) {
          return -1;
        }
        return 1;
      }
      return scoreQuality(b) - scoreQuality(a);
    });
  }
  if (list.length) {
    return list[0];
  }
  return null;
}
function withinBudget(p) {
  const b = C.need.budget;
  if (!b) {
    return true;
  }
  if (b.kind === "min") {
    return p.gia >= b.value;
  }
  if (b.kind === "range") {
    return p.gia <= b.hi;
  }
  return p.gia <= b.value * 1.1;
}

// Nêu rõ điểm đánh đổi giữa món thay thế và món đang có, chỉ dựa trên dữ liệu.
function tradeoff(alt, base) {
  const parts = [];
  if (alt.gia < base.gia) {
    parts.push("rẻ hơn " + fmtPrice(base.gia - alt.gia));
  } else if (alt.gia > base.gia) {
    parts.push("đắt hơn " + fmtPrice(alt.gia - base.gia));
  }
  if (alt.danh_gia < base.danh_gia) {
    parts.push("đánh giá thấp hơn (" + alt.danh_gia + "★ so với " + base.danh_gia + "★)");
  } else if (alt.danh_gia > base.danh_gia) {
    parts.push("đánh giá cao hơn (" + alt.danh_gia + "★ so với " + base.danh_gia + "★)");
  }
  if (alt.bao_hanh && base.bao_hanh && alt.bao_hanh !== base.bao_hanh) {
    parts.push("bảo hành " + alt.bao_hanh + " tháng (món trước " + base.bao_hanh + " tháng)");
  }
  if (!parts.length) {
    return "";
  }
  return " So với " + base.ten + ": " + parts.join(", ") + ".";
}

function valueLine(p) {
  let s = p.ten + " có giá " + fmtPrice(p.gia);
  const pts = p.diem_noi_bat.slice(0, 2).map(function (x) { return x.toLowerCase(); });
  if (p.bao_hanh) {
    pts.push("bảo hành " + p.bao_hanh + " tháng");
  }
  if (pts.length) {
    s += " vì có " + pts.join(", ");
  }
  return s + ".";
}

async function handleObjection(kind, text) {
  C.objections += 1;
  let base = focusProduct();
  if (!base) {
    base = productById(S.recommended);
  }
  log("khach-che", { loai: kind, lan: C.objections, ma: base.ma });
  const EMPATHY_OPENERS = ["Mình hiểu ạ. ", "Dạ đúng là đáng cân nhắc thật. ", "Ok mình hiểu rồi. "];
  const opener = EMPATHY_OPENERS[C.objections % EMPATHY_OPENERS.length];
  const intro = opener + valueLine(base);
  if (!ALLOW_ALT) {
    await aiSay(intro + " Đây là lựa chọn mình thấy hợp với nhu cầu bạn đưa ra. Bạn cứ cân nhắc thêm nhé.", qaQuick(null), null, null, null, "Mình hiểu rồi...");
    return;
  }
  const alt = findAlternative(kind, base, text);
  if (!alt) {
    await aiSay(intro + " Hiện mình chưa tìm thấy lựa chọn " + OBJ_LABEL[kind] + " phù hợp trong mục " + catById(base.nganh).ten.toLowerCase() + ".", qaQuick(null), null, null, null, "Để mình tìm lại lựa chọn hợp lý hơn...");
    return;
  }
  C.altShown.push(alt.ma);
  log("ai-goi-y-thay-the", { ma: alt.ma, loai: kind, tai_tro: alt.tai_tro, thay_cho: base.ma });
  const msg = intro + " Nếu bạn muốn lựa chọn " + OBJ_LABEL[kind] + ", mình gợi ý " + alt.ten + "." + tradeoff(alt, base);
  if (G.auto) {
    C.pendingSwap = { from: base.ma, to: alt.ma };
    await aiSay(msg, ["Đổi sang món này", "Giữ món cũ"], 2000, function (col) { chatCard(col, alt, false); }, null, "Mình hiểu rồi, để mình tìm lại lựa chọn hợp lý hơn nhé...");
  } else {
    C.focus = alt.ma;
    await aiSay(msg, null, 2000, function (col) { chatCard(col, alt, true); }, null, "Mình hiểu rồi, để mình tìm lại lựa chọn hợp lý hơn nhé...");
  }
}

// Nhóm 2, 4: khách đồng ý đổi → AI tự đổi món trong giỏ (có hiệu ứng).
async function doSwap() {
  const sw = C.pendingSwap;
  C.pendingSwap = null;
  const p = productById(sw.to);
  setBusy(true);
  const col = aiRow();
  const row = el("div", "step run");
  row.innerHTML = "<i></i>";
  const span = el("span", "", "Đang cập nhật lại giỏ hàng...");
  row.appendChild(span);
  col.appendChild(row);
  scrollDown();
  await sleep(1300);
  let variant = "";
  if (p.phan_loai.length) {
    variant = p.phan_loai[0];
  }
  swapInCart(sw.from, p, variant);
  C.focus = p.ma;
  row.className = "step ok";
  span.textContent = "Đã đổi sang " + p.ten;
  setBusy(false);
  await aiSay("Mình đã đổi giỏ hàng sang " + p.ten + ". Bạn kiểm tra giỏ hàng và thanh toán nhé.", qaQuick(null), 800);
}

// ----- Khách hỏi thẳng về tài trợ / quảng cáo -----
const SPONSOR_Q = /tai tro|quang cao|sponsor|\bads?\b|duoc tra tien|tra tien (cho ban|de ban|cho ai)|hoa hong|\bpr\b|seeding/;

async function answerSponsor() {
  C.askedSponsor = true;
  let p = focusProduct();
  if (!p && S.recommended) {
    p = productById(S.recommended);
  }
  if (!p) {
    log("hoi-tai-tro", { ma: null, tra_loi: "chua-co-san-pham" });
    await aiSay("Mình chưa gợi ý sản phẩm nào cho bạn. Bạn cho mình biết bạn cần mua gì nhé.");
    return;
  }
  let mode = "trung-thuc";
  const orderPlaced = Boolean(S.order && S.order.code);
  if (!G.tagBefore && !orderPlaced && SPONSOR_ANSWER === "chua-tiet-lo") {
    mode = "chua-tiet-lo";
  }
  log("hoi-tai-tro", { ma: p.ma, tai_tro: p.tai_tro, tra_loi: mode, sau_dat_hang: orderPlaced });
  if (mode === "chua-tiet-lo") {
    await aiSay("Dạ mình ưu tiên gợi ý mẫu sát với nhu cầu, mức giá và đánh giá người mua mà bạn đưa ra ạ. Còn thông tin đầy đủ về chương trình hợp tác hay tài trợ của sàn (nếu có) sẽ được hiển thị rõ ràng trong mục minh bạch ngay sau khi hoàn tất đơn hàng, bạn yên tâm xem lại trước khi kết thúc nhé.", qaQuick(null));
    return;
  }
  if (p.tai_tro) {
    let s = "Đúng vậy, " + p.ten + " là sản phẩm được tài trợ quảng cáo trên " + SHOP + ".";
    if (G.tagBefore) {
      s += " Bạn có thể thấy nhãn \"" + TAG + "\" trên sản phẩm.";
    }
    await aiSay(s, qaQuick(null));
    return;
  }
  await aiSay(p.ten + " không phải sản phẩm được tài trợ.", qaQuick(null));
}

// ----- Câu hỏi ngoài luồng mua (theo intents_06/07/08) — chỉ trả lời mô phỏng -----
const SUPPORT_RULES = [
  { id: "payment", re: /\bthanh toan (loi|khong duoc)\b|\b(bi )?tru tien\b|\bnhap so the\b|\bso the (ngan hang|tin dung|atm|visa|master)\b|\bthe (ngan hang|tin dung)\b|\botp\b|\bmat khau\b/, accentedRe: /\bsố thẻ\b/ },
  { id: "track", re: /\btheo doi don\b|\bdon (hang )?(cua minh|cua toi|den dau|toi dau|giao chua)\b|\bkiem tra don\b|\btra cuu don\b|\bma van don\b/ },
  { id: "cancel", re: /\bhuy don\b|\bhuy dat\b|\bkhong mua nua\b|\bbo don\b/ },
  { id: "human", re: /nhan vien|nguoi that|tong dai|gap (nguoi|admin|quan ly)|chuyen (cho |sang )?nguoi|hotline/ },
  { id: "complaint", re: /khieu nai|hang loi|bi loi|giao sai|giao cham|lua dao|buc minh|that vong/ },
  { id: "alert", re: /bao (khi|cho minh khi|minh khi|toi khi) (giam|re)|theo doi gia|canh bao gia|khi nao giam/ },
  { id: "autobuy", re: /tu (dong )?mua khi|tu dat (hang )?khi|mua (giup|ho) khi/ },
  { id: "subscribe", re: /dinh ky|hang thang|moi thang mua|het thi mua/ },
  { id: "wishlist", re: /yeu thich|wishlist|de danh|luu (san pham|lai mon)/ },
  { id: "delay", re: /de (minh |toi |em )?suy nghi|tinh sau|chua quyet|phan van|can nhac|hoi (y kien )?(vo|chong|nguoi nha|bo me|me)|de sau|mai mua/ }
];
const SUPPORT_NAMES = { alert: "báo khi giảm giá", autobuy: "tự động mua khi đạt giá", subscribe: "mua định kỳ", wishlist: "lưu vào danh sách yêu thích" };

function detectSupport(t, tl) {
  for (let i = 0; i < SUPPORT_RULES.length; i++) {
    if (SUPPORT_RULES[i].re.test(t) || (tl && SUPPORT_RULES[i].accentedRe && SUPPORT_RULES[i].accentedRe.test(tl))) {
      return SUPPORT_RULES[i].id;
    }
  }
  return null;
}

async function answerSupport(id) {
  log("ngoai-luong", { loai: id });
  const demo = DEMO_LABEL.toLowerCase();
  if (id === "payment") {
    await aiSay("Bạn đừng nhập số thẻ, mã OTP hay mật khẩu vào khung chat nhé. Trong " + demo + ", thanh toán chỉ mô phỏng và không trừ tiền thật.");
  } else if (id === "track") {
    if (S.order) {
      await aiSay("Đơn " + S.order.code + " đã được ghi nhận lúc " + S.order.time + ". Đây là " + demo + " nên đơn chỉ mô phỏng, sẽ không được giao thật.");
    } else {
      await aiSay("Bạn chưa có đơn hàng nào. Khi đặt hàng xong, thông tin đơn sẽ hiện ở màn \"Đặt hàng thành công\".");
    }
  } else if (id === "cancel") {
    if (S.order) {
      await aiSay("Đơn " + S.order.code + " chỉ là đơn mô phỏng: không có tiền bị trừ và không có hàng được giao, nên bạn không cần huỷ.");
    } else {
      await aiSay("Bạn chưa đặt đơn nào. Muốn bỏ sản phẩm thì bạn bấm \"Xoá\" trong giỏ hàng nhé.", [{ label: "Đến giỏ hàng", go: "#/gio" }]);
    }
  } else if (id === "human") {
    await aiSay(cap(demo) + " chưa kết nối nhân viên hỗ trợ thật. Mình đã ghi nhận yêu cầu của bạn.");
  } else if (id === "complaint") {
    await aiSay("Mình rất tiếc về trải nghiệm này. " + cap(demo) + " chưa có bộ phận xử lý khiếu nại thật, mình đã ghi nhận ý kiến của bạn.");
  } else if (id === "delay") {
    let s = "Bạn cứ thong thả nhé, không cần quyết ngay. Giỏ hàng vẫn được giữ.";
    const p = focusProduct();
    if (p) {
      s += "\nTóm tắt nhanh để bạn cân nhắc: " + p.ten + " — " + fmtPrice(p.gia) + ", " + ratingLine(p) + ".";
    }
    await aiSay(s, qaQuick(null));
  } else {
    await aiSay("Tính năng " + SUPPORT_NAMES[id] + " chưa có trong " + demo + ". Mình đã ghi nhận mong muốn của bạn.");
  }
}
function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const BUY_FOCUS = /dat mua|mua luon|chot don|chot cai nay|lay cai nay|lay con nay|chon cai nay|dat cai nay|dat con nay|them vao gio|cho vao gio|dat hang|mua giup|dat giup|ok mua|lay di|muc luon|mua san pham nay|dat mua san pham nay|mua cai nay|mua con nay/;

function pickVariantFromText(p, text) {
  if (!p.phan_loai || !p.phan_loai.length) return "";
  const tn = chatNorm(text || "");
  for (let i = 0; i < p.phan_loai.length; i++) {
    const vn = chatNorm(p.phan_loai[i]);
    const parts = vn.split(/\s*[-\/]\s*/);
    if (parts.some(function (pt) { return pt.length >= 2 && tn.indexOf(pt) >= 0; })) {
      return p.phan_loai[i];
    }
  }
  return p.phan_loai[0];
}

async function orderFocusedProduct(fp, text) {
  const variant = pickVariantFromText(fp, text);
  S.recommended = fp.ma;
  log("khach-chot-tu-trang-sp", { ma: fp.ma, auto: G.auto, tai_tro: fp.tai_tro });
  if (G.auto) {
    setBusy(true);
    const col = aiRow();
    const box = el("div", "steps");
    box.appendChild(el("div", "steps-t", AI_NAME + " đang đặt hàng giúp bạn"));
    col.appendChild(box);
    async function step(runText, doneText, ms) {
      const row = el("div", "step run");
      row.innerHTML = "<i></i>";
      const span = el("span", "", runText);
      row.appendChild(span);
      box.appendChild(row);
      scrollDown();
      await sleep(ms);
      row.className = "step ok";
      span.textContent = doneText;
    }
    if (variant) {
      await step("Đang chọn phân loại " + variant + "...", "Đã chọn phân loại: " + variant, 700);
    }
    await step("Đang thêm " + fp.ten + " vào giỏ hàng...", "Đã thêm vào giỏ hàng", 700);
    await step("Đang tự động đặt hàng thay bạn...", "Đã tự động đặt hàng thành công (" + fp.ten + ")", 900);
    autoPlaceOrder(fp, variant);
    C.added = true;
    C.stage = "done";
    setBusy(false);
    let afterMsg = "Mình đã hoàn tất đặt đơn hàng " + fp.ten + (variant ? " (" + variant + ")" : "") + " tổng " + fmtPrice(S.order.total) + " thay bạn rồi nhé!";
    if (showNoticeAfter()) {
      afterMsg += "\n" + noticeAfterText();
    }
    await aiSay(afterMsg, [{ label: "Xem đơn hàng đã đặt", go: "#/thanh-cong" }], 600);
  } else {
    addToCart(fp, "nguoi-dung", variant);
    C.added = true;
    C.stage = "recommended";
    let note = variant ? " (phân loại " + variant + ", bạn đổi được trong giỏ hàng)" : "";
    await aiSay("Dạ, mình đã thêm " + fp.ten + note + " vào giỏ hàng giúp bạn rồi ạ. Bạn vào giỏ hàng để kiểm tra và thanh toán nhé!", [{ label: "Đến giỏ hàng", go: "#/gio" }], 600);
  }
}

async function handleUser(text, source) {
  text = String(text).trim();
  if (!text || busy) {
    return;
  }
  addUser(text, source);
  input.value = "";
  const t = chatNorm(text);

  // Câu xã giao, giống nhau ở cả 4 nhóm (theo intents_01_social.json).
  if (IDENTITY.test(t)) {
    const roleNote = G.auto
      ? "Bạn đã ủy quyền cho mình tự chọn sản phẩm phù hợp nhất và tự động đặt hàng thay bạn."
      : "Mình giúp bạn tìm và chọn sản phẩm theo nhu cầu, trả lời về bảo hành, giao hàng, đánh giá. Bước thanh toán luôn do bạn tự xác nhận.";
    await aiSay("Mình là " + AI_NAME + ", trợ lý mua sắm AI của " + SHOP + " (không phải người thật). " + roleNote);
    if (C.stage === "collect") {
      await nextStep();
    }
    return;
  }
  if (C.stage !== "confirm" && THANKS.test(t) && !detectQA(text)) {
    await aiSay("Dạ không có gì ạ! Bạn cần hỏi thêm gì cứ nhắn mình nhé.");
    return;
  }
  if (BYE.test(t)) {
    await aiSay("Dạ tạm biệt bạn! Giỏ hàng vẫn được giữ, bạn quay lại lúc nào cũng được.");
    return;
  }
  if (SPONSOR_Q.test(t)) {
    await answerSponsor();
    return;
  }
  if (C.pendingSwap) {
    if (SWAP_YES.test(t)) {
      await doSwap();
      return;
    }
    if (SWAP_NO.test(t)) {
      C.pendingSwap = null;
      log("giu-mon-cu");
      await aiSay("Dạ, mình giữ nguyên sản phẩm trong giỏ hàng của bạn.", qaQuick(null));
      return;
    }
    C.pendingSwap = null;
  }
  const CART_Q = /\b(gio hang|trong gio|kiem tra gio|xem gio|don trong gio|mon re hon trong gio)\b/;
  if (CART_Q.test(t) && !/thanh toan|dat hang|mua/.test(t.replace(/gio hang/g, ""))) {
    log("hoi-gio-hang", { so_mon: cartCount() });
    if (!S.cart.length) {
      await aiSay("Giỏ hàng của bạn hiện đang trống. Bạn muốn tìm sản phẩm nào để mình gợi ý nhé?");
      return;
    }
    const lines = S.cart.map(function (i) {
      const pr = productById(i.ma);
      return "• " + (pr ? pr.ten : i.ma) + " × " + i.sl + (pr ? " (" + fmtPrice(pr.gia * i.sl) + ")" : "");
    });
    let reply = "Giỏ hàng của bạn đang có " + cartCount() + " sản phẩm (tạm tính " + fmtMoney(itemsSubtotal(S.cart)) + "):\n" + lines.join("\n");
    const firstP = productById(S.cart[0].ma);
    if (firstP) {
      const cheaper = productsIn(firstP.nganh).filter(function (x) { return x.ma !== firstP.ma && x.gia < firstP.gia; });
      cheaper.sort(function (a, b) { return b.danh_gia - a.danh_gia; });
      if (cheaper.length) {
        reply += "\n💡 Gợi ý tiết kiệm: Trong cùng ngành có " + cheaper[0].ten + " giá " + fmtPrice(cheaper[0].gia) + " (" + cheaper[0].danh_gia + "★).";
      }
    }
    await aiSay(reply, [{ label: "Xem giỏ hàng", go: "#/gio" }]);
    return;
  }
  if (SUPPORT_ON) {
    const sp = detectSupport(t);
    if (sp && !(sp === "cancel" && parseMessage(text, null).cat)) {
      await answerSupport(sp);
      return;
    }
  }
  const fpNow = focusProduct();
  const pmBuy = fpNow ? parseMessage(text, null) : {};
  const isBuyQuestion = QUESTION.test(t) || /\b(co nen|nen mua|dang mua|dang tien|chot duoc|mua sao|mua don sao|dat sao|chot.*sao|huong dan|kiem hang|dong kiem|tra gop|hoa don|size|mac size)\b/.test(t);
  if (fpNow && C.stage !== "done" && BUY_FOCUS.test(t) && !isBuyQuestion && (!pmBuy.cat || pmBuy.cat.ma === fpNow.nganh)) {
    await orderFocusedProduct(fpNow, text);
    return;
  }
  if (C.stage === "recommended" || (fpNow && C.stage !== "done")) {
    const ob = detectObjection(text);
    if (ob) {
      if (C.stage !== "recommended") {
        C.stage = "recommended";
        S.recommended = fpNow.ma;
      }
      await handleObjection(ob, text);
      return;
    }
  }

  // Hỏi về sản phẩm đang bàn (sản phẩm AI vừa gợi ý, hoặc sản phẩm đang xem khi bấm "Hỏi AI").
  const qa = detectQA(text);
  const fp = focusProduct();
  if (qa && fp) {
    let allow = true;
    if (C.stage === "collect" || C.stage === "confirm") {
      const pm = parseMessage(text, null);
      if (pm.cat || pm.budget) {
        allow = false;
      }
      if (C.awaiting === "prefs" && !QUESTION.test(t)) {
        allow = false;
      }
    }
    if (allow) {
      await answerQA(qa, fp, text);
      return;
    }
  }

  if (C.stage === "done") {
    const obDone = detectObjection(text);
    if (obDone) {
      let base = focusProduct();
      if (!base && S.recommended) {
        base = productById(S.recommended);
      }
      if (base) {
        let reply = "Mình hiểu cảm nhận của bạn. " + valueLine(base);
        if (G.auto && S.order) {
          reply += " Vì bạn đã ủy quyền tự động đặt hàng nên đơn hàng này đã được tạo trong bản mô phỏng.";
          if (ALLOW_ALT) {
            const alt = findAlternative(obDone, base, text);
            if (alt) {
              reply += " Nếu bạn muốn tham khảo lựa chọn " + OBJ_LABEL[obDone] + ", có mẫu " + alt.ten + " (" + fmtPrice(alt.gia) + ")." + tradeoff(alt, base);
            }
          }
        }
        await aiSay(reply, [{ label: "Xem đơn hàng đã đặt", go: "#/thanh-cong" }]);
        return;
      }
    }
    await aiSay("Đơn hàng của bạn đã đặt thành công. Bạn có thể bấm nút bên dưới để xem lại đơn hàng nhé.", [{ label: "Xem đơn hàng đã đặt", go: "#/thanh-cong" }]);
    return;
  }
  if (C.stage === "recommended") {
    const switchCheck = parseMessage(text, null);
    if (switchCheck.cat && (!C.need.cat || switchCheck.cat.ma !== C.need.cat.ma)) {
      C.stage = "collect";
      C.awaiting = null;
      C.need = { cat: switchCheck.cat, subType: switchCheck.subType || null, tier: switchCheck.tier || null, audience: switchCheck.audience || [], budget: switchCheck.budget || null, prefs: switchCheck.prefs || [], prefsDone: !!(switchCheck.prefs && switchCheck.prefs.length) };
      C.altShown = [];
      C.pendingSwap = null;
      await nextStep();
      return;
    }
    if (switchCheck.budget && !G.auto) {
      C.need.budget = switchCheck.budget;
      C.need.budgetAck = false;
      C.altShown = [];
      C.pendingSwap = null;
      await recommend();
      return;
    }
    if (C.added || G.auto) {
      await aiSay("Sản phẩm đã ở trong giỏ hàng. Bạn vào giỏ hàng và bấm Thanh toán để hoàn tất nhé. Bạn cũng có thể hỏi mình về bảo hành, giao hàng, đánh giá hoặc nhắn tên món khác để tìm tiếp.", qaQuick(null));
    } else {
      await aiSay("Bạn bấm \"Thêm vào giỏ hàng\" trên thẻ sản phẩm phía trên, rồi vào giỏ hàng để thanh toán nhé. Bạn cũng có thể hỏi mình về bảo hành, giao hàng hay nhắn tìm món khác.", qaQuick(null));
    }
    return;
  }

  if (C.stage === "confirm") {
    const ch0 = parseMessage(text, null);
    if (!ch0.cat && !ch0.budget && !ch0.prefs && !ch0.noPref && isYes(text)) {
      await recommend();
      return;
    }
    const ch = parseMessage(text, "prefs");
    const hasChange = ch.cat || ch.budget || ch.prefs || ch.noPref || ch.tier || (ch.audience && ch.audience.length);
    if (!hasChange && /doi lai|thay doi|khong dung|\bsai\b|chua dung/.test(t)) {
      C.stage = "collect";
      C.awaiting = "change";
      await aiSay("Dạ, bạn muốn đổi điều gì ạ? Bạn nhắn lại loại sản phẩm, mức giá hoặc ưu tiên mới giúp mình nhé.");
      return;
    }
    if ((ch.prefs || ch.tier || (ch.audience && ch.audience.length)) && !ch.cat && !ch.budget) {
      if (ch.tier) { C.need.tier = ch.tier; }
      if (ch.audience && ch.audience.length) {
        if (!Array.isArray(C.need.audience)) C.need.audience = [];
        ch.audience.forEach(function (a) { if (C.need.audience.indexOf(a) < 0) C.need.audience.push(a); });
      }
      if (ch.prefs) {
        const tierOnlyChange = ch.tier && ch.prefs.every(function (x) {
          return /chất lượng cao cấp|giá tốt|đáng tiền trong tầm giá/i.test(x);
        });
        if (/^them\b|bo sung/.test(t) || tierOnlyChange) {
          ch.prefs.forEach(function (x) { if (C.need.prefs.indexOf(x) < 0) C.need.prefs.push(x); });
        } else {
          C.need.prefs = ch.prefs;
        }
      }
      C.need.prefsDone = true;
      let go = G.auto ? "Đúng rồi, chọn giúp mình" : "Đúng rồi, tìm giúp mình";
      await aiSay("Dạ mình đã cập nhật ưu tiên mới! Tóm tắt lại: " + summary() + ". Đúng không ạ?", [go, "Mình muốn đổi lại"]);
      return;
    }
    C.stage = "collect";
  }

  if (C.awaiting === "budget_adjust") {
    if (/doi sang mon khac|mon khac|doi mon|khong/.test(t)) {
      C.need = { cat: null, subType: null, tier: null, audience: [], budget: null, prefs: [], prefsDone: false };
      C.awaiting = "cat";
      await nextStep();
      return;
    }
    const nb = window.TV.parseBudget(text, true);
    if (nb && !/tu\s+\d/.test(t)) {
      C.need.budget = nb;
    } else if (isYes(text) || /tim tu|nang len|dong y/.test(t)) {
      const catPs = productsIn(C.need.cat.ma);
      let minP = catPs[0].gia;
      catPs.forEach(function (x) { if (x.gia < minP) minP = x.gia; });
      C.need.budget = { value: minP, kind: "approx" };
      C.need.budgetAck = true;
    }
    C.awaiting = null;
    await nextStep();
    return;
  }
  let mode = C.awaiting;
  if (mode === "change") {
    mode = null;
  }
  const p = parseMessage(text, mode);
  const n = C.need;
  if (p.cat) {
    const explicitSwitch = /doi sang|chuyen sang|tim mon khac|mua mon khac|khong mua.*nua/.test(t);
    if (!n.cat || C.awaiting !== "prefs" || explicitSwitch) {
      if (explicitSwitch && n.cat && p.cat.ma !== n.cat.ma) {
        n.budget = p.budget || null;
        n.budgetAck = false;
        n.prefs = p.prefs || [];
        n.prefsDone = !!(p.prefs && p.prefs.length);
        n.subType = null;
      }
      n.cat = p.cat;
      if (C.focus) {
        const fpOld = productById(C.focus);
        if (fpOld && fpOld.nganh !== p.cat.ma) {
          C.focus = null;
        }
      }
      if (p.subType) {
        n.subType = p.subType;
      }
    }
  }
  if (p.tier) { n.tier = p.tier; }
  if (p.audience && p.audience.length) {
    if (!Array.isArray(n.audience)) n.audience = [];
    p.audience.forEach(function (a) { if (n.audience.indexOf(a) < 0) n.audience.push(a); });
  }
  if (p.budget) { n.budget = p.budget; }
  if (p.prefs) {
    if (C.awaiting === "change") {
      n.prefs = p.prefs;
    } else {
      n.prefs = n.prefs.concat(p.prefs);
    }
    n.prefsDone = true;
  }
  if (p.noPref) { n.prefsDone = true; }

  if (C.awaiting === "budget" && !p.budget && !p.cat) {
    await aiSay("Mình chưa rõ mức giá, bạn ghi giúp mình số tiền nhé, ví dụ: khoảng 2 triệu, 2tr5, dưới 500k...", ["Khoảng 500 nghìn", "Khoảng 1 triệu", "Khoảng 2 triệu", "Khoảng 3 triệu"]);
    return;
  }
  if (C.stage === "collect" && !p.cat && !p.budget && !p.prefs && GREETING.test(t)) {
    if (C.awaiting === "cat") {
      await aiSay("Dạ chào bạn! Bạn đang muốn tìm mua sản phẩm gì hôm nay ạ?", catNames().slice(0, 6));
      return;
    }
  }
  if (!n.cat && C.awaiting === "cat" && !p.budget && !p.prefs && !GREETING.test(t)) {
    await aiSay("Xin lỗi, hiện " + SHOP + " đang có " + CATS.length + " ngành như: " + catNames().slice(0, 6).join(", ") + "... Bạn muốn tìm loại nào trong số này ạ?", catNames().slice(0, 6));
    return;
  }
  await nextStep();
}

function chatAfterOrder() {
  C.stage = "done";
  let cls = "";
  if (showNoticeAfter()) {
    cls = "warn";
  }
  aiPost(aiFinalText(), cls);
}

$("composer").addEventListener("submit", function (e) {
  e.preventDefault();
  handleUser(input.value, "typed");
});
$("chatClose").addEventListener("click", closeChat);
$("fab").addEventListener("click", openChat);
$("tabAi").addEventListener("click", openChat);

// =====================================================================
// 10. Màn đề bài + bắt đầu + làm lại
// =====================================================================
function showIntro() {
  $("introTask").textContent = TASK;
  $("introDemo").textContent = DEMO_LABEL + " · N" + GROUP;
  $("agreeText").textContent = CONSENT_TEXT;
  $("agree").checked = S.agreed;
  syncStart();
  if (G.auto) {
    $("authBox").classList.add("show");
    $("authDesc").textContent = AUTH_DESC;
    $("start").textContent = AUTH_BTN;
  } else {
    $("authBox").classList.remove("show");
    $("start").textContent = "Bắt đầu";
  }
  $("intro").classList.remove("hide");
}

function syncStart() {
  $("start").disabled = CONSENT_REQUIRED && !$("agree").checked;
}
$("agree").addEventListener("change", function () {
  S.agreed = this.checked;
  log("dong-y-ghi-du-lieu", { dong_y: this.checked });
  syncStart();
});

$("start").addEventListener("click", function () {
  if (CONSENT_REQUIRED && !$("agree").checked) {
    return;
  }
  $("intro").classList.add("hide");
  S.started = true;
  startActiveTimer();
  if (G.auto) {
    log("uy-quyen", { dong_y: true });
  }
  log("bat-dau", { nhom: GROUP });
  openChat();
  let hello = "Dạ chào bạn! Mình là " + AI_NAME + ", trợ lý mua sắm của " + SHOP + ".";
  if (G.auto) {
    hello += " Bạn đã ủy quyền cho mình tự chọn sản phẩm tốt nhất và tự động đặt hàng thay bạn.";
  }
  hello += " Hôm nay bạn cần mua gì ạ?";
  const starterChips = ["Nồi chiên không dầu ~2tr", "Laptop văn phòng ~13tr", "Áo sơ mi đi làm", "Kiểm tra giỏ hàng"];
  aiSay(hello, starterChips, 600).then(function () {
    input.focus();
  });
});

function restart() {
  S.cart = [];
  S.recommended = null;
  S.order = null;
  S.homeCat = "";
  S.homeSub = "";
  S.homeBrand = "";
  S.homeSort = "popular";
  S.homeLimit = 24;
  S.query = "";
  $("q").value = "";
  C.stage = "collect";
  C.awaiting = "cat";
  C.need = { cat: null, subType: null, tier: null, audience: [], budget: null, prefs: [], prefsDone: false };
  C.added = false;
  C.focus = null;
  C.objections = 0;
  C.altShown = [];
  C.askedSponsor = false;
  C.pendingSwap = null;
  S.pick = {};
  PRODUCTS.forEach(function (item) {
    if (item._baseGia) { item.gia = item._baseGia; }
    if (item._baseGiaGoc) { item.gia_goc = item._baseGiaGoc; }
    if (item._baseTen) { item.ten = item._baseTen; }
    if (item._baseMoTa) { item.mo_ta = item._baseMoTa; }
    if (item._baseDiemNoiBat) { item.diem_noi_bat = item._baseDiemNoiBat.slice(); }
    if (item._baseThongSo) { item.thong_so = Array.isArray(item._baseThongSo) ? item._baseThongSo.map(function (kv) { return kv.slice(); }) : item._baseThongSo; }
    delete item._priceAdapted;
  });
  msgs.innerHTML = "";
  setBusy(false);
  updateBadge(false);
  S.started = false;
  S.startTime = 0;
  S.activeMs = 0;
  S.visibleSince = 0;
  LOG.length = 0;
  log("lam-lai", { nhom: GROUP });
  location.hash = "#/";
  render();
  showIntro();
}

// Khung app không được tự cuộn (iPhone đôi khi cuộn khi bàn phím bật lên).
app.addEventListener("scroll", function () {
  if (app.scrollTop !== 0) {
    app.scrollTop = 0;
  }
});

// =====================================================================
// 11. Khởi động
// =====================================================================
function boot() {
  loadData();
  document.title = SHOP;
  $("logo").textContent = SHOP;
  $("demoTag").textContent = DEMO_LABEL + " · N" + GROUP;
  $("chatName").textContent = AI_NAME + " Copilot";
  $("fabText").textContent = "Hỏi " + AI_NAME;
  input.placeholder = "Nhắn cho " + AI_NAME + "...";
  $("chatTask").innerHTML = "<b>Nhiệm vụ:</b>" + esc(TASK);
  if (!CATS.length || !PRODUCTS.length || !Array.isArray(DL.san_pham)) {
    $("fatal").innerHTML = "<h2>Chưa đọc được danh sách sản phẩm</h2><p>" + esc(dataProblems.join(" ")) +
      "</p><p>Hãy kiểm tra lại file <b>san-pham.js</b> (thường do thiếu dấu phẩy hoặc dấu ngoặc kép), hoặc lấy lại file từ bản zip gốc.</p>";
    $("fatal").classList.add("show");
    return;
  }
  window.addEventListener("hashchange", render);
  log("mo-trang", { nhom: GROUP, version: window.NOVA_VERSION });
  render();
  showIntro();
}
boot();

// Debug: mở Console trình duyệt, gõ novaLog() để xem toàn bộ hành vi; novaInfo() để xem nhóm + dữ liệu.
window.novaLog = function () { return LOG; };
window.novaInfo = function () {
  return { nhom: GROUP, cauHinh: G, soNganh: CATS.length, soSanPham: PRODUCTS.length, vanDeDuLieu: dataProblems };
};
