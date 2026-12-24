# Design direction

The owner asked for a full revamp, modern and sleek, guided by the apple-design skill (`.claude/skills/apple-design`). Edit this file to change direction; the antislop and apple-design skills read it before UI work.

Reading this as: a personal portfolio for clients and recruiters hiring a web and mobile engineer, in the calm, product-page language of Apple's own sites. Dial: ENERGY 2 / RHYTHM 2 / MOTION 2.

## Identity

- Personality: plain-spoken, practical, confident about real work rather than claims.
- Mark: a lowercase "h" in white on a near-black rounded square, with a blue dot as its full stop. The same dot closes the "Hafiz." wordmark in the header and the name in the hero.
- Motif: the product-page tile. Every section is a centred accent label, a large tightly tracked title, and content set in soft rounded tiles on a near-white (or true black) page.
- Focal point per screen: the name in the hero, each project's title and screenshot, the email button in Contact.

## Palette

| Token | Light | Dark | Why |
|---|---|---|---|
| paper | `#fbfbfd` | `#000000` | Apple's off-white page and true black, so tiles read as lifted surfaces |
| tile | `#f5f5f7` | `#161617` | Quiet surfaces that are not cards: the portrait plate, the footer |
| card | `#ffffff`, 1px `#dcdce1` border, soft shadow | `#1c1c1e`, 1px `rgba(255,255,255,0.14)` border | Every card. The owner found the old tiles did not read as cards: `#f5f5f7` on `#fbfbfd` and `#161617` on black barely separate, so cards get a real edge at rest |
| line | `#d2d2d7` | `#3a3a3c` | Hairlines; the dark value was raised from `#2c2c2e` so separators still show on dark cards |
| ink | `#1d1d1f` | `#f5f5f7` | Body and headings, 16:1 or better |
| muted | `#6e6e73` | `#a1a1a6` | Secondary text, at least 4.6:1 on every surface |
| accent | `#0066cc` | `#2997ff` | Blue, chosen by the owner in place of the old green; on the section labels, primary buttons, links and the dot in the mark |

Every text pairing was checked with `.claude/skills/antislop-human/contrast-check.py`.

## Type

- Plus Jakarta Sans everywhere, loaded with `next/font` (self-hosted, no layout shift). The owner found the system font stack bland, and on Android it fell back to Roboto. Jakarta was drawn by Tokotype for Jakarta's city identity: a modern grotesque from Indonesia with tight, geometric capitals, which suits an Indonesian engineer's site and reads well from 12px fine print up to the hero name. The Open Graph image uses the same face from `@fontsource/plus-jakarta-sans`.
- Tracking scales with size: the hero name at -0.035em, section titles at -0.03em, body at 0. Leading is tight on display sizes (0.98 to 1.05) and relaxed on body copy.

## Decisions

- More sliding (Dec 2026): the owner wanted More projects and the bottom of the page to slide too. The three logo-only projects are now slides 5 to 7 of the project deck, each in its own colours with its logo on a large white tile. Stack and Contact sit side by side in a pinned deck that slides sideways, with dots for the current panel, on screens at least 1024px wide and 640px tall; smaller screens and reduced motion stack them. Header links into that deck scroll to the right panel.

- Devices everywhere (Dec 2026): the owner disliked the word-by-word text slides and found the laptop slide empty and the end of the page too long. "How I work" is now a pinned three-step walkthrough beside a 3D phone whose screen shows the data model, then the API response, then the finished app. The second text slide is gone. In the hero, once the laptop is centred, a phone slides in beside it showing a list of the projects, and tool tags float in around them, with "Web and mobile, built end to end." underneath. Project slides go side by side from 768px and cap the screenshot by screen height, so mid-size windows no longer cut it off. Contact dropped the mail form and the full-screen height, and the footer wordmark is smaller.

- Devices, not glass (Dec 2026): the owner found the glass scenes laggy and the old hero weak, and asked for a laptop, phone or code screen instead. The glass (transmission) scenes are gone. The hero is a left-aligned name and pitch with an "Open to work" pill and three figures, beside a 3D laptop built from simple shapes whose screen types out code drawn to a 2D canvas. The laptop opens its lid on load, leans toward the pointer, and on scroll turns to face the visitor, moves to the centre and grows, with "From the schema to the screen." under it. Contact puts a 3D phone beside "Let's build something.", where a client chat plays out. Both use plain standard materials, cap the pixel ratio at 1.5 and stop rendering off screen. Big blurred glows on the project slides and the blur on the tool globe were removed for speed.

