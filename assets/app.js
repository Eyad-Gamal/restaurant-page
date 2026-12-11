// غيّر الرقم ده برقم واتساب المطعم (بالصيغة الدولية من غير + ولا أصفار)
var PHONE = "201500043512";
var RESTAURANT = "مطبخ أم حسن";

var cart = {};
var AR = "٠١٢٣٤٥٦٧٨٩";
function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[d]; }); }

function waUrl(text) {
  return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text);
}

function buildMessage(isCart) {
  var keys = Object.keys(cart);
  if (!isCart || !keys.length) {
    return "السلام عليكم، عايز أطلب من " + RESTAURANT + ". ممكن أعرف المتاح النهارده؟";
  }
  var total = 0;
  var lines = keys.map(function (k) {
    var it = cart[k];
    total += it.qty * it.price;
    return "- " + it.qty + " × " + it.name + " (" + (it.qty * it.price) + " جنيه)";
  });
  var addrInput = document.getElementById("orderAddress");
  var note = addrInput ? addrInput.value.trim() : "";
  var msg = "السلام عليكم، عايز أطلب من " + RESTAURANT + ":\n" + lines.join("\n") +
    "\nالإجمالي: " + total + " جنيه";
  if (note) msg += "\nالعنوان / ملاحظة: " + note;
  else msg += "\nالعنوان: ";
  return msg;
}

function updateItem(name, price, delta) {
  if (!cart[name]) cart[name] = { name: name, price: price, qty: 0 };
  cart[name].qty += delta;
  if (cart[name].qty <= 0) delete cart[name];
  refresh();
}

function refresh() {
  var keys = Object.keys(cart), count = 0, total = 0;
  keys.forEach(function (k) {
    count += cart[k].qty;
    total += cart[k].qty * cart[k].price;
  });

  var cartbar = document.getElementById("cartbar");
  var headerBagBtn = document.getElementById("headerBagBtn");
  cartbar.hidden = count === 0;
  headerBagBtn.hidden = count === 0;
  document.getElementById("headerBagCount").textContent = ar(count);
  document.getElementById("cartCount").textContent = ar(count) + (count === 1 ? " صنف" : " أصناف");
  document.getElementById("cartTotal").textContent = ar(total) + " جنيه · مراجعة الطلب";
  document.getElementById("sheetTotal").textContent = ar(total) + " جنيه";
  document.body.classList.toggle("has-cart", count > 0);

  document.querySelectorAll(".menu li").forEach(function (li) {
    var q = cart[li.dataset.name] ? cart[li.dataset.name].qty : 0;
    li.classList.toggle("picked", q > 0);
    var minus = li.querySelector(".minus");
    var val = li.querySelector(".qty-val");
    if (minus) minus.hidden = q === 0;
    if (val) {
      val.hidden = q === 0;
      val.textContent = ar(q);
    }
  });

  renderSheet(keys);
  if (count === 0) closeModal(document.getElementById("cartModal"));
}

function renderSheet(keys) {
  var list = document.getElementById("sheetItems");
  if (!list) return;
  list.innerHTML = "";
  keys.forEach(function (k) {
    var it = cart[k];
    var li = document.createElement("li");

    var info = document.createElement("div");
    info.className = "sheet-item-info";
    var b = document.createElement("b");
    b.textContent = it.name;
    var span = document.createElement("span");
    span.textContent = ar(it.qty * it.price) + " جنيه";
    info.appendChild(b);
    info.appendChild(span);

    var ctrl = document.createElement("div");
    ctrl.className = "qty-ctrl";
    var minus = document.createElement("button");
    minus.type = "button";
    minus.className = "qty-btn";
    minus.textContent = "−";
    minus.setAttribute("aria-label", "تقليل " + it.name);
    minus.addEventListener("click", function () { updateItem(it.name, it.price, -1); });

    var val = document.createElement("span");
    val.className = "qty-val";
    val.textContent = ar(it.qty);

    var plus = document.createElement("button");
    plus.type = "button";
    plus.className = "add";
    plus.textContent = "+";
    plus.setAttribute("aria-label", "زيادة " + it.name);
    plus.addEventListener("click", function () { updateItem(it.name, it.price, 1); });

    ctrl.appendChild(minus);
    ctrl.appendChild(val);
    ctrl.appendChild(plus);
    li.appendChild(info);
    li.appendChild(ctrl);
    list.appendChild(li);
  });
}

// Menu controls
document.querySelectorAll(".menu li").forEach(function (li) {
  var name = li.dataset.name;
  var price = +li.dataset.price;
  li.querySelector(".add").addEventListener("click", function () { updateItem(name, price, 1); });
  var minus = li.querySelector(".minus");
  if (minus) minus.addEventListener("click", function () { updateItem(name, price, -1); });
});

// Category filter tabs
var menuGrid = document.querySelector(".menu-grid");
document.querySelectorAll(".filter-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var target = btn.dataset.filter;
    document.querySelectorAll(".filter-btn").forEach(function (b) {
      var active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".cat").forEach(function (cat) {
      cat.hidden = target !== "all" && cat.dataset.cat !== target;
    });
    if (menuGrid) menuGrid.classList.toggle("is-filtered", target !== "all");
  });
});

// WhatsApp links
document.querySelectorAll("[data-wa]").forEach(function (a) {
  function set() { a.href = waUrl(buildMessage(a.dataset.wa === "cart")); }
  set();
  a.addEventListener("click", set);
  a.target = "_blank";
  a.rel = "noopener";
});

// Modals
function openModal(modal) {
  if (!modal) return;
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}
function closeModal(modal) {
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

var cartModal = document.getElementById("cartModal");
document.getElementById("openCartSheet").addEventListener("click", function () { openModal(cartModal); });
document.getElementById("headerBagBtn").addEventListener("click", function () { openModal(cartModal); });
document.getElementById("clearCartBtn").addEventListener("click", function () {
  cart = {};
  refresh();
});

// Lightbox for gallery
var lightbox = document.getElementById("lightbox");
var lbImg = document.getElementById("lbImg");
var lbCap = document.getElementById("lbCap");
document.querySelectorAll(".gallery .g").forEach(function (fig) {
  fig.addEventListener("click", function () {
    var img = fig.querySelector("img");
    var cap = fig.querySelector("figcaption");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : "";
    openModal(lightbox);
  });
});

document.querySelectorAll(".modal [data-close]").forEach(function (el) {
  el.addEventListener("click", function () { closeModal(el.closest(".modal")); });
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeModal(cartModal);
    closeModal(lightbox);
  }
});

// Subtle 3D perspective tilt on gallery cards (desktop, reduced-motion safe)
if (window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  document.querySelectorAll("[data-tilt]").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = "perspective(700px) rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-4px)";
    });
    el.addEventListener("pointerleave", function () {
      el.style.transform = "";
    });
  });
}

// Live Cairo open/closed status
(function updateOpenStatus() {
  var el = document.getElementById("openStatus");
  if (!el) return;
  var now = new Date();
  var day = now.getDay(); // 5 = Friday
  var h = now.getHours();
  var openHour = day === 5 ? 14 : 12;
  var isOpen = h >= openHour && h < 24;
  el.classList.toggle("is-closed", !isOpen);
  el.innerHTML = '<i aria-hidden="true"></i> ' + (isOpen ? "مفتوح الآن للطلبات" : "بنفتح " + (day === 5 ? "٢ ظهرًا" : "١٢ ظهرًا"));
})();
