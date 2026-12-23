# Plandalf for Slidev

Let people join a course at the end of a webinar or talk. A Buy button opens a Checkout over the deck. An inline Checkout puts the form on a slide. A Deadline timer shows how much time is left.

Sellers need a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

Setup guide with screenshots: https://plandalf.com/docs/frameworks/slidev

## Install

Tested on Slidev 53.5.2 with Node 24.15.0. Run `npm install slidev-addon-plandalf@1.0.0` in the deck folder. Add the addon and settings to the first front matter in slides.md. Use your own shop host and replace the sample slugs.

```md
---
addons:
  - plandalf
plandalf:
  host: your-shop.plandalf.dev
  mode: live
---

# Join the workshop

<PlandalfBuyButton link="course" label="Join the workshop" align="centre" />

---

# Enrol here

<PlandalfCheckout link="course" />

---

# Enrolment closes soon

<PlandalfDeadlineTimer slug="spring" frame="inline" />
```

Use a plandalf.dev subdomain without a scheme, port or path. The default is admin.plandalf.dev. **Deadline timers need your shop's own host.**

Use literal attributes. If a link or slug is malformed the slide shows an error during development and `slidev build` fails. Check the price in the audience view before sharing your deck.

## Options

- Checkout link (`link`) takes a slug or the final path segment of an HTTP or
  HTTPS link. Replace the examples with your slugs. Use letters, digits,
  underscores and hyphens.
- Button text (`label`) defaults to Buy now.
- Opens as (`frame`) selects Centred box (modal), Panel from the side
  (slideout), Sheet from the bottom (bottom) or Full screen (fullscreen).
- Checkout size (`size`) selects Standard (standard), Compact (compact), Wide
  (wide) or Full screen (fullscreen).
- Alignment (`align`) selects Left (left), Centre (centre) or Right (right). CSS
  class (`class-name`) defaults to plandalf-buy.
- Timer slug (`slug`) identifies the Deadline timer. To apply one to a Buy
  button use `timer`.
- Shows as (`frame`) selects In the page (inline), Floating bar (bar) or Strip
  at the top of the page (banner).
- Mode (`mode`) on either Checkout defaults to Site default (omit), or choose
  Live (live) or Test (test). The deck defaults to Live.

For a public test, add your site's address in Plandalf under Settings > Advanced > Test domains and connect a Stripe test account; without both the checkout is live even when you choose Test.

## During the talk

Only the active audience slide exposes the elements to Plandalf. The addon checks Slidev's `useSlideContext`, `useNav`, `useIsSlideActive` and quick overview state. Presenter, overview and print views show a disabled Buy button. They do not start a script load. A script already loaded in the same window stays there. The inline form scrolls inside the slide.

The browser loads `https://<host>/js/plandalf-sdk.js` asynchronously once when the first active element appears. The SDK can request Checkout and timer data from Plandalf. Remove any separate SDK tag. No API key or build-time Plandalf call is required. See the [content security policy list](https://plandalf.com/docs/help/troubleshooting#csp).

The SDK mounts the fixed Checkout frame under the document body, outside the scaled slide. The addon stops click and pointer events from reaching the deck and uses Slidev's `lockShortcuts()` while the frame exists or an element has focus. It releases the lock on close or slide exit.

## Removal and development

Remove the component tags, addon and settings from the deck before running `npm uninstall slidev-addon-plandalf`. Rebuild the deck. In the addon repository run `npm ci`, `npm test` and `npm run typecheck`.

[MIT licence](LICENSE).
