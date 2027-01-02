/* Pets Holiday Home — formulaire de la page « Laisser un avis » (avis.html).
   Cette page n'est pas dans le menu : Valérie en envoie le lien à ses clients.
   Si window.PHH_AVIS_URL est renseignée (voir main.js), l'avis est enregistré dans le carnet en ligne
   et apparaît tout de suite sur la page Avis (avis-clients.html) ; Valérie reçoit aussi un e-mail.
   Sinon, l'avis arrive seulement par e-mail et n'est pas publié. */

(function () {
  "use strict";

  var KEY = window.PHH_WEB3FORMS_KEY || "";
  var ENDPOINT = "https://api.web3forms.com/submit";
  var BOOK = window.PHH_AVIS_URL || "";

  var T = {
    fr: {
      text: "Merci d'écrire quelques mots avant d'envoyer.",
      note: "Merci de choisir une note, de 1 à 5 étoiles.",
      consent: "Merci de cocher la case pour autoriser la publication de votre avis.",
      sending: "Envoi en cours…",
      sent: "Merci beaucoup ! Votre avis a bien été envoyé.",
      published: "Merci beaucoup ! Votre avis est publié sur la page Avis du site.",
      failed: "L'envoi n'a pas fonctionné. Merci de réessayer dans quelques minutes.",
      yes: "Oui"
    },
    en: {
      text: "Please write a few words before sending.",
      note: "Please choose a rating, from 1 to 5 stars.",
      consent: "Please tick the box to allow your review to be published.",
      sending: "Sending…",
      sent: "Thank you very much! Your review has been sent.",
      published: "Thank you very much! Your review is now on the Reviews page of the site.",
      failed: "Sending did not work. Please try again in a few minutes.",
      yes: "Yes"
    },
    es: {
      text: "Por favor, escriba unas palabras antes de enviar.",
      note: "Por favor, elija una valoración, de 1 a 5 estrellas.",
      consent: "Por favor, marque la casilla para autorizar la publicación de su opinión.",
      sending: "Enviando…",
      sent: "¡Muchas gracias! Su opinión se ha enviado correctamente.",
      published: "¡Muchas gracias! Su opinión ya está publicada en la página Opiniones del sitio.",
      failed: "El envío no ha funcionado. Por favor, inténtelo de nuevo en unos minutos.",
      yes: "Sí"
    }
  };

  var form = document.getElementById("review-form");
  if (!form) return;
  var status = document.getElementById("review-status");

  function t() { return T[document.documentElement.lang] || T.fr; }
  function say(kind, text) {
    status.className = "form-status " + (kind === "error" ? "is-error" : "is-ok");
    status.textContent = text;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var txt = t();
    var text = String(d.get("avis") || "").trim();

    if (!text) { say("error", txt.text); document.getElementById("a-text").focus(); return; }
    if (!d.get("note")) { say("error", txt.note); return; }
    if (!d.get("accord")) { say("error", txt.consent); document.getElementById("a-consent").focus(); return; }
    if (d.get("botcheck")) return;
    if (!KEY && !BOOK) { say("error", txt.failed); return; }

    var prenom = String(d.get("prenom") || "").trim();
    var out = new FormData();
    out.append("access_key", KEY);
    out.append("subject", "Nouvel avis" + (prenom ? " - " + prenom : ""));
    out.append("from_name", "Site Pets Holiday Home");
    out.append("Prénom", prenom);
    out.append("Animal", String(d.get("animal") || "").trim());
    out.append("Service", d.get("service"));
    out.append("Note", d.get("note") + " / 5");
    out.append("Avis", text);
    out.append("Accord pour publication", txt.yes);

    var button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    say("ok", txt.sending);
    function mail() {
      if (!KEY) return Promise.reject(new Error("pas de clé"));
      return fetch(ENDPOINT, { method: "POST", body: out, headers: { Accept: "application/json" } })
        .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
        .then(function (res) { if (!res.success) throw new Error(res.message || "refus"); });
    }
    function book() {
      var b = new URLSearchParams();
      b.append("prenom", prenom);
      b.append("animal", String(d.get("animal") || "").trim());
      b.append("service", d.get("service"));
      b.append("note", d.get("note"));
      b.append("texte", text);
      return fetch(BOOK, { method: "POST", body: b })
        .then(function (r) { return r.json(); })
        .then(function (res) { if (!res.ok) throw new Error("refus"); });
    }
    var sending = BOOK
      ? book().then(function () { return mail().catch(function () {}); })
      : mail();
    sending
      .then(function () {
        form.reset();
        say("ok", BOOK ? txt.published : txt.sent);
      })
      .catch(function () { say("error", txt.failed); })
      .then(function () { button.disabled = false; });
  });
})();
