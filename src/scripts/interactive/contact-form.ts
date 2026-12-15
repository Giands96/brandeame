/**
 * ContactForm behaviour — chat-style brief for #alcance.
 *
 * Ported from BRANDEAME-referencia.html (#brief form) and extended into a
 * conversation: the visitor picks services (chips) and describes a task, the
 * composed message appears as their own bubble, and the bot replies with the
 * send actions. There is NO backend endpoint: this script only prepares the
 * message and builds wa.me / mailto links. It never sends anything.
 *
 * Enhancement contract (see ContactForm.astro for markup/props):
 * - root: [data-contact-form]
 * - fieldset checkboxes: input[type="checkbox"][name="service"]
 * - textarea: [data-contact-need]
 * - draft block: [data-contact-draft] (starts hidden)
 * - message text: [data-contact-message] (falls back to the first <p> in draft)
 * - draft status: [data-draft-status] (role="status")
 * - form status: [data-form-status] (role="status") — inline validation
 * - character counter: [data-contact-count] (optional)
 * - context note: [data-contact-extra] or #extra-brief (optional, written by
 *   the TimeMeter handoff)
 * - optional channel actions, only rendered by the component when the parent
 *   configured a real value:
 *     [data-whatsapp-link]  (digits-only number in href base)
 *     [data-email-link]
 *   On a valid submit the script appends ?text= / ?body= with the composed
 *   message. When not configured the component renders a "Por confirmar"
 *   notice instead — no link is ever invented here.
 * - copy button: [data-contact-copy] (optional; the chat layout drops it, an
 *   older layout may still render it)
 *
 * Interaction:
 * - Once prepared, the draft stays live: editing the textarea or toggling a
 *   chip recomposes the message and refreshes the channel links. Clearing
 *   everything hides the draft again.
 * - On narrow screens (<=800px, the site breakpoint) submit blurs the
 *   textarea (dismisses the mobile keyboard) and jumps straight to the
 *   prepared message with the first send action focused.
 */

const MOBILE_QUERY = "(max-width: 800px)";

/**
 * @param {ParentNode} [scope=document]
 * @returns {number} number of forms enhanced
 */
