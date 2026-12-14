/**
 * Catalog sticky art — ported from BRANDEAME-referencia.html (art clone +
 * updateScroll). The sticky .art stacks the four service visuals and CSS
 * ([data-show]) crossfades/rotates between them; this module clones the
 * art into each .offers article (the mobile inline visuals, hidden on
 * desktop by CSS) and, on scroll, sets data-show to the service whose
 * article top has passed 55% of the viewport height. It also toggles the
 * header `scrolled` shadow class, as the reference updateScroll did.
 */
export function initCatalogArt(scope: ParentNode = document): number {
  const art = scope.querySelector<HTMLElement>(".catalog .art");
  if (!art || art.dataset.enhanced === "catalog-art") return 0;
  art.dataset.enhanced = "catalog-art";

  const services = [...scope.querySelectorAll<HTMLElement>(".offers article")];
  if (!services.length) return 0;

  services.forEach((item, i) => {
    const graphic = art.cloneNode(true) as HTMLElement;
    graphic.dataset.show = String(i);
    [...graphic.children].forEach((child, n) => {
      if (i !== n) child.remove();
    });
    item.prepend(graphic);
  });

  let pending = false;
  const updateScroll = (): void => {
    pending = false;
    document.documentElement.classList.toggle("scrolled", window.scrollY > 15);
    if (window.innerWidth <= 800) return;
    const center = window.innerHeight * 0.55;
    let near = 0;
    services.forEach((el, i) => {
      if (el.getBoundingClientRect().top < center) near = i;
    });
    if (Number(art.dataset.show) !== near) art.dataset.show = String(near);
  };
  const schedule = (): void => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(updateScroll);
    }
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  updateScroll();

  return services.length;
}
