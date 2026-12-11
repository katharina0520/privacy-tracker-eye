// Honest Buttons — what clicking this really does.
// -----------------------------------------------------------------------------
// Idea 5 of our assignment (sketch 5). When you hover or focus a button where
// you hand something over (sign in, sign up, continue, accept cookies, add to
// cart …) on a page where trackers were detected, the button's own label is
// rewritten in red handwriting: "SIGN IN" becomes "SIGN IN AND LET GOOGLE &
// META TRACK YOU" (only the text turns red; the button keeps its own look).
// Next to it a shipping label from "DPS – Data Parcel Service" shows where it
// goes: the parcel is what the button's form holds, the recipients are the
// tracker companies seen on this page — with a few jokes around those facts.
// Move away and the original label comes back.
//
// HONESTY: the companies come from the trackers Tracker Eye really detected on
// this page. We cannot see whether a company receives this particular click,
// so the card and notification identify their delivery as an illustration.
// The vans and progress are a metaphor, not proof of receipt. With no trackers
// detected, no button is relabelled.
//
// PRIVACY: we read the button's own text (site text) and, for a form, only
// *which kinds* of fields hold something (via charCount — a length, never the
// value). Nothing is stored or sent.
//
// Only the label changes: the button itself, and what it does, stay the same.

import type { DisclosureKind, IntensityResult } from "../../shared/types";
import { charCount, describeField, isDisclosureField } from "../fields";
import { shirtFor } from "../miners/shirts";
import { CANDIDATES, buttonText, formOf, intentOf, type Intent } from "./intents";
import { CONTENTS, STAMP } from "./parcel";
import { deliveryVan, parcelPicture } from "./delivery-art";
import { HONEST_CSS, PAGE_CSS } from "./styles";

const ROOT_ID = "tracker-eye-honest-buttons";
/** Companies named in the window before "+ N more". */
const MAX_LISTED = 5;
/** Marks the relabelled button, for the page stylesheet in styles.ts. */
const MARK = "data-tracker-eye-honest";
const PAGE_STYLE_ID = "tracker-eye-honest-buttons-style";
/** Grace period before the label is put back, so a growing button cannot flicker. */
const RESTORE_DELAY_MS = 140;

/** What a relabelled button looked like before, to put it back exactly. */
interface Original {
  el: HTMLElement;
  /** For <input> buttons: the old value. */
  value: string | null;
  /** For everything else: the old child nodes, kept untouched. */
  nodes: Node[];
}

const KIND_WORD: Record<DisclosureKind, string> = {
  name: "name",
  email: "e-mail",
  phone: "phone number",
  address: "address",
  birthday: "birthday",
  gender: "gender",
  password: "password",
  payment: "card details",
  identifier: "ID number",
  "account-link": "linked accounts",
  preferences: "interests",
  other: "answers",
};

export class HonestButtons {
  private enabled = false;
  /** Heaviest tracker companies on this page, heaviest first. */
  private watchers: string[] = [];
  /** How many tracker companies were seen in total. */
  private total = 0;

  private root: HTMLElement | null = null;
  private panel: HTMLElement | null = null;
  private toast: HTMLElement | null = null;
  private target: HTMLElement | null = null;
  private original: Original | null = null;
  /** Our label inside the relabelled button. */
  private label: HTMLSpanElement | null = null;
  private raf = 0;
  private restoreTimer = 0;
  private toastTimer = 0;
  private panelKey = "";

  /** Attach the listeners once (capturing, so the page cannot stop them). */
  install(): void {
    document.addEventListener("pointerover", this.onOver, true);
    document.addEventListener("pointerout", this.onOut, true);
    document.addEventListener("focusin", this.onFocus, true);
    document.addEventListener("focusout", this.onBlur, true);
  }

  /** Called with every intensity update from the background. */
  update(enabled: boolean, result: IntensityResult): void {
    this.enabled = enabled;
    this.watchers = result.topOrganizations;
    this.total = Math.max(result.counts.organizations, result.topOrganizations.length);
    if (!enabled) {
      this.hide();
      window.clearTimeout(this.toastTimer);
      this.root?.remove();
      this.root = null;
      this.toast = null;
      return;
    }
    if (this.target) this.show(this.target); // keep the label current
  }

