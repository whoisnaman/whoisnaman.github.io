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

## Logos
Save a square PNG under the exact name below and it appears by itself. Until then the site shows initials.
- IOSH: `images/logos/iosh.png`
- Header logo: `images/logo-for-light-mode.png` and `images/logo-for-dark-mode.png`, both with a see-through background

## Colours and corners
Both are at the top of `style.css`. The palette on the home page reads from there, so it updates itself. `--accent` is the only colour. Gold and blue are as bright and as dark as they can be while still passing the contrast rules, so test any new one.

## Photos and alt text
Every photo needs a short description in `alt`. One plain sentence is enough: `alt="Yellow case fitted on a Fire TV remote"`.
Logos beside their own name should keep `alt=""`, otherwise a screen reader says the name twice.
To swap a drawing for a photo, replace everything from `<svg` to `</svg>` with `<img src="images/your-photo.jpg" alt="...">`. Inside `projects/` and `case-studies/` the path starts with `../images/`.

## Effort on a case study
Fill in the lines under "Effort and scale". For the T-shirt size, change `<li>M</li>` to `<li class="is-it">M</li>` on the right size, then take `todo-only` off that block.

## Add a case study or project
1. Copy a page in `case-studies/` or `projects/`, rename it and change the text.
2. In the `index.html` of that same folder, copy one card, from its `<!-- ... CARD` note to `</article>`. Set `data-group` (company or type), `data-skills` (separated by `|`) and `data-end` (the date, written as `2025-09`). Add any new company, type or skill to the filters above the cards.
3. If it should be on the home page, copy it into `index.html` in the main folder too.
4. Copy a line in `search-list.js` so people can find it.

Dates used for sorting are only rough years for now.

## Publish
1. Open your repository in VS Code: `Documents\GitHub\whoisnaman.github.io`.
2. Delete the old files, but leave the hidden `.git` folder alone.
3. Copy in everything from inside this folder, so `index.html` sits at the top level.
4. In VS Code open Source Control, type a message, press Commit, then Sync Changes.
5. After a few minutes check https://whoisnaman.github.io and press Ctrl+F5 to skip the saved copy.
