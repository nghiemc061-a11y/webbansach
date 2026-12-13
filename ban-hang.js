/* ban-hang.js - thêm chức năng bán hàng cho index.html, không cần sửa code có sẵn.
   Cách dùng: đặt file này cùng thư mục với index.html, rồi thêm 1 dòng
   <script src="ban-hang.js"></script> ngay trước </body>.  */
(function () {
  // ===== GIÁ BÁN (sửa tại đây). Khóa = tên file trang sách, viết thường, không dấu =====
  var GIA = {
    "nha gia kim.html": 79000,
    "kinh van hoa.html": 45000,
    "than bi phuc to.html": 120000,
    "de men phieu luu ki.html": 55000,
    "giet con chim nhai.html": 99000
  };
  var KHOA = "gio-nhom7";

  function bo(s) {
    return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d").replace(/[_\-]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function tien(n) { return n.toLocaleString("vi-VN") + "₫"; }
  function $(id) { return document.getElementById(id); }

  var css =
    ".bh-gia{color:#a90067;font:bold 16px Arial,sans-serif;margin:8px 0 8px}" +
    ".bh-them{display:block;box-sizing:border-box;width:100%;margin-top:auto;text-align:center;background:#085749;color:#fff;border-radius:3px;padding:9px 0;font:bold 12px Arial,sans-serif;cursor:pointer;user-select:none}" +
    ".bh-them:hover{background:#00453e}" +
    ".bh-btn{background:none;border:1px solid #fff;color:#fff;font:bold 13px Arial,sans-serif;padding:8px 14px;border-radius:4px;cursor:pointer;white-space:nowrap;flex-shrink:0}" +
    ".bh-btn b{background:#a90067;border-radius:10px;padding:1px 8px;margin-left:6px}" +
    ".bh-lop{display:none;position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:900}.bh-lop.mo{display:block}" +
    ".bh-ngan{position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);background:#fff;z-index:1000;transform:translateX(100%);transition:transform .25s;display:flex;flex-direction:column;font-family:Arial,sans-serif}" +
    ".bh-ngan.mo{transform:none}" +
    ".bh-dau{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;background:#162a42;color:#fff}" +
    ".bh-dau h2{margin:0;font-size:18px}.bh-x{background:none;border:0;color:#fff;font-size:24px;cursor:pointer}" +
    ".bh-than{flex:1;overflow:auto;padding:14px 18px}" +
    ".bh-chan{border-top:1px solid #ddd;padding:14px 18px}" +
    ".bh-tong{display:flex;justify-content:space-between;font-weight:bold;margin-bottom:10px}" +
    ".bh-lon{width:100%;background:#a90067;color:#fff;border:0;border-radius:3px;padding:12px;font:bold 14px Arial,sans-serif;cursor:pointer}.bh-lon:hover{background:#8c0055}" +
    ".bh-dong{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid #eee}" +
    ".bh-dong img{width:54px;height:80px;object-fit:cover;border:1px solid #ccc}" +
    ".bh-ten{font-weight:bold;color:#16304a}" +
    ".bh-sl{display:flex;align-items:center;gap:8px;margin-top:6px}" +
    ".bh-sl button{width:26px;height:26px;border:1px solid #ccc;background:#fff;border-radius:3px;cursor:pointer}" +
    ".bh-sl .bh-xoa{width:auto;padding:0 8px;border:0;color:#a90067}" +
    ".bh-f label{display:block;font-size:13px;font-weight:bold;color:#00453e;margin:12px 0 4px}" +
    ".bh-f input,.bh-f textarea,.bh-f select{width:100%;box-sizing:border-box;border:1px solid #ccc;border-radius:3px;padding:8px 10px;font:14px Arial,sans-serif}" +
    ".bh-loi{color:#c62828;font-size:12px;min-height:16px;margin:8px 0}" +
    ".bh-lk{background:none;border:0;color:#085749;font-size:13px;cursor:pointer;padding:0 0 6px}" +
    ".bh-trong{padding:30px 0;color:#666;text-align:center}.bh-ok{text-align:center;padding:30px 0}.bh-ok h3{color:#085749}";

  function khoiTao() {
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    // Dữ liệu sản phẩm lấy ngay từ các thẻ sách có sẵn trên trang
    var SP = {};
    var cacThe = document.querySelectorAll(".minimal-book");
    for (var i = 0; i < cacThe.length; i++) {
      (function (the) {
        var key = bo(the.getAttribute("href") || "");
        if (!GIA[key]) { return; }
        var img = the.querySelector("img");
        SP[key] = {
          ten: the.querySelector(".minimal-title").textContent.trim(),
          anh: img ? img.getAttribute("src") : "",
          gia: GIA[key]
        };
        var g = document.createElement("div");
        g.className = "bh-gia";
        g.textContent = tien(GIA[key]);
        var b = document.createElement("span");
        b.setAttribute("role", "button");
        b.tabIndex = 0;
        b.className = "bh-them";
        b.setAttribute("data-k", key);
        b.textContent = "Thêm vào giỏ";
        the.appendChild(g);
        the.appendChild(b);
      })(cacThe[i]);
    }

    // Nút giỏ hàng trên thanh đầu trang
    var thanh = document.querySelector(".amz-main-bar");
    var nutGio = document.createElement("button");
    nutGio.type = "button";
    nutGio.className = "bh-btn";
    nutGio.innerHTML = '🛒 Giỏ hàng<b id="bh-dem">0</b>';
    if (thanh) { thanh.appendChild(nutGio); } else { nutGio.style.cssText = "position:fixed;top:10px;right:10px;z-index:800;background:#162a42"; document.body.appendChild(nutGio); }

    // Ngăn kéo giỏ hàng + đặt hàng
    var kho = document.createElement("div");
    kho.innerHTML =
      '<div class="bh-lop" id="bh-lop"></div>' +
      '<aside class="bh-ngan" id="bh-ngan" aria-label="Giỏ hàng">' +
        '<div class="bh-dau"><h2 id="bh-td">Giỏ hàng</h2><button class="bh-x" id="bh-dong" aria-label="Đóng">×</button></div>' +
        '<div id="bh-vg" style="display:flex;flex-direction:column;flex:1;min-height:0">' +
          '<div class="bh-than" id="bh-ds"></div>' +
          '<div class="bh-chan" id="bh-chan"><div class="bh-tong"><span>Tạm tính</span><span id="bh-tong">0₫</span></div>' +
          '<button class="bh-lon" id="bh-dat">Đặt hàng</button></div>' +
        '</div>' +
        '<form class="bh-than bh-f" id="bh-vf" style="display:none" novalidate>' +
          '<button type="button" class="bh-lk" id="bh-quay">← Quay lại giỏ hàng</button>' +
          '<label for="bh-ten">Họ và tên</label><input id="bh-ten" autocomplete="name">' +
          '<label for="bh-sdt">Số điện thoại</label><input id="bh-sdt" inputmode="tel" autocomplete="tel">' +
          '<label for="bh-dc">Địa chỉ nhận hàng</label><textarea id="bh-dc" rows="3" autocomplete="street-address"></textarea>' +
          '<label for="bh-tt">Thanh toán</label><select id="bh-tt"><option>Thanh toán khi nhận hàng (COD)</option><option>Chuyển khoản ngân hàng</option></select>' +
          '<div class="bh-tong" style="margin-top:16px"><span>Tổng cộng</span><span id="bh-tong2"></span></div>' +
          '<div class="bh-loi" id="bh-loi"></div>' +
          '<button type="submit" class="bh-lon">Xác nhận đặt hàng</button>' +
        '</form>' +
        '<div class="bh-than" id="bh-vo" style="display:none"><div class="bh-ok"><h3>Đặt hàng thành công</h3><p id="bh-nd"></p>' +
          '<button class="bh-lon" id="bh-tiep">Tiếp tục mua sắm</button></div></div>' +
      '</aside>';
    document.body.appendChild(kho);

    // ===== Giỏ hàng =====
    var gio = [];
    try { gio = JSON.parse(localStorage.getItem(KHOA)) || []; } catch (e) { gio = []; }
    gio = gio.filter(function (m) { return SP[m.id]; });

    function dong(id) { for (var j = 0; j < gio.length; j++) { if (gio[j].id === id) { return gio[j]; } } }
    function tong() { var t = 0; gio.forEach(function (m) { t += SP[m.id].gia * m.sl; }); return t; }

    function ve() {
      var h = "", sl = 0;
      gio.forEach(function (m) {
        var s = SP[m.id]; sl += m.sl;
        h += '<div class="bh-dong"><img src="' + s.anh + '" alt=""><div><div class="bh-ten">' + s.ten + '</div><div>' + tien(s.gia) +
          '</div><div class="bh-sl"><button data-t="' + m.id + '" aria-label="Giảm">−</button><span>' + m.sl +
          '</span><button data-c="' + m.id + '" aria-label="Tăng">+</button><button class="bh-xoa" data-x="' + m.id + '">Xóa</button></div></div></div>';
      });
      $("bh-ds").innerHTML = h || '<div class="bh-trong">Giỏ hàng đang trống.</div>';
      $("bh-chan").style.display = gio.length ? "" : "none";
      $("bh-tong").textContent = tien(tong());
      $("bh-dem").textContent = sl;
      try { localStorage.setItem(KHOA, JSON.stringify(gio)); } catch (e) {}
    }
    function them(id, d) {
      var m = dong(id);
      if (!m) { if (d > 0) { gio.push({ id: id, sl: 1 }); } }
      else { m.sl += d; if (m.sl <= 0) { gio.splice(gio.indexOf(m), 1); } }
      ve();
    }
    function xem(v) {
      $("bh-vg").style.display = v === "g" ? "flex" : "none";
      $("bh-vf").style.display = v === "f" ? "block" : "none";
      $("bh-vo").style.display = v === "o" ? "block" : "none";
      $("bh-td").textContent = v === "g" ? "Giỏ hàng" : (v === "f" ? "Thông tin đặt hàng" : "Cảm ơn bạn");
    }
    function mo() { xem("g"); $("bh-lop").classList.add("mo"); $("bh-ngan").classList.add("mo"); }
    function dongNgan() { $("bh-lop").classList.remove("mo"); $("bh-ngan").classList.remove("mo"); }

    nutGio.addEventListener("click", mo);
    $("bh-dong").addEventListener("click", dongNgan);
    $("bh-lop").addEventListener("click", dongNgan);
    $("bh-tiep").addEventListener("click", dongNgan);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { dongNgan(); } });
    $("bh-ds").addEventListener("click", function (e) {
      var t = e.target;
      if (t.getAttribute("data-c")) { them(t.getAttribute("data-c"), 1); }
      else if (t.getAttribute("data-t")) { them(t.getAttribute("data-t"), -1); }
      else if (t.getAttribute("data-x")) { var m = dong(t.getAttribute("data-x")); them(m.id, -m.sl); }
    });
    $("bh-dat").addEventListener("click", function () { $("bh-tong2").textContent = tien(tong()); $("bh-loi").textContent = ""; xem("f"); });
    $("bh-quay").addEventListener("click", function () { xem("g"); });
    $("bh-vf").addEventListener("submit", function (e) {
      e.preventDefault();
      var ten = $("bh-ten").value.trim(), sdt = $("bh-sdt").value.replace(/[\s.]/g, ""), dc = $("bh-dc").value.trim();
      if (!ten || !dc) { $("bh-loi").textContent = "Vui lòng nhập đầy đủ họ tên và địa chỉ."; return; }
      if (!/^(0|\+84)\d{9}$/.test(sdt)) { $("bh-loi").textContent = "Số điện thoại chưa đúng (ví dụ 0901234567)."; return; }
      var ma = "DH" + String(Date.now()).slice(-6), t = tien(tong());
      $("bh-nd").innerHTML = "Mã đơn <b>" + ma + "</b><br>Người nhận: " + ten + "<br>Tổng thanh toán: <b>" + t + "</b><br>" + $("bh-tt").value;
      gio = []; ve(); $("bh-vf").reset(); xem("o");
    });

    // Bắt click ở cấp tài liệu (pha capture) để chắc chắn chạy trước việc chuyển trang của thẻ <a>
    document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest(".bh-them") : null;
      if (!t) { return; }
      e.preventDefault(); e.stopPropagation();
      them(t.getAttribute("data-k"), 1); mo();
    }, true);
    document.addEventListener("keydown", function (e) {
      var t = e.target && e.target.classList && e.target.classList.contains("bh-them") ? e.target : null;
      if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); them(t.getAttribute("data-k"), 1); mo(); }
    }, true);

    ve();
  }

  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", khoiTao); }
  else { khoiTao(); }
})();
