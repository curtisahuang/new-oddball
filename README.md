# Oddball

Play me at [oddball.curtisahuang.com](https://oddball.curtisahuang.com)

A pass-the-phone party game for 4–12 players. Everyone gets the same secret word, except the oddball, who gets a different but related one (and doesn't know it). Take turns saying something true about your word, vote someone out, and keep going until the oddball is caught or only two players are left.

- Works on phones and desktops, with one shared device
- Word banks for the UK, US, Japan and Hong Kong, plus everyday words shared by all
- Interface in English, 繁體中文, 简体中文 and 日本語

## Run it locally

It's a static site with no build step. Open `index.html`, or serve the folder:

```bash
python3 -m http.server 5173
```

Then visit http://localhost:5173.

## Project layout

| File | What's in it |
| --- | --- |
| `index.html` | Page shell |
| `app.js` | Game flow and screens |
| `i18n.js` | Interface text for each language |
| `words.js` | Word banks, grouped by category |
| `styles.css` | Styles and animations |

## Adding words

Word groups live in `words.js`, filed under a broad category (Food, Drink, Brand, Place, ...). Each group is a list of two or more words that are the same kind of thing, like `['Asahi', 'Kirin', 'Sapporo', 'Orion']`. Each game picks one group and deals two different words from it: one to everyone, one to the oddball.

Put everyday words in `COMMON_GROUPS` and local ones under a region in `WORD_PACKS`. A word should only appear once per region.

## Feedback

Tap **Gimme feedback!** at the bottom of the game, or email curtisahuang+oddball@gmail.com.