export function initContactForm(scope: ParentNode = document): number {
  const forms = (
    scope instanceof Element && scope.matches?.("[data-contact-form]")
      ? [scope]
      : [...scope.querySelectorAll("[data-contact-form]")]
  ) as HTMLElement[];

  for (const form of forms) {
    if (form.dataset.enhanced === "contact-form") continue;
    const need = form.querySelector<HTMLTextAreaElement>("[data-contact-need]");
    const draft = form.querySelector<HTMLElement>("[data-contact-draft]");
    const draftText =
      draft?.querySelector<HTMLElement>("[data-contact-message]") ??
      draft?.querySelector<HTMLElement>("p");
    const draftStatus = form.querySelector("[data-draft-status]");
    const formStatus = form.querySelector("[data-form-status]");
    const counter = form.querySelector<HTMLElement>("[data-contact-count]");
    const copyButton = form.querySelector<HTMLElement>("[data-contact-copy]");
    const whatsappLink = form.querySelector<HTMLAnchorElement>("[data-whatsapp-link]");
    const emailLink = form.querySelector<HTMLAnchorElement>("[data-email-link]");
    const extra = form.querySelector<HTMLElement>("[data-contact-extra]") ?? document.getElementById("extra-brief");
    if (!need || !draft || !draftText) continue;
    form.dataset.enhanced = "contact-form";

    let prepared = false;

    const setStatus = (el: Element | null | undefined, text: string): void => {
      if (el) el.textContent = text;
    };

    const updateCounter = (): void => {
      if (!counter) return;
      const max = need.maxLength > 0 ? need.maxLength : 800;
      const length = need.value.length;
      counter.textContent = length ? `${length} / ${max}` : "";
    };

    const chosenServices = (): string[] =>
      [...form.querySelectorAll<HTMLInputElement>('input[name="service"]:checked')].map((el) => el.value);

    const composeMessage = (chosen: string[]): string =>
      (
        "Hola, Brandeame. " +
        (chosen.length
          ? "Me interesa cotizar lo siguiente.\n" + chosen.map((value) => "• " + value).join("\n")
          : "Quisiera cotizar un proyecto.") +
        "\n\n" +
        need.value.trim()
      ).trim();

    const updateLinks = (message: string): void => {
      // Only touch channel links the component actually rendered (i.e. only
      // when the parent configured a real WhatsApp number / email address).
      if (whatsappLink?.dataset.baseHref) {
        whatsappLink.href = whatsappLink.dataset.baseHref + "?text=" + encodeURIComponent(message);
      }
      if (emailLink?.dataset.baseHref) {
        emailLink.href = emailLink.dataset.baseHref + "?body=" + encodeURIComponent(message);
      }
    };

    const renderDraft = (): boolean => {
      const chosen = chosenServices();
      if (!chosen.length && !need.value.trim()) {
        draft.hidden = true;
        prepared = false;
        setStatus(draftStatus, "");
        return false;
      }
      const message = composeMessage(chosen);
      draftText.textContent = message;
      draft.hidden = false;
      updateLinks(message);
      setStatus(draftStatus, "Vista previa. Todavía no se ha enviado.");
      return true;
    };

    // Cross-page TimeMeter handoff (multipage): apply a pending estimate
    // sentence from the time calculator once, then clear it.
    try {
      const pendingContext = window.sessionStorage.getItem("brandeame-time-context");
      if (pendingContext) {
        window.sessionStorage.removeItem("brandeame-time-context");
        if (!need.value.includes(pendingContext)) {
          const maxLength = need.maxLength > 0 ? need.maxLength : 800;
          const next = [need.value.trim(), pendingContext].filter(Boolean).join("\n\n");
          if (next.length <= maxLength) {
            need.value = next;
            need.dataset.time = pendingContext;
            if (extra) {
              extra.textContent =
                "Añadimos el contexto a tu consulta. Puedes editarlo antes de preparar el mensaje.";
            }
          }
        }
      }
    } catch {
      /* storage unavailable: form still works without the handoff */
    }

    updateCounter();

    form.addEventListener("input", (event) => {
      need.setCustomValidity("");
      setStatus(formStatus, "");
      updateCounter();
      // Reference: typing in the textarea clears the TimeMeter context note.
      if (extra && need.value && event.target === need) extra.textContent = "";
      // Once the message has been prepared, keep it in sync with edits.
      if (prepared) renderDraft();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const chosen = chosenServices();
      if (!chosen.length && !need.value.trim()) {
        const referenceMessage = "Elige un servicio o cuéntanos qué quieres hacer.";
        need.setCustomValidity(referenceMessage);
        setStatus(formStatus, referenceMessage);
        need.reportValidity();
        need.focus({ preventScroll: true });
        return;
      }
      need.setCustomValidity("");
      setStatus(formStatus, "");

      prepared = true;
      renderDraft();

      const mobile = window.matchMedia(MOBILE_QUERY).matches;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior: ScrollBehavior = reduced ? "instant" : "smooth";

      // Mobile: drop the keyboard so the prepared message and send actions
      // get the whole screen, then jump straight to them.
      if (mobile) need.blur();

      const firstAction =
        draft.querySelector<HTMLElement>("[data-whatsapp-link], [data-email-link], a") ?? copyButton;
      firstAction?.focus({ preventScroll: true });

      draft.scrollIntoView({
        block: mobile ? "start" : "nearest",
        behavior,
      });
    });

    copyButton?.addEventListener("click", async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(draftText.textContent ?? "");
        ok = true;
      } catch {
        const range = document.createRange();
        range.selectNodeContents(draftText);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        try {
          ok = document.execCommand("copy");
        } catch {
          ok = false;
        }
      }
      setStatus(
        draftStatus,
        ok
          ? "Texto copiado."
          : "Texto seleccionado. Usa la opción Copiar de tu dispositivo.",
      );
    });
  }
  return forms.length;
}