- Full remake (Dec 2026): the owner asked for much more motion and 3D everywhere. The hero name flips up letter by letter in 3D and its buttons are magnetic. Experience is one newest-first timeline whose spine draws itself on scroll, with cards flipping up in 3D. A two-row marquee of tools drifts and speeds up, reverses and leans with scroll velocity. Stack is a drag-to-spin globe of tool names beside four tilt cards. Project screenshots turn in 3D as their slide crosses the screen. Contact is a full-screen closing slide with a glass torus knot (same glass as the hero) behind "Let's build something.", and the footer ends on a giant wordmark rising from the bottom edge. A soft ring trails the mouse on hover devices. Section titles rise word by word from behind a mask. Reduced motion keeps all of it still.
- Scroll presentation (Dec 2026): the owner wants the page to play like a keynote as it scrolls, in the spirit of Apple's product pages and yancontentagency.com. The hero is pinned for two screens: the name steps back while the glass scene grows into a backdrop and "From the schema to the screen." takes over. Two pinned statements light up word by word. The portrait opens from a narrow window as it scrolls in, and the About figures count up. Work is a pinned deck: each screenshot project is a full-screen slide in its own colours (taken from the product), sliding in from the side, with a segmented bar along the bottom that fills per slide and jumps to any slide. A thin accent line under the header shows reading progress. Reduced motion drops every pin and slide: statements show at full strength and the deck stacks down the page.

- Hero: centred, Apple product-page layout. Accent headline label, the name as the display title, one sentence, a filled pill button and a text link. Below it, a liquid-glass scene: a frosted glass rounded square (echoing the mark), a small glass sphere and a glass ring, all refracting soft blue, cyan and white lights that drift behind them. The glass is real transmission, so the colour comes from what it bends. The group leans toward the cursor and settles back and smaller as the hero scrolls away; the canvas edges fade so the glow never ends on a hard line. Rendering stops off screen; reduced motion holds it still.
- Section order: Hero, About, Experience, Work, Stack, Contact. The owner wants a visitor to meet the person and the CV before the projects; the header nav follows the same order.
- Work: no tiles; the owner did not like the project cards. Three levels for three weights of project. CreativeChain gets a large left-aligned title with its description beside it, then a real screenshot of the live marketplace (creativechain.id/marketplace, captured from the site) set wider than the text column, settling from 94% to full size as it scrolls in. The projects with real screenshots follow as rows split by hairlines: text on the left, the screenshot at its own proportions on the right, stacked on narrow screens. The logo-only projects close the section as a compact list (small logo, name and description, stack), with nothing hidden in a swipe rail.
- Card hover (mouse only), chosen by the owner after turning down a 3D tilt with glass behind it and a magnifying loupe: a cursor spotlight on every card on the page, from the About figures to the Contact form. A soft light follows the pointer inside the card, the card's edge lights up where the pointer is nearest, and the card lifts 4px with a soft shadow under it. It echoes the blue light in the hero's glass. The lit edge is the card's own border turning blue near the pointer. The light is a faint blue, kept just faint enough that grey text at its brightest point stays above AA: 4.66:1 on the white card in light mode, 5.24:1 in dark mode. On a project row the whole row is the hover target and the screenshot is the card that lifts and lights; the logo-only rows become cards on hover, taking the tile background while the hairlines either side step aside. One pointer listener for the page feeds the position to whichever card is under it. Reduced motion keeps the light and drops the lift; touch gets none of it.
- About: rounded portrait beside three short paragraphs, then four figure tiles. Every figure comes from the CV or this page.
- Experience: the CV content in grouped tiles (work, achievements, training) with a Download CV link.
- Stack: four tiles; filled chips are the first-choice tools.
- Contact: a large email pill, three channel tiles, and the mailto form in its own tile.
- Header: a translucent material bar (`backdrop-filter`) with content scrolling under it and a soft scroll-edge fade instead of a divider. It turns solid under `prefers-reduced-transparency`. The phone menu drops from the bar.
- Motion: critically damped springs (bounce 0) everywhere; nothing overshoots. Buttons and tiles respond on press (`scale(0.97)`). Reduced motion swaps every rise for a short cross-fade.
- Radius: 28px on large cards and the CreativeChain screenshot, 24px on small cards and row screenshots, 14px on logo thumbnails, a step smaller on phones; pills only on buttons and chips.
- The `↗` arrow appears only on links that leave the site; `›` marks in-page text links, as on Apple's pages.
