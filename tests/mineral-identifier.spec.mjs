// The Mineral Identifier's tests
import fs from 'node:fs/promises';
import vm from 'node:vm';
import { test, expect, toolTests, sheet, connect, stored } from './.site/tests/kit/common.mjs';

toolTests({ name: 'Mineral Identifier' });

const script = name => fs.readFile(`../docs/assets/js/${name}.js`, 'utf8');
const { Minerals, Tests, Drawings } = vm.runInNewContext(`${await script('minerals')}; ${await script('tests')}; ${await script('drawings')}; ({ Minerals, Tests, Drawings })`);
const { LIST } = Minerals;
const names = found => found.map(({ mineral }) => mineral.name);
const fitting = (picks, measured) => names(Tests.sortOut(LIST, picks, measured).fits);

test('every mineral is filled in, with answers that exist', () => {
	expect(new Set(LIST.map(({ name }) => name)).size).toBe(LIST.length);
	for (const mineral of LIST) {
		for (const id of ['hardness', 'density']) expect(mineral[id][0], `${mineral.name} ${id}`).toBeLessThanOrEqual(mineral[id][1]);
		for (const id of ['lustre', 'colour', 'streak', 'cleavage', 'setting', 'magnet', 'acid']) expect(mineral[id].length, `${mineral.name} ${id}`).toBeGreaterThan(0);
		for (const { id, choices } of Tests.TESTS.filter(({ id }) => !['hardness', 'density'].includes(id))) for (const answer of mineral[id]) expect(choices.map(choice => choice.id), `${mineral.name} ${id}`).toContain(answer);
		for (const other of mineral.like) { expect(Minerals.find(other), `${mineral.name}: ${other}`).toBeTruthy(); expect(other).not.toBe(mineral.name); }
		for (const text of [mineral.text, mineral.sure]) expect(text, mineral.name).toMatch(/^\S.{15,}[.)]$/s);
	}
	for (const { id, choices, near = [] } of Tests.TESTS) {
		for (const answer of near.flat()) expect(choices.map(choice => choice.id), id).toContain(answer);
		for (const { drawing } of choices.filter(choice => choice.drawing)) expect(Drawings.has(drawing), drawing).toBe(true);
	}
	// Every answer leads somewhere
	for (const { id, choices } of Tests.TESTS) for (const choice of choices) expect(fitting({ [id]: id === 'extras' ? [choice.id] : choice.id }).length, `${id} ${choice.id}`).toBeGreaterThan(0);
});

// Copied from two published tables, not from minerals.js: hardness, then specific gravity.
// UMass Lowell's Mineral Identification Key, and Perkins, Mineralogy, 14.3.3
test('the numbers agree with published tables', () => {
	const PUBLISHED = {
		Chalcocite: [2.5, 5.7], Galena: [2.5, 7.6], Copper: [2.8, 9], Chalcopyrite: [3.8, 4.2], Sphalerite: [3.8, 4], Hematite: [5.5, 5], Chromite: [5.5, 4.6], Ilmenite: [5.8, 4.7], Magnetite: [6, 5], Pyrite: [6.2, 5.2], Rutile: [6.2, 4.2], Talc: [1, 2.7], Graphite: [1.5, 2.2], Gypsum: [2, 2.3], Chlorite: [2.2, 2.8], Kaolinite: [2.2, 2.6], Halite: [2.5, 2.2], Biotite: [2.8, 3], Calcite: [3, 2.7], Dolomite: [3.5, 2.8], Fluorite: [4, 3.2], Kyanite: [4.5, 3.6], Apatite: [5, 3.2], Augite: [5.5, 3.4], Hornblende: [5.5, 3.2], Feldspar: [6, 2.6], Plagioclase: [6.2, 2.65], Epidote: [6.5, 3.4], Sillimanite: [6.5, 3.2], Olivine: [6.8, 3.6], Garnet: [6.8, 3.9], Quartz: [7, 2.6], Tourmaline: [7.2, 3.1], Andalusite: [7.5, 3.2], Corundum: [9, 4],
		Pentlandite: [3.8, 5], Molybdenite: [1.2, 4.7], Cinnabar: [2.5, 8.1], Covellite: [1.8, 4.6], Cobaltite: [5.5, 6.3], Marcasite: [6.2, 4.9], Arsenopyrite: [5.8, 6.1], Stibnite: [2, 4.6], Tennantite: [3.8, 4.6], Orpiment: [1.8, 3.49], Realgar: [1.8, 3.56],
	};
	for (const [name, [hardness, density]] of Object.entries(PUBLISHED)) {
		const mineral = Minerals.find(name);
		expect(hardness, name).toBeGreaterThanOrEqual(mineral.hardness[0]); expect(hardness, name).toBeLessThanOrEqual(mineral.hardness[1]);
		expect(density, name).toBeGreaterThanOrEqual(mineral.density[0]); expect(density, name).toBeLessThanOrEqual(mineral.density[1]);
	}
});

