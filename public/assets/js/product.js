/* Pawfect BD — product details
   Reads ?id=..., renders the gallery, variant pricing, tabs and related
   products. Everything is driven by window.PRODUCTS. */
(function () {
  "use strict";

  if (document.body.getAttribute("data-page") !== "product") return;

  var C = window.CONFIG;
  var S = window.Store;
  var UI = window.UI;
  var esc = S.esc;

  var params = new URLSearchParams(window.location.search);
  var product = S.findProduct(params.get("id") || "");
  var content = document.getElementById("pdp-content");
  var missing = document.getElementById("pdp-missing");

  var state = {
    variant: product ? product.variants[0] : null,
    qty: 1,
    imageIndex: 0
  };

  function petLabel(key) {
    return UI.petLabel(key);
  }

  function starRow(rating) {
    var out = '<span class="stars" aria-hidden="true">';
    for (var i = 0; i < 5; i++) out += '<i data-lucide="star"></i>';
    out += "</span>";
    return out;
  }

  function money(n) {
    return S.money(n);
  }

  function setMeta() {
    if (!product) {
      document.title = "Product not found — Pawfect BD";
      return;
    }
    var description = product.name + " — " + product.subtitle + ". " + money(product.variants[0].price) + " at Pawfect BD, Banani, Dhaka.";
    document.title = product.name + " — Pawfect BD";
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", description);
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", product.name + " — Pawfect BD");
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", description);
    var ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) ogImage.setAttribute("content", product.images[0]);
  }

  function treatNote() {
    var threshold = Number(C.freeTreatFrom) || 0;
    return threshold > 0
      ? "Free treat on orders over " + S.money(threshold)
      : "Free treat with every order";
  }

  function renderCrumbs() {
    var crumbs = document.getElementById("crumbs");
    if (!crumbs) return;
    if (!product) {
      crumbs.innerHTML = '<a href="/">Home</a><i data-lucide="chevron-right"></i><span>Product not found</span>';
      return;
    }
    crumbs.innerHTML =
      '<a href="/">Home</a><i data-lucide="chevron-right"></i>' +
      '<a href="/#products">Shop</a><i data-lucide="chevron-right"></i>' +
      '<a href="/?pet=' + esc(product.petType[0]) + '#products">' + esc(petLabel(product.petType[0])) + "</a>" +
      '<i data-lucide="chevron-right"></i><span aria-current="page">' + esc(product.name) + "</span>";
  }

  function renderMissing() {
    if (!missing) return;
    missing.innerHTML =
      '<span class="empty-art"><i data-lucide="paw-print"></i></span>' +
      '<h1 class="display-3">That toy ran off</h1>' +
      '<p class="lede" style="max-width:42ch;font-size:.92rem">We could not find this product. It may have been renamed or sold out — the rest of the shop is still here.</p>' +
      '<div class="flex flex-wrap gap-2 justify-center" style="margin-top:.6rem">' +
        '<a class="btn btn-primary" href="/#products">Back to the shop</a>' +
        '<a class="btn btn-ghost" data-wa="Hi Pawfect BD, I am looking for a product I could not find on the site.">Ask on WhatsApp</a>' +
      "</div>";
    missing.hidden = false;
    content.hidden = true;
    UI.hydrate(missing);
  }

  function variantButtons() {
    return product.variants.map(function (v) {
      var active = v.label === state.variant.label;
      return (
        '<button type="button" class="variant-btn" data-pick-variant="' + esc(v.label) + '" aria-pressed="' + (active ? "true" : "false") + '">' +
          esc(v.label) + ' <span style="color:var(--muted);font-weight:700;font-size:.72rem">' + money(v.price) + "</span>" +
        "</button>"
      );
    }).join("");
  }

  function specsHTML() {
    if (!product.specs || !product.specs.length) return "";
    return '<dl class="spec-list">' + product.specs.map(function (row) {
      return "<div><dt>" + esc(row[0]) + "</dt><dd>" + esc(row[1]) + "</dd></div>";
    }).join("") + "</dl>";
  }

  function whatsappMessage() {
    var v = state.variant;
    return (
      "🐾 PRODUCT ORDER REQUEST — Ref: " + S.refId() + "\n" +
      "👤 " + "Pawfect BD shop" + "\n" +
      "🛒 " + product.name + " (" + v.label + ") [ID: " + product.id + "] × " + state.qty + " = " + money(v.price * state.qty) + "\n" +
      "🔗 product.html?id=" + product.id + "\n\n" +
      "Please confirm availability and the delivery charge. I will share my address here."
    );
  }

  function renderGallery() {
    var thumbs = product.images.map(function (src, i) {
      return (
        '<button type="button" class="thumb-btn" data-thumb="' + i + '" aria-pressed="' + (i === 0 ? "true" : "false") + '" aria-label="Show image ' + (i + 1) + ' of ' + product.name + '">' +
          '<img class="fade-img" src="' + esc(src) + '" alt="" width="200" height="200" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
        "</button>"
      );
    }).join("");

    return (
      '<div class="pdp-gallery">' +
        '<div class="gallery-main" id="gallery-main" role="button" tabindex="0" aria-label="Open ' + esc(product.name) + ' images full screen">' +
          (product.badge ? '<span class="badge">' + esc(product.badge) + "</span>" : "") +
          '<img class="fade-img" id="gallery-image" src="' + esc(product.images[0]) + '" alt="' + esc(product.name) + ', ' + esc(product.subtitle) + '" width="1000" height="1000" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
          '<div class="zoom-lens" id="zoom-lens" aria-hidden="true"></div>' +
          '<span class="gallery-zoom-hint"><i data-lucide="maximize-2"></i> Hover to zoom · click for full screen</span>' +
        "</div>" +
        '<div class="gallery-thumbs" id="gallery-thumbs" role="group" aria-label="Product images">' + thumbs + "</div>" +
      "</div>"
    );
  }

  function renderInfo() {
    var v = state.variant;
    var pets = product.petType.map(function (p) {
      return '<span class="tag">' + esc(petLabel(p)) + "</span>";
    }).join("");
    var guideLabel = product.category === "food" ? "Feeding guide" : "How to use";

    return (
      '<div class="pdp-info">' +
        '<div class="flex flex-wrap items-center gap-2">' + pets +
          '<span class="tag tag-sun">' + esc(product.lifeStage) + "</span>" +
        "</div>" +
        '<h1 class="display-2 pdp-title" style="margin-top:.75rem">' + esc(product.name) + "</h1>" +
        '<p style="color:var(--muted);font-size:.9rem;margin-top:.35rem">' + esc(product.subtitle) + "</p>" +
        '<div class="flex items-center gap-2" style="margin-top:.7rem">' + starRow(product.rating) +
          '<span style="font-size:.78rem;font-weight:800">' + product.rating.toFixed(1) + "</span>" +
          '<span style="font-size:.74rem;color:var(--muted)">' + product.reviews + " verified reviews</span>" +
        "</div>" +
        '<div class="pdp-price-row">' +
          '<span class="pdp-price" id="pdp-price">' + money(v.price) + "</span>" +
          '<span class="pdp-price-note" id="pdp-price-note">' + esc(v.label) + " · in stock</span>" +
        "</div>" +
        '<p style="margin-top:.9rem;color:var(--muted);font-size:.9rem;line-height:1.7;max-width:60ch">' + esc(product.description) + "</p>" +
        '<div style="margin-top:1.2rem">' +
          '<span class="label-x">Choose a size</span>' +
          '<div class="variant-row" id="variant-row">' + variantButtons() + "</div>" +
        "</div>" +
        '<div style="margin-top:1.2rem">' +
          '<span class="label-x">Quantity</span>' +
          '<div class="qty-row">' +
            '<div class="qty-box">' +
              '<button type="button" id="qty-dec" aria-label="Decrease quantity"><i data-lucide="minus"></i></button>' +
              '<span id="qty-value">' + state.qty + "</span>" +
              '<button type="button" id="qty-inc" aria-label="Increase quantity"><i data-lucide="plus"></i></button>' +
            "</div>" +
            '<span style="font-size:.74rem;color:var(--muted)" data-free-treat-note></span>' +
          "</div>" +
        "</div>" +
        '<div class="pdp-buy">' +
          '<button type="button" class="btn btn-primary" id="pdp-add" data-add="' + esc(product.id) + '" data-variant="' + esc(v.label) + '" data-qty="' + state.qty + '">' +
            '<i data-lucide="shopping-bag"></i> Add to bag' +
          "</button>" +
          '<a class="btn btn-wa" id="pdp-wa" href="' + S.waLink(whatsappMessage()) + '" target="_blank" rel="noopener">' +
            '<i data-lucide="message-circle"></i> Order on WhatsApp' +
          "</a>" +
        "</div>" +
        '<p style="margin-top:.6rem;font-size:.7rem;color:var(--muted);text-align:center">Nothing is charged here. Availability and delivery are confirmed on WhatsApp.</p>' +
        '<div class="pdp-trust">' +
          '<div><i data-lucide="truck"></i><span>Delivery ' + money(C.delivery.insideDhaka) + " inside Dhaka (" + esc(C.deliveryEstimate.inside.toLowerCase()) + "), " + money(C.delivery.outsideDhaka) + " outside (" + esc(C.deliveryEstimate.outside) + ").</span></div>" +
          '<div><i data-lucide="banknote"></i><span>Cash on delivery. Also bKash or Nagad when you collect at the shop.</span></div>' +
          '<div><i data-lucide="refresh-cw"></i><span>Unopened items can be exchanged within 7 days. Food and grooming items are final sale once opened.</span></div>' +
          '<div><i data-lucide="message-circle"></i><span>Questions? <a class="underline" data-wa="Hi Pawfect BD, I have a question about ' + esc(product.name) + '.">Message the shop</a> — we reply during opening hours.</span></div>' +
        "</div>" +
        '<div class="tabs" role="tablist" aria-label="Product information">' +
          '<button type="button" class="tab-btn" role="tab" id="tab-guide-btn" aria-selected="true" aria-controls="tab-guide">' + guideLabel + "</button>" +
          '<button type="button" class="tab-btn" role="tab" id="tab-specs-btn" aria-selected="false" aria-controls="tab-specs">Details &amp; specs</button>' +
          '<button type="button" class="tab-btn" role="tab" id="tab-delivery-btn" aria-selected="false" aria-controls="tab-delivery">Delivery &amp; returns</button>' +
        "</div>" +
        '<div class="tab-panel" role="tabpanel" id="tab-guide" aria-labelledby="tab-guide-btn">' +
          "<p>" + esc(product.guide) + "</p>" +
          '<ul style="margin-top:.6rem;display:grid;gap:.35rem;list-style:disc;padding-left:1.1rem;font-size:.84rem">' +
            (product.features || []).map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") +
          "</ul>" +
        "</div>" +
        '<div class="tab-panel" role="tabpanel" id="tab-specs" aria-labelledby="tab-specs-btn" hidden>' +
          '<p>' + esc(product.description) + "</p>" + specsHTML() +
        "</div>" +
        '<div class="tab-panel" role="tabpanel" id="tab-delivery" aria-labelledby="tab-delivery-btn" hidden>' +
          "<p>Orders inside Dhaka usually arrive the next day; outside Dhaka takes 2–4 working days by courier. Delivery is " + money(C.delivery.insideDhaka) + " inside Dhaka and " + money(C.delivery.outsideDhaka) + " outside, paid in cash on delivery.</p>" +
          "<p>Unopened food, litter and accessories can be exchanged within 7 days. Opened food and grooming items cannot be returned. If something arrives damaged, send a photo on WhatsApp and we will replace it.</p>" +
          '<p><a class="link-arrow" href="/policy#delivery">Read the full delivery and booking policy <i data-lucide="arrow-right"></i></a></p>' +
        "</div>" +
      "</div>"
    );
  }

  function render() {
    if (!product) {
      renderMissing();
      renderCrumbs();
      setMeta();
      UI.hydrate(document);
      return;
    }

    renderCrumbs();
    content.innerHTML = renderGallery() + renderInfo();
    var treatEl = content.querySelector("[data-free-treat-note]");
    if (treatEl) treatEl.textContent = treatNote();
    UI.hydrate(content);

    document.getElementById("pdp-add").addEventListener("click", function () {
      var btn = this;
      var original = btn.innerHTML;
      btn.classList.add("is-added");
      btn.innerHTML = '<i data-lucide="check"></i> Added to bag';
      setTimeout(function () {
        btn.classList.remove("is-added");
        btn.innerHTML = original;
        UI.hydrate(btn);
      }, 1600);
      syncSticky();
    });

    document.getElementById("qty-dec").addEventListener("click", function () {
      state.qty = Math.max(1, state.qty - 1);
      syncQty();
    });
    document.getElementById("qty-inc").addEventListener("click", function () {
      state.qty = Math.min(20, state.qty + 1);
      syncQty();
    });

    document.getElementById("variant-row").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-pick-variant]");
      if (!btn) return;
      var label = btn.getAttribute("data-pick-variant");
      var v = S.findVariant(product, label);
      if (!v) return;
      state.variant = v;
      Array.prototype.forEach.call(this.querySelectorAll("[data-pick-variant]"), function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      document.getElementById("pdp-price").textContent = money(v.price);
      document.getElementById("pdp-price-note").textContent = v.label + " · in stock";
      syncBuy();
    });

    document.getElementById("gallery-thumbs").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-thumb]");
      if (!btn) return;
      setImage(Number(btn.getAttribute("data-thumb")));
    });

    var main = document.getElementById("gallery-main");
    if (main) {
      main.addEventListener("click", function () { openLightbox(state.imageIndex); });
      main.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(state.imageIndex);
        }
      });
      main.addEventListener("mousemove", zoomMove);
      main.addEventListener("mouseleave", zoomLeave);
    }

    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { selectTab(btn.getAttribute("aria-controls")); });
      btn.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab-btn"));
        var i = tabs.indexOf(btn);
        var next = e.key === "ArrowRight" ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
        tabs[next].focus();
        selectTab(tabs[next].getAttribute("aria-controls"));
      });
    });

    syncBuy();
    renderRelated();
    renderRecent();
    renderSchema();
    setMeta();
    UI.hydrate(document);

    var stickyAdd = document.getElementById("sticky-add");
    if (stickyAdd) {
      stickyAdd.addEventListener("click", function () {
        var btn = this;
        var original = btn.textContent;
        btn.textContent = "Added ✓";
        btn.classList.add("is-added");
        setTimeout(function () {
          btn.textContent = original;
          btn.classList.remove("is-added");
        }, 1400);
      });
    }
  }

  function selectTab(id) {
    document.querySelectorAll(".tab-btn").forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.getAttribute("aria-controls") === id ? "true" : "false");
    });
    document.querySelectorAll(".tab-panel").forEach(function (panel) {
      panel.hidden = panel.id !== id;
    });
  }

  function syncQty() {
    var qtyEl = document.getElementById("qty-value");
    if (qtyEl) qtyEl.textContent = state.qty;
    syncBuy();
  }

  function syncBuy() {
    var add = document.getElementById("pdp-add");
    var wa = document.getElementById("pdp-wa");
    if (add) {
      add.setAttribute("data-variant", state.variant.label);
      add.setAttribute("data-qty", state.qty);
      add.setAttribute("aria-label", "Add " + product.name + ", " + state.variant.label + ", quantity " + state.qty + ", to bag");
    }
    if (wa) wa.href = S.waLink(whatsappMessage());
    syncSticky();
  }

  function syncSticky() {
    var price = document.getElementById("sticky-price");
    var label = document.getElementById("sticky-label");
    var add = document.getElementById("sticky-add");
    var wa = document.getElementById("sticky-wa");
    if (price) price.textContent = money(state.variant.price);
    if (label) label.textContent = state.variant.label;
    if (add) {
      add.setAttribute("data-add", product.id);
      add.setAttribute("data-variant", state.variant.label);
      add.setAttribute("data-qty", state.qty);
      add.setAttribute("aria-label", "Add " + product.name + ", " + state.variant.label + ", quantity " + state.qty + ", to bag");
    }
    if (wa) wa.href = S.waLink(whatsappMessage());
  }

  function setImage(index) {
    if (!product) return;
    state.imageIndex = (index + product.images.length) % product.images.length;
    var img = document.getElementById("gallery-image");
    if (img) {
      img.classList.remove("is-loaded");
      img.src = product.images[state.imageIndex];
    }
    document.querySelectorAll("[data-thumb]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", Number(btn.getAttribute("data-thumb")) === state.imageIndex ? "true" : "false");
    });
    UI.hydrate(document);
  }

  function zoomMove(e) {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var lens = document.getElementById("zoom-lens");
    var img = document.getElementById("gallery-image");
    if (!lens || !img) return;
    var rect = this.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * 100;
    var y = ((e.clientY - rect.top) / rect.height) * 100;
    lens.style.backgroundImage = 'url("' + img.src + '")';
    lens.style.backgroundPosition = x + "% " + y + "%";
  }

  function zoomLeave() {
    var lens = document.getElementById("zoom-lens");
    if (lens) lens.style.backgroundImage = "";
  }

  /* ---------------------------------------------------------- lightbox --- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightbox-img");
  var lbCount = document.getElementById("lightbox-count");
  var lastFocus = null;
  var touchStart = null;

  function openLightbox(index) {
    if (!product || !lightbox) return;
    lastFocus = document.activeElement;
    state.imageIndex = index;
    drawLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    var close = lightbox.querySelector(".lightbox-close");
    if (close) close.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-locked");
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  function drawLightbox() {
    if (!product || !lbImg) return;
    lbImg.src = product.images[state.imageIndex];
    lbImg.alt = product.name + " image " + (state.imageIndex + 1);
    if (lbCount) lbCount.textContent = (state.imageIndex + 1) + " / " + product.images.length;
    var main = document.getElementById("gallery-image");
    if (main) main.src = product.images[state.imageIndex];
    document.querySelectorAll("[data-thumb]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", Number(btn.getAttribute("data-thumb")) === state.imageIndex ? "true" : "false");
    });
  }

  function stepImage(delta) {
    if (!product) return;
    state.imageIndex = (state.imageIndex + delta + product.images.length) % product.images.length;
    drawLightbox();
  }

  if (lightbox) {
    lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    lightbox.querySelector("[data-lb-prev]").addEventListener("click", function () { stepImage(-1); });
    lightbox.querySelector("[data-lb-next]").addEventListener("click", function () { stepImage(1); });
    lightbox.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); stepImage(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); stepImage(-1); }
      if (e.key === "Tab") {
        var items = lightbox.querySelectorAll("button");
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    lightbox.addEventListener("pointerdown", function (e) { touchStart = e.clientX; });
    lightbox.addEventListener("pointerup", function (e) {
      if (touchStart == null) return;
      var delta = e.clientX - touchStart;
      if (Math.abs(delta) > 45) stepImage(delta > 0 ? -1 : 1);
      touchStart = null;
    });
  }

  /* ----------------------------------------------------------- related --- */
  function renderRelated() {
    var section = document.getElementById("related-section");
    var grid = document.getElementById("related-grid");
    if (!section || !grid || !product) return;
    var pool = (window.PRODUCTS || []).filter(function (p) { return p.id !== product.id; });
    var sameCategory = pool.filter(function (p) {
      return p.category === product.category && p.petType.some(function (t) { return product.petType.indexOf(t) >= 0; });
    });
    var samePet = pool.filter(function (p) {
      return p.petType.some(function (t) { return product.petType.indexOf(t) >= 0; }) && sameCategory.indexOf(p) < 0;
    });
    var picks = sameCategory.concat(samePet).slice(0, 4);
    if (picks.length < 4) {
      pool.forEach(function (p) {
        if (picks.length < 4 && picks.indexOf(p) < 0) picks.push(p);
      });
    }
    if (!picks.length) return;
    grid.innerHTML = picks.map(UI.productCard).join("");
    section.hidden = false;
    UI.hydrate(section);
  }

  function renderRecent() {
    var section = document.getElementById("recent-section");
    var strip = document.getElementById("recent-strip");
    if (!section || !strip || !product) return;
    var recent = S.recent().filter(function (p) { return p.id !== product.id; }).slice(0, 6);
    if (!recent.length) {
      S.addRecent(product.id);
      return;
    }
    strip.innerHTML = recent.map(function (p) {
      return (
        '<a class="recent-item" href="/product?id=' + encodeURIComponent(p.id) + '">' +
          '<img class="fade-img" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" width="44" height="44" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
          '<span>' + esc(p.name) + "<small>" + money(p.variants[0].price) + "</small></span>" +
        "</a>"
      );
    }).join("");
    section.hidden = false;
    UI.hydrate(section);
    S.addRecent(product.id);
  }

  function renderSchema() {
    var node = document.getElementById("product-schema");
    if (!node || !product) return;
    var prices = product.variants.map(function (v) { return v.price; });
    var schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": product.name,
      "image": product.images,
      "description": product.description,
      "sku": product.id,
      "category": UI.categoryLabel(product.category),
      "brand": { "@type": "Brand", "name": C.brandName },
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": "BDT",
        "lowPrice": Math.min.apply(null, prices),
        "highPrice": Math.max.apply(null, prices),
        "offerCount": product.variants.length,
        "availability": "https://schema.org/InStock"
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": product.rating,
        "reviewCount": product.reviews
      }
    };
    node.textContent = JSON.stringify(schema);
  }

  render();
})();
