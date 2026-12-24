// The tests you can do on a mineral, and matching the answers to minerals.js. (These are
// tests with a knife and a magnet. The ones that check this tool are in tests/.)
// Nothing here touches the page.
//   id, name, ask, how    the question, and how to do it
//   choices               id, name, and a drawing or a colour. `from` and `to` for a range
//   weight                how much a wrong answer counts against a mineral
//   near                  answers that are easily confused, so they only count half
const Tests = (function () {
	const pairs = text => text.split(', ').map(pair => pair.split('/'));
	const TESTS = [
		{ id: 'lustre', name: 'Shine', ask: 'How does it shine?', how: 'Look at a fresh break. Metallic means it could pass for metal: no light gets in at all.', weight: 2, near: pairs('glassy/greasy, glassy/brilliant, glassy/pearly, pearly/silky, greasy/dull, greasy/brilliant, silky/dull, metallic/brilliant, metallic/dull'), choices: [
			{ id: 'metallic', name: 'Metallic' }, { id: 'glassy', name: 'Glassy' }, { id: 'brilliant', name: 'Brilliant, like diamond or resin' }, { id: 'pearly', name: 'Pearly' }, { id: 'silky', name: 'Silky' }, { id: 'greasy', name: 'Greasy or waxy' }, { id: 'dull', name: 'Dull or earthy' },
		] },
		{ id: 'hardness', name: 'Hardness', ask: 'What scratches it?', how: 'Try a fresh, solid spot, then wipe it. A real scratch stays, and a line of powder rubs off. Crumbly material tests too soft.', weight: 3, choices: [
			{ id: 'nail', name: 'A fingernail', from: 0, to: 2.5 }, { id: 'copper', name: 'Copper, but not a fingernail', from: 2.5, to: 3.5 }, { id: 'knife', name: 'A knife, but not copper', from: 3.5, to: 5.5 }, { id: 'quartz', name: 'Quartz, but not a knife', from: 5.5, to: 6.9 }, { id: 'none', name: 'Nothing: it\u2019s as hard as quartz, or harder', from: 7, to: 10 },
		] },
		{ id: 'streak', name: 'Streak', ask: 'What colour is its powder?', how: 'Rub it on unglazed porcelain, or scratch it and look at the powder. Anything harder than about 6.5 scratches the plate instead: count that as white.', weight: 3, near: pairs('white/grey, grey/black, black/brown, black/green, grey/green, white/green, brown/red, brown/yellow, brown/orange, yellow/orange, yellow/white, red/orange, blue/grey, blue/white, blue/black'), choices: [
			{ id: 'white', name: 'White, or none', colour: '#ffffff' }, { id: 'grey', name: 'Grey', colour: '#8b8f94' }, { id: 'black', name: 'Black', colour: '#1f2124' }, { id: 'brown', name: 'Brown', colour: '#7a4b2a' }, { id: 'red', name: 'Red', colour: '#a5301f' }, { id: 'orange', name: 'Orange', colour: '#e07a1f' }, { id: 'yellow', name: 'Yellow', colour: '#e3bd2f' }, { id: 'green', name: 'Green', colour: '#4f9a5b' }, { id: 'blue', name: 'Blue', colour: '#3b6fc4' },
		] },
		{ id: 'cleavage', name: 'Breaks', ask: 'Does it break along flat faces?', how: 'Turn it in the light. A cleavage flashes again and again from parallel steps. A crystal face doesn\u2019t repeat, and disappears when you break it.', weight: 2, near: pairs('none/one, one/two-square, one/two-slanted, two-square/three-square, two-slanted/three-slanted, two-square/two-slanted, three-slanted/six, three-square/three-slanted, four/six, none/four, none/six'), choices: [
			{ id: 'none', name: 'No, it\u2019s uneven', drawing: 'uneven' }, { id: 'one', name: 'One way, into sheets', drawing: 'sheets' }, { id: 'two-square', name: 'Two ways, near 90\u00b0', drawing: 'squarePrism' }, { id: 'two-slanted', name: 'Two ways, not 90\u00b0', drawing: 'slantedPrism' }, { id: 'three-square', name: 'Three ways, into boxes', drawing: 'steps' }, { id: 'three-slanted', name: 'Three ways, into leaning blocks', drawing: 'rhomb' }, { id: 'four', name: 'Four ways, cutting off corners', drawing: 'cutCube' }, { id: 'six', name: 'Six ways, lots of flashes', drawing: 'ball' },
		] },
		{ id: 'magnet', name: 'Magnet', ask: 'Does a magnet pull on it?', how: 'Hang a small magnet on a thread and bring it close. A strong pull swings it, and a weak one you only just notice.', weight: 3, near: pairs('strong/weak, weak/none'), choices: [
			{ id: 'strong', name: 'Strongly' }, { id: 'weak', name: 'A little' }, { id: 'none', name: 'No' },
		] },
		{ id: 'acid', name: 'Acid', ask: 'Does it fizz in dilute acid?', how: 'One drop of 10% hydrochloric acid. If nothing happens, scratch up some powder and try again. Wear eye protection. Check that it isn\u2019t just calcite in a crack.', weight: 3, near: pairs('strong/powder, powder/none'), choices: [
			{ id: 'strong', name: 'Yes, right away' }, { id: 'powder', name: 'Only when powdered' }, { id: 'none', name: 'No' },
		] },
		{ id: 'density', name: 'Weight', ask: 'How heavy is it for its size?', how: 'Bounce it in your hand beside a piece of quartz the same size. It only works if there\u2019s little else in the piece.', weight: 2, choices: [
			{ id: 'light', name: 'Lighter than quartz', from: 0, to: 2.45 }, { id: 'ordinary', name: 'About the same', from: 2.45, to: 3.2 }, { id: 'heavy', name: 'Noticeably heavier', from: 3.2, to: 4.8 }, { id: 'metal', name: 'Very heavy, like metal', from: 4.8, to: 25 },
		] },
		{ id: 'colour', name: 'Colour', ask: 'What colour is it, on a fresh break?', how: 'The first thing you notice, and one of the weaker clues. Many minerals come in several colours, and tarnish hides the real one.', weight: 2, near: pairs('white/grey, grey/black, grey/silver, brown/red, brown/yellow, brown/orange, brown/black, brown/bronze, bronze/brass, brass/yellow, pink/red, pink/purple, blue/purple, blue/green, yellow/green, yellow/orange, red/orange, black/green, white/yellow, white/pink, pink/bronze'), choices: [
			{ id: 'white', name: 'White or clear', colour: '#ffffff' }, { id: 'grey', name: 'Grey', colour: '#9a9ea3' }, { id: 'black', name: 'Black', colour: '#1f2124' }, { id: 'silver', name: 'Silver', colour: 'linear-gradient(135deg, #f4f6f8, #8f979f 55%, #dfe3e7)' }, { id: 'brass', name: 'Brass or gold', colour: 'linear-gradient(135deg, #f6e39a, #b8902c 55%, #ecd17a)' }, { id: 'bronze', name: 'Bronze or copper', colour: 'linear-gradient(135deg, #e9b48e, #8f5330 55%, #d69a70)' }, { id: 'brown', name: 'Brown', colour: '#7a4b2a' }, { id: 'red', name: 'Red', colour: '#a5301f' }, { id: 'pink', name: 'Pink', colour: '#e9a3b0' }, { id: 'orange', name: 'Orange', colour: '#e07a1f' }, { id: 'yellow', name: 'Yellow', colour: '#e3c02f' }, { id: 'green', name: 'Green', colour: '#4f9a5b' }, { id: 'blue', name: 'Blue', colour: '#3b6fc4' }, { id: 'purple', name: 'Purple', colour: '#7f53b0' },
		] },
		{ id: 'habit', name: 'Crystals', ask: 'What shape are the crystals?', how: 'Skip this if there are none. Most of what you\u2019ll see in core is just grains.', weight: 1, near: pairs('cubes/blocks, blocks/rhombs, needles/blades, blades/sheets, blades/blocks, eight/pyramids, balls/eight, balls/cubes, wedges/blades, wedges/pyramids, hexagons/needles, hexagons/blocks, round/earthy, needles/blocks'), choices: [
			{ id: 'cubes', name: 'Cubes', drawing: 'cube' }, { id: 'eight', name: 'Eight-sided', drawing: 'octahedron' }, { id: 'balls', name: 'Many-sided balls', drawing: 'ball' }, { id: 'hexagons', name: 'Six-sided', drawing: 'hexagon' }, { id: 'needles', name: 'Needles or fibres', drawing: 'needles' }, { id: 'blades', name: 'Blades or plates', drawing: 'blades' }, { id: 'sheets', name: 'Flakes or sheets', drawing: 'sheets' }, { id: 'rhombs', name: 'Leaning blocks', drawing: 'rhomb' }, { id: 'blocks', name: 'Stubby blocks', drawing: 'block' }, { id: 'pyramids', name: 'Points', drawing: 'pyramid' }, { id: 'wedges', name: 'Wedges', drawing: 'wedge' }, { id: 'round', name: 'Lumps, like grapes', drawing: 'grapes' }, { id: 'wires', name: 'Wires or branches', drawing: 'branches' }, { id: 'earthy', name: 'Powder or crust', drawing: 'powder' },
		] },
		{ id: 'extras', name: 'Telling details', ask: 'Anything else?', how: 'Pick every one that\u2019s true. One of these can settle it on its own. Only taste something you already know is salt: never anything with sulphides, arsenic or uranium.', weight: 2, many: true, choices: [
			{ id: 'dents', name: 'Dents instead of crumbling' }, { id: 'cuts', name: 'A knife cuts or smears it' }, { id: 'bends', name: 'Flakes bend and stay bent' }, { id: 'springs', name: 'Flakes spring back' }, { id: 'soapy', name: 'Feels soapy' }, { id: 'marks', name: 'Blackens fingers or paper' }, { id: 'lines', name: 'Fine, straight grooves' }, { id: 'tarnish', name: 'Tarnished on the outside' }, { id: 'shell', name: 'Breaks in curves, like glass' }, { id: 'rainbow', name: 'Flashes of colour inside' }, { id: 'double', name: 'Doubles what\u2019s behind it' }, { id: 'twocolour', name: 'Changes colour as you turn it' }, { id: 'twohard', name: 'Harder one way than the other' }, { id: 'triangle', name: 'Rounded triangle, end-on' }, { id: 'crosses', name: 'Crystals cross each other' }, { id: 'eggs', name: 'Powder smells of rotten eggs' }, { id: 'garlic', name: 'Smells of garlic when struck' }, { id: 'sulphursmell', name: 'Smells of matches when struck' }, { id: 'clay', name: 'Smells of earth, breathed on' }, { id: 'swells', name: 'Swells in water' }, { id: 'dissolves', name: 'Dissolves in water' }, { id: 'salty', name: 'Tastes salty' }, { id: 'bitter', name: 'Tastes bitter' }, { id: 'uv', name: 'Glows under ultraviolet' }, { id: 'radioactive', name: 'Sets off a scintillometer' }, { id: 'conducts', name: 'Conducts, on a multimeter' },
		] },
		{ id: 'setting', name: 'Where it was', ask: 'What was it in?', how: 'A hint, not a test. Minerals do turn up in odd places, so this counts for little.', weight: 1, choices: [
			{ id: 'granite', name: 'Granite, pegmatite or syenite' }, { id: 'mafic', name: 'Gabbro, basalt or ultramafic' }, { id: 'volcanic', name: 'Volcanic rock' }, { id: 'metamorphic', name: 'Schist, gneiss, marble or skarn' }, { id: 'vein', name: 'A vein' }, { id: 'sulphide', name: 'Massive sulphide' }, { id: 'sediment', name: 'Sandstone, shale, limestone or gravel' }, { id: 'evaporite', name: 'Salt or potash' }, { id: 'weathered', name: 'Weathered rock or rust' },
		] },
	];
	const testOf = id => TESTS.find(test => test.id === id);
	const choiceOf = (test, id) => test.choices.find(choice => choice.id === id);

	// ── How well one answer fits a mineral: 1 yes, 0.5 nearly, 0 no ──
	const gap = ([from, to], [low, high]) => Math.max(0, from - high, low - to);  // how far apart two ranges are
	function fitOf(mineral, test, answer) {
		const { from, to } = choiceOf(test, answer), actual = mineral[test.id];
		if (from !== undefined) {
			const apart = gap(actual, [from, to]);
			return apart < 1e-9 ? 1 : apart <= (test.id === 'hardness' ? 0.5 : 0.15 * actual[0]) + 1e-9 ? 0.5 : 0;
		}
		if (actual.includes(answer)) return 1;
		return (test.near || []).some(([one, other]) => (one === answer && actual.includes(other)) || (other === answer && actual.includes(one))) ? 0.5 : 0;
	}
	// A measured density: within 3% of the range fits, and within 8% nearly does
	const fitDensity = (mineral, measured) => { const apart = gap(mineral.density, [measured, measured]) / measured; return apart <= 0.03 ? 1 : apart <= 0.08 ? 0.5 : 0; };

	// ── Every mineral, best first ────────────────
	// picks: { lustre: 'metallic', extras: ['bends'] … }. measured is its density, if you have it
	function match(minerals, picks, measured) {
		return minerals.map(mineral => {
			const misses = [];
			let cost = 0, answered = 0;
			for (const test of TESTS) {
				const fits = test.id === 'density' && measured ? [[null, fitDensity(mineral, measured)]] : [].concat(picks[test.id] || []).map(answer => [answer, fitOf(mineral, test, answer)]);
				for (const [answer, fit] of fits) {
					answered++;
					cost += test.weight * (1 - fit);
					if (fit < 1) misses.push({ test, answer, fit });
				}
			}
			return { mineral, cost, misses, answered };
		}).sort((a, b) => a.cost - b.cost || b.mineral.common - a.mineral.common || (a.mineral.name < b.mineral.name ? -1 : 1));
	}
	const CLOSE = 2;  // one thing wrong, or a couple nearly right
	function sortOut(minerals, picks, measured) {
		const all = match(minerals, picks, measured), fits = all.filter(({ cost }) => cost === 0);
		return { fits, close: all.filter(({ cost }) => cost > 0 && cost <= CLOSE), next: nextTest(all, picks, measured), answered: all.length ? all[0].answered : 0 };
	}

	// ── The test that would narrow it down most ──
	// For each test not done yet: how many would be left, on average, whichever way it went.
	// Common minerals count for more, since that's likelier what you have
	const TELLS = { 3: 4, 2: 2, 1: 1 };
	function nextTest(all, picks, measured) {
		const best = all.length ? all[0].cost : 0, open = all.filter(({ cost }) => cost <= best + 1).map(({ mineral }) => mineral);
		if (open.length < 2) return null;
		const total = open.reduce((sum, { common }) => sum + TELLS[common], 0);
		const left = test => {
			const fits = test.choices.map(choice => open.filter(mineral => fitOf(mineral, test, choice.id) === 1));
			const answers = new Map(open.map(mineral => [mineral, fits.filter(group => group.includes(mineral)).length]));
			return fits.reduce((sum, group) => {
				const size = group.reduce((sum, { common }) => sum + TELLS[common], 0), chance = group.reduce((sum, mineral) => sum + TELLS[mineral.common] / answers.get(mineral), 0) / total;
				return sum + chance * size;
			}, 0);
		};
		const [first] = TESTS.filter(test => !test.many && !['habit', 'setting'].includes(test.id) && !picks[test.id] && !(test.id === 'density' && measured)).map(test => ({ test, left: left(test) })).sort((a, b) => a.left - b.left);
		return first && first.left < total * 0.95 ? first.test : null;
	}

	// ── In words ─────────────────────────────────
	const range = ([from, to]) => from === to ? String(from) : `${from}\u2013${to}`;
	const lower = text => text.charAt(0).toLowerCase() + text.slice(1);
	const listed = (test, ids) => ids.map((id, i) => { const { name } = choiceOf(test, id); return i ? lower(name) : name; }).join('; ');
	function saysOf(mineral, id) {
		if (id === 'hardness' || id === 'density') return range(mineral[id]);
		if (id === 'cleavage') return choiceOf(testOf(id), mineral.cleavage[0]).name;
		return listed(testOf(id), mineral[id]);
	}
	// What sets one mineral apart from another, strongest first: tests where no answer fits both
	const APART = ['streak', 'hardness', 'magnet', 'acid', 'cleavage', 'lustre', 'density', 'colour'];
	function differences(one, other) {
		const isApart = id => id === 'cleavage' ? one.cleavage[0] !== other.cleavage[0] : id === 'hardness' ? gap(one.hardness, other.hardness) > 0.2 : id === 'density' ? gap(one.density, other.density) > 0.08 * one.density[0] : !one[id].some(answer => other[id].includes(answer));
		return APART.filter(isApart).map(id => ({ id, name: testOf(id).name, one: saysOf(one, id), other: saysOf(other, id) }));
	}
	// Weighed dry, then hung in a cup of water on the scale: the reading goes up by the weight
	// of the water it pushes aside. Nothing solid is lighter than water here, so rise is the smaller
	const densityFrom = (dry, rise) => rise > 0 && dry > rise ? dry / rise : null;

	return { TESTS, testOf, choiceOf, fitOf, match, sortOut, saysOf, differences, densityFrom };
})();
