# Mineral Identifier

For hand samples and core. Pick what you see and test, in any order, and it lists the minerals that fit, how to be sure of each, what each is mistaken for, and the test that would narrow it down most.

Live at **[raiwet.ca/mineral-identifier](https://raiwet.ca/mineral-identifier/)**, served by GitHub Pages from `docs/`.

## Before relying on it

- **It's a guide to what a mineral could be, not proof.** Hand tests can't settle some of them. Use a thin section, X-ray diffraction or an analysis when it matters.
- **It only knows the minerals on its list.** Something that isn't on it will still get a best match.
- **Real samples are weathered, mixed or fine-grained,** and read softer, lighter or duller than the numbers here.
- **Some minerals are harmful:** uranium minerals, asbestos, and ones with arsenic, lead or mercury. Don't taste them, breathe the dust or keep them where people sleep. Being named here doesn't make a sample safe, and not being named doesn't either.

## Files

| File | What it is |
| --- | --- |
| `docs/index.html` | The page, and the Guide |
| `docs/assets/css/style.css` | This tool's own styles, and the drawings' colours |
| `docs/assets/js/minerals.js` | The minerals. To add or fix one, start here |
| `docs/assets/js/tests.js` | The questions, how answers are matched, how much each counts, and which test to do next |
| `docs/assets/js/drawings.js` | The drawings of breaks and crystal shapes |
| `docs/assets/js/favourites.js` | Favourites, as rows for the Sheet, and back |
| `docs/assets/js/app.js` | The page itself |
| `docs/assets/svg/icon.svg`, `docs/assets/png/icon.png` | Its icon (the PNG is for home screens) |

## Favourites

They're saved on the device first (localStorage, `mineral-favourites`), then in your own Google Sheet or a file if you connect one, in a tab called "Favourite minerals". A mineral's name is its ID there, so don't rename one in `minerals.js`.

## Links

- `?mineral=today`: the mineral of the day. It changes at midnight where you are, and all of them get a turn before any repeats
- `?mineral=random`: a different one each time
- `?mineral=quartz`: that one

## Where the numbers come from

The hardness, density, streak and cleavage are standard textbook values, written from general knowledge and then checked:

- **77 minerals** against the [3,112-mineral table](https://github.com/ofir-frd/predict-minerals-structure-from-materials-characteristics) (hardness and density). Where it disagreed, it was plainly wrong (it has actinolite at 1.05 and strontianite at a hardness of 2), apart from gypsum and glaucophane, whose ranges were widened.
- **Most sulphides** against Perkins, *Mineralogy*, section 14.3.3 (hardness, density, streak and cleavage).
- **Common minerals** against UMass Lowell's Mineral Identification Key, and gem minerals against the Gemmology Project's mineral database.

**Not checked against a table:** gold, silver, sulphur, bornite, nickeline, uraninite, coffinite, ankerite, anglesite, wolframite, zeolite, smectite and weathered biotite. The lustres, colours, crystal shapes, settings, notes and look-alikes weren't checked one by one either.

**How much each answer counts is this tool's own judgement,** and so is what counts as an easy mix-up. Neither is from a published scale.

## Tests

The tests check that it opens without errors, can be installed, works offline, opens its Guide, and does its job. They run on GitHub after every push.

To run them on your own computer (needs Node):

```
cd tests
git clone https://github.com/raiwet/raiwet.github.io .site
npm ci
npx playwright install chromium
npx playwright test
```

## Shared files

It also loads files shared by all the tools from the main site (raiwet.github.io), by
dated release. This one uses **2026-12-25-2**:

- `/projects/assets/css/2026-12-25-2/`: `tool.css` (the base look), `popup.css` (the Guide pop-up) and `scroll.css` (scroll bars)
- `/projects/assets/js/2026-12-25-2/`: `look.js`, `remember.js`, `choices.js`, `pin.js`, `guide.js`, `popup.js`, `install.js`, `store.js`, `safety.js`, `copy.js`, `sync.js`, `tracker.js` and `sheet-script.gs`

To move it to a newer release, change `2026-12-25-2` in `docs/index.html` and `docs/sw.js`, and check
the tool still looks and works right. Details are in the main site's `docs/projects/assets/README.md`.

What you pick is kept until the tab is closed, and never sent. Favourites go only to your own Sheet or file.