// The way you'd do it by hand
test('classic identifications come out right', () => {
	for (const [picks, name] of [
		[{ lustre: 'metallic', colour: 'brass', hardness: 'knife', streak: 'black' }, 'Chalcopyrite'], [{ lustre: 'metallic', colour: 'brass', hardness: 'quartz', habit: 'cubes' }, 'Pyrite'], [{ colour: 'brass', extras: ['dents'] }, 'Gold'],
		[{ lustre: 'metallic', cleavage: 'three-square', hardness: 'copper' }, 'Galena'], [{ colour: 'black', magnet: 'strong', streak: 'black' }, 'Magnetite'], [{ streak: 'red', hardness: 'quartz' }, 'Hematite'], [{ acid: 'strong', cleavage: 'three-slanted' }, 'Calcite'],
		[{ hardness: 'none', cleavage: 'none', colour: 'white', density: 'ordinary' }, 'Quartz'], [{ cleavage: 'one', extras: ['springs'], colour: 'black' }, 'Biotite'], [{ cleavage: 'four', hardness: 'knife', colour: 'purple' }, 'Fluorite'], [{ hardness: 'nail', extras: ['soapy'], colour: 'white', lustre: 'pearly' }, 'Talc'],
		[{ cleavage: 'three-square', extras: ['salty', 'bitter'] }, 'Sylvite'], [{ cleavage: 'three-square', extras: ['salty'], streak: 'white' }, 'Halite'], [{ extras: ['radioactive'], colour: 'black', density: 'metal' }, 'Uraninite'], [{ extras: ['uv'], density: 'metal', colour: 'white', setting: 'vein', lustre: 'greasy' }, 'Scheelite'],
		[{ hardness: 'quartz', cleavage: 'two-square', colour: 'white', setting: 'granite', extras: ['lines'], density: 'ordinary', habit: 'blades' }, 'Plagioclase'], [{ streak: 'yellow', lustre: 'brilliant', extras: ['eggs'] }, 'Sphalerite'], [{ colour: 'black', cleavage: 'two-slanted', hardness: 'quartz', setting: 'granite' }, 'Hornblende'],
	]) expect(fitting(picks).slice(0, 2), JSON.stringify(picks)).toContain(name);
});

