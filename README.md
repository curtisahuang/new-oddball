# Oddball

Play me at [oddball.curtisahuang.com](https://oddball.curtisahuang.com)

A pass-the-phone party game for 4–12 players. Everyone gets the same secret word, except the oddball, who gets a different but related one (and doesn't know it). Take turns saying something true about your word, vote someone out, and keep going until the oddball is caught or only two players are left.

- Works on phones and desktops, with one shared device
- Word banks for the UK, US, Japan and Hong Kong, plus everyday words shared by all
- Interface in English, 繁體中文, 简体中文 and 日本語

## Run it locally

It's a static site with no build step, written as plain JavaScript modules. Browsers only load modules over http, so serve the folder rather than opening `index.html` directly:

```bash
python3 scripts/serve.py
```

That's a plain static server that also turns off browser caching, so edits always show up on reload (`python3 -m http.server` works too, but the browser may keep using old copies of the JavaScript files).

Then visit http://localhost:5173.

## Deploying

It deploys to Vercel as a static site: no build command, output directory is the project root. `.vercelignore` keeps dev-only files out of the deploy.

Vercel's file names are case-sensitive (macOS isn't), so run the checks before deploying:

```bash
node scripts/check-content.mjs
```

## Project layout

```
index.html              Page shell; loads the styles and src/main.js
assets/icons/           Favicon and home-screen icon
styles/
  base.css              Colours, fonts, background, layout, headings
  components.css        Buttons, cards, badges, rows
  screens.css           Styles for each game screen
  chrome.css            Language picker, feedback button, pop-up
  effects.css           Wipe transition, shake, flash, confetti, toast
  responsive.css        Small-screen tweaks and reduced motion
src/
  main.js               Entry point: wires everything up and shows the title screen
  utils.js              Small helpers (escape, shuffle, wait, ...)
  game/
    config.js           Player limits, feedback email
    state.js            The current game's state
    rules.js            Dealing, speaking order, voting out, winning
  screens/              One file per screen; index.js names them for the router
  ui/
    router.js           Switching screens with the wipe transition
    components.js       Shared bits: animated letters, badges, chips, tap-to-confirm
    secret-words.js     Peek/Hide word list
    peek-modal.js       "Forgot your word?" pop-up
    lang-picker.js      Language dropdown
    feedback.js         "Gimme feedback!" button (home + game over)
    confetti.js         Confetti bursts
    dom.js              DOM shortcuts, shake, flash, toast
  i18n/                 Interface text: index.js plus one file per language
  words/                Word banks: index.js, common.js plus one file per region
scripts/
  check-content.mjs     Checks words, translations and file paths
  serve.py              Local dev server with caching turned off
```

Screens never import each other; they switch with `go('screenName')` from `ui/router.js`. Game rules live in `game/rules.js` with no HTML, and screens just draw the result.

## Adding words

Word groups live in `src/words/`, filed under a broad category (Food, Drink, Brand, Place, ...). Each group is a list of two or more words that are the same kind of thing, like `['Asahi', 'Kirin', 'Sapporo', 'Orion']`. Each game picks one group and deals two different words from it: one to everyone, one to the oddball.

Put everyday words in `common.js` and local ones in the region's file (`uk.js`, `jp.js`, ...). A word should only appear once per region. Run `node scripts/check-content.mjs` afterwards to check.

## Adding a language

Copy `src/i18n/en.js`, translate the values (keep the `{placeholders}`), and add it to `LANGS` and `STRINGS` in `src/i18n/index.js`. The check script will tell you if anything is missing.

## Feedback

Tap **Gimme feedback!** on the home screen or after a game, or email curtisahuang+oddball@gmail.com.
