/* Pets Holiday Home — comportements communs à toutes les pages.
   - Langue : le français est écrit dans le HTML, l'anglais et l'espagnol viennent de assets/js/en.js et es.js.
   - Menu mobile, boutons « Copier », année du pied de page. */

/* Clé du service de formulaires Web3Forms (demandes de garde et avis) */
window.PHH_WEB3FORMS_KEY = "8a5847a0-54ee-4531-81f3-2f928a2c1e4e";

/* Adresse du « carnet d'avis » (Google Sheets + Apps Script, voir outils/avis-google-apps-script.txt).
   Vide : les avis arrivent seulement par e-mail et ne sont pas publiés. */
window.PHH_AVIS_URL = "https://script.google.com/macros/s/AKfycbykFyNUrACuR6V62Kdcfi8KCC6GpMXec1saGbL_T9DCtpuvjpTikp6Tkgde1Q4Tb-JrCg/exec";

(function () {
  "use strict";

  var DICTS = { en: window.PHH_EN || {}, es: window.PHH_ES || {} };
  var STORAGE_KEY = "phh-lang";
  var UI = {
    fr: { copy: "Copier", copied: "Copié !" },
    en: { copy: "Copy", copied: "Copied!" },
    es: { copy: "Copiar", copied: "¡Copiado!" }
  };
  var ATTRS = ["alt", "placeholder", "aria-label", "title", "content"];
  var current = "fr";

  /* ----- Langue ----- */
  function remember(el, slot, value) {
    if (!el.__fr) el.__fr = {};
    if (!(slot in el.__fr)) el.__fr[slot] = value;
  }

  function applyLang(lang) {
    current = lang === "en" || lang === "es" ? lang : "fr";
    var dict = DICTS[current];
    document.documentElement.lang = current;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      remember(el, "html", el.innerHTML);
      if (dict && dict[key] !== undefined) el.innerHTML = dict[key];
      else el.innerHTML = el.__fr.html;
    });

    ATTRS.forEach(function (attr) {
      document.querySelectorAll("[data-i18n-" + attr + "]").forEach(function (el) {
        var key = el.getAttribute("data-i18n-" + attr);
        remember(el, attr, el.getAttribute(attr));
        if (dict && dict[key] !== undefined) el.setAttribute(attr, dict[key]);
        else el.setAttribute(attr, el.__fr[attr]);
      });
    });

    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === current));
    });

    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.textContent = UI[current].copy;
      btn.classList.remove("is-done");
    });
  }

  function initialLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "fr" || saved === "en" || saved === "es") return saved;
    } catch (e) { /* stockage indisponible */ }
    var nav = (navigator.language || "fr").toLowerCase().slice(0, 2);
    return nav === "fr" || nav === "es" ? nav : "en";
  }

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var lang = btn.getAttribute("data-lang");
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignoré */ }
      applyLang(lang);
    });
  });

  applyLang(initialLang());

  /* ----- Menu mobile ----- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ----- Boutons « Copier » ----- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      if (ok) resolve(); else reject(new Error("copy failed"));
    });
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy")).then(function () {
        btn.textContent = UI[current].copied;
        btn.classList.add("is-done");
        setTimeout(function () {
          btn.textContent = UI[current].copy;
          btn.classList.remove("is-done");
        }, 2000);
      }).catch(function () { /* la coordonnée reste lisible à l'écran */ });
    });
  });

  /* ----- Galerie photos : un clic ouvre la photo en grand ----- */
  var gallery = document.querySelector("[data-lightbox]");
  if (gallery && typeof HTMLDialogElement !== "undefined") {
    var box = document.createElement("dialog");
    box.className = "lightbox";
    box.innerHTML = '<button type="button" aria-label="Fermer / Close">×</button><img alt="">';
    document.body.appendChild(box);
    var big = box.querySelector("img");
    gallery.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (!link) return;
      e.preventDefault();
      var thumb = link.querySelector("img");
      big.src = link.href;
      big.alt = thumb ? thumb.alt : "";
      box.showModal();
    });
    box.addEventListener("click", function (e) {
      if (e.target !== big) box.close();
    });
  }

  /* ----- Avis clients : lus dans le carnet en ligne (page avis-clients.html) ----- */
  var reviewsBox = document.getElementById("reviews-list");
  function showReviews(reviews) {
    if (!reviewsBox || !reviews || !reviews.length) return;
    reviews.forEach(function (r) {
      if (!r || !String(r.texte || "").trim()) return;
      var note = Math.max(1, Math.min(5, parseInt(r.note, 10) || 5));
      var card = document.createElement("figure");
      card.className = "review";
      var stars = document.createElement("div");
      stars.className = "review-stars";
      stars.setAttribute("role", "img");
      stars.setAttribute("aria-label", note + " / 5");
      stars.textContent = "★★★★★".slice(0, note) + "☆☆☆☆☆".slice(0, 5 - note);
      var text = document.createElement("blockquote");
      text.textContent = String(r.texte);
      var who = document.createElement("figcaption");
      var name = document.createElement("strong");
      name.textContent = String(r.prenom || "");
      if (name.textContent.trim()) who.appendChild(name);
      var detail = [r.animal, r.service].filter(Boolean).join(" · ");
      if (detail) {
        var small = document.createElement("span");
        small.textContent = detail;
        who.appendChild(small);
      }
      card.appendChild(stars);
      card.appendChild(text);
      if (name.textContent.trim() || detail) card.appendChild(who);
      reviewsBox.appendChild(card);
    });
    if (reviewsBox.children.length) document.getElementById("reviews").hidden = false;
  }
  function reviewsDone() {
    var empty = document.getElementById("reviews-empty");
    if (empty) empty.hidden = reviewsBox.children.length > 0;
  }
  if (reviewsBox) {
    if (window.PHH_AVIS_URL) {
      fetch(window.PHH_AVIS_URL)
        .then(function (r) { return r.json(); })
        .then(function (list) { showReviews(Array.isArray(list) ? list.slice(0, 60) : []); })
        .catch(function () {})
        .then(function () { showReviews(window.PHH_AVIS || []); reviewsDone(); });
    } else {
      showReviews(window.PHH_AVIS || []);
      reviewsDone();
    }
  }

  /* ----- Année du pied de page ----- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
