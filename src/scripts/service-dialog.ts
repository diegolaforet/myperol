import { bindAttribute, bindText } from "../i18n/client";

const contexts = { vivienda: "home", garaje: "garage", "local-comercial": "business" } as const;
type Space = keyof typeof contexts;
type System = "epoxy" | "mineral";

export function initializeServiceCards() {
  const dialog = document.querySelector<HTMLDialogElement>("#service-detail");
  if (!dialog) return;
  const cards = document.querySelectorAll<HTMLElement>(".service-card-expandable:not([aria-disabled='true'])");
  const serviceButtons = dialog.querySelectorAll<HTMLButtonElement>("[data-detail-service]");
  const systemButtons = dialog.querySelectorAll<HTMLButtonElement>("[data-detail-system]");
  const diagrams = dialog.querySelectorAll<HTMLElement>("[data-detail-diagram]");
  const quote = dialog.querySelector<HTMLAnchorElement>("[data-service-price-space]");
  const name = dialog.querySelector("[data-detail-name]");
  const listeners = new AbortController();
  const { signal } = listeners;
  let trigger: HTMLElement | undefined;
  let space: Space = "vivienda";
  let system: System = "epoxy";

  const render = () => {
    const context = contexts[space];
    serviceButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.detailService === space)));
    systemButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.detailSystem === system)));
    diagrams.forEach(figure => { figure.hidden = figure.dataset.detailDiagram !== system; });
    if (name) name.textContent = Array.from(serviceButtons).find(button => button.dataset.detailService === space)?.textContent?.trim() || "";
    const content = {
      title: `detail_${system}_title`,
      method: `detail_layer_${system}`,
      category: `detail_${context}_category`,
      finish: `detail_${system}_finish`,
      intro: `detail_${context}_${system}_intro`,
      description: `detail_${context}_${system}_description`,
      uses: `detail_${context}_${system}_uses`,
    };
    for (const [field, key] of Object.entries(content)) bindText(dialog.querySelector(`[data-detail-${field}]`), key);
    bindText(dialog.querySelector("[data-detail-thickness]"), `detail_${system}_thickness`);
    if (quote) {
      quote.dataset.servicePriceSpace = space;
      quote.href = `/?reset=1&space=${encodeURIComponent(space)}&contacto=1#calculadora`;
    }
  };

  for (const card of cards) {
    const cardSpace = card.dataset.priceSpace;
    if (!cardSpace || !Object.hasOwn(contexts, cardSpace)) continue;
    card.dataset.expansionReady = "true";
    card.setAttribute("role", "button");
    card.setAttribute("aria-haspopup", "dialog");
    bindAttribute(card, "aria-label", "service_open", { service: card.querySelector("h2")?.textContent?.trim() || "MyPerol" });
    const open = () => {
      if (dialog.open) return;
      trigger = card;
      space = cardSpace as Space;
      system = "epoxy";
      render();
      dialog.showModal();
      dialog.scrollTop = 0;
    };
    card.addEventListener("click", open, { signal });
    card.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      open();
    }, { signal });
  }

  for (const button of serviceButtons) button.addEventListener("click", () => {
    const next = button.dataset.detailService as Space;
    if (space === next) return;
    space = next;
    system = "epoxy";
    render();
  }, { signal });
  for (const button of systemButtons) button.addEventListener("click", () => {
    system = button.dataset.detailSystem === "mineral" ? "mineral" : "epoxy";
    render();
  }, { signal });

  dialog.querySelector("[data-detail-close]")?.addEventListener("click", () => dialog.close(), { signal });
  // The quote query opens the form on page load; do not turn it into a scroll-only link.
  quote?.addEventListener("click", event => event.stopPropagation(), { signal });
  dialog.addEventListener("close", () => {
    trigger?.focus({ preventScroll: true });
    trigger = undefined;
  }, { signal });
  document.addEventListener("astro:before-swap", () => {
    if (dialog.open) dialog.close();
    listeners.abort();
  }, { once: true, signal });
}
