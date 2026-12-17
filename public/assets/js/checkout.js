/* Pawfect BD — checkout
   Collects the delivery address, saves it locally, then hands the finished
   order to WhatsApp. No server, no payment page. */
(function () {
  "use strict";

  if (document.body.getAttribute("data-page") !== "checkout") return;

  var C = window.CONFIG;
  var S = window.Store;
  var esc = S.esc;

  var form = document.getElementById("checkout-form");
  var main = document.getElementById("checkout-main");
  var empty = document.getElementById("checkout-empty");
  var intro = document.getElementById("checkout-intro");
  var success = document.getElementById("checkout-success");
  var errorEl = document.getElementById("checkout-error");
  var submitBtn = document.getElementById("checkout-submit");

  var fields = {
    name: document.getElementById("chk-name"),
    phone: document.getElementById("chk-phone"),
    address: document.getElementById("chk-address"),
    area: document.getElementById("chk-area"),
    district: document.getElementById("chk-district"),
    postcode: document.getElementById("chk-postcode"),
    note: document.getElementById("chk-note")
  };

  function zone() {
    var picked = document.querySelector('input[name="zone"]:checked');
    return picked ? picked.value : "inside";
  }

  function feeFor(z) {
    return z === "outside" ? C.delivery.outsideDhaka : C.delivery.insideDhaka;
  }

  function zoneLabel(z) {
    return z === "outside" ? "Outside Dhaka" : "Inside Dhaka";
  }

  function syncZones() {
    document.querySelectorAll("[data-zone-card]").forEach(function (card) {
      var input = card.querySelector('input[name="zone"]');
      card.classList.toggle("is-picked", !!(input && input.checked));
    });
    document.querySelectorAll("[data-zone-fee]").forEach(function (el) {
      el.textContent = S.money(feeFor(el.getAttribute("data-zone-fee")));
    });
  }

  function setZone(value) {
    document.querySelectorAll('input[name="zone"]').forEach(function (input) {
      input.checked = input.value === value;
    });
    syncZones();
    renderSummary();
  }

  function renderDistricts() {
    if (!fields.district) return;
    fields.district.innerHTML =
      '<option value="" disabled selected>Choose your district</option>' +
      C.districts.map(function (d) {
        return '<option value="' + esc(d) + '">' + esc(d) + "</option>";
      }).join("");
  }

  function renderSummary() {
    var items = S.entries();
    var subtotal = S.subtotal();
    var z = zone();
    var fee = feeFor(z);
    var total = subtotal + fee;

    var itemsEl = document.getElementById("summary-items");
    if (itemsEl) {
      itemsEl.innerHTML = items.map(function (row) {
        return (
          '<div class="summary-line">' +
            '<img src="' + esc(row.product.images[0]) + '" alt="' + esc(row.product.name) + '" width="48" height="54" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
            "<div>" +
              '<div class="summary-name">' + esc(row.product.name) + "</div>" +
              '<div class="summary-meta">' + esc(row.variant.label) + " · qty " + row.qty + "</div>" +
            "</div>" +
            '<span class="summary-price">' + S.money(row.line) + "</span>" +
          "</div>"
        );
      }).join("");
    }

    var subEl = document.getElementById("summary-subtotal");
    var feeEl = document.getElementById("summary-delivery");
    var feeLabel = document.getElementById("summary-delivery-label");
    var totalEl = document.getElementById("summary-total");
    if (subEl) subEl.textContent = S.money(subtotal);
    if (feeEl) feeEl.textContent = S.money(fee);
    if (feeLabel) feeLabel.textContent = "Delivery (" + zoneLabel(z) + ")";
    if (totalEl) totalEl.textContent = S.money(total);

    var emptyBag = items.length === 0;
    if (main) main.hidden = emptyBag;
    if (empty) empty.hidden = !emptyBag;
    if (submitBtn) submitBtn.disabled = emptyBag;
  }

  /* ------------------------------------------------------ saved details --- */
  function renderSaved() {
    var wrap = document.getElementById("saved-wrap");
    var grid = document.getElementById("saved-grid");
    var clear = document.getElementById("clear-saved");
    if (!wrap || !grid) return;

    var list = S.addresses();
    wrap.hidden = list.length === 0;
    if (clear) clear.hidden = list.length === 0 && !S.profile().name;

    grid.innerHTML = list.map(function (a, i) {
      var label = [a.address, a.area, a.city, a.postcode].filter(Boolean).join(", ");
      return (
        '<div class="saved-card">' +
          '<button type="button" data-use-address="' + i + '" aria-label="Use saved address for ' + esc(a.name) + '">' +
            '<span class="saved-name">' + esc(a.name) + "</span>" +
            '<span class="saved-phone">' + esc(a.phone) + "</span>" +
            '<span class="saved-address">' + esc(label) + "</span>" +
          "</button>" +
          '<button type="button" class="saved-drop" data-drop-address="' + esc(a.id) + '" aria-label="Remove saved address for ' + esc(a.name) + '">' +
            '<i data-lucide="x"></i>' +
          "</button>" +
        "</div>"
      );
    }).join("");

    if (window.lucide) window.lucide.createIcons();
  }

  function fillAddress(a) {
    if (!a) return;
    fields.name.value = a.name || "";
    fields.phone.value = a.phone || "";
    fields.address.value = a.address || "";
    fields.area.value = a.area || "";
    if (a.city) fields.district.value = a.city;
    fields.postcode.value = a.postcode || "";
    if (a.note) fields.note.value = a.note;
    setZone(a.zone === "outside" ? "outside" : "inside");
    S.toast("Address filled in", "success");
    fields.address.focus();
  }

  /* ----------------------------------------------------------- actions --- */
  document.addEventListener("click", function (e) {
    var use = e.target.closest("[data-use-address]");
    if (use) {
      fillAddress(S.addresses()[Number(use.getAttribute("data-use-address"))]);
      return;
    }
    var drop = e.target.closest("[data-drop-address]");
    if (drop) {
      S.removeAddress(drop.getAttribute("data-drop-address"));
      renderSaved();
      S.toast("Saved address removed", "info");
      return;
    }
    if (e.target.closest("#clear-saved")) {
      S.clearDetails();
      renderSaved();
      S.toast("Saved details cleared from this browser", "info");
    }
  });

  if (fields.district) {
    fields.district.addEventListener("change", function () {
      setZone(fields.district.value === "Dhaka" ? "inside" : "outside");
    });
  }

  document.querySelectorAll('input[name="zone"]').forEach(function (input) {
    input.addEventListener("change", function () {
      syncZones();
      renderSummary();
    });
  });

  /* ------------------------------------------------------------- submit -- */
  function showError(message, focus) {
    if (!errorEl) return;
    errorEl.textContent = message;
    errorEl.classList.add("is-show");
    errorEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (focus && focus.focus) focus.focus({ preventScroll: true });
  }

  function clearError() {
    if (!errorEl) return;
    errorEl.textContent = "";
    errorEl.classList.remove("is-show");
  }

  function validPhone(value) {
    var digits = String(value || "").replace(/\D/g, "");
    return /^(?:880|0)?1[3-9]\d{8}$/.test(digits);
  }

  function readForm() {
    return {
      name: fields.name.value.trim(),
      phone: fields.phone.value.trim(),
      address: fields.address.value.trim(),
      area: fields.area.value.trim(),
      district: fields.district.value,
      postcode: fields.postcode.value.trim(),
      note: fields.note.value.trim(),
      zone: zone()
    };
  }

  function buildMessage(order) {
    var lines = [];
    lines.push("🐾 NEW PET SHOP ORDER — Ref: " + order.ref);
    lines.push("👤 " + order.customer.name + " · 📞 " + order.customer.phone);
    lines.push(
      "📍 " + [order.customer.address, order.customer.area, order.customer.district, order.customer.postcode]
        .filter(Boolean).join(", ") +
      " · 🚚 " + zoneLabel(order.customer.zone) + " (" + S.money(order.fee) + ")"
    );
    lines.push("🛒 Items:");
    order.items.forEach(function (row, i) {
      lines.push(
        (i + 1) + ". " + row.name + " (" + row.variant + ") [ID: " + row.id + "] × " + row.qty + " = " + S.money(row.line)
      );
    });
    if (order.customer.note) lines.push("📝 Note: " + order.customer.note);
    lines.push(
      "Subtotal " + S.money(order.subtotal) +
      " · Delivery " + S.money(order.fee) +
      " · Total " + S.money(order.total)
    );
    lines.push("Payment: Cash on Delivery");
    lines.push("Time: " + S.stamp(order.at));
    return lines.join("\n");
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearError();

      if (!S.entries().length) {
        showError("Your bag is empty. Add something before checking out.");
        return;
      }
      if (!fields.name.value.trim() || fields.name.value.trim().length < 2) {
        showError("Please add your full name.", fields.name);
        return;
      }
      if (!validPhone(fields.phone.value)) {
        showError("Please add a valid Bangladeshi number, for example 01712 345 678.", fields.phone);
        return;
      }
      if (!fields.address.value.trim() || fields.address.value.trim().length < 6) {
        showError("Please add your delivery address — house, road and block.", fields.address);
        return;
      }
      if (!fields.area.value.trim()) {
        showError("Please add your area or thana.", fields.area);
        return;
      }
      if (!fields.district.value) {
        showError("Please choose your district.", fields.district);
        return;
      }

      var data = readForm();
      var items = S.entries();
      var subtotal = S.subtotal();
      var fee = feeFor(data.zone);
      var order = {
        ref: S.refId(),
        at: new Date(),
        customer: data,
        items: items.map(function (row) {
          return {
            id: row.product.id,
            name: row.product.name,
            variant: row.variant.label,
            qty: row.qty,
            line: row.line
          };
        }),
        subtotal: subtotal,
        fee: fee,
        total: subtotal + fee
      };

      S.saveProfile({
        name: data.name,
        phone: data.phone,
        address: data.address,
        area: data.area,
        city: data.district,
        postcode: data.postcode,
        zone: data.zone
      });
      if (document.getElementById("chk-save") && document.getElementById("chk-save").checked) {
        S.saveAddress(data);
      }
      S.addHistory({
        type: "order",
        ref: order.ref,
        at: order.at.toISOString(),
        summary: items.length + (items.length === 1 ? " item" : " items") + " · " + data.area,
        total: order.total,
        link: "/checkout"
      });

      var url = S.waLink(buildMessage(order));
      var win = null;
      try { win = window.open(url, "_blank", "noopener"); } catch (err) {}
      if (win) win.opener = null;

      var refEl = document.getElementById("success-ref");
      var waEl = document.getElementById("success-wa");
      var totalEl = document.getElementById("success-total");
      var copyEl = document.getElementById("success-copy");
      if (refEl) refEl.textContent = order.ref;
      if (waEl) waEl.href = url;
      if (totalEl) totalEl.textContent = S.money(order.total) + " · Cash on delivery";
      if (copyEl) {
        copyEl.textContent = "Press send in WhatsApp and we will confirm stock and the delivery time. Order " + order.ref + ".";
      }

      if (main) main.hidden = true;
      if (empty) empty.hidden = true;
      if (success) {
        success.classList.add("is-show");
        success.setAttribute("tabindex", "-1");
        success.focus({ preventScroll: true });
      }
      if (window.lucide) window.lucide.createIcons();
      S.clear();
      S.toast(win ? "WhatsApp opened with your order" : "Order ready — tap Open WhatsApp", "success");
    });
  }

  /* -------------------------------------------------------------- start -- */
  renderDistricts();
  var profile = S.profile();
  if (profile && profile.name) {
    Object.keys(fields).forEach(function (key) {
      if (profile[key] && fields[key]) fields[key].value = profile[key];
    });
    if (profile.city) fields.district.value = profile.city;
    setZone(profile.zone === "outside" ? "outside" : "inside");
  } else {
    setZone("inside");
  }
  syncZones();
  renderSaved();
  renderSummary();
  S.onChange(function () {
    if (success && success.classList.contains("is-show")) return;
    renderSummary();
  });
  if (window.lucide) window.lucide.createIcons();
})();
