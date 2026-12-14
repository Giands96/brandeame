/**
 * ContactForm behaviour — ported from BRANDEAME-referencia.html (#brief form
 * in #alcance, and its submit/copy handlers).
 *
 * Evidence: reference form builds a draft message from the checked services
 * and the textarea, shows an honest preview ("Vista previa. Todavía no se
 * ha enviado.") and copies the text to the clipboard. There is NO backend
 * endpoint in the reference, so this script never submits anywhere.
 *
 * Enhancement contract (see ContactForm.astro for markup/props):
 * - root: [data-contact-form]
 * - fieldset checkboxes: input[type="checkbox"][name="service"]
 * - textarea: [data-contact-need]
 * - draft block: [data-contact-draft] (starts hidden), message <p> inside
 * - copy button: [data-contact-copy]
 * - draft status: [data-draft-status] (role="status")
 * - form status: [data-form-status] (role="status") — inline validation /
 *   pending-channel messaging, always visible text (never colour-only).
 * - optional channel actions, only rendered by the component when the
 *   parent configured a real value:
 *     [data-whatsapp-link]  (digits-only number in href base)
 *     [data-email-link]
 *   On a valid submit the script appends ?text= / ?body= with the composed
 *   message. When not configured the component renders a "Por confirmar"
 *   notice instead — no link is ever invented here.
 * - optional context status written by TimeMeter: #extra-brief
 *   (only cleared, never required to exist).
 */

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
    const draftText = draft?.querySelector<HTMLElement>("p");
    const draftStatus = form.querySelector("[data-draft-status]");
    const formStatus = form.querySelector("[data-form-status]");
    const copyButton = form.querySelector<HTMLElement>("[data-contact-copy]");
    const whatsappLink = form.querySelector<HTMLAnchorElement>("[data-whatsapp-link]");
    const emailLink = form.querySelector<HTMLAnchorElement>("[data-email-link]");
    if (!need || !draft || !draftText) continue;
    form.dataset.enhanced = "contact-form";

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
            const extra = document.getElementById("extra-brief");
            if (extra) {
              extra.textContent =
                "Añadimos el contexto a tu consulta. Puedes editarlo antes de copiar el mensaje.";
            }
          }
        }
      }
    } catch {
      /* storage unavailable: form still works without the handoff */
    }

    const setStatus = (el: Element | null | undefined, text: string): void => {
      if (el) el.textContent = text;
    };

    form.addEventListener("input", () => {
      draft.hidden = true;
      need.setCustomValidity("");
      setStatus(formStatus, "");
      // Reference: typing in the textarea clears the TimeMeter context note.
      const extra = document.getElementById("extra-brief");
      if (extra && need.value) extra.textContent = "";
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const chosen = [...form.querySelectorAll<HTMLInputElement>('input[name="service"]:checked')].map(
        (el) => el.value,
      );
      if (!chosen.length && !need.value.trim()) {
        const referenceMessage = "Elige un servicio o cuéntanos qué quieres hacer.";
        need.setCustomValidity(referenceMessage);
        setStatus(formStatus, referenceMessage);
        need.reportValidity();
        need.focus({ preventScroll: true });
        return;
      }
      need.setCustomValidity("");

      const message = (
        "Hola, Brandeame. " +
        (chosen.length
          ? "Me interesa cotizar lo siguiente.\n" +
            chosen.map((value) => "• " + value).join("\n")
          : "Quisiera cotizar un proyecto.") +
        "\n\n" +
        need.value.trim()
      ).trim();

      draftText.textContent = message;
      draft.hidden = false;
      setStatus(draftStatus, "Vista previa. Todavía no se ha enviado.");
      setStatus(formStatus, "");

      // Only touch channel links the component actually rendered (i.e. only
      // when the parent configured a real WhatsApp number / email address).
      if (whatsappLink?.dataset.baseHref) {
        whatsappLink.href =
          whatsappLink.dataset.baseHref + "?text=" + encodeURIComponent(message);
      }
      if (emailLink?.dataset.baseHref) {
        emailLink.href =
          emailLink.dataset.baseHref + "?body=" + encodeURIComponent(message);
      }

      copyButton?.focus({ preventScroll: true });
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      draft.scrollIntoView({
        block: "nearest",
        behavior: reduced ? "instant" : "smooth",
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
