"use strict";
// Hiểu tiếng Việt đời thường cho NovaAI (phiên bản 5 — từ điển V3 Pro phân tầng & mở rộng viết tắt).
// Dựa trên shopping_agent_library_v2/11_lexicon_slang_normalization.json:
//   - viết tắt, teencode (ko, dc, mik, bh, rv, km...), chữ kéo dài (đẹpppp, nhaaa)
//   - gõ không dấu
//   - tiền lóng: 2tr5, 1tr2, 2 củ, 2 chai, 500k, 2 triệu rưỡi, năm trăm nghìn
//   - khoảng giá: dưới / trên / tầm / từ ... đến ... / 1-2 triệu
// Không cần sửa file này.

window.TV = (function () {
  // Viết tắt theo TỪ, tra trên chữ thường CÓ dấu (để "hông" = không, còn "hỏng" giữ nguyên).
  const ABBR = {
    "ko": "không", "k": "không", "khg": "không", "kh": "không", "hok": "không", "hông": "không", "hem": "không",
    "khum": "không", "hum": "không", "hk": "không", "kô": "không",
    "dc": "được", "đc": "được", "dk": "được", "đk": "được", "dcc": "được",
    "mik": "mình", "mk": "mình", "mjk": "mình", "mềnh": "mình", "t": "tôi", "tui": "tôi", "tớ": "tôi",
    "b": "bạn", "bạnn": "bạn", "e": "em", "a": "anh", "c": "chị",
    "vs": "với", "ntn": "như thế nào", "j": "gì", "gj": "gì", "z": "vậy", "zậy": "vậy", "zay": "vậy", "dzậy": "vậy", "v": "vậy",
    "r": "rồi", "rùi": "rồi", "cx": "cũng", "cg": "cũng", "thui": "thôi",
    "nhiu": "nhiêu", "bnhiu": "bao nhiêu", "bnh": "bao nhiêu", "trc": "trước", "mún": "muốn", "mun": "muốn",
    "bít": "biết", "bik": "biết", "bjt": "biết", "wa": "quá", "wá": "quá", "qá": "quá", "iu": "yêu",
    "sp": "sản phẩm", "bh": "bảo hành", "bhanh": "bảo hành", "rv": "đánh giá", "review": "đánh giá", "reviews": "đánh giá",
    "km": "khuyến mãi", "kmai": "khuyến mãi", "mgg": "mã giảm giá", "fs": "freeship", "tt": "thanh toán", "ttoan": "thanh toán",
    "auth": "chính hãng", "fake": "hàng giả", "real": "hàng thật",
    "oke": "ok", "okie": "ok", "oki": "ok", "okla": "ok", "okela": "ok", "okay": "ok", "uk": "ừ", "uh": "ừ", "ừm": "ừ",
    "tks": "cảm ơn", "thx": "cảm ơn", "thanks": "cảm ơn", "thank": "cảm ơn", "cám": "cảm",
    "nge": "nghe",
    "fship": "freeship", "frship": "freeship", "sz": "size", "sl": "số lượng",
    "gh": "giỏ hàng", "đh": "đơn hàng", "ib": "nhắn tin", "ad": "trợ lý",
    "camon": "cảm ơn", "múc": "mua", "quất": "mua", "chốt": "mua", "lụm": "mua", "hốt": "mua", "rep": "hàng nhái",
    "sdt": "số điện thoại", "sđt": "số điện thoại", "ck": "chuyển khoản", "cod": "thanh toán khi nhận hàng",
    "nx": "nhận xét", "qt": "quan tâm", "bt": "bình thường", "bth": "bình thường", "bthg": "bình thường",
    "vp": "văn phòng", "sv": "sinh viên", "hs": "học sinh", "hssv": "học sinh sinh viên", "gd": "gia đình", "gđ": "gia đình",
    "mt": "máy tính", "đt": "điện thoại", "dt": "điện thoại", "dth": "điện thoại",
    "nhe": "nhé", "nhaa": "nha", "zị": "vậy", "dzị": "vậy", "zi": "vậy",
    "bn": "bao nhiêu", "mn": "mọi người", "ngta": "người ta", "trg": "trong",
    "nckd": "nồi chiên không dầu", "srm": "sữa rửa mặt", "kcn": "kem chống nắng", "mhb": "máy hút bụi",
    "mtxt": "máy tính xách tay", "bpc": "bàn phím cơ", "blt": "bluetooth", "bt": "bình thường",
    "lap": "laptop", "snk": "sneaker", "sdl": "sandal", "pkb": "pickleball", "vpb": "vợt pickleball",
    "vcl": "vợt cầu lông", "qjean": "quần jean", "qtay": "quần tây", "qshort": "quần short",
    "qdui": "quần đùi", "athun": "áo thun", "asomi": "áo sơ mi", "akhoac": "áo khoác", "alen": "áo len",
    "tdc": "túi đeo chéo", "tx": "túi xách", "đhồ": "đồng hồ", "dho": "đồng hồ", "sw": "smartwatch",
    "kda": "kem dưỡng ẩm", "da dầu": "da dầu", "dnh": "da nhạy cảm", "kd": "kiềm dầu",
    "cs": "công suất", "kt": "kích thước", "qtrong": "quan trọng", "nbr": "ngon bổ rẻ",
    "ovsz": "oversize", "fsize": "freesize", "unisex": "unisex", "cb": "combo", "hd": "hướng dẫn",
    "ny": "người yêu", "bg": "bạn gái", "btai": "bạn trai", "bme": "bố mẹ", "sn": "sinh nhật",
    "sg": "hồ chí minh", "hcm": "hồ chí minh", "hn": "hà nội",
    "fss": "freeship", "fsx": "freeship", "fls": "flash sale", "vc": "voucher",
    "ckhoan": "chuyển khoản", "tg0": "trả góp 0%", "fullbox": "nguyên hộp",
    "hin": "xịn", "okl": "ok", "cuc": "cực", "sieu": "siêu", "xai": "dùng", "xài": "dùng",
    "mắc": "đắt", "hời": "tốt", "đc": "được", "chất": "đẹp", "dthg": "dễ thương", "lzd": "sàn khác", "spet": "sàn khác",
    "cskh": "chăm sóc khách hàng", "sd": "sử dụng", "tg": "thời gian", "ng": "người",
    "nylon": "nilon", "nilong": "nilon", "polyamide": "nilon", "xịn": "cao cấp", "xịn xò": "cao cấp"
  };
  // "k" / "tr" ngay sau một con số là đơn vị tiền, không phải viết tắt.
  const MONEY_AFTER_NUMBER = { "k": true, "tr": true };

  function lower(text) {
    return String(text).normalize("NFC").toLowerCase();
  }
  function stripAccents(text) {
    return String(text).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d");
  }
  // Bỏ chữ kéo dài: "đẹppppp" → "đẹp", "nhaaa" → "nha".
  function collapse(text) {
    return text.replace(/(\p{L})\1{2,}/gu, "$1");
  }

  // Chữ thường, CÒN dấu, đã thay viết tắt.
  function expand(text) {
    const t = collapse(lower(text));
    let prevNumber = false;
    let prevWord = "";
    return t.replace(/[\p{L}\p{N}]+/gu, function (word) {
      const wasNumber = prevNumber;
      const lastWord = prevWord;
      prevNumber = /^\d+$/.test(word) || /^(trăm|tram|chục|mươi|mười)$/.test(word);
      prevWord = word;
      if (wasNumber && MONEY_AFTER_NUMBER[word]) {
        return word;
      }
      if (word === "c" && /^(vitamin|usb|type|cổng|cong|hạng|hang|nhóm|nhom|loại|loai|size)$/.test(lastWord)) {
        return word;
      }
      if (word === "bt" && /^(tai|nghe|chuột|chuot|phím|phim|loa|kết|ket|nối|noi|chuẩn|chuan)$/.test(lastWord)) {
        return "bluetooth";
      }
      if (word === "tt" && /^(nước|nuoc|dầu|dau|bông|bong|mỹ|my)$/.test(lastWord)) {
        return "tẩy trang";
      }
      if (word === "đh" && /^(mua|tìm|tim|xem|chọn|chon|đeo|deo|nam|nữ|nu|thông|thong|cơ|co)$/.test(lastWord)) {
        return "đồng hồ";
      }
      if (word === "dl" && /^(đi|di|balo|túi|tui|sấy|say|mini|gấp|gap)$/.test(lastWord)) {
        return "du lịch";
      }
      if (Object.prototype.hasOwnProperty.call(ABBR, word)) {
        return ABBR[word];
      }
      return word;
    }).replace(/\s+/g, " ").trim();
  }

  // Chữ thường, KHÔNG dấu, đã thay viết tắt — dùng để so khớp.
  function norm(text) {
    return stripAccents(expand(text));
  }

  // ----- Đọc số tiền -----
  const UNIT = { "trieu": 1000000, "tr": 1000000, "m": 1000000, "cu": 1000000, "chai": 1000000, "xi": 100000, "lit": 100000, "loet": 100000, "k": 1000, "nghin": 1000, "ngan": 1000, "ng": 1000 };
  const WORD_NUM = { "mot": 1, "hai": 2, "ba": 3, "bon": 4, "tu": 4, "nam": 5, "lam": 5, "sau": 6, "bay": 7, "tam": 8, "chin": 9, "muoi": 10 };
  const UNIT_RE = "(trieu|tr|m|cu|chai|xi|lit|loet|nghin|ngan|ng|k)";

  // Thay số viết bằng chữ ("hai triệu rưỡi", "năm trăm nghìn") thành chữ số.
  function wordsToDigits(t) {
    return t.replace(/\b(mot|hai|ba|bon|tu|nam|sau|bay|tam|chin|muoi)(?:\s+(tram))?\s+(?=(trieu|tr|cu|chai|nghin|ngan|k)\b)/g, function (m, w, tram) {
      let n = WORD_NUM[w];
      if (tram) {
        n = n * 100;
      }
      return n + " ";
    });
  }

  // Một số tiền tại vị trí bất kỳ: "2tr5", "1,5 triệu", "2 củ rưỡi", "500k", "2.000.000".
  const AMOUNT_RE = new RegExp("(\\d+(?:[.,]\\d+)?)\\s*" + UNIT_RE + "(\\d{1,3})?(\\s+ruoi|\\s+nua)?(?![a-z])", "g");

  function amountOf(numStr, unit, tail, half) {
    const u = UNIT[unit];
    let v = parseFloat(numStr.replace(",", "."));
    if (tail && u === 1000000) {
      // 2tr5 = 2,5 triệu ; 1tr25 = 1,25 triệu
      v = v + parseFloat("0." + tail);
    }
    if (half) {
      v = v + 0.5;
    }
    return Math.round(v * u);
  }

  // Trả về {value, kind: "approx"|"max"|"min"|"range", lo, hi} hoặc null.
  function parseBudget(text, allowBareNumber) {
    // Tránh nhầm "2 ngăn" (nồi chiên 2 ngăn) thành "2 ngàn" (2.000đ) sau khi bỏ dấu
    const safeText = expand(text)
      .replace(/\b\d+\s*ngăn\b/gi, " ")
      .replace(/\b(\d+)\s+(củ|chai|triệu)\s+(\d)\b(?!\d)/gi, "$1tr$3");
    let t = wordsToDigits(stripAccents(safeText));
    t = t.replace(/(\d)\s*-\s*(\d)/g, "$1 den $2");
    const found = [];
    let m;
    AMOUNT_RE.lastIndex = 0;
    while ((m = AMOUNT_RE.exec(t)) !== null) {
      found.push({ value: amountOf(m[1], m[2], m[3], m[4]), index: m.index, end: m.index + m[0].length });
    }
    // Số viết đủ: 2.000.000 / 2000000
    if (!found.length) {
      const full = t.match(/\b(\d{1,3}(?:[.,]\d{3}){1,})\b/) || t.match(/\b(\d{5,9})\b/);
      if (full) {
        const v = parseInt(full[1].replace(/[.,]/g, ""), 10);
        if (v >= 10000) {
          found.push({ value: v, index: full.index, end: full.index + full[0].length });
        }
      }
    }
    // Khoảng "từ 1 đến 2 triệu": số đầu không có đơn vị thì lấy đơn vị của số sau.
    const range = t.match(new RegExp("(\\d+(?:[.,]\\d+)?)\\s*" + UNIT_RE + "?\\s*(?:den|toi|-)\\s*(\\d+(?:[.,]\\d+)?)\\s*" + UNIT_RE + "(\\d{1,3})?"));
    if (range) {
      let unitLo = range[2];
      if (!unitLo) {
        unitLo = range[4];
      }
      const lo = amountOf(range[1], unitLo, null, null);
      const hi = amountOf(range[3], range[4], range[5], null);
      if (lo > 0 && hi > lo) {
        return { value: hi, kind: "range", lo: lo, hi: hi };
      }
    }
    if (!found.length && allowBareNumber) {
      const bare = t.match(/^\s*(?:khoang|tam|loanh quanh|duoi|tren|toi da|it nhat)?\s*(\d+(?:[.,]\d+)?)\s*(?:do lai|tro xuong|tro len)?\s*$/);
      if (bare) {
        const num = parseFloat(bare[1].replace(",", "."));
        let val = 0;
        if (num > 0 && num < 100) {
          val = Math.round(num * 1000000);
        } else if (num >= 100 && num < 1000) {
          val = Math.round(num * 1000);
        } else if (num >= 10000) {
          val = Math.round(num);
        }
        if (val >= 10000) {
          found.push({ value: val, index: 0, end: t.length });
        }
      }
    }
    if (!found.length) {
      return null;
    }
    const plausible = found.filter(function (x) { return x.value >= 10000; });
    if (!plausible.length) {
      return null;
    }
    const first = plausible[0];
    const before = t.slice(Math.max(0, first.index - 16), first.index);
    const after = t.slice(first.end, first.end + 14);
    let kind = "approx";
    if (/(duoi|khong qua|toi da|chua toi|chua den|it hon|nho hon|<)\s*$/.test(before) || /^\s*(do lai|tro xuong|tro lai|quay dau)/.test(after)) {
      kind = "max";
    } else if (/(tren|it nhat|toi thieu|hon|>)\s*$/.test(before) || /^\s*(do len|tro len)/.test(after)) {
      kind = "min";
    }
    return { value: first.value, kind: kind, lo: null, hi: null };
  }

  return { expand: expand, norm: norm, stripAccents: stripAccents, parseBudget: parseBudget };
})();
