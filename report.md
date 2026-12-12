# Ubiquitous Computing Assignment 3: Privacy Tracker Eye

Anastasia Eric and Katharina Wette

## Task 1: Try it out

### Question 1: Our experience with the extension

In the initial test, I used the extension on Zalando and YouTube for about 30 minutes. On Zalando, I searched for "Sport Schuhe" and browsed products. The eye followed my activity, and miners appeared when I typed in the search bar. On YouTube, the eye followed my movements as well.

I found the eye disturbing during that session. I would hesitate to type personal information with it looking over my shoulder. The miners made the feeling stronger: they looked as though they were taking my information away. That was my reaction to the animation. It does not mean the extension observed an email address being sent to a particular company.

We also tested our prototypes on Nimbus Market in Chrome on 11 December 2026. On the account page, typing into the name field brought the eye closer and sent the miners to the field. With Cave of the Data enabled, the miners used the entrance on the left. After they returned, we could open the cave. It listed the filled fields and showed Google as a detected tracker company. On the delivery page, the cave showed several companies and more field labels. The cave video in Task 4 records this sequence.

For Honest Buttons, hovering over the account or continue button changed its label and opened the DPS card. Yellow vans travelled towards the detected companies, and the notification appeared at the top. The recording shows the feature on both the account and delivery pages. The original eye and miners remain visible alongside these additions.

### Question 2: What works and what is missing?

The eye makes tracking easy to notice. Being looked at is a familiar experience, so the visual cue needs little explanation. My impression was that this could be understandable across age groups, although we have not tested that assumption with participants.

What I missed was the next step: what happens to the information after it leaves the page? The miners make collection visible, but they disappear without showing a destination or consequence. I still did not know what to do with that awareness or how to change my behaviour.

On Nimbus Market, the two additions gave us something more specific to inspect. The cave connected field labels with the companies detected on the page. Honest Buttons brought those companies into view when we approached a button. Neither feature establishes that a company received the contents of a form.

### Question 3: Our two main problems

1. The eye signals that tracking is happening, but does not explain where information might go or what companies typically use it for.
2. The eye can become familiar. We expect that we might stop noticing it after repeated use. That is a concern from our reflection, not a result of a week-long test.

## Task 2: Five ideas

| # | Name | Description | Sketch |
|---|------|-------------|--------|
| 1 | Cave of the Data | Clicking a cave entrance opens an underground scene where miners sort gems representing filled fields and companies detected on the page wait as buyers. Short descriptions suggest typical uses of data. | ![Sketch idea 1](sketches/idea-1.jpg) |
| 2 | Ghost Cursors | Faint extra pointers, one per detected tracking company, follow the user's pointer and copy its movements. | ![Sketch idea 2](sketches/idea-2.jpg) |
| 3 | Close the Door | A set of company-labelled doors lets the user choose a tracker and see instructions for blocking it in browser settings. | ![Sketch idea 3](sketches/idea-3.jpg) |
| 4 | Money Counter | A coin counter shows an estimated advertising value for disclosed information, using research figures that would need to be sourced and clearly labelled as estimates. | ![Sketch idea 4](sketches/idea-4.jpg) |
| 5 | Honest Buttons | Hovering over a button reveals detected tracker companies through a changed label and a fictional parcel-delivery card. | ![Sketch idea 5](sketches/idea-5.jpg) |

We chose ideas 1 and 5. We liked their playful scenes, and both gave us a way to address the problems from Task 1 within the time available.

Cave of the Data follows the miners after they leave a field. We wanted to give users a place to look at the fields they filled in and the companies present on the page. The cave opens on demand, so the larger scene does not stay over the form while someone is typing. Our original idea suggested showing which companies received the data. The implementation uses detected companies instead, because the extension cannot verify recipients.

Honest Buttons addresses the concern that a corner overlay might fade into the background. It appears at a decision point, just before a click, and changes an element the user is already looking at. The shipping metaphor gives the feature a humorous tone. We initially considered wording such as "send all your data to Google", but the implementation separates detected tracking from the imagined delivery.

## Task 3: Implementation

### Cave of the Data

The prototype has its own folder, `src/content/cave/`, and an independent **Cave of the Data** checkbox in the extension popup. It is off by default.

On a tracked page, filling a field makes the entrance appear at the left edge. If the miners are enabled, they leave through that entrance and return to it. The entrance becomes clickable once the returning-miner count reaches zero. If the miners are disabled, the cave can appear after a field has been filled without waiting for their animation.

Clicking the entrance opens the underground panel. Each recorded field is represented by a gem, and the "Dug up" row lists its label. Companies are grouped from detected tracker domains and ordered by request count. Up to four buyer chips are shown, with an additional count when more companies are present. Their colours follow the existing miner palettes. Short phrases such as "ads that follow you" come from a category-to-description mapping. They describe a typical use, not a measured action on this page. "Back up" or Escape closes the panel.

The cave uses field labels, kinds and character counts from the existing field watcher, plus tracking signals supplied by the background script. It does not display what the user typed.

### Honest Buttons

This prototype lives in `src/content/honest-buttons/` and has its own **Honest buttons** checkbox. It is also off by default.

The feature recognises buttons for actions such as signing in, signing up, continuing a form, connecting accounts, subscribing, adding to a cart and accepting cookies. Hover or keyboard focus triggers the display if tracker companies have been detected. For a continue button, the label can become "Continue — Google is awaiting your data". With several companies, the wording uses their names and the appropriate plural. The button keeps its page styling apart from the red label. Leaving it restores its original text.

