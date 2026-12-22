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

Power Apps and Azure DevOps show initials too. To add a logo, copy the `<img>` part from another tool in `index.html`.

## Photos and alt text
Every photo needs a short description in `alt`. One plain sentence is enough: `alt="Yellow case fitted on a Fire TV remote"`.
Logos beside their own name should keep `alt=""`, otherwise a screen reader says the name twice.

## Add a case study
1. Copy a page in `case-studies/`, rename it and change the text.
2. In `case-studies/index.html` copy one card, from `<!-- CASE STUDY CARD` to `</article>`. Set `data-company`, `data-skills` (separated by `|`) and `data-end`, the delivery date written as `2025-09`. Add any new company or skill to the filters above the cards.
3. For the home page, do the same in `index.html`. It shows your best four.
4. Copy a line in `search-list.js` so people can find it.

The delivery dates used for sorting are only rough years for now.

## Publish
1. Open your repository in VS Code: `Documents\GitHub\whoisnaman.github.io`.
2. Delete the old files, but leave the hidden `.git` folder alone.
3. Copy in everything from inside this folder, so `index.html` sits at the top level.
4. In VS Code open Source Control, type a message, press Commit, then Sync Changes.
5. After a few minutes check https://whoisnaman.github.io and press Ctrl+F5 to skip the saved copy.
