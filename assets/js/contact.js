/* Pets Holiday Home — formulaire de la page Contact.

   ENVOI DU FORMULAIRE
   Un site statique ne peut pas envoyer d'e-mail tout seul. Deux modes :
   1. FORM_ENDPOINT vide (état actuel) : le bouton ouvre la messagerie du visiteur
      avec la demande déjà rédigée. La photo doit alors être jointe à la main.
   2. FORM_ENDPOINT renseigné avec l'adresse d'un service de formulaires :
      la demande et la photo sont envoyées directement depuis le site. */

(function () {
  "use strict";

  var FORM_ENDPOINT = "";
  var MAIL_TO = "valerielethor@laposte.net";
  var MAX_PHOTO = 5 * 1024 * 1024;

  var T = {
    fr: {
      missing: "Merci de remplir les champs obligatoires.",
      email: "L'adresse e-mail ne semble pas valide.",
      dates: "La date de fin doit être après la date de début.",
      photo: "La photo dépasse 5 Mo. Merci d'en choisir une plus légère.",
      sending: "Envoi en cours…",
      sent: "Merci ! Votre demande a bien été envoyée. Je vous réponds très vite.",
      failed: "L'envoi n'a pas fonctionné. Vous pouvez me joindre par téléphone ou par e-mail.",
      mail: "Votre messagerie s'ouvre avec la demande déjà rédigée. Il ne reste qu'à l'envoyer.",
      mailPhoto: "Votre messagerie s'ouvre avec la demande déjà rédigée. Pensez à y joindre la photo de votre animal avant d'envoyer.",
      subject: "Demande de garde",
      labels: ["Nom", "Téléphone", "E-mail", "Animal", "Espèce", "Race", "Nombre d'animaux", "Formule", "Du", "Au"]
    },
    en: {
      missing: "Please fill in the required fields.",
      email: "The email address does not look valid.",
      dates: "The end date must be after the start date.",
      photo: "The photo is larger than 5 MB. Please choose a smaller one.",
      sending: "Sending…",
      sent: "Thank you! Your request has been sent. I will reply very soon.",
      failed: "Sending did not work. You can reach me by phone or by email.",
      mail: "Your email app is opening with the request already written. You only need to send it.",
      mailPhoto: "Your email app is opening with the request already written. Remember to attach your pet's photo before sending.",
      subject: "Pet sitting request",
      labels: ["Name", "Phone", "Email", "Pet", "Species", "Breed", "Number of pets", "Service", "From", "To"]
    }
  };

  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = document.getElementById("form-status");
  var from = document.getElementById("f-from");
  var to = document.getElementById("f-to");
  var photo = document.getElementById("f-photo");
  var service = document.getElementById("f-service");

  function t() { return T[document.documentElement.lang === "en" ? "en" : "fr"]; }

  function say(kind, text) {
    status.className = "form-status " + (kind === "error" ? "is-error" : "is-ok");
    status.textContent = text;
  }

  /* Formule présélectionnée depuis la page Services (contact.html?service=visites) */
  var wanted = new URLSearchParams(window.location.search).get("service");
  if (wanted) {
    Array.prototype.forEach.call(service.options, function (opt) {
      if (opt.getAttribute("data-slug") === wanted) service.value = opt.value;
    });
  }

  /* Dates : pas de date passée, et la fin ne peut pas précéder le début */
  var now = new Date();
  var today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  from.min = today;
  to.min = today;
  from.addEventListener("change", function () {
    to.min = from.value || today;
    if (to.value && from.value && to.value < from.value) to.value = from.value;
  });

  /* Aperçu de la photo choisie */
  var preview = document.getElementById("photo-preview");
  var previewImg = document.getElementById("photo-preview-img");
  var previewName = document.getElementById("photo-preview-name");
  photo.addEventListener("change", function () {
    var file = photo.files && photo.files[0];
    if (previewImg.src) URL.revokeObjectURL(previewImg.src);
    if (!file) { preview.classList.remove("is-shown"); return; }
    if (file.size > MAX_PHOTO) {
      photo.value = "";
      preview.classList.remove("is-shown");
      say("error", t().photo);
      return;
    }
    previewImg.src = URL.createObjectURL(file);
    previewName.textContent = file.name;
    preview.classList.add("is-shown");
  });

  function frDate(iso) {
    var p = iso.split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var txt = t();

    if (!String(d.get("nom")).trim() || !String(d.get("email")).trim() || !d.get("du") || !d.get("au")) {
      say("error", txt.missing);
      var firstEmpty = form.querySelector("[required]:invalid");
      if (firstEmpty) firstEmpty.focus();
      return;
    }
    if (!document.getElementById("f-email").checkValidity()) { say("error", txt.email); return; }
    if (d.get("au") < d.get("du")) { say("error", txt.dates); return; }

    if (FORM_ENDPOINT) {
      say("ok", txt.sending);
      fetch(FORM_ENDPOINT, { method: "POST", body: d, headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          form.reset();
          preview.classList.remove("is-shown");
          say("ok", txt.sent);
        })
        .catch(function () { say("error", txt.failed); });
      return;
    }

    var values = [d.get("nom"), d.get("telephone"), d.get("email"), d.get("animal"), d.get("espece"),
                  d.get("race"), d.get("nombre"), d.get("formule"), frDate(d.get("du")), frDate(d.get("au"))];
    var lines = [];
    values.forEach(function (v, i) { if (v) lines.push(txt.labels[i] + " : " + v); });
    var message = String(d.get("message") || "").trim();
    if (message) lines.push("", message);

    var hasPhoto = photo.files && photo.files.length > 0;
    window.location.href = "mailto:" + MAIL_TO +
      "?subject=" + encodeURIComponent(txt.subject + " - " + d.get("nom")) +
      "&body=" + encodeURIComponent(lines.join("\n"));
    say("ok", hasPhoto ? txt.mailPhoto : txt.mail);
  });
})();