test('a mineral fits its own properties, and one slip doesn\u2019t lose it', () => {
	const WRONG = { magnet: { strong: 'weak', none: 'weak' }, acid: { strong: 'powder', none: 'powder' } };
	for (const mineral of LIST) {
		const middle = id => { const at = (mineral[id][0] + mineral[id][1]) / 2; return Tests.testOf(id).choices.find(({ from, to }) => at >= from && at <= to) || Tests.testOf(id).choices.at(-1); };
		const picks = { ...Object.fromEntries(['lustre', 'colour', 'streak', 'cleavage', 'magnet', 'acid', 'setting'].map(id => [id, mineral[id][0]])), hardness: middle('hardness').id, density: middle('density').id };
		const { fits, close } = Tests.sortOut(LIST, picks);
		expect(names(fits), mineral.name).toContain(mineral.name);
		expect(fits.length, `${mineral.name}: ${names(fits)}`).toBeLessThanOrEqual(9);
		const slipped = { ...picks, acid: { strong: 'powder', none: 'powder', powder: 'none' }[mineral.acid[0]] };
		const after = Tests.sortOut(LIST, slipped);
		expect(names([...after.fits, ...after.close]), `${mineral.name}, after a slip`).toContain(mineral.name);
	}
});

test('suggests the test that splits what\u2019s left', () => {
	expect(Tests.sortOut(LIST, { lustre: 'metallic' }).next.id).toBe('streak');
	const halfway = Tests.sortOut(LIST, { lustre: 'metallic', colour: 'brass', streak: 'black' });
	expect(halfway.next.id).toBe('hardness');  // pyrite or chalcopyrite: a knife decides
	expect(Tests.sortOut(LIST, { extras: ['salty', 'bitter'] }).next).toBe(null);
});

test('works out density, and uses it', () => {
	expect(Tests.densityFrom(53, 20)).toBeCloseTo(2.65);  // quartz
	expect(Tests.densityFrom(20, 53)).toBe(null);
	expect(Tests.densityFrom(NaN, 5)).toBe(null);
	expect(fitting({ lustre: 'metallic', cleavage: 'three-square' }, 7.5)).toEqual(['Galena']);
	expect(fitting({}, 2.65)).toContain('Quartz');
	expect(fitting({}, 2.65)).not.toContain('Barite');
});

test('says what sets two apart', () => {
	const apart = (one, other) => Tests.differences(Minerals.find(one), Minerals.find(other)).map(({ name }) => name);
	expect(apart('Pyrite', 'Chalcopyrite')).toContain('Hardness');
	expect(apart('Graphite', 'Molybdenite')).toContain('Weight');
	expect(apart('Augite', 'Hornblende')).toEqual(['Breaks']);
	expect(apart('Calcite', 'Dolomite')).toContain('Acid');
});

test('the mineral of the day: the same all day, and all of them before any repeats', () => {
	const on = (day, hour = 9) => Minerals.ofTheDay(new Date(2026, 11, 24 + day, hour)).name;
	expect(on(0, 0)).toBe(on(0, 23));
	expect(on(0)).not.toBe(on(1));
	const turns = LIST.length - 1;  // weathered biotite isn't a mineral
	// Find where a round starts, then go through it
	const start = turns - Math.floor(Date.UTC(2026, 11, 24) / 86400000) % turns;
	for (const round of [0, 1]) {
		const seen = Array.from({ length: turns }, (_, i) => on(start + round * turns + i));
		expect(new Set(seen).size).toBe(turns);
		expect(seen).not.toContain('Weathered biotite');
	}
	expect(Array.from({ length: 5 }, (_, i) => on(start + i))).not.toEqual(Array.from({ length: 5 }, (_, i) => on(start + turns + i)));
});

test('links open a mineral', async ({ page }) => {
	const name = page.locator('#mineral-name');
	await page.clock.setFixedTime(new Date(2026, 11, 24, 9));
	await page.goto('./?mineral=today');
	await expect(name).toHaveText(Minerals.ofTheDay(new Date(2026, 11, 24)).name);
	await expect(page.locator('#mineral-why')).toHaveText('Mineral of the day');
	await page.click('#mineral [data-close]');
	await expect(page).toHaveURL(/mineral-identifier\/$/);
	await page.reload();
	await expect(page.locator('#mineral')).toBeHidden();
	const seen = new Set();
	for (let i = 0; i < 6; i++) { await page.goto('./?mineral=random'); await expect(name).toBeVisible(); seen.add(await name.textContent()); }
	expect(seen.size).toBeGreaterThan(2);
	await page.goto('./?mineral=weathered-biotite');
	await expect(name).toHaveText('Weathered biotite');
	await expect(page.locator('#mineral-why')).toBeHidden();
	await page.goto('./?mineral=lithium');  // not a mineral, so it searches
	await expect(page.locator('#all-list .mineral-row:visible').first()).toBeVisible();
	await expect(page.locator('#find')).toHaveValue('lithium');
	await page.click('#mineral-random');
	await expect(page.locator('#mineral-why')).toHaveText('Picked at random');
});

