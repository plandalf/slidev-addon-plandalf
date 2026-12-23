// @vitest-environment happy-dom
import { beforeEach, expect, it, vi } from "vitest";
import { createApp, ref, nextTick } from "vue";
import { component } from "./src/component";
import { settings, element } from "./src/options";
import { validate } from "./setup/transformers";
const active = ref(true),
  context = ref("slide"),
  playing = ref(true),
  printing = ref(false),
  overview = ref(false);
const release = vi.fn(),
  lock = vi.fn(() => release);
vi.mock("@slidev/client", () => ({
  slideHeight: { value: 552 },
  useSlideContext: () => ({
    $renderContext: context,
    $slidev: {
      configs: { plandalf: { host: "shop.plandalf.dev", mode: "test" } },
    },
  }),
  useNav: () => ({ isPlaying: playing, isPrintMode: printing }),
  useIsSlideActive: () => active,
  lockShortcuts: () => lock(),
}));
vi.mock("@slidev/client/state/storage.ts", () => ({
  get showOverview() {
    return overview;
  },
}));
beforeEach(() => {
  document.body.innerHTML = "";
  document.head.innerHTML = "";
  active.value = playing.value = true;
  printing.value = overview.value = false;
  context.value = "slide";
  vi.clearAllMocks();
});
function mount(
  kind = "BuyButton",
  props: Record<string, string> = { link: "course" },
) {
  const root = document.createElement("div");
  document.body.append(root);
  const app = createApp(component(kind), props);
  app.mount(root);
  return { root, app };
}
it("renders an escaped label, converts pasted links and loads once", () => {
  const a = mount("BuyButton", {
    link: "https://example.org/a/b/?q=1",
    label: "<img src=x>",
    "class-name": 'x" onclick="oops',
    align: "centre",
    timer: "sale",
    size: "wide",
    frame: "slideout",
  });
  const b = mount("Checkout");
  const c = mount("DeadlineTimer", { slug: "sale", frame: "bar" });
  const button = a.root.querySelector("button")!;
  expect(button.dataset).toMatchObject({
    plandalfPresent: "b",
    plandalfApplyPromo: "sale",
    plandalfSize: "wide",
    plandalfMode: "test",
    plandalfFrame: "slideout",
  });
  expect(button.textContent).toBe("<img src=x>");
  expect(button.hasAttribute("onclick")).toBe(false);
  expect(a.root.querySelector("img")).toBeNull();
  expect(b.root.innerHTML).toContain("data-plandalf-mount");
  expect(c.root.innerHTML).toContain('data-plandalf-frame="bar"');
  expect(document.scripts.length).toBe(1);
  expect(document.scripts[0].src).toBe(
    "https://shop.plandalf.dev/js/plandalf-sdk.js",
  );
  expect(document.scripts[0].async).toBe(true);
  for (const x of [a, b, c]) x.app.unmount();
});
it.each([
  "inactive",
  "presenter",
  "overview",
  "quick",
  "print",
  "export",
  "preview",
])("keeps %s inert", async (mode) => {
  active.value = mode !== "inactive";
  playing.value = mode !== "presenter";
  context.value = ["overview", "preview", "export"].includes(mode)
    ? mode
    : "slide";
  overview.value = mode === "quick";
  printing.value = mode === "print";
  const { root, app } = mount();
  expect(root.querySelector("button")?.disabled).toBe(true);
  expect(root.innerHTML).not.toContain("data-plandalf");
  expect(document.scripts.length).toBe(0);
  app.unmount();
});
it("stops slide events, locks shortcuts for the body frame and releases on close", async () => {
  const { root, app } = mount();
  const button = root.querySelector("button")!;
  const next = vi.fn();
  for (const name of ["click", "keydown", "touchstart", "pointerdown"]) {
    root.addEventListener(name, next);
    button.dispatchEvent(new Event(name, { bubbles: true }));
  }
  expect(next).not.toHaveBeenCalled();
  const frame = document.createElement("div");
  frame.id = "plandalf-checkout-frame";
  document.body.append(frame);
  await vi.waitFor(() => expect(lock).toHaveBeenCalledTimes(1));
  frame.remove();
  await vi.waitFor(() => expect(release).toHaveBeenCalledTimes(1));
  overview.value = true;
  await nextTick();
  expect(button.isConnected).toBe(false);
  expect(root.querySelector("button")?.disabled).toBe(true);
  overview.value = false;
  await nextTick();
  expect(document.scripts.length).toBe(1);
  app.unmount();
});
it("guards inline input focus", () => {
  const { root, app } = mount("Checkout");
  const input = document.createElement("input");
  root.querySelector("[data-plandalf-mount]")!.append(input);
  input.focus();
  expect(lock).toHaveBeenCalled();
  input.blur();
  expect(release).toHaveBeenCalled();
  app.unmount();
  expect(release).toHaveBeenCalled();
});
it("rejects invalid markup and renders a dev error", () => {
  for (const host of [
    "x.plandalf.dev:443",
    "x.plandalf.dev.evil",
    "plandalf.dev",
    "-x.plandalf.dev",
  ])
    expect(() => settings({ host })).toThrow();
  for (const link of [
    "https://a/",
    "bad slug",
    "/bad",
    "javascript:alert(1)",
    "../x",
    'a"',
  ])
    expect(() => element("Checkout", { link }, settings(), "test")).toThrow();
  for (const html of [
    '<PlandalfBuyButton link="bad slug" />',
    '<plandalf-checkout link="https://a/" />',
    '<PlandalfDeadlineTimer slug="bad/" />',
    '<PlandalfBuyButton link="ok" timer="bad!" />',
  ])
    expect(() => validate(html, settings())).toThrow();
  const { root, app } = mount("Checkout", { link: "bad slug" });
  expect(root.textContent).toContain("Checkout link");
  expect(document.scripts.length).toBe(0);
  app.unmount();
});