  // --- events ----------------------------------------------------------------
  private readonly onOver = (e: Event): void => {
    const el = this.candidate(e.target);
    if (el && el !== this.target) this.show(el);
  };

  private readonly onOut = (e: Event): void => {
    const el = this.target;
    if (!el) return;
    const to = (e as PointerEvent).relatedTarget;
    if (to instanceof Node && el.contains(to)) return;
    if (!(e.target instanceof Node) || !el.contains(e.target)) return;
    // The longer label can make the button grow or move; only put the old label
    // back once the pointer has really left.
    window.clearTimeout(this.restoreTimer);
    this.restoreTimer = window.setTimeout(() => {
      if (this.target === el && !el.matches(":hover") && document.activeElement !== el) this.hide();
    }, RESTORE_DELAY_MS);
  };

  private readonly onFocus = (e: Event): void => {
    const el = this.candidate(e.target);
    if (el) this.show(el);
  };

  private readonly onBlur = (e: Event): void => {
    if (this.target && e.target === this.target) this.hide();
  };

  private candidate(node: EventTarget | null): HTMLElement | null {
    if (!this.enabled || !(node instanceof Element)) return null;
    const el = node.closest(CANDIDATES);
    return el instanceof HTMLElement ? el : null;
  }

  // --- showing ---------------------------------------------------------------
  private show(el: HTMLElement): void {
    // Already relabelled: judge it by its own, original label.
    const text =
      this.original?.el === el ? (this.original.value ?? textOf(this.original.nodes)) : buttonText(el);
    const intent = intentOf(el, text);
    // Honest means: nothing detected, nothing claimed.
    if (!intent || this.total === 0) {
      if (this.target === el) this.hide();
      return;
    }
    window.clearTimeout(this.restoreTimer);
    const newTarget = this.target !== el;
    if (newTarget) this.hide();
    this.target = el;
    this.mount();
    if (newTarget) this.notifyPackage();
    const original = text;
    const kinds = intent === "submit" || intent === "signup" || intent === "login" ? filledKinds(el) : [];
    this.relabel(el, headline(intent, original, this.watchers, this.total));
    const panelKey = JSON.stringify([intent, kinds, this.watchers, this.total]);
    if (this.panelKey !== panelKey) {
      this.fillPanel(intent, kinds);
      this.panelKey = panelKey;
    }
    this.panel?.classList.add("on");
    this.place();
    if (!this.raf) this.raf = requestAnimationFrame(this.follow);
  }