test('two side by side', async ({ page }) => {
	const answer = page.locator('#compare-answer'), first = answer.locator('.compare-line').first();
	await page.goto('./?compare=pyrite,chalcopyrite');
	await expect(answer).toContainText('What tells them apart');
	await expect(first).toContainText('6\u20136.5');
	await expect(first).toContainText('3.5\u20134');
	await page.click('#compare [data-close]');
	await expect(page).toHaveURL(/mineral-identifier\/$/);
	// From a mineral: it starts with what that one is mistaken for
	await page.goto('./?mineral=gold');
	await page.click('#mineral-compare');
	await expect(page.locator('#mineral')).toBeHidden();
	await expect(page.locator('#compare-one')).toHaveValue('Gold');
	await expect(page.locator('#compare-other')).toHaveValue('Pyrite');
	await page.selectOption('#compare-other', 'Gold');
	await expect(answer).toContainText('same one twice');
	await page.selectOption('#compare-other', '');
	await expect(answer).toContainText('Pick two minerals');
	await page.click('#compare [data-close]');
	// Every pair says something, and nothing's missing
	await page.setViewportSize({ width: 360, height: 740 });
	await page.click('label:has([value="all"])');
	await page.click('#compare-two');
	for (const [one, other] of [['Quartz', 'Calcite'], ['Autunite', 'Carnotite'], ['Kaolinite', 'Tourmaline'], ['Uraninite', 'Coffinite']]) {
		await page.selectOption('#compare-one', one); await page.selectOption('#compare-other', other);
		await expect(answer).toContainText('To be sure');
		expect(await answer.textContent()).not.toMatch(/undefined|NaN/);
		expect(await page.locator('#compare .dialog-body').evaluate(e => e.scrollWidth - e.clientWidth), one).toBeLessThanOrEqual(0);
	}
});

const pick = (page, test, answer) => page.click(`label:has([name="test-${test}"][value="${answer}"])`);
test('looking, matching, and checking one', async ({ page }) => {
	await page.goto('./');
	await expect(page.locator('#match-count')).toHaveText('');
	await pick(page, 'lustre', 'metallic');
	await expect(page.locator('#test-streak .best-next')).toBeVisible();
	await pick(page, 'colour', 'brass');
	await pick(page, 'hardness', 'quartz');
	await pick(page, 'habit', 'cubes');
	await expect(page.locator('#match-count')).toHaveText('1');
	await page.click('#see-matches');
	await expect(page.locator('#matches-title')).toHaveText('Pyrite');
	await expect(page.locator('#close-list')).toContainText('Marcasite');
	await page.locator('#fits-list .mineral-row').click();
	await expect(page.locator('#mineral-name')).toHaveText('Pyrite');
	await expect(page.locator('#mineral-misses')).toBeHidden();
	await page.locator('#mineral-like .mineral-row', { hasText: 'Chalcopyrite' }).click();
	await expect(page.locator('#mineral-name')).toHaveText('Chalcopyrite');
	await expect(page.locator('#mineral-misses')).toContainText('Hardness');
	await page.click('#mineral [data-close]');
	// Kept over a refresh, unpicked by a second tap, and started over with a way back
	await page.reload();
	await expect(page.locator('#matches-title')).toHaveText('Pyrite');
	await page.click('label:has([value="look"])');
	await pick(page, 'habit', 'cubes');
	await expect(page.locator('#match-count')).toHaveText('2');
	await page.click('#start-over');
	await expect(page.locator('#match-count')).toHaveText('');
	await page.click('#undo');
	await expect(page.locator('#match-count')).toHaveText('2');
	await expect(page.locator('[name="test-hardness"][value="quartz"]')).toBeChecked();
});

