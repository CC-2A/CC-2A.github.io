const header = document.querySelector(".site-header");
const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
const main = document.querySelector("main");

if (main && !main.id) {
  main.id = "main-content";
}

if (main && !document.querySelector(".skip-link")) {
  const skipLink = document.createElement("a");
  skipLink.className = "skip-link";
  skipLink.href = "#main-content";
  skipLink.textContent = "Aller au contenu";
  document.body.prepend(skipLink);
}

function closeMenu({ returnFocus = false } = {}) {
  if (!toggle || !nav) return;
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Ouvrir le menu");
  document.body.classList.remove("nav-open");
  if (returnFocus) toggle.focus();
}

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
    document.body.classList.toggle("nav-open", isOpen);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      closeMenu({ returnFocus: true });
    }
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1021px)").matches) closeMenu();
  });
}

function updateHeader() {
  if (header) header.classList.toggle("is-scrolled", window.scrollY > 12);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// Préparer un texte dans l'appareil du visiteur, sans stockage ni envoi automatique.
const prompts = {
  "Plomberie": "Quel équipement est concerné et que constatez-vous ?",
  "Recherche de fuite": "Où sont les traces et depuis quand ? Précisez si le problème est permanent.",
  "Dépannage plomberie": "Quelle pièce fuit ou ne fonctionne plus ? Si la fuite est en cours, appelez directement.",
  "Chauffe-eau": "Indiquez la panne, la capacité et l’accès au ballon, si vous les connaissez.",
  "Débouchage": "Quelles évacuations sont touchées ? L’eau s’écoule-t-elle encore ?",
  "Salle de bain adaptée": "Précisez les équipements à modifier et les dimensions disponibles. Évitez les informations médicales.",
  "Syndic, agence ou bailleur": "Précisez la référence du bon de travaux, le bâtiment et la panne, sans code d’accès ni coordonnées de tiers.",
  "Radiateur ou chauffage": "Quel radiateur est concerné ? Précisez la panne et les dimensions si possible.",
  "Rénovation sanitaire": "Décrivez les travaux souhaités et l’installation actuelle."
};
if (main?.dataset.topic && typeof HTMLDialogElement !== "undefined" && HTMLDialogElement.prototype.showModal) {
  const box = document.createElement("dialog");
  box.className = "request-box";
  box.setAttribute("aria-labelledby","request-title");
  box.innerHTML = `
    <button class="dismiss" type="button" aria-label="Fermer">×</button>
    <h2 id="request-title">Préparer ma demande</h2>
    <form method="dialog" autocomplete="off">
      <label for="job">Votre besoin</label>
      <select id="job"></select>
      <label for="town">Commune ou quartier</label>
      <input id="town" maxlength="60" placeholder="Ex. Ajaccio, Mezzavia" required pattern=".*\\S.*">
      <label for="detail">Votre message</label>
      <p id="tip"></p>
      <textarea id="detail" rows="3" maxlength="360" required aria-describedby="tip"></textarea>
      <p>Choisissez votre messagerie pour y ouvrir le texte. Vous pourrez le relire, joindre vos photos et confirmer l’envoi.</p>
      <div class="outgoing">
        <button class="btn btn-primary" type="submit" value="mail">Par e-mail</button>
        <button class="btn cc2a-wa" type="submit" value="wa">WhatsApp</button>
      </div>
      <button class="copy" type="submit" value="copy">Copier le message</button>
      <p role="status"></p>
      <p>Pour une urgence, appelez le <a href="tel:+33603828167">06 03 82 81 67</a>.</p>
    </form>`;
  document.body.append(box);
  const [job,town,detail] = box.querySelectorAll("select,input,textarea");
  const status = box.querySelector("[role=status]");
  Object.keys(prompts).forEach(topic => job.add(new Option(topic,topic)));
  job.value = main.dataset.topic;
  function refresh() {
    box.querySelector("#tip").textContent = prompts[job.value];
    status.textContent = "";
    detail.setCustomValidity(detail.value && !detail.value.trim() ? "Décrivez votre demande." : "");
  }
  refresh();
  box.addEventListener("input",refresh);
  document.querySelectorAll("[data-request]").forEach(link => {
    link.setAttribute("aria-haspopup","dialog");
    link.addEventListener("click",event => {
      event.preventDefault();
      status.textContent = "";
      box.showModal();
    });
  });
  box.querySelector(".dismiss").addEventListener("click",() => box.close());
  box.querySelector("form").addEventListener("submit", async event => {
    event.preventDefault();
    const mode = event.submitter?.value;
    const message = ["Bonjour CC-2A,", "Objet : " + job.value, "Secteur : " + town.value.trim(),detail.value.trim(),"Merci de me recontacter."].join("\r\n");
    status.textContent = "";
    if (mode === "copy") {
      try {
        await navigator.clipboard.writeText(message);
        status.textContent = "Message copié. Adresse : cc2a.services@gmail.com";
      } catch {
        status.textContent = "Copiez le texte ci-dessous pour cc2a.services@gmail.com";
        const field = document.createElement("textarea");
        field.readOnly = true;
        field.value = message;
        field.setAttribute("aria-label","Message à copier");
        status.append(field);
        field.select();
      }
    } else if (mode === "wa") {
      window.open("https://wa.me/33603828167?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
    } else {
      window.location.href = "mailto:cc2a.services@gmail.com?subject=" + encodeURIComponent(job.value + " – " + town.value.trim()) + "&body=" + encodeURIComponent(message);
    }
  });
}
