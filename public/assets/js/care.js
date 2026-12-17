/* Pawfect BD — care appointments
   Grooming, vet visits, boarding and training requests. Uses the pet
   profiles saved on the home page, then hands the booking to WhatsApp. */
(function () {
  "use strict";

  if (document.body.getAttribute("data-page") !== "care") return;

  var C = window.CONFIG;
  var S = window.Store;
  var UI = window.UI;
  var esc = S.esc;

  var form = document.getElementById("care-form");
  var main = document.getElementById("care-main");
  var intro = document.getElementById("care-intro");
  var success = document.getElementById("care-success");
  var errorEl = document.getElementById("care-error");
  var submitBtn = document.getElementById("care-submit");
  var newPetBox = document.getElementById("new-pet-box");
  var petPicks = document.getElementById("pet-picks");
  var homeWrap = document.getElementById("home-address-wrap");

  var fields = {
    owner: document.getElementById("care-owner"),
    phone: document.getElementById("care-phone"),
    address: document.getElementById("care-address"),
    note: document.getElementById("care-note"),
    date: document.getElementById("care-date"),
    time: document.getElementById("care-time"),
    petName: document.getElementById("new-pet-name"),
    petType: document.getElementById("new-pet-type"),
    petBreed: document.getElementById("new-pet-breed"),
    petAge: document.getElementById("new-pet-age"),
    petWeight: document.getElementById("new-pet-weight"),
    vaccinated: document.getElementById("new-pet-vaccinated")
  };

  var SINGULAR = { cats: "Cat", dogs: "Dog", birds: "Bird", fish: "Fish" };

  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function isoDate(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function prettyDate(value) {
    if (!value) return "Choose a date";
    var parts = value.split("-");
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return S.dateLabel(d);
  }

  function selectedService() {
    var input = document.querySelector('input[name="service"]:checked');
    if (!input) return null;
    return (window.SERVICES || []).filter(function (s) { return s.id === input.value; })[0] || null;
  }

  function selectedLocation() {
    var input = document.querySelector('input[name="location"]:checked');
    return input ? input.value : "shop";
  }

  function selectedSavedPet() {
    var input = document.querySelector('input[name="petPick"]:checked');
    if (!input || input.value === "new") return null;
    return S.pets().filter(function (p) { return p.id === input.value; })[0] || null;
  }

  function isNewPet() {
    var input = document.querySelector('input[name="petPick"]:checked');
    return !input || input.value === "new";
  }

  /* ------------------------------------------------------- service cards -- */
  function renderServices() {
    var wrap = document.getElementById("service-options");
    if (!wrap || !window.SERVICES) return;
    var params = new URLSearchParams(window.location.search);
    var preselect = params.get("service");
    var validIds = window.SERVICES.map(function (s) { return s.id; });
    if (validIds.indexOf(preselect) < 0) preselect = window.SERVICES[0].id;

    wrap.innerHTML = window.SERVICES.map(function (s) {
      var picked = s.id === preselect;
      return (
        '<label class="service-option' + (picked ? " is-picked" : "") + '" data-service-card="' + esc(s.id) + '">' +
          '<input type="radio" name="service" value="' + esc(s.id) + '"' + (picked ? " checked" : "") + ">" +
          '<span class="pick-icon"><i data-lucide="' + serviceIcon(s.id) + '"></i></span>' +
          "<span>" +
            "<strong>" + esc(s.name) + "</strong>" +
            "<small>" + S.money(s.price) + " · " + esc(s.durationText) + " · " + esc(s.petType.map(function (t) { return SINGULAR[t] || t; }).join(" / ")) + "</small>" +
          "</span>" +
        "</label>"
      );
    }).join("");

    if (window.lucide) window.lucide.createIcons();
    syncServiceCards();
    renderSummary();
  }

  function serviceIcon(id) {
    if (id.indexOf("groom") === 0) return "scissors";
    if (id.indexOf("vet") === 0) return "stethoscope";
    if (id.indexOf("boarding") === 0) return "house";
    return "graduation-cap";
  }

  function syncServiceCards() {
    document.querySelectorAll("[data-service-card]").forEach(function (card) {
      var input = card.querySelector('input[name="service"]');
      card.classList.toggle("is-picked", !!(input && input.checked));
    });
  }

  /* --------------------------------------------------------- pet picker -- */
  function renderPets() {
    if (!petPicks) return;
    var pets = S.pets();
    var markup = pets.map(function (pet) {
      return (
        '<label class="pet-pick">' +
          '<input type="radio" name="petPick" value="' + esc(pet.id) + '">' +
          '<span class="pet-emoji"><i data-lucide="' + petIcon(pet.type) + '"></i></span>' +
          "<span>" +
            "<strong>" + esc(pet.name) + "</strong>" +
            "<small>" + esc(SINGULAR[pet.type] || "Pet") + (pet.breed ? " · " + esc(pet.breed) : "") + (pet.age ? " · " + esc(pet.age) : "") + "</small>" +
          "</span>" +
        "</label>"
      );
    }).join("");

    markup +=
      '<label class="pet-pick" data-new-pet-card>' +
        '<input type="radio" name="petPick" value="new">' +
        '<span class="pet-emoji"><i data-lucide="plus"></i></span>' +
        "<span><strong>Add a new pet</strong><small>Saved for next time too</small></span>" +
      "</label>";

    petPicks.innerHTML = markup;

    var defaultPick = pets.length ? pets[0].id : "new";
    var defaultInput = petPicks.querySelector('input[value="' + defaultPick + '"]');
    if (defaultInput) defaultInput.checked = true;
    newPetBox.classList.toggle("is-open", defaultPick === "new");
    if (window.lucide) window.lucide.createIcons();
    syncPetCards();
  }

  function petIcon(type) {
    if (type === "dogs") return "dog";
    if (type === "birds") return "bird";
    if (type === "fish") return "fish";
    return "cat";
  }

  function syncPetCards() {
    document.querySelectorAll(".pet-pick").forEach(function (card) {
      var input = card.querySelector("input");
      card.classList.toggle("is-picked", !!(input && input.checked));
    });
    if (newPetBox) newPetBox.classList.toggle("is-open", isNewPet());
  }

  /* ------------------------------------------------------------ summary -- */
  function currentPetLabel() {
    var pet = selectedSavedPet();
    if (pet) return pet.name;
    if (fields.petName && fields.petName.value.trim()) return fields.petName.value.trim();
    return "Your pet";
  }

  function renderSummary() {
    var service = selectedService();
    var nameEl = document.getElementById("summary-service");
    var priceEl = document.getElementById("summary-price");
    var durationEl = document.getElementById("summary-duration");
    var petEl = document.getElementById("summary-pet");
    var dateEl = document.getElementById("summary-date");
    var locationEl = document.getElementById("summary-location");
    var totalEl = document.getElementById("care-total");
    var submit = document.getElementById("care-submit");

    if (nameEl) nameEl.textContent = service ? service.name : "Choose a service";
    if (priceEl) priceEl.textContent = service ? S.money(service.price) : "—";
    if (durationEl) durationEl.textContent = service ? service.durationText : "—";
    if (petEl) petEl.textContent = currentPetLabel();
    if (dateEl) {
      dateEl.textContent = prettyDate(fields.date.value) + (fields.time.value ? " · " + fields.time.value : "");
    }
    if (locationEl) {
      locationEl.textContent = selectedLocation() === "home" ? "Home visit" : "At the shop, Banani";
    }
    if (totalEl) totalEl.textContent = service ? S.money(service.price) : "৳0";
    if (submit) submit.disabled = !service;
  }

  /* -------------------------------------------------------------- setup -- */
  function initDates() {
    if (!fields.date) return;
    var today = new Date();
    var max = new Date();
    max.setDate(today.getDate() + 60);
    var tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    fields.date.min = isoDate(today);
    fields.date.max = isoDate(max);
    fields.date.value = isoDate(tomorrow);
  }

  function initTimes() {
    if (!fields.time) return;
    fields.time.innerHTML = C.timeWindows.map(function (t) {
      return '<option value="' + esc(t) + '">' + esc(t) + "</option>";
    }).join("");
    fields.time.value = C.timeWindows[0];
  }

  function fillOwner() {
    var profile = S.profile();
    if (profile && profile.name && fields.owner) fields.owner.value = profile.name;
    if (profile && profile.phone && fields.phone) fields.phone.value = profile.phone;
    if (profile && profile.address && fields.address) fields.address.value = profile.address;
  }

  /* ------------------------------------------------------------- events --- */
  document.addEventListener("change", function (e) {
    if (e.target.matches('input[name="petPick"]')) {
      syncPetCards();
      renderSummary();
      if (isNewPet() && fields.petName) {
        setTimeout(function () { fields.petName.focus(); }, 60);
      }
      return;
    }
    if (e.target.matches('input[name="service"]')) {
      syncServiceCards();
      renderSummary();
      return;
    }
    if (e.target.matches('input[name="location"]')) {
      var home = selectedLocation() === "home";
      if (homeWrap) homeWrap.hidden = !home;
      if (home && fields.address) fields.address.required = true;
      else if (fields.address) fields.address.required = false;
      renderSummary();
    }
  });

  ["input", "change"].forEach(function (evt) {
    if (fields.date) fields.date.addEventListener(evt, renderSummary);
    if (fields.time) fields.time.addEventListener(evt, renderSummary);
    if (fields.petName) fields.petName.addEventListener(evt, function () {
      var input = document.querySelector('input[name="petPick"]:checked');
      if (input && input.value !== "new") {
        var newInput = petPicks.querySelector('input[value="new"]');
        if (newInput) newInput.checked = true;
        syncPetCards();
      }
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

  function buildMessage(booking) {
    var lines = [];
    lines.push("🐾 CARE APPOINTMENT REQUEST — Ref: " + booking.ref);
    lines.push("💅 Service: " + booking.service.name + " · " + booking.service.durationText + " · " + S.money(booking.service.price));
    lines.push(
      "🐱 Pet: " + booking.pet.name + " · " + (SINGULAR[booking.pet.type] || booking.pet.type) +
      (booking.pet.breed ? " · " + booking.pet.breed : "") +
      (booking.pet.age ? " · " + booking.pet.age : "") +
      (booking.pet.weight ? " · " + booking.pet.weight : "") +
      (booking.pet.vaccinated === true ? " · Vaccinated" : booking.pet.vaccinated === false ? " · Not vaccinated" : " · Vaccination unknown")
    );
    lines.push(
      (booking.location === "home" ? "🏠 Home visit" : "🏪 At the shop, Banani") +
      " · 🗓 " + booking.dateLabel + " · 🕒 " + booking.time
    );
    if (booking.location === "home") lines.push("📍 " + booking.address);
    lines.push("👤 " + booking.owner + " · 📞 " + booking.phone);
    if (booking.note) lines.push("📝 Note: " + booking.note);
    lines.push("Time: " + S.stamp(booking.at));
    return lines.join("\n");
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearError();

      var service = selectedService();
      if (!service) {
        showError("Please choose a service first.");
        return;
      }

      var pet;
      if (isNewPet()) {
        if (!fields.petName.value.trim()) {
          showError("Please add your pet's name.", fields.petName);
          return;
        }
        pet = {
          id: "pet-" + Date.now().toString(36),
          name: fields.petName.value.trim(),
          type: fields.petType.value,
          breed: fields.petBreed.value.trim(),
          age: fields.petAge.value.trim(),
          weight: fields.petWeight.value.trim(),
          vaccinated: fields.vaccinated.value === "yes" ? true : fields.vaccinated.value === "no" ? false : null
        };
      } else {
        pet = selectedSavedPet();
        if (!pet) {
          showError("Please choose a saved pet or add a new one.");
          return;
        }
      }

      if (!fields.date.value) {
        showError("Please choose a date for the appointment.", fields.date);
        return;
      }
      if (fields.date.value < fields.date.min) {
        showError("That date has already passed. Pick today or a later date.", fields.date);
        return;
      }
      if (fields.date.value > fields.date.max) {
        showError("We take bookings up to 60 days ahead. Pick a closer date.", fields.date);
        return;
      }
      if (!fields.time.value) {
        showError("Please pick a time window.", fields.time);
        return;
      }

      var location = selectedLocation();
      if (location === "home" && (!fields.address.value.trim() || fields.address.value.trim().length < 6)) {
        showError("Please add the home address for the visit.", fields.address);
        return;
      }
      if (!fields.owner.value.trim() || fields.owner.value.trim().length < 2) {
        showError("Please add your name.", fields.owner);
        return;
      }
      if (!validPhone(fields.phone.value)) {
        showError("Please add a valid Bangladeshi number, for example 01712 345 678.", fields.phone);
        return;
      }

      var at = new Date();
      var booking = {
        ref: S.refId(),
        at: at,
        service: service,
        pet: pet,
        dateLabel: prettyDate(fields.date.value),
        time: fields.time.value,
        location: location,
        address: fields.address.value.trim(),
        owner: fields.owner.value.trim(),
        phone: fields.phone.value.trim(),
        note: fields.note.value.trim()
      };

      if (isNewPet() && document.getElementById("save-new-pet") && document.getElementById("save-new-pet").checked) {
        S.savePet(pet);
      }
      S.saveProfile({
        name: booking.owner,
        phone: booking.phone,
        address: booking.address
      });
      S.addHistory({
        type: "care",
        ref: booking.ref,
        at: at.toISOString(),
        summary: service.name + " · " + pet.name + " · " + booking.dateLabel,
        total: service.price,
        link: "/care"
      });

      var url = S.waLink(buildMessage(booking));
      var win = null;
      try { win = window.open(url, "_blank", "noopener"); } catch (err) {}
      if (win) win.opener = null;

      var refEl = document.getElementById("care-ref");
      var waEl = document.getElementById("care-wa");
      var copyEl = document.getElementById("care-copy");
      var totalEl = document.getElementById("care-total-success");
      if (refEl) refEl.textContent = booking.ref;
      if (waEl) waEl.href = url;
      if (copyEl) {
        copyEl.textContent =
          "Press send in WhatsApp and we will confirm the slot. " + service.name + " for " + pet.name +
          " on " + booking.dateLabel + ", " + booking.time + ".";
      }
      if (totalEl) totalEl.textContent = S.money(service.price) + " · " + (location === "home" ? "Home visit" : "At the shop");

      if (main) main.hidden = true;
      if (success) {
        success.classList.add("is-show");
        success.setAttribute("tabindex", "-1");
        success.focus({ preventScroll: true });
      }
      if (window.lucide) window.lucide.createIcons();
      S.toast(win ? "WhatsApp opened with your appointment" : "Appointment ready — tap Open WhatsApp", "success");
    });
  }

  /* -------------------------------------------------------------- start -- */
  initDates();
  initTimes();
  renderServices();
  renderPets();
  fillOwner();
  renderSummary();
  if (window.lucide) window.lucide.createIcons();
})();
