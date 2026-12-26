# Naman Aggarwal portfolio, V6.15

Plain HTML, CSS and JavaScript. Nothing to install. Double click `index.html` to see it.

## Where things are
| To change | Open |
| --- | --- |
| Home page | `index.html` (each section has a big label above it) |
| Jobs, tools, education, certificates and recommendations | `experience.html` |
| Accessibility and privacy | `accessibility.html` and `privacy.html` |
| A case study or project page | `case-studies/` or `projects/` |
| Colours and rounded corners | the top of `style.css` |
| Anything interactive | `script.js` |
| What the search finds | `search-list.js` |

## Add your photos
Every photo place already has a grey "Photo to come" picture. Save your own photo over it with **exactly the same name** and it appears everywhere it should. You don't need to touch any code.

| File in `images/` | Where it shows | Best size in pixels |
| --- | --- | --- |
| `naman-portrait.jpg` | About, on the home page | 1008 x 1392, standing up |
| `gel-01.jpg` | The stock didn't add up | 1480 x 832, lying down |
| `supply-chain.jpg` | Projects page | 1200 x 750, lying down |
| `small-parts.jpg` | Projects page | 1200 x 750, lying down |

Check a photo is safe to publish first. Nothing from a factory should show people, products, screens or numbers that aren't public.
After adding one, search for `Photo to come` and change it to one plain sentence about the photo, so people who can't see it know what it is.

These logos in `images/logos/` are small copies. Save sharper ones over them with the same name: `uno-minda.png`, `rutgers.png` and `cssc.png`.

## Two backgrounds
Sections take turns between white and grey. Each one is `<section class="band">`. Add `alt` (`class="band alt"`) to make it grey, and the cards inside turn white by themselves. If you add or remove a section, swap the ones after it so they still take turns. The colours are `--alt-page` and `--alt-panel` at the top of `style.css`. Case studies stay on one background.

## Reading settings
Text size, contrast, spacing and movement are in section 14 of `style.css`. The browser remembers each visitor's choices. Movement follows their device unless they change it.

## When you publish a new version
Change `6.15` to the new number everywhere (Ctrl+Shift+H in VS Code). It is in the footer and at the end of the `style.css?v=6.15` and `script.js?v=6.15` lines. That makes every visitor's browser pick up the new files straight away.

## Finish the drafts
Unfinished parts show on your own computer and stay hidden online, so you can publish at any time. To see exactly what visitors see, add `?live` to the end of the address on your computer.

Search the folder in VS Code (Ctrl+Shift+F) for `To add`. When you fill one in:
- Replace a whole `<p class="todo">` line with a normal `<p>` line.
- If the section or box around it has `class="todo-only"`, take `todo-only` out, otherwise it stays hidden.
- "To add" text can still be found in the page's code online, so keep anything private out of it.

## Hidden pages
Some pages are too short to show yet: the CRM data cleanse and the AI automation. You see them on your computer with a "Hidden online" label. Visitors don't.

When one is ready:
1. In its own page, delete the `noindex` line near the top, delete the `not-ready` block and take `todo-only` out of `<article class="todo-only">`.
2. In the `index.html` of its folder, take `todo-only` out of its card and delete the `draft-tag` line. Do the same to its link in `experience.html`.
3. In `search-list.js`, delete `"draft": true` from its line.

## The sample case study
`case-studies/sample.html` shows a finished case study with made-up content. It has a label saying so, nothing links to it online and Google is asked to ignore it. Copy it when you write a real one, and delete it when you no longer need it. If you copy it, delete the `sample-note` block and the `noindex` line.

## Contents list and photos
Both look after themselves. The contents list is built from the headings and appears on pages with four or more. Any photo inside `<div class="gallery">` opens full size, with the `alt` text underneath.

## The card people see when you share a link
The picture is `images/preview.png`, 1200 by 630 pixels. When you move to your own domain, search all files for `https://whoisnaman.github.io/` and replace it with your new address. LinkedIn keeps old cards for a while. Its Post Inspector tool refreshes them.

## Logos
To change one, save a square PNG under the exact name below.
- IOSH: `images/logos/iosh-logo.png`
- Header logo: `images/logo-for-light-mode.png` and `images/logo-for-dark-mode.png`, both with a see-through background

## Colours and corners
Both are at the top of `style.css`. The palette on the home page reads from there, so it updates itself. `--accent` is the only colour. Gold and blue are as bright and as dark as they can be while still passing the contrast rules, so test any new one.

## Photos and alt text
Every photo needs a short description in `alt`. One plain sentence is enough: `alt="Yellow case fitted on a Fire TV remote"`.
Logos beside their own name should keep `alt=""`, otherwise a screen reader says the name twice.
To swap a drawing for a photo, replace everything from `<svg` to `</svg>` with `<img src="images/your-photo.jpg" alt="...">`. Inside `projects/` and `case-studies/` the path starts with `../images/`.

