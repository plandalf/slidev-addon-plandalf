export function playable(
  active: boolean,
  context: string,
  playing: boolean,
  printing: boolean,
  overview: boolean,
) {
  return active && context === "slide" && playing && !printing && !overview;
}

export function load(src: string) {
  if (document.querySelector('script[src="' + src + '"]')) return;
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  document.head.append(script);
}

type Handle = { close(): void };
type Client = { from(el: Element): Handle | null; promo(slug: string): Handle };

// The SDK puts its fixed frame directly under body, outside the scaled slide.
// Observe only body children. Each component owns and releases its own lock.
export function protect(el: HTMLElement, lock: () => () => void) {
  let release: (() => void) | undefined;
  const sync = () => {
    const locked =
      document.getElementById("plandalf-checkout-frame") ||
      el.contains(document.activeElement);
    if (locked) release ??= lock();
    else {
      release?.();
      release = undefined;
    }
  };
  const observer = new MutationObserver(sync);
  observer.observe(document.body, { childList: true });
  el.addEventListener("focusin", sync);
  el.addEventListener("focusout", sync);
  sync();
  return () => {
    observer.disconnect();
    el.removeEventListener("focusin", sync);
    el.removeEventListener("focusout", sync);
    const sdk = (window as Window & { plandalf?: Client }).plandalf;
    sdk?.from?.(el)?.close();
    if (el.dataset.plandalfPromo)
      sdk?.promo?.(el.dataset.plandalfPromo)?.close();
    release?.();
  };
}
