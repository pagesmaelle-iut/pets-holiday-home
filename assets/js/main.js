/* Pets Holiday Home — comportements communs à toutes les pages.
   - Langue : le français est écrit dans le HTML, l'anglais et l'espagnol viennent de assets/js/en.js et es.js.
   - Menu mobile, boutons « Copier », année du pied de page. */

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

  /* ----- Année du pied de page ----- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