## Effort on a case study
Fill in the grey "To add" lines under "My role". "Total effort" is the working days everyone spent, added together. Work it out as people x days a week x weeks. Two people on it three days a week for ten weeks is 2 x 3 x 10, so write "About 60 working days across the team". A sensible estimate is fine if you say "about". When a line is filled in, take `todo-only` off it.

## The 3D walking stick
`walking-stick.js` draws it and `three.js` is the free library that makes 3D work in a browser. To change a colour, open `walking-stick.js` and edit the FINISHES list near the top. The model is built from simple shapes, so there is no STL or STEP file for anyone to download. If a browser cannot show 3D, people see `images/walking-stick.png` instead.

## The timelines
There is one on the home page and one on the Experience page. They look after themselves: they end with the current year and your current job stretches to today. When a job ends, change its dates in the text, then in the same block delete `data-now` and set `--to` to the year it ended. September 2027 is 2027.67. The first line on the Experience page says "Nearly six years", so change that by hand when it is no longer true.

## Reports and certificates
Your dissertation and the go-kart reports are not in this folder and should not be added, because everything here is public. The walking stick certificate has its addresses covered. If you replace that picture, cover them again first.

## Tools
They are in `experience.html`. The twelve you use most come first. The rest have `class="extra"` and show when someone presses "Show all 34 tools", with the "Used before" ones last. The Microsoft tab picks out every tool with `microsoft` in its `data-group`. To add one, copy a line in the `tiles` list, save its logo in `images/logos/` and copy a line in `search-list.js` too. Change both 34s if the number changes.

## Brand names and logos
Always write DukaanJi™ with a capital D and J and the ™ sign. Web addresses stay in small letters. Its logos and DARPAN By Usha's are in `images/logos/`. 
- DukaanJi™: `DukaanJi_Full-16.png` in light mode, `DukaanJi_Logo_White-18.png` in dark mode and `FINAL_LOGO-05.png` for the small square.
- DARPAN By Usha: `DARPAN_Logo.png` in light mode, `DARPAN_Logo_White.png` in dark mode and `DARPAN_Logo-04.png` for the small square.

These copies are trimmed and made smaller so pages load fast. If you replace one, keep the same name and trim the empty space around the logo first.

## Add a case study or project
1. Copy a page in `case-studies/` or `projects/`, rename it and change the text.
2. In the `index.html` of that same folder, copy one card, from its `<!-- ... CARD` note to `</article>`. Set `data-group` (company or type), `data-skills` (separated by `|`) and `data-end` (the date, written as `2025-09`). Add any new company or type to the filters above the cards. For a new tool or skill, copy a `tick` line there and change both words in it.
3. If it should be on the home page, copy it into `index.html` in the main folder too, and change the start of its link to `case-studies/` or `projects/`.
4. Copy a line in `search-list.js` so people can find it.

Dates used for sorting are only rough years for now.

## Publish
1. Open your repository in VS Code: `Documents\GitHub\whoisnaman.github.io`.
2. Delete the old files, but leave the hidden `.git` folder alone.
3. Copy in everything from inside this folder, so `index.html` sits at the top level.
4. In VS Code open Source Control, type a message, press Commit, then Sync Changes.
5. After a few minutes check https://whoisnaman.github.io and press Ctrl+F5 to skip the saved copy.

## Corners
Every corner is a squircle, like the icons on an iPhone. Only circles, thin lines and the day and night switch stay round. Chrome, Edge and Safari 27.3 or newer draw them. Older browsers show normal rounded corners. To go back to normal corners everywhere, delete the `@supports (corner-shape: squircle)` block in `style.css`.

## Type sizes
Nothing is smaller than 16 pixels. The main sizes are at the top of `style.css`: small, body, lead, heading, title and name. Change a size there and it changes everywhere. When you add something new, use one of these instead of a new size.

## Accessibility page
It says the site is built to meet WCAG 2.2 AA and that you test it yourself. Keep that true. After a big change, go through the site using only the keyboard and listen to it with a screen reader. Narrator is free on Windows: press Windows, Ctrl and Enter.

## The thermal gel drawing
`gel.js` draws it and plays it. It plays once, has a pause button and stays still for anyone who turns movement off.

## Privacy page
`privacy.html` says what the site remembers. If you add analytics, a contact form or anything that loads from another website, update it first. When you move to Cloudflare, change "hosted by GitHub" to "hosted by Cloudflare".

## Recommendations
All of them are in `experience.html`. Copy one `<figure>` inside `<div class="voices">` and change the words, the name and the job title. The home page shows one, in the RECOMMENDATION section. Keep the words exactly as they are on LinkedIn.

## Drop-down menus
All of them share the same look. `class="picker"` lets people tick several things and `class="picker one"` lets them choose one.
