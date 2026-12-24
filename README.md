# Naman Aggarwal portfolio

Plain HTML, CSS and JavaScript. Nothing to install. Double click `index.html` to see it.

## Where things are
| To change | Open |
| --- | --- |
| Home page | `index.html` (each section has a big label above it) |
| A case study or project page | `case-studies/` or `projects/` |
| Colours and rounded corners | the top of `style.css` |
| Anything interactive | `script.js` |
| What the search finds | `search-list.js` |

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
2. In the `index.html` of its folder and in the main `index.html`, take `todo-only` out of its card and delete the `draft-tag` line.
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
Fill in the lines under "Effort and scale". "Total effort" is the working days everyone spent, added together. Work it out as people x days a week x weeks. Two people on it three days a week for ten weeks is 2 x 3 x 10, so write "About 60 working days across the team". A sensible estimate is fine if you say "about". When a line is filled in, take `todo-only` off it.

## The 3D walking stick
`walking-stick.js` draws it and `three.js` is the free library that makes 3D work in a browser. To change a colour, open `walking-stick.js` and edit the FINISHES list near the top. The model is built from simple shapes, so there is no STL or STEP file for anyone to download. If a browser cannot show 3D, people see `images/walking-stick.png` instead.

## The timeline
It looks after itself. It always ends with the current year, and your current job stretches to today. When a job ends, change its dates in the text, then in the same block delete `data-now` and set `--to` to the years since the start of 2015. September 2027 is 12.67.

## Reports and certificates
Your dissertation and the go-kart reports are not in this folder and should not be added, because everything here is public. The walking stick certificate has its addresses covered. If you replace that picture, cover them again first.

## Order of the tech stack
Groups run Product, Data, AI, Hardware and 3D, Design, Web, with the ones that matter most for product jobs first. Inside a group the tools run A to Z. The Microsoft tab picks out every tool with `microsoft` in its `data-group`, for example `data-group="data microsoft"`, so those tools show in their own group too. To add one, copy a line in the `tiles` list in `index.html`, put it in its A to Z place and save its logo in `images/logos/`. Copy a line in `search-list.js` too.

## Brand names and logos
Always write DukaanJi™ with a capital D and J and the ™ sign. Web addresses stay in small letters. Its logos and DARPAN By Usha's are in `images/logos/`. 
- DukaanJi™: `DukaanJi_Full-16.png` in light mode, `DukaanJi_Logo_White-18.png` in dark mode and `FINAL_LOGO-05.png` for the small square.
- DARPAN By Usha: `DARPAN_Logo.png` in light mode, `DARPAN_Logo_White.png` in dark mode and `DARPAN_Logo-04.png` for the small square.

These copies are trimmed and made smaller so pages load fast. If you replace one, keep the same name and trim the empty space around the logo first.

## Add a case study or project
1. Copy a page in `case-studies/` or `projects/`, rename it and change the text.
2. In the `index.html` of that same folder, copy one card, from its `<!-- ... CARD` note to `</article>`. Set `data-group` (company or type), `data-skills` (separated by `|`) and `data-end` (the date, written as `2025-09`). Add any new company or type to the filters above the cards. For a new tool or skill, copy a `tick` line there and change both words in it.
3. If it should be on the home page, copy it into `index.html` in the main folder too.
4. Copy a line in `search-list.js` so people can find it.

Dates used for sorting are only rough years for now.

## Publish
1. Open your repository in VS Code: `Documents\GitHub\whoisnaman.github.io`.
2. Delete the old files, but leave the hidden `.git` folder alone.
3. Copy in everything from inside this folder, so `index.html` sits at the top level.
4. In VS Code open Source Control, type a message, press Commit, then Sync Changes.
5. After a few minutes check https://whoisnaman.github.io and press Ctrl+F5 to skip the saved copy.

## Corners
The corners are squircles, like the icons on an iPhone. Chrome, Edge and Safari 27.3 or newer draw them. Older browsers show normal rounded corners. To go back to normal corners everywhere, delete the `@supports (corner-shape: squircle)` block in `style.css`.

## Type sizes
There are six, at the top of `style.css`: small, body, lead, heading, title and name. Change a size there and it changes everywhere. When you add something new, use one of these instead of a new size.

## Privacy page
`privacy.html` says what the site remembers. If you add analytics, a contact form or anything that loads from another website, update it first. When you move to Cloudflare, change "hosted by GitHub" to "hosted by Cloudflare".

## Tools
The list is `T_` order in the page: the nine main tools first, then the rest, with "Used before" ones last. On phones only the first nine show until someone presses "Show all". A tile with `class="extra"` is one of the hidden ones. Search uses the same order.

## Recommendations
Copy one `<figure class="rec">` in `index.html` and change the words, the name, the company and the year. Keep the words exactly as they are on LinkedIn. You can leave sentences off the start or the end.

## Drop-down menus
All of them share the same look. `class="picker"` lets people tick several things and `class="picker one"` lets them choose one.
