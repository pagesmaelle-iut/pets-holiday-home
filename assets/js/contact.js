/* Pets Holiday Home — formulaire de la page Contact.

   ENVOI DU FORMULAIRE
   Un site statique ne peut pas envoyer d'e-mail tout seul : l'envoi passe par
   le service Web3Forms (https://web3forms.com).

   POUR L'ACTIVER : coller la clé reçue par e-mail entre les guillemets de
   WEB3FORMS_KEY ci-dessous. Tant que la clé est vide, le bouton ouvre la
   messagerie du visiteur avec la demande déjà rédigée (solution de secours).

   L'offre gratuite n'accepte pas les pièces jointes : le formulaire n'a donc
   pas de champ photo, le visiteur l'envoie par e-mail en répondant à Valérie.
 */

(function () {
  "use strict";

  var WEB3FORMS_KEY = "8a5847a0-54ee-4531-81f3-2f928a2c1e4e";
  var FORM_ENDPOINT = "https://api.web3forms.com/submit";
  var MAIL_TO = "valchris9@hotmail.fr";

  var T = {
    fr: {
      missing: "Merci d'indiquer une adresse e-mail ou un téléphone, pour que Valérie puisse vous répondre.",
      email: "L'adresse e-mail ne semble pas valide.",
      dates: "La date de fin doit être après la date de début.",
      sending: "Envoi en cours…",
      sent: "Merci ! Votre demande a bien été envoyée. Je vous réponds très vite : vous pourrez alors m'envoyer une photo de votre animal.",
      failed: "L'envoi n'a pas fonctionné. Merci de réessayer dans quelques minutes.",
      mail: "Votre messagerie s'ouvre avec la demande déjà rédigée. Il ne reste qu'à l'envoyer.",
      subject: "Demande de garde",
      labels: ["Nom", "Téléphone", "E-mail", "Animal", "Espèce", "Race", "Nombre d'animaux", "Service", "Du", "Au"]
    },
    en: {
      missing: "Please give an email address or a phone number so that Valérie can reply.",
      email: "The email address does not look valid.",
      dates: "The end date must be after the start date.",
      sending: "Sending…",
      sent: "Thank you! Your request has been sent. I will reply very soon: you can then send me a photo of your pet.",
      failed: "Sending did not work. Please try again in a few minutes.",
      mail: "Your email app is opening with the request already written. You only need to send it.",
      subject: "Pet sitting request",
      labels: ["Name", "Phone", "Email", "Pet", "Species", "Breed", "Number of pets", "Service", "From", "To"]
    },
    es: {
      missing: "Por favor, indique un correo electrónico o un teléfono para que Valérie pueda responderle.",
      email: "El correo electrónico no parece válido.",
      dates: "La fecha de fin debe ser posterior a la fecha de inicio.",
      sending: "Enviando…",
      sent: "¡Gracias! Su solicitud se ha enviado correctamente. Le responderé muy pronto: entonces podrá enviarme una foto de su animal.",
      failed: "El envío no ha funcionado. Por favor, inténtelo de nuevo en unos minutos.",
      mail: "Se abre su aplicación de correo con la solicitud ya redactada. Solo queda enviarla.",
      subject: "Solicitud de cuidado",
      labels: ["Nombre", "Teléfono", "Correo", "Animal", "Especie", "Raza", "Número de animales", "Servicio", "Del", "Al"]
    }
  };

  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = document.getElementById("form-status");
  var from = document.getElementById("f-from");
  var to = document.getElementById("f-to");
  var service = document.getElementById("f-service");

  function t() { return T[document.documentElement.lang] || T.fr; }

  function say(kind, text) {
    status.className = "form-status " + (kind === "error" ? "is-error" : "is-ok");
    status.textContent = text;
  }

  /* Service présélectionné depuis la page Services (contact.html?service=visites) */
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

  function frDate(iso) {
    var p = iso.split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var txt = t();

    /* Aucun champ n'est obligatoire, mais il faut au moins un moyen de répondre */
    if (!String(d.get("email")).trim() && !String(d.get("telephone")).trim()) {
      say("error", txt.missing);
      document.getElementById("f-email").focus();
      return;
    }
    if (!document.getElementById("f-email").checkValidity()) { say("error", txt.email); return; }
    if (d.get("du") && d.get("au") && d.get("au") < d.get("du")) { say("error", txt.dates); return; }

    if (WEB3FORMS_KEY) {
      if (d.get("botcheck")) return; /* champ piège rempli : c'est un robot */
      var out = new FormData();
      out.append("access_key", WEB3FORMS_KEY);
      out.append("subject", txt.subject + (String(d.get("nom")).trim() ? " - " + d.get("nom") : ""));
      out.append("from_name", "Site Pets Holiday Home");
      out.append("Nom", d.get("nom"));
      out.append("email", d.get("email"));
      out.append("Téléphone", d.get("telephone"));
      out.append("Animal", d.get("animal"));
      out.append("Espèce", d.get("espece"));
      out.append("Race", d.get("race"));
      out.append("Nombre d'animaux", d.get("nombre"));
      out.append("Service", d.get("service"));
      out.append("Du", frDate(d.get("du")));
      out.append("Au", frDate(d.get("au")));
      out.append("Message", String(d.get("message") || "").trim());

      var button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      say("ok", txt.sending);
      fetch(FORM_ENDPOINT, { method: "POST", body: out, headers: { Accept: "application/json" } })
        .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
        .then(function (res) {
          if (!res.success) throw new Error(res.message || "refus");
          form.reset();
          say("ok", txt.sent);
        })
        .catch(function () { say("error", txt.failed); })
        .then(function () { button.disabled = false; });
      return;
    }

    var values = [d.get("nom"), d.get("telephone"), d.get("email"), d.get("animal"), d.get("espece"),
                  d.get("race"), d.get("nombre"), d.get("service"), frDate(d.get("du")), frDate(d.get("au"))];
    var lines = [];
    values.forEach(function (v, i) { if (v) lines.push(txt.labels[i] + " : " + v); });
    var message = String(d.get("message") || "").trim();
    if (message) lines.push("", message);

    window.location.href = "mailto:" + MAIL_TO +
      "?subject=" + encodeURIComponent(txt.subject + (String(d.get("nom")).trim() ? " - " + d.get("nom") : "")) +
      "&body=" + encodeURIComponent(lines.join("\n"));
    say("ok", txt.mail);
  });
})();