  private hide(): void {
    window.clearTimeout(this.restoreTimer);
    this.restore();
    this.target = null;
    this.panelKey = "";
    this.panel?.classList.remove("on");
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** A brief, separate notification when a newly hovered button is recognised. */
  private notifyPackage(): void {
    const toast = this.toast;
    if (!toast) return;
    const hint = toast.querySelector(".toast-recipients");
    if (hint) hint.textContent = `${awaitingPhrase(this.watchers, this.total)}.`;
    window.clearTimeout(this.toastTimer);
    toast.classList.remove("on");
    void toast.offsetWidth; // restart the entrance animation for the next button
    toast.classList.add("on");
    this.toastTimer = window.setTimeout(() => toast.classList.remove("on"), 8000);
  }

  /** Keep the window next to the button while the page scrolls or moves. */
  private readonly follow = (): void => {
    if (!this.target || !this.target.isConnected) {
      this.hide();
      return;
    }
    this.place();
    this.raf = requestAnimationFrame(this.follow);
  };

  private place(): void {
    const el = this.target;
    const panel = this.panel;
    if (!el || !panel) return;
    const r = el.getBoundingClientRect();
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;

    const pw = panel.offsetWidth || 300;
    const ph = panel.offsetHeight || 160;
    let left = Math.min(Math.max(8, r.left + r.width / 2 - pw / 2), vw - pw - 8);
    const below = r.bottom + 12;
    let top = below + ph < vh - 8 ? below : Math.max(8, r.top - ph - 12);
    // The van routes make a taller card: use the space beside the form when possible.
    const rightRoom = r.right + 12 + pw <= vw - 8;
    const leftRoom = r.left - 12 - pw >= 8;
    if (rightRoom || leftRoom) {
      left = rightRoom ? r.right + 12 : r.left - pw - 12;
      top = Math.max(8, Math.min(r.top + r.height / 2 - ph / 2, vh - ph - 8));
      const notice = this.toast?.getBoundingClientRect();
      if (notice && this.toast?.classList.contains("on") &&
          left < notice.right + 12 && left + pw > notice.left - 12 && top < notice.bottom + 12 &&
          notice.bottom + 12 + ph <= vh - 8) {
        top = notice.bottom + 12;
      }
    }
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  }

  // --- content ---------------------------------------------------------------
  /** Write the honest label into the button itself (sketch 5). */
  private relabel(el: HTMLElement, honest: string): void {
    if (this.original?.el !== el) {
      this.restore();
      this.original =
        el instanceof HTMLInputElement
          ? { el, value: el.value, nodes: [] }
          : { el, value: null, nodes: Array.from(el.childNodes) };
    }
    // Write the label once and afterwards only change its text, and only when
    // it really changes: swapping the element under the pointer between mouse
    // down and mouse up would swallow the click (you would have to click twice).
    if (el instanceof HTMLInputElement) {
      if (el.value !== honest) el.value = honest;
    } else {
      const span = this.label?.parentNode === el ? this.label : null;
      if (span) {
        if (span.textContent !== honest) span.textContent = honest;
      } else {
        const fresh = document.createElement("span");
        fresh.textContent = honest; // our own text, via textContent
        el.replaceChildren(fresh);
        this.label = fresh;
      }
    }
    if (!el.hasAttribute(MARK)) el.setAttribute(MARK, "");
  }

  /** Put the button's own label back, exactly as it was. */
  private restore(): void {
    const o = this.original;
    if (!o) return;
    this.original = null;
    this.label = null;
    o.el.removeAttribute(MARK);
    if (o.el instanceof HTMLInputElement) o.el.value = o.value ?? o.el.value;
    else o.el.replaceChildren(...o.nodes);
  }

  /**
   * The "Where this goes" window, as a shipping label from "DPS – Data Parcel
   * Service" (jokes in parcel.ts): from you, to the tracker companies detected
   * on this page, with what the form holds inside, and a rubber stamp.
   */
  private fillPanel(intent: Intent, kinds: DisclosureKind[]): void {
    const p = this.panel;
    if (!p) return;
    p.replaceChildren();

    const head = document.createElement("div");
    head.className = "head";
    const logo = document.createElement("b");
    logo.textContent = "📦 DPS";
    const service = document.createElement("span");
    service.textContent = "Data Parcel Service";
    head.append(logo, service);
    p.appendChild(head);

    const delivery = document.createElement("div");
    delivery.className = "delivery";
    const dispatchHead = document.createElement("div");
    dispatchHead.className = "dispatch-head";
    const dispatchTitle = document.createElement("strong");
    dispatchTitle.textContent = "DPS // PARCEL ROUTES";
    const dispatchCount = document.createElement("span");
    dispatchCount.textContent = `${Math.min(this.total, 3)} STOPS`;
    dispatchHead.append(dispatchTitle, dispatchCount);
    delivery.appendChild(dispatchHead);
    const destinations = this.watchers.slice(0, 3);
    if (destinations.length === 0) destinations.push("Detected trackers");
    destinations.forEach((name, index) => {
      const route = document.createElement("div");
      route.className = "delivery-route";
      const origin = document.createElement("span");
      origin.className = "delivery-origin";
      origin.textContent = String(index + 1).padStart(2, "0");
      const track = document.createElement("span");
      track.className = "delivery-track";
      track.style.setProperty("--delay", `${index * 0.45}s`);
      const parcel = document.createElement("span");
      parcel.className = "delivery-parcel";
      parcel.setAttribute("aria-hidden", "true");
      const van = document.createElement("span");
      van.className = "delivery-van";
      van.appendChild(deliveryVan());
      track.append(parcel, van);
      const destination = document.createElement("span");
      destination.className = "delivery-destination";
      destination.textContent = name;
      destination.title = name;
      const shirt = shirtFor(name);
      destination.style.background = shirt.body;
      destination.style.color = readableOn(shirt.body);
      route.append(origin, track, destination);
      delivery.appendChild(route);
    });
    const slogan = document.createElement("div");
    slogan.className = "delivery-slogan";
    const promise = document.createElement("strong");
    promise.textContent = "You share. We care.*";
    const punchline = document.createElement("small");
    punchline.textContent = "*about your data.";
    slogan.append(promise, punchline);
    delivery.appendChild(slogan);
    const note = document.createElement("small");
    note.className = "delivery-note";
    note.textContent = "Illustration: these trackers were detected on this page; delivery of this form is not confirmed.";
    delivery.appendChild(note);
    p.appendChild(delivery);

    const rows = document.createElement("dl");
    const row = (label: string, value: string | Node, cls = ""): void => {
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      if (cls) dd.className = cls;
      dd.append(value);
      rows.append(dt, dd);
    };
    row("From", "You");

    const to = document.createElement("span");
    to.className = "to";
    for (const name of this.watchers.slice(0, MAX_LISTED)) {
      const shirt = shirtFor(name);
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.style.background = shirt.body;
      chip.style.color = readableOn(shirt.body);
      chip.textContent = name;
      to.appendChild(chip);
    }
    const rest = this.total - Math.min(this.watchers.length, MAX_LISTED);
    if (rest > 0) {
      const more = document.createElement("span");
      more.className = "more";
      more.textContent = `+ ${rest} more`;
      to.appendChild(more);
    }
    row("Seen", to);
    row("Inside", kinds.length > 0 ? `your ${list(kinds.map((k) => KIND_WORD[k]))}` : CONTENTS[intent], "strong");
    p.appendChild(rows);

    // Barcode and tracking number, with the rubber stamp slapped across them.
    const code = document.createElement("div");
    code.className = "code";
    const barcode = document.createElement("div");
    barcode.className = "barcode";
    const stamp = document.createElement("div");
    stamp.className = "stamp";
    // "~word~" in a stamp is crossed out ("New ~customer~ product").
    STAMP[intent].split("~").forEach((part, i) => {
      if (!part) return;
      if (i % 2 === 1) {
        const crossed = document.createElement("s");
        crossed.textContent = part;
        stamp.append(crossed);
      } else stamp.append(part);
    });
    code.append(barcode, stamp);
    p.appendChild(code);
  }


  private mount(): void {
    // The stylesheet for the relabelled button lives in the page itself.
    if (!document.getElementById(PAGE_STYLE_ID)) {
      const style = document.createElement("style");
      style.id = PAGE_STYLE_ID;
      style.textContent = PAGE_CSS;
      (document.head || document.documentElement).appendChild(style);
    }
    if (this.root?.isConnected) return;
    this.root?.remove();
    const root = document.createElement("div");
    root.id = ROOT_ID;
    Object.assign(root.style, {
      position: "fixed",
      left: "0",
      top: "0",
      width: "0",
      height: "0",
      zIndex: "2147483647",
      pointerEvents: "none",
    });
    const shadow = root.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = HONEST_CSS;
    const panel = document.createElement("div");
    panel.className = "panel";
    panel.setAttribute("role", "status");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    const toastHead = document.createElement("div");
    toastHead.className = "toast-head";
    const brand = document.createElement("span");
    brand.textContent = "DPS DELIVERY";
    const check = document.createElement("span");
    check.className = "toast-check";
    check.textContent = "✓ On its way";
    toastHead.append(brand, check);
    const toastBody = document.createElement("div");
    toastBody.className = "toast-body";
    const picture = document.createElement("div");
    picture.className = "toast-picture";
    picture.appendChild(parcelPicture());
    const toastCopy = document.createElement("div");
    toastCopy.className = "toast-copy";
    const toastTitle = document.createElement("strong");
    toastTitle.textContent = "Your package is on the way!";
    const toastHint = document.createElement("small");
    toastHint.className = "toast-recipients";
    toastCopy.append(toastTitle, toastHint);
    toastBody.append(picture, toastCopy);
    const progress = document.createElement("div");
    progress.className = "toast-progress";
    progress.setAttribute("aria-hidden", "true");
    const progressBar = document.createElement("span");
    progressBar.className = "toast-progress-fill";
    progress.appendChild(progressBar);
    const steps = document.createElement("div");
    steps.className = "toast-steps";
    for (const label of ["Packed", "On the road", "Awaiting"]) {
      const step = document.createElement("span");
      step.textContent = label;
      steps.appendChild(step);
    }
    const thanks = document.createElement("em");
    thanks.className = "toast-thanks";
    thanks.textContent = "Thanks for keeping us informed.";
    const illustration = document.createElement("small");
    illustration.className = "toast-illustration";
    illustration.textContent = "Illustrative delivery · detected trackers";
    toast.append(toastHead, toastBody, progress, steps, thanks, illustration);
    shadow.append(style, panel, toast);
    (document.documentElement || document.body).appendChild(root);
    this.root = root;
    this.panel = panel;
    this.toast = toast;
  }
}

// --- wording -----------------------------------------------------------------

/** Black or white text, whichever reads better on a company colour. */
function readableOn(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#fff";
  const n = parseInt(m[1]!, 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.6 ? "#111" : "#fff";
}

function textOf(nodes: Node[]): string {
  return nodes.map((n) => n.textContent ?? "").join("").replace(/\s+/g, " ").trim();
}

/** "Google", "Google & Meta", "Google, Meta & 4 more". */
function whoPhrase(watchers: string[], total: number): string {
  const [a, b] = watchers;
  if (!a) return `${total} ${total === 1 ? "tracker" : "trackers"}`;
  if (total <= 1 || !b) return total <= 1 ? a : `${a} & ${total - 1} more`;
  if (total === 2) return `${a} & ${b}`;
  return `${a}, ${b} & ${total - 2} more`;
}

function awaitingPhrase(watchers: string[], total: number): string {
  return `${whoPhrase(watchers, total)} ${total === 1 ? "is" : "are"} awaiting your data`;
}

function headline(intent: Intent, text: string, watchers: string[], total: number): string {
  const who = whoPhrase(watchers, total);
  const watch = total === 1 ? "watches" : "watch";
  switch (intent) {
    case "cookies":
      return `Let ${total} ${total === 1 ? "company" : "companies"} track you`;
    case "login":
      return `Sign in and let ${who} track you`;
    case "signup":
      return `Sign up and give ${who} a name for your clicks`;
    case "connect":
      return `Connect your accounts while ${who} ${watch}`;
    case "subscribe":
      return `Subscribe while ${who} ${watch}`;
    case "cart":
      return `Show ${who} what you want to buy`;
    case "submit":
      return `${text} — ${awaitingPhrase(watchers, total)}`;
  }
}

/** Kinds of data that the button's form currently holds (never the values). */
function filledKinds(button: HTMLElement): DisclosureKind[] {
  const form = formOf(button);
  if (!form) return [];
  const kinds: DisclosureKind[] = [];
  for (const el of Array.from(form.querySelectorAll("input, select, textarea"))) {
    if (!isDisclosureField(el) || charCount(el) === 0) continue;
    const kind = describeField(el).kind;
    if (!kinds.includes(kind)) kinds.push(kind);
  }
  return kinds;
}

function list(words: string[]): string {
  if (words.length <= 1) return words[0] ?? "";
  const shown = words.slice(0, 4);
  const extra = words.length - shown.length;
  if (extra > 0) return `${shown.join(", ")} and ${extra} more`;
  return `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}`;
}