test('the suggested test takes you to its question', async ({ page }) => {
	await page.goto('./');
	await pick(page, 'lustre', 'metallic');
	await page.click('label:has([value="matches"])');
	await expect(page.locator('#fits-more')).toBeVisible();
	await page.click('#next-test-go');
	await expect(page.locator('#ask-streak')).toBeInViewport();
	const clear = await page.evaluate(() => document.getElementById('ask-streak').getBoundingClientRect().top - document.querySelector('.pin').getBoundingClientRect().bottom);
	expect(clear, 'not hidden under the tabs').toBeGreaterThanOrEqual(0);
});

test('measuring a density', async ({ page }) => {
	await page.goto('./');
	await page.click('#measure summary');
	await page.fill('#dry', '45.0');
	await page.fill('#rise', '6');
	await expect(page.locator('#measured')).toContainText('Density 7.50');
	await pick(page, 'cleavage', 'three-square');
	await expect(page.locator('#match-count')).toHaveText('1');
	await page.fill('#rise', '60');
	await expect(page.locator('#measured')).toContainText('Type two numbers');
});

test('finding a mineral by name, formula or use', async ({ page }) => {
	await page.goto('./');
	await page.click('label:has([value="all"])');
	await expect(page.locator('#find-status')).toHaveText(`${LIST.length} minerals`);
	const shown = () => page.locator('#all-list .mineral-row:visible b').allTextContents();
	await page.fill('#find', 'cufes2'); expect(await shown()).toEqual(['Chalcopyrite']);
	await page.fill('#find', 'kimberlite'); expect(await shown()).toEqual(expect.arrayContaining(['Garnet', 'Ilmenite', 'Chromite', 'Diopside', 'Diamond']));
	await page.fill('#find', 'lithium'); expect(await shown()).toContain('Spodumene');
	await page.fill('#find', 'zzz'); await expect(page.locator('#find-status')).toContainText('Nothing matches');
});

// ── Favourites ───────────────────────────────
const star = async (page, name) => { await page.goto(`./?mineral=${name}`); await page.click('#favourite'); await page.click('#mineral [data-close]'); };
const favourites = async page => Object.keys((await stored(page, 'mineral-favourites'))?.favourites || {}).sort();
const inSheet = async () => ((await sheet.dump())['Favourite minerals'] || []).slice(1).map(([name]) => name).filter(Boolean).sort();

test('a favourite stays, is listed first, and can be taken off and put back', async ({ page }) => {
	await page.goto('./?mineral=quartz');
	await expect(page.locator('#favourite')).toHaveAttribute('aria-pressed', 'false');
	await page.click('#favourite');
	await expect(page.locator('#toast-text')).toHaveText('Quartz is a favourite.');
	await expect(page.locator('#favourite')).toHaveAttribute('aria-label', 'Take Quartz off your favourites');
	await page.goto('./');
	await expect(page.locator('#sync-bar')).toBeHidden();
	await page.click('label:has([value="all"])');
	await expect(page.locator('#favourites-list b')).toHaveText(['Quartz']);
	await expect(page.locator('#all-list .favourite-star:visible')).toHaveCount(1);
	await page.fill('#find', 'gold');
	await expect(page.locator('#favourites')).toBeHidden();
	await page.fill('#find', '');
	await page.click('#favourites-list button');
	await page.click('#favourite');
	expect(await favourites(page)).toEqual([]);
	await page.click('#toast-undo');
	expect(await favourites(page)).toEqual(['Quartz']);
	await expect(page.locator('#favourite')).toHaveAttribute('aria-pressed', 'true');
});

