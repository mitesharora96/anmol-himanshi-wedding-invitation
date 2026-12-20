# Digital invitation — Ruby stage edition (SAMPLE data)

Open `index.html` (double-click, or run `python3 -m http.server 8000` in this folder).
Everything you edit is in `config.js`.

## Folder tree
```
invitation/
├── index.html   page skeleton (6 pages)
├── styles.css   Ruby styling, curtains, stage, velvet, animations
├── script.js    builds everything from config.js; sparkles; music; page flow
├── config.js    <-- names, date, venue, text, colours, media
├── README.md
└── assets/      optional couple image/video and music file
```

## The six pages
1. **Stage** — closed velvet curtains + "Open invitation". Curtains part slowly with sparkles; a couple stands in a ruby
   spotlight on a turning stage; names, date and venue fade in above.
2. **Letter** — an envelope on folded ruby velvet opens and the letter rises out slowly.
3. **Save the date** — full date and the month calendar with the day marked (no animation, no time, no countdown).
4. **Schedule** — events appear one by one, top to bottom, slowly.
5. **Venue** — name, address and a **Get directions** button.
6. **Closing** — velvet curtains close; message, countdown to the event, and the couple's names.

Music plays after the guest taps "Open invitation" and continues on every page; the small speaker button (top corner) mutes/unmutes.
Pages 1 to 5 have a small "Scroll" button that appears once that page's transition has finished.

## Configuration guide (config.js)
- `names`, `event.date` (YYYY-MM-DD), `event.time` (24h), `event.timeZone` (IANA, e.g. "Asia/Kolkata"). The countdown uses these.
- `venue.mapUrl` — paste the Google Maps share link of the exact place: "Get directions" opens it as-is.
  If empty, `venue.lat` / `venue.lng` are used, otherwise a directions search for the name + address.
- `media.couple` — your own transparent PNG/WebP or looping video of the couple (default: the built-in illustration).
- `media.music` — your own licensed audio file (default: a soft instrumental generated live in the browser, no file, no copyright).
- `letter`, `schedule`, `closing` — all wording. Schedule entries without a time or title are skipped.
- `colors` — deep `#260407`, velvet `#3A0805` and the supporting ruby/gold/ivory values.
- `labels` — every visible word (for translation). Set `direction: "rtl"` for Arabic.
- `isDemo: false` removes the "Sample data" labels.

## Fonts
The page asks Google Fonts for *Playfair Display* (names and headings) and *Cormorant Garamond* (supporting text). If a guest is offline or the fonts are
blocked, elegant system fallbacks are used. To avoid any external request, download the two fonts and add `@font-face` rules.

## Tested
See the delivery message.

## Version 2 refinements
White/silver floating glitter (3 depth layers, clustered density, no star shapes); curtain rod removed on pages 1 and 6; satin backgrounds on pages 2 and 5; couple redrawn with realistic proportions under a warm-white spotlight with a pale-silver floor ring and floor haze.

## Version 5 (v2 refined + 3 changes)
1) New Page 2 "Meet the Bride & Groom" (photo + names from config.js; pages renumbered to 7). 2) Glitter refined: more, smaller, crisper, white/pearl/silver, falling and drifting. 3) Page 1 couple: front-facing miniature bride and groom holding hands, gentle sway only.

## Version 6
Page 1 miniature couple redrawn: front-facing, arms crossed, with refined faces/hair/outfits. Opening button reads "Tap to open". The "Sample data" badge is no longer shown (config.js unchanged otherwise).

## Version 7
Page 1 couple: smiling, front-facing, holding hands. Page 1 text enlarged (responsive, height-aware so it never overlaps the couple).

## Version 9
Page 1 couple is your watercolor image (`assets/couple.png`, transparent, set via `media.couple`; the drawn miniature remains as an automatic fallback). Glitter now appears only during the opening curtain (page 1) and the closing curtain (last page). Fonts: Playfair Display (names/headings) + Cormorant Garamond (text). Names are displayed with a capital first letter.
