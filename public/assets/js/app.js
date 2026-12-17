/* Pawfect BD — shared interface logic
   Chrome that every page uses (theme, menu, bag, search, toasts) plus the
   landing page shop interactions. Page-specific code lives in product.js,
   checkout.js and care.js. */
(function () {
  "use strict";

  var C = window.CONFIG;
  var S = window.Store;
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  function $(sel, scope) {
    return (scope || document).querySelector(sel);
  }

  function $$(sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  }

  function esc(value) {
    return S.esc(value);
  }

  var PET_LABEL = { cats: "Cats", dogs: "Dogs", birds: "Birds", fish: "Fish" };
  var CAT_LABEL = {
    food: "Food",
    litter: "Litter",
    toys: "Toys",
    accessories: "Accessories",
    grooming: "Grooming"
  };

  function petLabel(key) {
    return PET_LABEL[key] || "Pets";
  }

  function categoryLabel(key) {
    return CAT_LABEL[key] || "Shop";
  }

  function minPrice(product) {
    return product.variants.reduce(function (min, v) {
      return Math.min(min, v.price);
    }, Infinity);
  }

  function starRow(rating) {
    var out = '<span class="stars" aria-hidden="true">';
    for (var i = 0; i < 5; i++) out += '<i data-lucide="star"></i>';
    out += "</span>";
    return out;
  }

  function imgFallback(el) {
    el.onerror = null;
    el.src = "/assets/img/fallback-pet.svg";
  }

  /* ------------------------------------------------------------- theme --- */
  function storedTheme() {
    try {
      return localStorage.getItem(C.storageKeys.theme);
    } catch (err) {
      return null;
    }
  }

  function setTheme(dark, save, animate) {
    if (animate && !reduceMotion.matches) {
      root.classList.add("theme-fade");
      setTimeout(function () {
        root.classList.remove("theme-fade");
      }, 340);
    }
    root.classList.toggle("dark", dark);

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#171110" : "#FFF8EE");

    $$("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
    });

    if (save) {
      try {
        localStorage.setItem(C.storageKeys.theme, dark ? "dark" : "light");
      } catch (err) {}
    }
  }

  function initTheme() {
    setTheme(root.classList.contains("dark"), false, false);
    $$("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTheme(!root.classList.contains("dark"), true, true);
      });
    });

    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var followSystem = function (event) {
      if (storedTheme()) return;
      setTheme(event.matches, false, true);
    };
    if (mq.addEventListener) mq.addEventListener("change", followSystem);
    else if (mq.addListener) mq.addListener(followSystem);
  }

  window.addEventListener("storage", function (e) {
    if (e.key !== C.storageKeys.theme) return;
    setTheme(e.newValue === "dark", false, true);
  });

  /* -------------------------------------------------------- overlays ---- */
  var openStack = [];

  function focusables(el) {
    return $$(
      'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      el
    ).filter(function (node) {
      return node.offsetParent !== null || node === document.activeElement;
    });
  }

  function openOverlay(el, trigger) {
    if (!el || openStack.some(function (item) { return item.el === el; })) return;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    var entry = { el: el, trigger: trigger || document.activeElement };
    openStack.push(entry);
    document.body.classList.add("is-locked");
    var menuBtn = $("[data-open-menu]");
    if (menuBtn && el.id === "nav-overlay") menuBtn.setAttribute("aria-expanded", "true");
    setTimeout(function () {
      var target = el.querySelector("[data-autofocus]") || focusables(el)[0];
      if (target) target.focus({ preventScroll: true });
    }, 70);
  }

  function closeOverlay(el) {
    if (!el) return;
    var index = -1;
    openStack.forEach(function (item, i) {
      if (item.el === el) index = i;
    });
    if (index < 0) return;
    var entry = openStack[index];
    openStack.splice(index, 1);
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    if (!openStack.length) document.body.classList.remove("is-locked");
    var menuBtn = $("[data-open-menu]");
    if (menuBtn && el.id === "nav-overlay") menuBtn.setAttribute("aria-expanded", "false");
    if (entry.trigger && document.contains(entry.trigger)) {
      entry.trigger.focus({ preventScroll: true });
    }
  }

  function closeTopOverlay() {
    if (!openStack.length) return false;
    var entry = openStack[openStack.length - 1];
    closeOverlay(entry.el);
    return true;
  }

  document.addEventListener("click", function (e) {
    var closer = e.target.closest("[data-close-overlay]");
    if (closer) {
      var overlay = closer.closest(".overlay");
      if (overlay) closeOverlay(overlay);
      return;
    }
    var openMenu = e.target.closest("[data-open-menu]");
    if (openMenu) {
      e.preventDefault();
      openOverlay($("#nav-overlay"), openMenu);
      return;
    }
    var openBag = e.target.closest("[data-open-bag]");
    if (openBag) {
      e.preventDefault();
      openOverlay($("#bag-overlay"), openBag);
      return;
    }
    var closeBtn = e.target.closest("[data-close-menu], [data-close-bag]");
    if (closeBtn) {
      e.preventDefault();
      closeOverlay(closeBtn.closest(".overlay"));
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var lightbox = $(".lightbox.is-open");
      if (lightbox) {
        var lbClose = $(".lightbox-close");
        if (lbClose) lbClose.click();
        return;
      }
      if (closeTopOverlay()) return;
      var head = $("#site-head");
      if (head && head.classList.contains("search-open")) {
        head.classList.remove("search-open");
        var toggle = $("[data-search-toggle]");
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      }
      return;
    }

    if (e.key !== "Tab" || !openStack.length) return;
    var top = openStack[openStack.length - 1].el;
    var list = focusables(top);
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ----------------------------------------------------------- chrome ---- */
  function initChrome() {
    var head = $("#site-head");
    if (head) {
      var onScroll = function () {
        head.classList.toggle("is-scrolled", window.scrollY > 8);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    var searchToggle = $("[data-search-toggle]");
    if (searchToggle) {
      searchToggle.addEventListener("click", function () {
        var open = head.classList.toggle("search-open");
        searchToggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (open) {
          var input = $("#head-q");
          if (input) setTimeout(function () { input.focus(); }, 80);
        }
      });
    }

    var backTop = $("#back-top");
    if (backTop) {
      var syncTop = function () {
        backTop.classList.toggle("is-show", window.scrollY > 520);
      };
      syncTop();
      window.addEventListener("scroll", syncTop, { passive: true });
      backTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
      });
    }

    var bubble = $("#wa-bubble");
    if (bubble) {
      bubble.href = S.waLink(C.whatsappGreeting);
      bubble.target = "_blank";
      bubble.rel = "noopener";
      var tipped = false;
      try { tipped = localStorage.getItem(C.storageKeys.bubble) === "1"; } catch (err) {}
      if (!tipped) {
        setTimeout(function () {
          bubble.classList.add("is-tipped");
          try { localStorage.setItem(C.storageKeys.bubble, "1"); } catch (err) {}
          setTimeout(function () { bubble.classList.remove("is-tipped"); }, 6000);
        }, 4000);
      }
    }

    $$("[data-config]").forEach(function (el) {
      var key = el.getAttribute("data-config");
      if (key === "year") {
        el.textContent = new Date().getFullYear();
        return;
      }
      if (key === "brand") el.textContent = C.brandName;
      if (key === "tagline") el.textContent = C.tagline;
      if (key === "phone") {
        el.textContent = C.contact.phoneDisplay;
        if (el.tagName === "A") el.href = "tel:" + C.contact.phoneDial;
      }
      if (key === "email") {
        el.textContent = C.contact.email;
        if (el.tagName === "A") el.href = "mailto:" + C.contact.email;
      }
      if (key === "address") el.textContent = C.contact.address;
      if (key === "address-short") el.textContent = C.contact.addressShort;
      if (key === "hours") el.textContent = C.contact.hours;
      if (key === "hours-friday") el.textContent = C.contact.hoursFriday;
      if (key === "delivery-inside") el.textContent = S.money(C.delivery.insideDhaka);
      if (key === "delivery-outside") el.textContent = S.money(C.delivery.outsideDhaka);
    });

    $$("[data-social]").forEach(function (el) {
      var network = el.getAttribute("data-social");
      if (C.social[network]) el.href = C.social[network];
      el.target = "_blank";
      el.rel = "noopener";
    });

    $$("[data-phone-link]").forEach(function (el) {
      el.href = "tel:" + C.contact.phoneDial;
    });
    $$("[data-email-link]").forEach(function (el) {
      el.href = "mailto:" + C.contact.email;
    });

    $$("[data-wa]").forEach(function (el) {
      var message = el.getAttribute("data-wa") || C.whatsappGreeting;
      el.href = S.waLink(message);
      el.target = "_blank";
      el.rel = "noopener";
    });

    $$("[data-product-count]").forEach(function (el) {
      el.textContent = (window.PRODUCTS || []).length;
    });

    $$("[data-free-treat-text]").forEach(function (el) {
      var threshold = Number(C.freeTreatFrom) || 0;
      el.textContent = threshold > 0
        ? "Free treat on orders over " + S.money(threshold)
        : "Free treat with every order";
    });

    var lastCount = S.count();
    S.onChange(function () {
      var next = S.count();
      if (next > lastCount) {
        $$("[data-bag-badge]").forEach(function (badge) {
          badge.classList.remove("is-bump");
          void badge.offsetWidth;
          badge.classList.add("is-bump");
        });
      }
      lastCount = next;
    });

    hydrate(document);
  }

  /* --------------------------------------------------------- hydration --- */
  function hydrateImage(img) {
    if (img.dataset.fadeBound === "1") return;
    img.dataset.fadeBound = "1";
    if (img.complete && img.naturalWidth > 0) {
      img.classList.add("is-loaded");
      return;
    }
    img.addEventListener("load", function () { img.classList.add("is-loaded"); });
    img.addEventListener("error", function () {
      img.classList.add("is-loaded");
      imgFallback(img);
    });
  }

  var revealObserver = null;
  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
  }

  function hydrate(scope) {
    if (window.lucide) window.lucide.createIcons({ attrs: { "aria-hidden": "true" } });
    $$("img.fade-img", scope).forEach(hydrateImage);
    $$(".reveal", scope).forEach(function (el) {
      if (el.classList.contains("is-in")) return;
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("is-in");
    });
  }

  /* --------------------------------------------------- add to bag FX ---- */
  function pawBurst(button) {
    if (reduceMotion.matches) return;
    var rect = button.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    for (var i = 0; i < 6; i++) {
      var paw = document.createElement("span");
      paw.className = "paw-pop";
      paw.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="16" rx="6" ry="4.6"/><ellipse cx="5.4" cy="9.2" rx="2.3" ry="3"/><ellipse cx="10" cy="7" rx="2.3" ry="3"/><ellipse cx="14.6" cy="7" rx="2.3" ry="3"/><ellipse cx="19" cy="9.8" rx="2" ry="2.8"/></svg>';
      var angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
      var dist = 36 + Math.random() * 34;
      paw.style.left = cx - 8 + "px";
      paw.style.top = cy - 8 + "px";
      paw.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      paw.style.setProperty("--dy", Math.sin(angle) * dist - 12 + "px");
      paw.style.setProperty("--rot", (Math.random() * 120 - 60).toFixed(0) + "deg");
      document.body.appendChild(paw);
      setTimeout(function (el) { return function () { el.remove(); }; }(paw), 760);
    }
  }

  function flyToBag(source, trigger) {
    if (reduceMotion.matches) return;
    var bag = $("[data-open-bag]");
    var img = source ? source.querySelector("img") : null;
    if (!bag || !img) return;
    var from = img.getBoundingClientRect();
    var to = bag.getBoundingClientRect();
    if (!from.width || !to.width) return;
    var dot = document.createElement("div");
    dot.className = "fly-dot";
    dot.innerHTML = '<img src="' + esc(img.currentSrc || img.src) + '" alt="">';
    dot.style.left = from.left + "px";
    dot.style.top = from.top + "px";
    dot.style.width = Math.min(from.width, 80) + "px";
    dot.style.height = Math.min(from.height, 80) + "px";
    document.body.appendChild(dot);
    var dx = to.left + to.width / 2 - (from.left + Math.min(from.width, 80) / 2);
    var dy = to.top + to.height / 2 - (from.top + Math.min(from.height, 80) / 2);
    requestAnimationFrame(function () {
      dot.style.transform = "translate(" + dx + "px," + dy + "px) scale(.14) rotate(18deg)";
      dot.style.opacity = "0.15";
    });
    setTimeout(function () { dot.remove(); }, 720);
  }

  document.addEventListener("click", function (e) {
    var addBtn = e.target.closest("[data-add]");
    if (!addBtn) return;
    pawBurst(addBtn);
    var scope = addBtn.closest(".prod-card, .gallery-main, .pdp-grid, .related-grid, .pick-mini");
    flyToBag(scope, addBtn);
    if (addBtn.tagName === "BUTTON" && addBtn.classList.contains("add-orb")) {
      var original = addBtn.innerHTML;
      addBtn.classList.add("is-added");
      addBtn.innerHTML = '<i data-lucide="check"></i>';
      if (window.lucide) window.lucide.createIcons();
      clearTimeout(addBtn._addedTimer);
      addBtn._addedTimer = setTimeout(function () {
        addBtn.classList.remove("is-added");
        addBtn.innerHTML = original;
        if (window.lucide) window.lucide.createIcons();
      }, 1400);
    }
  });

  document.addEventListener("change", function (e) {
    var select = e.target.closest("[data-variant-for]");
    if (!select) return;
    var id = select.getAttribute("data-variant-for");
    var product = S.findProduct(id);
    if (!product) return;
    var variant = S.findVariant(product, select.value);
    var card = select.closest(".prod-card");
    if (!card || !variant) return;
    var priceValue = card.querySelector("[data-price-value]");
    var priceLabel = card.querySelector("[data-price-label]");
    if (priceValue) priceValue.textContent = S.money(variant.price);
    if (priceLabel) priceLabel.textContent = variant.label;
    var add = card.querySelector("[data-add]");
    if (add) {
      add.setAttribute("data-variant", variant.label);
      add.setAttribute("aria-label", "Add " + product.name + ", " + variant.label + ", to bag");
    }
  });

  /* -------------------------------------------------------- tilt cards --- */
  var tiltEnabled = function () {
    return finePointer.matches && window.innerWidth >= 1024 && !reduceMotion.matches;
  };

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse" || !tiltEnabled()) return;
    var card = e.target.closest(".tilt");
    if (!card) return;
    var inner = card.querySelector(".tilt-inner");
    if (!inner) return;
    var rect = card.getBoundingClientRect();
    var px = (e.clientX - rect.left) / rect.width;
    var py = (e.clientY - rect.top) / rect.height;
    inner.style.transform =
      "rotateX(" + ((0.5 - py) * 7).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 8).toFixed(2) + "deg)";
    card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
    card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
  });

  document.addEventListener("pointerout", function (e) {
    var card = e.target.closest(".tilt");
    if (!card) return;
    if (card.contains(e.relatedTarget)) return;
    var inner = card.querySelector(".tilt-inner");
    if (inner) inner.style.transform = "";
  });

  /* ------------------------------------------------------------ hero ----- */
  function initHero() {
    var stage = $("#hero-stage");
    if (!stage) return;
    var layers = $$(".parallax", stage);
    if (!layers.length || !finePointer.matches || reduceMotion.matches) return;
    var frame = null;
    var targetX = 0;
    var targetY = 0;

    function apply() {
      frame = null;
      layers.forEach(function (layer) {
        var depth = parseFloat(layer.getAttribute("data-depth") || "10");
        layer.style.transform =
          "translate3d(" + (targetX * depth).toFixed(2) + "px," + (targetY * depth).toFixed(2) + "px,0)";
      });
    }

    stage.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var rect = stage.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!frame) frame = requestAnimationFrame(apply);
    });

    stage.addEventListener("pointerleave", function () {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = requestAnimationFrame(apply);
    });
  }

  /* ------------------------------------------------------------ cards --- */
  function productCard(product) {
    var first = product.variants[0];
    var pet = product.petType.length ? petLabel(product.petType[0]) : "Pets";
    var options = product.variants
      .map(function (v) {
        return '<option value="' + esc(v.label) + '">' + esc(v.label) + "</option>";
      })
      .join("");
    var badge = product.badge ? '<span class="badge">' + esc(product.badge) + "</span>" : "";
    var image = product.images && product.images[0] ? product.images[0] : "/assets/img/fallback-pet.svg";

    return (
      '<article class="tilt reveal">' +
        '<div class="tilt-inner">' +
          '<div class="tilt-glare"></div>' +
          '<div class="prod-card">' +
            '<div class="prod-media">' +
              badge +
              '<span class="prod-pet">' + esc(pet) + "</span>" +
              '<a href="/product?id=' + encodeURIComponent(product.id) + '" aria-label="View ' + esc(product.name) + '">' +
                '<img class="fade-img" src="' + esc(image) + '" alt="' + esc(product.name) + '" width="900" height="900" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
              "</a>" +
            "</div>" +
            '<div class="prod-body">' +
              '<a class="prod-title" href="/product?id=' + encodeURIComponent(product.id) + '">' + esc(product.name) + "</a>" +
              '<p class="prod-sub">' + esc(product.subtitle) + "</p>" +
              '<div class="prod-rating">' + starRow(product.rating) + "<span>" + product.rating.toFixed(1) + " (" + product.reviews + ")</span></div>" +
              '<label class="sr-only" for="variant-' + esc(product.id) + '">Choose a size for ' + esc(product.name) + "</label>" +
              '<select class="variant-select" id="variant-' + esc(product.id) + '" data-variant-for="' + esc(product.id) + '">' + options + "</select>" +
              '<div class="prod-foot">' +
                '<div class="price"><span data-price-value>' + S.money(first.price) + '</span><small data-price-label>' + esc(first.label) + "</small></div>" +
                '<button type="button" class="add-orb" data-add="' + esc(product.id) + '" data-variant="' + esc(first.label) + '" ' +
                  'aria-label="Add ' + esc(product.name) + ', ' + esc(first.label) + ', to bag">' +
                  '<i data-lucide="plus"></i>' +
                "</button>" +
              "</div>" +
            "</div>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  window.UI = {
    productCard: productCard,
    hydrate: hydrate,
    petLabel: petLabel,
    categoryLabel: categoryLabel,
    minPrice: minPrice,
    openOverlay: openOverlay,
    closeOverlay: closeOverlay,
    reduceMotion: reduceMotion
  };

  /* ------------------------------------------------------ home: shop ---- */
  var state = {
    pet: "all",
    cat: "all",
    price: "all",
    q: "",
    sort: "recommended",
    shown: 9
  };

  function homePage() {
    return document.body.getAttribute("data-page") === "home";
  }

  function priceMatch(product, band) {
    var price = minPrice(product);
    if (band === "under500") return price < 500;
    if (band === "mid") return price >= 500 && price <= 1500;
    if (band === "over1500") return price > 1500;
    return true;
  }

  function searchMatch(product, q) {
    if (!q) return true;
    var haystack = [
      product.name,
      product.subtitle,
      product.description,
      product.badge,
      categoryLabel(product.category),
      product.petType.map(petLabel).join(" "),
      product.lifeStage
    ].join(" ").toLowerCase();
    return haystack.indexOf(q) >= 0;
  }

  function filteredProducts() {
    var q = state.q.trim().toLowerCase();
    var list = (window.PRODUCTS || []).filter(function (p) {
      var petOk = state.pet === "all" || p.petType.indexOf(state.pet) >= 0;
      var catOk = state.cat === "all" || p.category === state.cat;
      return petOk && catOk && priceMatch(p, state.price) && searchMatch(p, q);
    });

    if (state.sort === "price-asc") list.sort(function (a, b) { return minPrice(a) - minPrice(b); });
    if (state.sort === "price-desc") list.sort(function (a, b) { return minPrice(b) - minPrice(a); });
    if (state.sort === "rating") list.sort(function (a, b) { return b.rating - a.rating; });
    if (state.sort === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (state.sort === "recommended") {
      list.sort(function (a, b) {
        var scoreA = a.rating * Math.log(a.reviews + 2) + (a.badge === "Best seller" ? 1.5 : 0);
        var scoreB = b.rating * Math.log(b.reviews + 2) + (b.badge === "Best seller" ? 1.5 : 0);
        return scoreB - scoreA;
      });
    }
    return list;
  }

  function renderProducts() {
    var grid = $("#product-grid");
    if (!grid) return;
    var list = filteredProducts();
    var sliced = list.slice(0, state.shown);

    grid.innerHTML = sliced.length
      ? sliced.map(productCard).join("")
      : '<div class="empty-state" style="grid-column:1/-1">' +
          '<span class="empty-art"><i data-lucide="paw-print"></i></span>' +
          "<h3 class=\"display-3\">No treats match that filter</h3>" +
          '<p class="lede" style="max-width:38ch;font-size:.9rem">Try a different pet, category or price range. Your pet will not judge you.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" data-reset-filters>Clear filters</button>' +
        "</div>";

    var countEl = $("#results-count");
    if (countEl) {
      countEl.innerHTML = list.length
        ? "<strong>" + list.length + "</strong> " + (list.length === 1 ? "product" : "products") +
          (state.pet !== "all" ? " for " + petLabel(state.pet).toLowerCase() : "") +
          ' · showing <strong>' + sliced.length + "</strong>"
        : "No products found";
    }

    var moreWrap = $("#show-more-wrap");
    var moreBtn = $("#show-more");
    if (moreWrap && moreBtn) {
      var remaining = list.length - sliced.length;
      moreWrap.classList.toggle("hidden", remaining <= 0);
      moreBtn.textContent = remaining > 0 ? "Show more (" + remaining + " left)" : "Show more";
    }

    var chipWrap = $("#query-chip");
    if (chipWrap) {
      chipWrap.classList.toggle("hidden", !state.q.trim());
      var chipText = $("#query-chip-text");
      if (chipText) chipText.textContent = state.q.trim();
    }

    var hasFilter =
      state.pet !== "all" || state.cat !== "all" || state.price !== "all" || !!state.q.trim();
    var reset = $("#reset-filters");
    if (reset) reset.classList.toggle("hidden", !hasFilter);

    syncFilterChips();
    hydrate(grid);
  }

  function syncFilterChips() {
    $$("[data-filter-pet]").forEach(function (btn) {
      var on = btn.getAttribute("data-filter-pet") === state.pet;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $$("[data-filter-cat]").forEach(function (btn) {
      var on = btn.getAttribute("data-filter-cat") === state.cat;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $$("[data-filter-price]").forEach(function (btn) {
      var on = btn.getAttribute("data-filter-price") === state.price;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var input = $("#filter-search");
    if (input && input.value !== state.q) input.value = state.q;
  }

  function setFilter(key, value) {
    state[key] = value;
    state.shown = 9;
    renderProducts();
  }

  function resetFilters() {
    state.pet = "all";
    state.cat = "all";
    state.price = "all";
    state.q = "";
    state.sort = "recommended";
    state.shown = 9;
    var sort = $("#sort-select");
    if (sort) sort.value = "recommended";
    renderProducts();
  }

  function scrollToProducts(focusHeading) {
    var section = $("#products");
    if (!section) return;
    section.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
    if (focusHeading) {
      var heading = $("#products-title");
      if (heading) setTimeout(function () { heading.focus({ preventScroll: true }); }, 450);
    }
  }

  function initShop() {
    if (!homePage()) return;

    var tiles = $("#pet-grid");
    if (tiles && window.PET_TYPES) {
      tiles.innerHTML = window.PET_TYPES.map(function (pet, index) {
        var n = (window.PRODUCTS || []).filter(function (p) {
          return p.petType.indexOf(pet.key) >= 0;
        }).length;
        var offset = index === 1 ? " is-offset" : index === 3 ? " is-offset-up" : "";
        return (
          '<a class="pet-tile' + offset + '" href="/?pet=' + pet.key + '#products" data-pet-tile="' + pet.key + '">' +
            '<span class="pet-img">' +
              '<img class="fade-img" src="' + esc(pet.image) + '" alt="' + esc(pet.label) + '" width="700" height="700" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
            "</span>" +
            '<span class="pet-label">' + esc(pet.label) + "</span>" +
            '<span class="pet-count">' + n + " picks</span>" +
          "</a>"
        );
      }).join("");
    }

    document.addEventListener("click", function (e) {
      var petTile = e.target.closest("[data-pet-tile]");
      if (petTile) {
        e.preventDefault();
        setFilter("pet", petTile.getAttribute("data-pet-tile"));
        scrollToProducts(true);
        return;
      }
      var petChip = e.target.closest("[data-filter-pet]");
      if (petChip) {
        setFilter("pet", petChip.getAttribute("data-filter-pet"));
        return;
      }
      var catChip = e.target.closest("[data-filter-cat]");
      if (catChip) {
        setFilter("cat", catChip.getAttribute("data-filter-cat"));
        return;
      }
      var priceChip = e.target.closest("[data-filter-price]");
      if (priceChip) {
        setFilter("price", priceChip.getAttribute("data-filter-price"));
        return;
      }
      if (e.target.closest("[data-reset-filters]") || e.target.closest("#reset-filters")) {
        e.preventDefault();
        resetFilters();
        return;
      }
      var clearQuery = e.target.closest("[data-clear-query]");
      if (clearQuery) {
        state.q = "";
        state.shown = 9;
        renderProducts();
      }
    });

    var search = $("#filter-search");
    if (search) {
      var timer = null;
      search.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = search.value;
          state.shown = 9;
          renderProducts();
        }, 160);
      });
    }

    var sort = $("#sort-select");
    if (sort) {
      sort.addEventListener("change", function () {
        state.sort = sort.value;
        state.shown = 9;
        renderProducts();
      });
    }

    var more = $("#show-more");
    if (more) {
      more.addEventListener("click", function () {
        state.shown += 9;
        renderProducts();
      });
    }

    var params = new URLSearchParams(window.location.search);
    var petParam = params.get("pet");
    var catParam = params.get("cat");
    if (petParam && PET_LABEL[petParam]) state.pet = petParam;
    if (catParam && CAT_LABEL[catParam]) state.cat = catParam;
    if (params.get("q")) state.q = params.get("q");

    var headForm = $("#head-search");
    if (headForm) {
      headForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var value = $("#head-q");
        state.q = value ? value.value.trim() : "";
        state.shown = 9;
        renderProducts();
        var head = $("#site-head");
        if (head) head.classList.remove("search-open");
        scrollToProducts(true);
      });
    }

    renderProducts();
    hydrate(tiles);
  }

  /* -------------------------------------------------------- home: pets --- */
  function typeIcon(type) {
    if (type === "dogs") return "dog";
    if (type === "birds") return "bird";
    if (type === "fish") return "fish";
    return "cat";
  }

  function renderPets() {
    var list = $("#pet-list");
    var empty = $("#pets-empty");
    if (!list) return;
    var pets = S.pets();

    list.innerHTML = pets.map(function (pet) {
      return (
        '<div class="pet-chip-card">' +
          '<span class="pet-emoji"><i data-lucide="' + typeIcon(pet.type) + '"></i></span>' +
          "<div>" +
            '<div class="pet-name">' + esc(pet.name) + "</div>" +
            '<div class="pet-age">' + esc(petLabel(pet.type)) + (pet.age ? " · " + esc(pet.age) : "") + "</div>" +
          "</div>" +
          '<button type="button" data-remove-pet="' + esc(pet.id) + '" aria-label="Remove ' + esc(pet.name) + '">' +
            '<i data-lucide="x"></i>' +
          "</button>" +
        "</div>"
      );
    }).join("");

    if (empty) empty.classList.toggle("hidden", pets.length > 0);
    renderPicks(pets[0]);
    hydrate(list);
  }

  function renderPicks(pet) {
    var grid = $("#picks-grid");
    var empty = $("#picks-empty");
    var title = $("#picked-for-name");
    if (!grid) return;
    if (!pet) {
      grid.innerHTML = "";
      if (empty) empty.classList.remove("hidden");
      if (title) title.textContent = "your pet";
      return;
    }
    var picks = (window.PRODUCTS || [])
      .filter(function (p) { return p.petType.indexOf(pet.type) >= 0; })
      .sort(function (a, b) { return b.rating - a.rating; })
      .slice(0, 3);
    if (empty) empty.classList.add("hidden");
    if (!picks.length) {
      grid.innerHTML = "";
      if (empty) {
        empty.textContent = "We do not stock anything for that pet yet — message us on WhatsApp and we will try to source it.";
        empty.classList.remove("hidden");
      }
      return;
    }
    if (title) title.textContent = pet.name;
    grid.innerHTML = picks.map(function (p) {
      var v = p.variants[0];
      return (
        '<a class="pick-mini" href="/product?id=' + encodeURIComponent(p.id) + '">' +
          '<img class="fade-img" src="' + esc(p.images[0]) + '" alt="' + esc(p.name) + '" width="52" height="52" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
          "<div>" +
            '<div class="pick-name">' + esc(p.name) + "</div>" +
            '<div class="pick-price">' + S.money(v.price) + " · " + esc(v.label) + "</div>" +
          "</div>" +
          '<i data-lucide="chevron-right" style="width:16px;height:16px;margin-left:auto;color:var(--muted)"></i>' +
        "</a>"
      );
    }).join("");
    hydrate(grid);
  }

  function initPets() {
    var form = $("#pet-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = $("#pet-name");
      var type = $("#pet-type");
      var age = $("#pet-age");
      if (!name || !name.value.trim()) {
        if (name) name.focus();
        S.toast("Add your pet's name first", "error");
        return;
      }
      var pet = S.savePet({
        name: name.value,
        type: type ? type.value : "cats",
        age: age ? age.value : ""
      });
      form.reset();
      renderPets();
      if (pet) S.toast(pet.name + " saved — picks updated", "success");
      if (name) name.focus();
    });

    document.addEventListener("click", function (e) {
      var remove = e.target.closest("[data-remove-pet]");
      if (!remove) return;
      S.removePet(remove.getAttribute("data-remove-pet"));
      renderPets();
      S.toast("Pet removed from this browser", "info");
    });

    renderPets();
  }

  /* ----------------------------------------------------- home: bundles --- */
  function initCountdown() {
    var el = document.getElementById("bundle-countdown-text");
    if (!el) return;

    var cutoffDay = Math.min(28, Math.max(1, Number(C.subscriptionCutoffDay) || 25));
    var timer = null;

    function nextCutoff(now) {
      var target = new Date(now.getFullYear(), now.getMonth(), cutoffDay, 20, 0, 0);
      if (target.getTime() <= now.getTime()) {
        target = new Date(now.getFullYear(), now.getMonth() + 1, cutoffDay, 20, 0, 0);
      }
      return target;
    }

    function tick() {
      var now = new Date();
      var target = nextCutoff(now);
      var ms = target.getTime() - now.getTime();
      var days = Math.floor(ms / 86400000);
      var hours = Math.floor((ms % 86400000) / 3600000);
      var mins = Math.floor((ms % 3600000) / 60000);

      var when = days > 0
        ? days + (days === 1 ? " day" : " days") + " " + hours + "h"
        : hours + "h " + mins + "m";

      el.textContent =
        "Next dispatch closes in " + when + " · order by " +
        target.getDate() + " " +
        ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][target.getMonth()];
    }

    tick();
    timer = setInterval(tick, 60000);

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        clearInterval(timer);
        timer = null;
      } else if (!timer) {
        tick();
        timer = setInterval(tick, 60000);
      }
    });
  }

  function initBundles() {
    var wrap = $("#bundle-plans");
    if (!wrap || !window.BUNDLES) return;
    wrap.innerHTML = window.BUNDLES.map(function (plan) {
      return (
        '<article class="bundle-card' + (plan.badge === "Most popular" ? " is-highlight" : "") + '">' +
          (plan.badge ? '<span class="tag tag-sun" style="align-self:flex-start">' + esc(plan.badge) + "</span>" : "") +
          "<h3>" + esc(plan.name) + "</h3>" +
          '<div class="bundle-price">' + S.money(plan.price) + '<span> / ' + esc(plan.cadence) + "</span></div>" +
          '<p style="color:#d9c6b4;font-size:.8rem;line-height:1.55">' + esc(plan.description) + "</p>" +
          "<ul>" +
            plan.includes.map(function (item) {
              return '<li><i data-lucide="check"></i><span>' + esc(item) + "</span></li>";
            }).join("") +
          "</ul>" +
          '<button type="button" class="btn btn-ghost btn-sm" data-bundle="' + esc(plan.id) + '" style="background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22);color:#fff3e4">Request this plan</button>' +
        "</article>"
      );
    }).join("");

    document.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-bundle]");
      if (!btn) return;
      var plan = (window.BUNDLES || []).filter(function (b) {
        return b.id === btn.getAttribute("data-bundle");
      })[0];
      if (!plan) return;
      var ref = S.refId();
      var message =
        "🐾 MONTHLY SUBSCRIPTION REQUEST — Ref: " + ref + "\n" +
        "📦 " + plan.name + " · " + S.money(plan.price) + "/" + plan.cadence + "\n" +
        plan.includes.map(function (i) { return "✅ " + i; }).join("\n") + "\n" +
        "📍 Inside Dhaka delivery\n\n" +
        "Please confirm the next delivery date and how to start.";
      var win = window.open(S.waLink(message), "_blank", "noopener");
      if (win) win.opener = null;
      S.toast("Request ready in WhatsApp", "success");
    });

    hydrate(wrap);
  }

  /* ------------------------------------------------------- home: tips --- */
  function renderTips() {
    var feature = $("#tip-feature");
    var list = $("#tip-list");
    if (!feature || !list || !window.TIPS) return;
    var tips = window.TIPS;
    var main = tips[0];
    feature.innerHTML =
      '<div class="tip-card tip-feature reveal" data-tip="' + esc(main.id) + '" role="button" tabindex="0" aria-label="Read ' + esc(main.title) + '">' +
        '<div style="overflow:hidden"><img class="fade-img" src="' + esc(main.image) + '" alt="' + esc(main.title) + '" width="900" height="600" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'"></div>' +
        '<div class="tip-body">' +
          '<div class="tip-meta"><span class="tag">' + esc(main.tag) + "</span><span>" + main.mins + " min read</span></div>" +
          "<h3>" + esc(main.title) + "</h3>" +
          "<p>" + esc(main.excerpt) + "</p>" +
          '<span class="link-arrow" style="margin-top:.35rem">Read the tip <i data-lucide="arrow-right"></i></span>' +
        "</div>" +
      "</div>";

    list.innerHTML = tips.slice(1).map(function (tip) {
      return (
        '<div class="tip-card tip-small reveal" data-tip="' + esc(tip.id) + '" role="button" tabindex="0" aria-label="Read ' + esc(tip.title) + '">' +
          '<div style="overflow:hidden;height:100%"><img class="fade-img" src="' + esc(tip.image) + '" alt="' + esc(tip.title) + '" width="900" height="600" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'"></div>' +
          '<div class="tip-body">' +
            '<div class="tip-meta"><span class="tag">' + esc(tip.tag) + "</span><span>" + tip.mins + " min</span></div>" +
            "<h3>" + esc(tip.title) + "</h3>" +
            "<p>" + esc(tip.excerpt) + "</p>" +
          "</div>" +
        "</div>"
      );
    }).join("");

    function openTip(id) {
      var tip = (window.TIPS || []).filter(function (t) { return t.id === id; })[0];
      if (!tip) return;
      var overlay = $("#tip-overlay");
      if (!overlay) return;
      $("#tip-modal-img").src = tip.image;
      $("#tip-modal-img").alt = tip.title;
      $("#tip-modal-title").textContent = tip.title;
      $("#tip-modal-meta").textContent = tip.tag + " · " + tip.mins + " min read";
      $("#tip-modal-body").innerHTML = tip.body.map(function (p) {
        return "<p>" + esc(p) + "</p>";
      }).join("");
      openOverlay(overlay, document.activeElement);
      hydrate(overlay);
    }

    document.addEventListener("click", function (e) {
      var card = e.target.closest("[data-tip]");
      if (card) openTip(card.getAttribute("data-tip"));
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var card = e.target.closest("[data-tip]");
      if (!card) return;
      e.preventDefault();
      openTip(card.getAttribute("data-tip"));
    });

    hydrate(feature);
    hydrate(list);
  }

  /* --------------------------------------------------- home: reviews ---- */
  function initReviews() {
    var grid = $("#reviews-grid");
    var more = $("#reviews-more");
    if (!grid || !window.REVIEWS) return;
    var shown = 3;

    function draw() {
      grid.innerHTML = window.REVIEWS.slice(0, shown).map(function (r) {
        return (
          '<article class="review-card reveal">' +
            '<div class="review-top">' +
              '<img class="fade-img" src="' + esc(r.avatar) + '" alt="' + esc(r.name) + '" width="120" height="120" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-avatar.svg\'">' +
              "<div>" +
                '<div class="review-name">' + esc(r.name) + "</div>" +
                '<div class="review-area">' + esc(r.area) + "</div>" +
              "</div>" +
              '<span class="stars" style="margin-left:auto" aria-label="' + r.rating + ' out of 5">' +
                Array(r.rating).fill('<i data-lucide="star"></i>').join("") +
              "</span>" +
            "</div>" +
            "<blockquote>“" + esc(r.text) + "”</blockquote>" +
            '<div class="review-pet">' +
              '<img class="fade-img" src="' + esc(r.photo) + '" alt="' + esc(r.petName) + ', ' + esc(r.petType) + '" width="300" height="300" loading="lazy" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
              "<span><strong>" + esc(r.petName) + "</strong>" + esc(r.petType) + " parent</span>" +
            "</div>" +
          "</article>"
        );
      }).join("");

      if (more) {
        var left = window.REVIEWS.length - shown;
        more.classList.toggle("hidden", left <= 0);
        more.textContent = left > 0 ? "Read more reviews (" + left + ")" : "Read more reviews";
      }
      hydrate(grid);
    }

    if (more) {
      more.addEventListener("click", function () {
        shown = Math.min(window.REVIEWS.length, shown + 3);
        draw();
      });
    }

    draw();
  }

  /* --------------------------------------------------- home: services ---- */
  function initServices() {
    var grid = $("#care-grid");
    if (!grid || !window.SERVICES) return;
    grid.innerHTML = window.SERVICES.map(function (service) {
      return (
        '<article class="care-card reveal">' +
          '<div class="care-media">' +
            (service.badge ? '<span class="badge badge-accent">' + esc(service.badge) + "</span>" : "") +
            '<img class="fade-img" src="' + esc(service.image) + '" alt="' + esc(service.name) + '" width="800" height="600" loading="lazy" decoding="async" onerror="this.onerror=null;this.src=\'/assets/img/fallback-pet.svg\'">' +
          "</div>" +
          '<div class="care-body">' +
            "<h3>" + esc(service.name) + "</h3>" +
            "<p>" + esc(service.description) + "</p>" +
            '<div class="care-foot">' +
              '<span class="care-price">' + S.money(service.price) + ' <span>/ ' + esc(service.durationText) + "</span></span>" +
              '<a class="link-arrow" style="font-size:.8rem" href="/care?service=' + encodeURIComponent(service.id) + '">Book <i data-lucide="arrow-right"></i></a>' +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");
    hydrate(grid);
  }

  /* ------------------------------------------------------ home: FAQ ----- */
  function initFaq() {
    var list = $("#faq-list");
    if (!list || !window.FAQS) return;
    list.innerHTML = window.FAQS.map(function (item, i) {
      return (
        '<div class="acc-item' + (i === 0 ? " is-open" : "") + '">' +
          '<button type="button" class="acc-btn" aria-expanded="' + (i === 0 ? "true" : "false") + '" aria-controls="faq-panel-' + i + '">' +
            "<span>" + esc(item.q) + "</span>" +
            '<span class="acc-icon"><i data-lucide="plus"></i></span>' +
          "</button>" +
          '<div class="acc-panel" id="faq-panel-' + i + '">' +
            "<div><p>" + esc(item.a) + "</p></div>" +
          "</div>" +
        "</div>"
      );
    }).join("");

    list.addEventListener("click", function (e) {
      var btn = e.target.closest(".acc-btn");
      if (!btn) return;
      var item = btn.closest(".acc-item");
      var isOpen = item.classList.contains("is-open");
      $$(".acc-item", list).forEach(function (node) {
        node.classList.remove("is-open");
        var b = node.querySelector(".acc-btn");
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });

    hydrate(list);
  }

  /* ------------------------------------------------------ policy nav ----- */
  function initPolicyNav() {
    if (!document.body.hasAttribute("data-policy")) return;
    var links = $$("[data-policy-link]");
    var sections = $$(".policy-section[id]");
    if (!sections.length) return;

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var id = entry.target.getAttribute("id");
            links.forEach(function (a) {
              a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
            });
          });
        },
        { rootMargin: "-25% 0px -65% 0px", threshold: 0 }
      );
      sections.forEach(function (section) { observer.observe(section); });
    }

    function fromHash() {
      var hash = window.location.hash.replace("#", "");
      if (!hash) return;
      links.forEach(function (a) {
        a.classList.toggle("is-active", a.getAttribute("href") === "#" + hash);
      });
    }
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }

  /* ------------------------------------------------------------- start --- */
  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initChrome();
    initHero();
    initShop();
    initPets();
    initBundles();
    initCountdown();
    initServices();
    renderTips();
    initReviews();
    initFaq();
    initPolicyNav();
    hydrate(document);
  });
})();
