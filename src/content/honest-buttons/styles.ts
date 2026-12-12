// Honest Buttons — styles.

/**
 * Put into the page for the relabelled button: the button keeps its own look
 * (on Nimbus Market: green), only its text turns red. Wrapping is allowed so the
 * longer label fits inside the button.
 */
export const PAGE_CSS = `
[data-tracker-eye-honest] {
  color: #e53935 !important;
  white-space: normal !important;
  height: auto !important;
}
`;

/** The "Where this goes" window, scoped to its own Shadow DOM. */

export const HONEST_CSS = `
:host { all: initial; }
* { box-sizing: border-box; }

.panel {
  position: fixed;
  left: 0;
  top: 0;
  width: min(360px, calc(100vw - 24px));
  padding: 0 14px 12px;
  pointer-events: none;
  overflow: hidden;
  color: #2b2118;
  background:
    repeating-linear-gradient(90deg, rgba(120,80,30,.05) 0 2px, transparent 2px 7px),
    #f1dfba;
  border: 2px solid #2b2118;
  border-radius: 6px;
  box-shadow: 0 10px 26px rgba(0,0,0,.35);
  font: 12.5px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  opacity: 0;
  transform: rotate(.8deg) translateY(4px);
  transition: opacity .15s ease .1s, transform .2s ease .1s;
}
.panel.on { opacity: 1; transform: rotate(.8deg); }

.toast {
  position: fixed;
  top: 22px;
  left: 50%;
  width: min(400px, calc(100vw - 32px));
  padding: 15px 18px 13px;
  pointer-events: none;
  border: 2px solid #133b40;
  border-top: 5px solid #ffc44d;
  border-radius: 16px;
  background: #fffdf6;
  color: #133b40;
  box-shadow: 0 12px 0 -7px #ffc44d, 0 18px 34px rgba(0,0,0,.35);
  font: 12px/1.35 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  opacity: 0;
  transform: translate(-50%, -15px) scale(.96);
  transition: opacity .2s ease, transform .25s ease;
}
.toast.on { opacity: 1; transform: translate(-50%, 0) scale(1); }
.toast-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.toast-head > span:first-child { font: 900 11px/1.3 system-ui, sans-serif; letter-spacing: 1.4px; }
.toast-check { padding: 4px 8px; border-radius: 20px; background: #e2f5e8; color: #207343; font-size: 11px; font-weight: 750; }
.toast-body { display: flex; align-items: center; gap: 12px; margin: 13px 0 15px; }
.toast-picture { width: 72px; height: 72px; flex: none; border-radius: 17px; background: #eef5e9; }
.toast-picture svg { display: block; width: 100%; height: 100%; }
.toast-copy { min-width: 0; }
.toast-copy strong { display: block; font-size: 18px; line-height: 1.2; }
.toast-recipients { display: block; margin-top: 6px; color: #526661; font-size: 12px; line-height: 1.4; overflow-wrap: anywhere; }
.toast-progress { height: 5px; background: #e1e9e3; border-radius: 10px; overflow: hidden; }
.toast-progress-fill { display: block; width: 100%; height: 100%; background: #30905b; border-radius: inherit; transform: scaleX(0); transform-origin: left; }
.toast.on .toast-progress-fill { animation: delivery-progress 3.8s ease-out both; }
.toast-steps { display: flex; justify-content: space-between; margin-top: 6px; color: #73827a; font-size: 10px; }
.toast-steps span:nth-child(-n+2) { color: #207343; font-weight: 700; }
.toast-thanks { display: block; margin-top: 13px; font-size: 12px; text-align: center; color: #3d6652; }
.toast-illustration { display: block; margin-top: 5px; text-align: center; color: #68786d; font-size: 9px; }
@keyframes delivery-progress { from { transform: scaleX(.05); } to { transform: scaleX(1); } }

.head {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0 -14px 8px;
  padding: 6px 14px;
  background: #2b2118;
  color: #f1dfba;
  letter-spacing: .6px;
  text-transform: uppercase;
  font-size: 11px;
}
.head b { font-size: 14px; color: #ffd24d; }

.delivery {
  margin: 0 0 10px;
  padding: 12px 9px 9px;
  position: relative;
  overflow: hidden;
  border: 2px solid #0b2d32;
  border-radius: 9px;
  background: #143b40;
  color: #f9f2da;
  box-shadow: inset 0 0 0 2px rgba(255,255,255,.07);
}
.delivery::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5px;
  background: repeating-linear-gradient(45deg, #ffc44d 0 9px, #143b40 9px 18px);
}
.dispatch-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font: 800 10px/1.2 "Courier New", Courier, monospace;
  letter-spacing: .5px;
}
.dispatch-head span { color: #ffc44d; }
.delivery-route {
  display: flex;
  align-items: center;
  gap: 7px;
  min-height: 66px;
  padding: 3px 5px;
  margin-top: 4px;
  border: 1px solid rgba(255,255,255,.2);
  border-radius: 5px;
  background: rgba(255,255,255,.08);
}
.delivery-origin { flex: none; color: #ffc44d; font: 800 10px "Courier New", monospace; }
.delivery-track {
  position: relative;
  flex: 1;
  height: 60px;
  min-width: 104px;
  background-image: linear-gradient(90deg, rgba(255,196,77,.7) 50%, transparent 0);
  background-position: left 0 bottom 5px;
  background-size: 9px 2px;
  background-repeat: repeat-x;
}
.delivery-parcel {
  position: absolute;
  top: 0;
  left: 16px;
  width: 18px;
  height: 17px;
  border: 2px solid #3c2b17;
  border-radius: 2px;
  background: #f3b657;
  box-shadow: 2px 2px 0 #09262a;
  z-index: 1;
  animation: parcel-load 3.8s ease-in-out var(--delay, 0s) both;
}
.delivery-parcel::before {
  content: "";
  position: absolute;
  left: 6px;
  top: -2px;
  bottom: -2px;
  width: 4px;
  background: #ffe9ab;
  border-left: 1px solid #ab7838;
  border-right: 1px solid #ab7838;
}
.delivery-van {
  position: absolute;
  top: 12px;
  left: 0;
  width: 96px;
  height: 50px;
  animation: van-drive 3.8s ease-in-out var(--delay, 0s) both;
}
.delivery-van svg { display: block; width: 100%; height: 100%; overflow: visible; }
.van-wheel { animation: van-wheel-turn .5s linear calc(var(--delay, 0s) + .9s) 6; }
.delivery-destination {
  flex: none;
  max-width: 92px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 4px 6px;
  border: 1px solid rgba(255,255,255,.5);
  border-radius: 4px;
  font-size: 10px;
  font-weight: 700;
}
.delivery-note {
  display: block;
  margin-top: 9px;
  color: #d3e2d9;
  font-size: 9.5px;
  line-height: 1.25;
}
.delivery-slogan { margin-top: 9px; text-align: center; }
.delivery-slogan strong { display: block; color: #ffda7c; font-size: 13px; }
.delivery-slogan small { display: block; margin-top: 2px; color: #d3e2d9; font-size: 10px; font-style: italic; }
@keyframes parcel-load {
  0%, 8% { transform: translateY(0) rotate(-8deg); opacity: 1; }
  22%, 100% { transform: translateY(25px) rotate(0) scale(.55); opacity: 0; }
}
@keyframes van-drive {
  0%, 24% { left: 0; transform: translateY(0); }
  45% { transform: translateY(-1px); }
  65% { transform: translateY(1px); }
  100% { left: calc(100% - 96px); transform: translateY(0); }
}
@keyframes van-wheel-turn { to { transform: rotate(360deg); } }

.code { position: relative; margin-top: 2px; }
.stamp {
  position: absolute;
  right: 6px;
  top: -4px;
  max-width: 150px;
  padding: 3px 8px;
  border: 3px double #d32f2f;
  border-radius: 6px;
  background: #f6e7c8;
  color: #d32f2f;
  font: 800 13px/1.1 "Courier New", Courier, monospace;
  text-transform: uppercase;
  text-align: center;
  transform: rotate(-10deg);
  opacity: .9;
}
.stamp s { text-decoration-thickness: 2px; }

dl {
  display: grid;
  grid-template-columns: 52px 1fr;
  gap: 5px 8px;
  margin: 0 0 8px;
}
dt {
  font: 700 10px/1.6 "Courier New", Courier, monospace;
  text-transform: uppercase;
  color: #7a5a2c;
}
dd { margin: 0; }
dd.strong { font-weight: 700; }
.to { display: flex; flex-wrap: wrap; gap: 3px; }
.chip { padding: 0 6px; border-radius: 4px; font-weight: 700; font-size: 11.5px; }
.more { color: #7a5a2c; font-size: 11.5px; align-self: center; }

.barcode {
  height: 26px;
  margin: 2px 0 1px;
  background: repeating-linear-gradient(90deg,
    #2b2118 0 2px, transparent 2px 4px, #2b2118 4px 5px, transparent 5px 8px,
    #2b2118 8px 11px, transparent 11px 12px, #2b2118 12px 13px, transparent 13px 16px);
}

@media (prefers-reduced-motion: reduce) {
  .panel { transition: none; }
  .toast { transition: none; transform: translateX(-50%); }
  .delivery-parcel { animation: none; opacity: 0; }
  .delivery-van { animation: none; left: calc(100% - 96px); }
  .van-wheel { animation: none; }
  .toast.on .toast-progress-fill { animation: none; transform: scaleX(1); }
}
`;