test('an old tab doesn\u2019t lose what a newer one saved', async ({ page, context }) => {
	await page.goto('./?mineral=gold');
	const newer = await context.newPage();
	await newer.goto('./?mineral=halite');
	await newer.click('#favourite');
	await page.click('#favourite');
	expect(await favourites(page)).toEqual(['Gold', 'Halite']);
});

test('favourites reach the Sheet and a second device, and so does taking one off', async ({ page, device }) => {
	await sheet.reset();
	const key = await sheet.key();
	await star(page, 'gold');  // already here when it's connected
	await connect(page, key);
	await expect(page.locator('#sync-bar')).toBeVisible();
	await star(page, 'sylvite');
	await expect.poll(inSheet, { timeout: 15000 }).toEqual(['Gold', 'Sylvite']);
	const [headers, gold] = (await sheet.dump())['Favourite minerals'];
	expect(headers).toEqual(['Mineral', 'Formula', 'Group', 'Added', 'Changed']);
	expect(gold.slice(0, 3)).toEqual(['Gold', 'Au', 'Native elements']);
	const other = await device();
	await star(other, 'uraninite');
	await connect(other, key);
	await expect.poll(() => favourites(other), { timeout: 15000 }).toEqual(['Gold', 'Sylvite', 'Uraninite']);
	await star(other, 'gold');  // off again
	await expect.poll(inSheet, { timeout: 15000 }).toEqual(['Sylvite', 'Uraninite']);
	await page.reload();
	await expect.poll(() => favourites(page), { timeout: 15000 }).toEqual(['Sylvite', 'Uraninite']);
});

test('shares another tool\u2019s Sheet, once you say so', async ({ page }) => {
	await sheet.reset();
	const key = await sheet.key();
	await fetch('http://localhost:8171/', { method: 'POST', body: JSON.stringify({ key, ops: [{ action: 'save', table: 'Highlights', headers: ['Highlight ID', 'Words'], formats: ['@', '@'], rows: [['h1', 'theirs']] }], pull: [] }) });
	await star(page, 'galena');
	await page.click('#open-settings');
	await page.fill('#sheet-url', 'https://script.google.com/macros/s/test/exec');
	await page.fill('#sheet-key', key);
	await page.click('#connect');
	await expect(page.locator('dialog.sync-check')).toContainText('Library');
	await page.click('dialog.sync-check [data-yes]');
	await expect.poll(inSheet, { timeout: 15000 }).toEqual(['Galena']);
	expect(JSON.stringify((await sheet.dump()).Highlights)).toContain('theirs');
});

test('favourites export, and Settings has a backup', async ({ page }) => {
	await star(page, 'pyrite');
	await page.click('#open-settings');
	await expect(page.locator('#settings [data-safety] button').first()).toBeVisible();
	const [file] = await Promise.all([page.waitForEvent('download'), page.click('#export')]);
	expect(await fs.readFile(await file.path(), 'utf8')).toContain('Pyrite,FeS\u2082,Sulphides');
});

test('on a phone, nothing is wider than the screen', async ({ page }) => {
	await page.setViewportSize({ width: 360, height: 740 });
	await page.goto('./');
	const wide = () => page.evaluate(() => document.documentElement.scrollWidth);
	expect(await wide()).toBeLessThanOrEqual(360);
	await pick(page, 'colour', 'green');
	for (const name of ['matches', 'all']) { await page.click(`label:has([value="${name}"])`); expect(await wide(), name).toBeLessThanOrEqual(360); }
	for (const name of ['Tourmaline', 'Lazurite', 'Autunite']) {
		await page.fill('#find', name);
		await page.locator('#all-list .mineral-row:visible', { hasText: name }).first().click();
		expect(await page.locator('#mineral .dialog-body').evaluate(e => e.scrollWidth - e.clientWidth), name).toBeLessThanOrEqual(0);
		await page.click('#mineral [data-close]');
	}
});