The DPS (Data Parcel Service) card appears beside the button where space allows. It shows field kinds that currently hold something, detected companies and a humorous stamp, such as "HANDLE WITH CURIOSITY". In the route scene, a small parcel drops into a yellow DPS van before the van drives along a dotted line towards a company marker. Up to three routes are shown. The van says "You share. We care.*", with "*about your data." below the scene. The artwork is local SVG, so it needs no image download.

A separate notification appears at the top centre for eight seconds. It contains a parcel picture, a green check, "Your package is on the way!", the detected companies "awaiting your data", and "Thanks for keeping us informed." The progress line fills completely in about four seconds. Its motion represents the fictional delivery sequence. Reduced-motion settings show static artwork.

The eye and miners still use their existing controls. The cave supplies an optional home position for the miners; with it disabled, they continue to use the window edges. The recorded Nimbus Market demonstrations show the eye and miners running alongside the prototypes.

### Detected information and visual metaphors

The company names come from tracker detection. The cave also receives detected domains, categories and request counts. The new features use measured results rather than the popup's mock intensity override. Nimbus Market generates mock requests to tracker hostnames; the extension observes those attempts through its normal detection path. They are study fixtures, not proof of a commercial data transfer.

The cave's buyers, banknotes and gem exchange are fictional. The extension cannot observe a purchase of information, establish a destination for an individual field, or prove what an organisation did with it. Buyer descriptions are general category descriptions. Similarly, the vans, parcel stamps, "awaiting your data" wording, green check and progress line are humour. The DPS card and notification label the delivery as illustrative. The animation does not send anything to a company.

The new features use field labels, kinds and character counts. Existing helpers access input values locally to calculate length and caret position. The prototypes do not retain or transmit the typed values. The background keeps disclosure metadata and optional samples in memory; configuration is saved locally, and a researcher can export a log manually. There is no extension telemetry server. Nimbus Market's own mock beacons are separate and include field names and counts rather than typed values.

### Files added or changed

The comparison point is commit `38ce651` from the original Interactions-HSG repository. The README contains build and enablement instructions.

| Added files | Purpose |
|---|---|
| `src/content/cave/cave.ts` | Entrance, panel, field list and grouping detected companies |
| `src/content/cave/scene.ts` | Underground SVG scene |
| `src/content/cave/styles.ts` | Cave appearance in its Shadow DOM |
| `src/content/cave/uses.ts` | General descriptions for tracker categories |
| `src/content/honest-buttons/honest-buttons.ts` | Hover/focus handling, label restoration, DPS card and notification |
| `src/content/honest-buttons/intents.ts` | Button intent recognition |
| `src/content/honest-buttons/parcel.ts` | Parcel contents descriptions and stamps |
| `src/content/honest-buttons/styles.ts` | Button, card, notification and animation styles |
| `src/content/honest-buttons/delivery-art.ts` | Local SVG van and parcel artwork |
| `sketches/idea-1.jpg` through `sketches/idea-5.jpg` | Five idea sketches |
| `docs/assignment-3/screenshots/cave-of-the-data.png`, `docs/assignment-3/screenshots/honest-buttons.png` | Screenshots of both prototypes |
| `docs/assignment-3/videos/cave-of-the-data.mp4`, `docs/assignment-3/videos/honest-buttons.mp4` | Recorded demonstrations |
| `report.md` | Assignment report |

| Modified files | Purpose |
|---|---|
| `src/shared/types.ts` | Independent configuration switches, both defaulting to off |
| `src/shared/messages.ts` | Tracking signals included in intensity updates |
| `src/background/index.ts` | Send those signals to the content script |
| `src/content/index.ts` | Initialise both features and pass updates to them |
| `src/content/miners/miners.ts` | Optional cave home position and departure/arrival hooks |
| `src/popup/popup.html`, `src/popup/popup.ts` | Independent checkboxes and configuration handling |
| `README.md` | Prototype descriptions, enabling instructions and file lists |
| `package-lock.json` | Dependency lockfile changed in the original assignment implementation |

## Task 4: Demonstration

The screenshots and recordings were captured in Chrome on Nimbus Market on 11 December 2026. The recordings show our manual demonstrations rather than a controlled participant study.

### Cave of the Data

![Cave of the Data showing the filled field labels and detected Google tracker](docs/assignment-3/screenshots/cave-of-the-data.png)

The screenshot shows two filled fields represented by gems and labels, with Google in the buyer row. The eye is still present. The recording also shows miners approaching fields, returning to the cave and the open panel on the account and delivery pages.

[Watch the Cave of the Data demonstration (about 59 seconds)](docs/assignment-3/videos/cave-of-the-data.mp4)

### Honest Buttons

![Honest Buttons with a yellow DPS van, the changed Continue label and delivery notification](docs/assignment-3/screenshots/honest-buttons.png)

The screenshot shows the company-specific button label, the DPS route to Google and the notification above the form. The video demonstrates the feature on several buttons and shows different detected companies across pages.

[Watch the Honest Buttons demonstration (about 52 seconds)](docs/assignment-3/videos/honest-buttons.mp4)

The Honest Buttons captures were made before the final progress-line adjustment. The current build fills the line to the end; the capture shows the earlier two-thirds endpoint.

### Validation and limits

`npm run check` runs TypeScript validation and builds both Firefox and Chrome versions. `npm run build` was also run separately during development. A separate local Chrome preview checked the van artwork, company labels, notification visibility and card placement.

The recordings support the demonstrated behaviour on Nimbus Market. They do not establish that the designs improve privacy awareness or change disclosure behaviour. That would need a participant study. Our real-site observations from Task 1 concern the eye and miners; the recorded demonstrations of the two new prototypes are on Nimbus Market. Toggle persistence, reduced-motion behaviour and compatibility across arbitrary sites are not established by these recordings.
