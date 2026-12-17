/* Pawfect BD — shared store
   One module for the bag, saved details, pet profiles, recent items and
   history. Every page loads it, so the badge and drawer always agree. */
(function () {
  "use strict";

  var C = window.CONFIG;
  var K = C.storageKeys;
  var listeners = [];

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {}
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function products() {
    return Array.isArray(window.PRODUCTS) ? window.PRODUCTS : [];
  }

  function findProduct(id) {
    var list = products();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function findVariant(product, label) {
    if (!product || !Array.isArray(product.variants) || !product.variants.length) return null;
    if (label) {
      for (var i = 0; i < product.variants.length; i++) {
        if (product.variants[i].label === label) return product.variants[i];
      }
    }
    return product.variants[0];
  }

  function money(n) {
    var value = Math.round(Number(n));
    if (!isFinite(value)) return "";
    var negative = value < 0;
    var digits = String(Math.abs(value));
    var last = digits.slice(-3);
    var rest = digits.slice(0, -3);
    if (rest) rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    return (negative ? "-" : "") + (C.currency || "৳") + (rest ? rest + "," : "") + last;
  }

  function refId() {
    var d = new Date();
    var yy = String(d.getFullYear()).slice(-2);
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var dd = String(d.getDate()).padStart(2, "0");
    var alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    var code = "";
    try {
      var bytes = new Uint8Array(4);
      (window.crypto || window.msCrypto).getRandomValues(bytes);
      for (var i = 0; i < 4; i++) code += alphabet[bytes[i] % alphabet.length];
    } catch (err) {
      for (var j = 0; j < 4; j++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    return (C.refPrefix || "PF") + "-" + yy + mm + dd + "-" + code;
  }

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function dateLabel(input) {
    var d = input instanceof Date ? input : new Date(input);
    if (isNaN(d.getTime())) return "";
    return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }

  function timeLabel(input) {
    var d = input instanceof Date ? input : new Date(input);
    if (isNaN(d.getTime())) return "";
    var h = d.getHours();
    var m = String(d.getMinutes()).padStart(2, "0");
    var suffix = h >= 12 ? "pm" : "am";
    h = h % 12;
    if (h === 0) h = 12;
    return h + ":" + m + " " + suffix;
  }

  function stamp(input) {
    return dateLabel(input) + ", " + timeLabel(input);
  }

  function waLink(message) {
    var text = String(message || "");
    if (text.length > 1800) {
      var cut = text.slice(0, 1770);
      var lines = cut.split("\n");
      lines.pop();
      text = lines.join("\n") + "\n… and more items in the bag";
    }
    return "https://wa.me/" + C.whatsappNumber + "?text=" + encodeURIComponent(text);
  }

  /* ---------------------------------------------------------------- bag --- */
  var cart = loadCart();

  function loadCart() {
    var raw = read(K.cart, []);
    var map = {};
    if (!Array.isArray(raw)) return map;
    raw.forEach(function (row) {
      if (!row || typeof row !== "object") return;
      var product = findProduct(row.id);
      var variant = findVariant(product, row.variant);
      var qty = Math.floor(Number(row.qty));
      if (!product || !variant || !isFinite(qty) || qty < 1) return;
      var key = product.id + "::" + variant.label;
      map[key] = {
        id: product.id,
        variant: variant.label,
        qty: Math.min(99, (map[key] ? map[key].qty : 0) + qty)
      };
    });
    return map;
  }

  function persistCart() {
    var rows = Object.keys(cart).map(function (key) {
      return cart[key];
    });
    write(K.cart, rows);
  }

  function keyFor(id, variantLabel) {
    var product = findProduct(id);
    var variant = findVariant(product, variantLabel);
    if (!product || !variant) return null;
    return product.id + "::" + variant.label;
  }

  function add(id, variantLabel, qty) {
    var key = keyFor(id, variantLabel);
    if (!key) return null;
    var product = findProduct(id);
    var variant = findVariant(product, variantLabel);
    var amount = Math.max(1, Math.min(99, Math.floor(Number(qty) || 1)));
    var existing = cart[key] ? cart[key].qty : 0;
    cart[key] = { id: product.id, variant: variant.label, qty: Math.min(99, existing + amount) };
    persistCart();
    notify();
    toast(product.name + " · " + variant.label + " added to bag", "success");
    return { product: product, variant: variant, qty: cart[key].qty };
  }

  function setQty(key, qty) {
    if (!cart[key]) return;
    var amount = Math.floor(Number(qty));
    if (!isFinite(amount) || amount <= 0) delete cart[key];
    else cart[key].qty = Math.min(99, amount);
    persistCart();
    notify();
  }

  function remove(key) {
    if (!cart[key]) return;
    var row = cart[key];
    var product = findProduct(row.id);
    delete cart[key];
    persistCart();
    notify();
    if (product) toast(product.name + " removed from bag", "info");
  }

  function clear() {
    cart = {};
    persistCart();
    notify();
  }

  function entries() {
    var list = [];
    Object.keys(cart).forEach(function (key) {
      var row = cart[key];
      var product = findProduct(row.id);
      var variant = findVariant(product, row.variant);
      if (!product || !variant) return;
      list.push({
        key: key,
        id: product.id,
        product: product,
        variant: variant,
        qty: row.qty,
        price: variant.price,
        line: variant.price * row.qty
      });
    });
    return list;
  }

  function count() {
    var total = 0;
    Object.keys(cart).forEach(function (key) {
      total += cart[key].qty;
    });
    return total;
  }

  function subtotal() {
    return entries().reduce(function (sum, row) {
      return sum + row.line;
    }, 0);
  }

  /* -------------------------------------------------------------- toast --- */
  function toast(message, type) {
    if (!message) return;
    var stack = document.getElementById("toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "toast-stack";
      stack.className = "toast-stack";
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    while (stack.children.length > 2) stack.removeChild(stack.firstChild);

    var el = document.createElement("div");
    var kind = type === "error" ? "error" : type === "success" ? "success" : "info";
    var icon = kind === "error" ? "alert-circle" : kind === "success" ? "check" : "info";
    el.className = "toast is-" + kind;
    el.setAttribute("role", "status");
    el.innerHTML = '<i data-lucide="' + icon + '"></i><span>' + esc(message) + "</span>";
    stack.appendChild(el);
    if (window.lucide) window.lucide.createIcons();

    requestAnimationFrame(function () {
      el.classList.add("is-show");
    });

    setTimeout(function () {
      el.classList.remove("is-show");
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 350);
    }, 3000);
  }

  /* ------------------------------------------------------------- drawer --- */
  function emptyDrawer() {
    return (
      '<div class="cart-empty">' +
        '<span class="empty-art">' +
          '<i data-lucide="shopping-bag"></i>' +
        "</span>" +
        "<h3>Your bag is empty</h3>" +
        '<p>Your pet is probably judging you right now. Let us fix that.</p>' +
        '<a href="/#products" class="btn btn-primary btn-sm" data-close-bag>Browse the shop</a>' +
      "</div>"
    );
  }

  function lineHTML(row) {
    var p = row.product;
    var img = p.images && p.images[0] ? p.images[0] : "/assets/img/fallback-pet.svg";
    return (
      '<div class="cart-line">' +
        '<img src="' + esc(img) + '" alt="' + esc(p.name) + '" width="74" height="86" loading="lazy" ' +
          'onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
        '<div class="cart-line-main">' +
          '<div class="cart-line-top">' +
            "<div>" +
              '<div class="cart-line-name">' + esc(p.name) + "</div>" +
              '<div class="cart-line-variant">' + esc(row.variant.label) + "</div>" +
            "</div>" +
            '<button type="button" class="cart-line-remove" data-remove="' + esc(row.key) + '" ' +
              'aria-label="Remove ' + esc(p.name) + '">' +
              '<i data-lucide="trash-2"></i>' +
            "</button>" +
          "</div>" +
          '<div class="cart-line-bottom">' +
            '<div class="stepper">' +
              '<button type="button" data-dec="' + esc(row.key) + '" aria-label="Decrease quantity of ' + esc(p.name) + '">' +
                '<i data-lucide="minus"></i>' +
              "</button>" +
              "<span>" + row.qty + "</span>" +
              '<button type="button" data-inc="' + esc(row.key) + '" aria-label="Increase quantity of ' + esc(p.name) + '">' +
                '<i data-lucide="plus"></i>' +
              "</button>" +
            "</div>" +
            '<span class="cart-line-price">' + money(row.line) + "</span>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function drawerFooterHTML(total, bagCount) {
    var threshold = Number(C.freeTreatFrom) || 0;
    var reached = threshold > 0 && total >= threshold;
    var remaining = Math.max(0, threshold - total);
    var pct = threshold > 0 ? Math.min(100, (total / threshold) * 100) : 100;
    var meter = "";

    if (threshold > 0 && bagCount > 0) {
      meter =
        '<div class="treat-meter">' +
          '<div class="treat-meter-top' + (reached ? " is-reached" : "") + '">' +
            '<i data-lucide="' + (reached ? "gift" : "sparkles") + '"></i>' +
            "<span>" +
              (reached
                ? "Free treat unlocked — we will pick one for your pet"
                : "Add " + money(remaining) + " more for a free treat") +
            "</span>" +
          "</div>" +
          '<div class="treat-track' + (reached ? " is-reached" : "") + '">' +
            '<div class="treat-bar" style="width:' + pct.toFixed(1) + '%"></div>' +
          "</div>" +
        "</div>";
    }

    return (
      meter +
      '<div class="subtotal-row"><span>Subtotal</span><strong>' + money(total) + "</strong></div>" +
      '<p class="drawer-note">Delivery ' + money(C.delivery.insideDhaka) + " inside Dhaka · " +
        money(C.delivery.outsideDhaka) + " outside. Cash on delivery.</p>" +
      '<a href="/checkout" class="btn btn-primary btn-block">Checkout <i data-lucide="arrow-right"></i></a>' +
      '<a href="/#products" class="btn btn-ghost btn-block" style="margin-top:.5rem" data-close-bag>Keep shopping</a>'
    );
  }

  function renderBag() {
    var itemsEl = document.getElementById("cart-items");
    if (!itemsEl) return;

    var list = entries();
    var bagCount = count();
    var total = subtotal();

    itemsEl.innerHTML = list.length ? list.map(lineHTML).join("") : emptyDrawer();

    document.querySelectorAll("[data-bag-badge]").forEach(function (el) {
      el.textContent = bagCount;
      el.classList.toggle("is-empty", bagCount === 0);
    });

    document.querySelectorAll(".bag-btn").forEach(function (btn) {
      btn.setAttribute("aria-label", bagCount ? "Open your bag, " + bagCount + (bagCount === 1 ? " item" : " items") : "Open your bag");
    });

    var titleCount = document.getElementById("bag-title-count");
    if (titleCount) titleCount.textContent = bagCount ? "(" + bagCount + ")" : "";

    var foot = document.getElementById("bag-footer");
    if (foot) {
      foot.classList.toggle("is-empty", list.length === 0);
      foot.innerHTML = drawerFooterHTML(total, bagCount);
    }

    if (window.lucide) window.lucide.createIcons();
  }

  function notify() {
    renderBag();
    listeners.forEach(function (fn) {
      try { fn(); } catch (err) {}
    });
  }

  function onChange(fn) {
    if (typeof fn === "function") listeners.push(fn);
  }

  /* --------------------------------------------------------------- pets --- */
  function pets() {
    var raw = read(K.pets, []);
    if (!Array.isArray(raw)) return [];
    var allowed = ["cats", "dogs", "birds", "fish"];
    return raw
      .filter(function (p) {
        return p && typeof p === "object" && typeof p.name === "string" && p.name.trim();
      })
      .map(function (p) {
        return {
          id: String(p.id || "pet-" + Math.random().toString(36).slice(2, 8)),
          name: String(p.name).slice(0, 40),
          type: allowed.indexOf(p.type) >= 0 ? p.type : "cats",
          breed: typeof p.breed === "string" ? p.breed.slice(0, 40) : "",
          age: typeof p.age === "string" ? p.age.slice(0, 20) : "",
          weight: typeof p.weight === "string" ? p.weight.slice(0, 20) : "",
          vaccinated: p.vaccinated === true ? true : p.vaccinated === false ? false : null
        };
      })
      .slice(0, 8);
  }

  function savePet(pet) {
    if (!pet || !String(pet.name || "").trim()) return null;
    var list = pets();
    var record = {
      id: pet.id || "pet-" + Date.now().toString(36),
      name: String(pet.name).trim().slice(0, 40),
      type: ["cats", "dogs", "birds", "fish"].indexOf(pet.type) >= 0 ? pet.type : "cats",
      breed: String(pet.breed || "").trim().slice(0, 40),
      age: String(pet.age || "").trim().slice(0, 20),
      weight: String(pet.weight || "").trim().slice(0, 20),
      vaccinated: pet.vaccinated === true ? true : pet.vaccinated === false ? false : null
    };
    var found = false;
    list = list.map(function (p) {
      if (p.id === record.id) {
        found = true;
        return record;
      }
      return p;
    });
    if (!found) list.unshift(record);
    write(K.pets, list.slice(0, 8));
    return record;
  }

  function removePet(id) {
    write(K.pets, pets().filter(function (p) { return p.id !== id; }));
  }

  function clearPets() {
    write(K.pets, []);
  }

  /* ---------------------------------------------------------- addresses --- */
  function addresses() {
    var raw = read(K.address, []);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(function (a) {
        return a && typeof a === "object" && (a.address || a.phone);
      })
      .map(function (a) {
        return {
          id: String(a.id || (String(a.phone || "") + "|" + String(a.address || "")).toLowerCase()),
          name: String(a.name || "").slice(0, 60),
          phone: String(a.phone || "").slice(0, 20),
          address: String(a.address || "").slice(0, 220),
          area: String(a.area || "").slice(0, 80),
          city: String(a.city || "").slice(0, 60),
          postcode: String(a.postcode || "").slice(0, 10),
          zone: a.zone === "outside" ? "outside" : "inside",
          note: String(a.note || "").slice(0, 200)
        };
      })
      .slice(0, 6);
  }

  function saveAddress(entry) {
    if (!entry || !entry.phone || !entry.address) return;
    var list = addresses();
    var record = {
      id: (String(entry.phone) + "|" + String(entry.address)).toLowerCase(),
      name: String(entry.name || "").slice(0, 60),
      phone: String(entry.phone || "").slice(0, 20),
      address: String(entry.address || "").slice(0, 220),
      area: String(entry.area || "").slice(0, 80),
      city: String(entry.city || "").slice(0, 60),
      postcode: String(entry.postcode || "").slice(0, 10),
      zone: entry.zone === "outside" ? "outside" : "inside",
      note: String(entry.note || "").slice(0, 200)
    };
    list = list.filter(function (a) { return a.id !== record.id; });
    list.unshift(record);
    write(K.address, list.slice(0, 6));
  }

  function removeAddress(id) {
    write(K.address, addresses().filter(function (a) { return a.id !== id; }));
  }

  function clearAddresses() {
    write(K.address, []);
  }

  /* ------------------------------------------------------------ profile --- */
  function profile() {
    var p = read(K.profile, {});
    return p && typeof p === "object" && !Array.isArray(p) ? p : {};
  }

  function saveProfile(data) {
    write(K.profile, Object.assign({}, profile(), data || {}));
  }

  function clearDetails() {
    clearAddresses();
    write(K.profile, {});
  }

  /* ------------------------------------------------------------- recent --- */
  function recent() {
    var raw = read(K.recent, []);
    if (!Array.isArray(raw)) return [];
    return raw
      .map(findProduct)
      .filter(Boolean)
      .slice(0, 8);
  }

  function addRecent(id) {
    var product = findProduct(id);
    if (!product) return;
    var ids = [id].concat(recent().map(function (p) { return p.id; }).filter(function (x) { return x !== id; }));
    write(K.recent, ids.slice(0, 8));
  }

  /* ------------------------------------------------------------ history --- */
  function history() {
    var raw = read(K.history, []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(function (h) { return h && typeof h === "object" && h.ref; }).slice(0, 20);
  }

  function addHistory(entry) {
    if (!entry || !entry.ref) return;
    var list = history();
    list.unshift({
      ref: String(entry.ref).slice(0, 30),
      type: entry.type === "care" ? "care" : "order",
      at: entry.at || new Date().toISOString(),
      summary: String(entry.summary || "").slice(0, 120),
      total: Number(entry.total) || 0,
      link: String(entry.link || "/checkout")
    });
    write(K.history, list.slice(0, 20));
  }

  function clearHistory() {
    write(K.history, []);
  }

  /* -------------------------------------------------------------- wiring --- */
  document.addEventListener("click", function (e) {
    var addBtn = e.target.closest("[data-add]");
    if (addBtn) {
      e.preventDefault();
      add(
        addBtn.getAttribute("data-add"),
        addBtn.getAttribute("data-variant") || "",
        Number(addBtn.getAttribute("data-qty") || 1)
      );
      return;
    }

    var inc = e.target.closest("[data-inc]");
    if (inc) {
      var incKey = inc.getAttribute("data-inc");
      if (cart[incKey]) setQty(incKey, cart[incKey].qty + 1);
      return;
    }

    var dec = e.target.closest("[data-dec]");
    if (dec) {
      var decKey = dec.getAttribute("data-dec");
      if (cart[decKey]) setQty(decKey, cart[decKey].qty - 1);
      return;
    }

    var rem = e.target.closest("[data-remove]");
    if (rem) {
      remove(rem.getAttribute("data-remove"));
    }
  });

  window.addEventListener("storage", function (e) {
    if (!e.key) return;
    if (e.key === K.cart) {
      cart = loadCart();
      renderBag();
    }
  });

  document.addEventListener("DOMContentLoaded", renderBag);

  window.Store = {
    esc: esc,
    money: money,
    refId: refId,
    dateLabel: dateLabel,
    timeLabel: timeLabel,
    stamp: stamp,
    waLink: waLink,
    toast: toast,
    add: add,
    setQty: setQty,
    remove: remove,
    clear: clear,
    entries: entries,
    count: count,
    subtotal: subtotal,
    renderBag: renderBag,
    onChange: onChange,
    findProduct: findProduct,
    findVariant: findVariant,
    pets: pets,
    savePet: savePet,
    removePet: removePet,
    clearPets: clearPets,
    addresses: addresses,
    saveAddress: saveAddress,
    removeAddress: removeAddress,
    clearAddresses: clearAddresses,
    profile: profile,
    saveProfile: saveProfile,
    clearDetails: clearDetails,
    recent: recent,
    addRecent: addRecent,
    history: history,
    addHistory: addHistory,
    clearHistory: clearHistory
  };
})();
