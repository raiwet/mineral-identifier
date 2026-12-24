(function () {
	const { $, el, saved, savedConnection, saveRows, deleteRows, say, connectionSettings, downloadCsv, keepSyncing, today } = Tracker;  // the parts every tracker shares
	const { TESTS } = Tests, { LIST } = Minerals;
	let shown = null;  // the mineral in the pop-up
	const lower = text => text.charAt(0).toLowerCase() + text.slice(1);

	// ── What's been picked, kept for this browser tab so a refresh doesn't lose it ──
	const STORAGE_KEY = 'mineral-identifier', START = { picks: {}, dry: '', rise: '' };
	let data = { ...START };
	try { data = { ...START, ...JSON.parse(sessionStorage.getItem(STORAGE_KEY)) }; } catch (e) {}
	const keep = () => { try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) {} };
	const number = text => text.trim() ? Number(text.trim().replace(',', '.')) : NaN;
	const measured = () => Tests.densityFrom(number(data.dry), number(data.rise));

	// ── Favourites: kept on this device, then in the Sheet ──
	const FAVOURITES_KEY = 'mineral-favourites', CONNECTION_KEY = 'mineral-favourites-sheet';
	const { data: kept, keep: keepFavourites } = saved(FAVOURITES_KEY, { favourites: {}, queue: [], lastSync: 0 });
	// It's often open in more than one tab (a link opens a new one), so an old tab first takes in what
	// a newer one saved. A change already on its way stays the same object, for sync.js.
	function catchUp() {
		let now;
		try { now = JSON.parse(localStorage.getItem(FAVOURITES_KEY)); } catch (e) {}
		if (!now) return;
		now.queue = now.queue.map(op => kept.queue.find(mine => mine.id === op.id && mine.type === op.type) || op);
		Object.assign(kept, now);
	}
	addEventListener('storage', e => { if (e.key === FAVOURITES_KEY) { catchUp(); showFavourites(); syncer.show(); } });
	document.addEventListener('visibilitychange', () => { if (!document.hidden) { catchUp(); showFavourites(); } });

	const connection = savedConnection(CONNECTION_KEY);
	const syncer = ToolSync({
		tool: 'mineral-identifier', name: 'Mineral Identifier',
		data: () => kept, keep: keepFavourites,
		conn: connection,
		toOps({ type, id }) {
			if (type === 'save') return kept.favourites[id] && saveRows(Favourites.TABLE, Favourites.COLUMNS, [Favourites.row(kept.favourites[id])]);
			if (type === 'delete') return deleteRows(Favourites.TABLE, 'Mineral', [id]);
		},
		pull: () => [Favourites.TABLE],
		apply(tables) { kept.favourites = syncer.merge(Favourites.fromTable(tables[Favourites.TABLE]), kept.favourites); },
		everything: () => Object.keys(kept.favourites).map(id => ({ type: 'save', id })),
		render: () => showFavourites(),
		shown() {
			$('sync-bar').hidden = !syncer.connected() && !syncer.problem;  // nothing to say to someone who only looks minerals up
			settings.showNudge();
			if (!Object.keys(kept.favourites).length || document.querySelector('.safety-banner')) $('nudge').hidden = true;  // nothing to keep yet, or the backup reminder already says it
		},
	});
	const settings = connectionSettings({ syncer, ...connection, syncing: 'Your favourites are syncing', staying: 'Your favourites stay here' });
	const isFavourite = ({ name }) => name in kept.favourites;
	function setFavourite({ name }, wanted, favourite = { id: name, added: today() }) {
		catchUp();
		if (wanted) kept.favourites[name] = favourite; else delete kept.favourites[name];
		syncer.queue({ type: wanted ? 'save' : 'delete', id: name });
		showFavourites();
		syncer.show();
		syncer.run();
	}
	$('favourite').addEventListener('click', () => {
		const mineral = shown, was = kept.favourites[mineral.name];
		setFavourite(mineral, !was);
		if (was) say(`${mineral.name} is off your favourites.`, () => setFavourite(mineral, true, was)); else say(`${mineral.name} is a favourite.`);
	});
	function showFavourites() {
		for (const star of document.querySelectorAll('.favourite-star')) star.hidden = !(star.dataset.mineral in kept.favourites);
		if (shown) {
			const is = isFavourite(shown);
			$('favourite').setAttribute('aria-pressed', String(is));
			$('favourite').setAttribute('aria-label', is ? `Take ${shown.name} off your favourites` : `Make ${shown.name} a favourite`);
		}
		const minerals = Favourites.listed(kept.favourites);
		$('favourites').hidden = !minerals.length || Boolean($('find').value.trim());  // out of the way of a search
		$('favourites-list').replaceChildren(...minerals.map(mineral => mineralRow(mineral)));
	}

	// ── Look: every question on one page, to answer in any order ──
	const swatch = colour => { const made = el('i', { className: 'swatch' }); made.style.background = colour; return made; };
	for (const test of TESTS) {
		const hasDrawings = Boolean(test.choices[0].drawing);
		const choices = el('div', { className: hasDrawings ? 'shapes' : 'choices' }, ...test.choices.map(choice => {
			const input = el('input', { type: test.many ? 'checkbox' : 'radio', name: `test-${test.id}`, value: choice.id });
			if (!hasDrawings) return el('label', {}, input, el('span', {}, ...(choice.colour ? [swatch(choice.colour)] : []), choice.name));
			const drawing = el('div', {});
			drawing.innerHTML = Drawings.draw(choice.drawing);  // only ever this tool's own drawings
			return el('label', { className: 'shape' }, input, el('div', { className: 'shape-card' }, drawing, el('b', { textContent: choice.name })));
		}));
		choices.setAttribute('role', test.many ? 'group' : 'radiogroup');
		choices.setAttribute('aria-labelledby', `ask-${test.id}`);
		choices.toggleAttribute('data-unpick', !test.many);
		const section = el('section', { className: 'test', id: `test-${test.id}` }, el('h2', { id: `ask-${test.id}` }, test.ask, el('span', { className: 'best-next', textContent: 'Best next', hidden: true })), el('p', { textContent: test.how }), choices);
		if (test.id === 'density') section.append(el('details', { id: 'measure' }, el('summary', { textContent: 'Measure it' }), el('p', { textContent: 'Weigh it dry. Then put a cup of water on the scale, zero it, and hang the piece in the water by a thread, clear of the bottom.' }), el('div', { className: 'fields' },
			el('div', {}, el('label', { htmlFor: 'dry', textContent: 'Dry weight, g' }), el('input', { type: 'text', id: 'dry', inputMode: 'decimal', autocomplete: 'off' })),
			el('div', {}, el('label', { htmlFor: 'rise', textContent: 'How much the scale rises, g' }), el('input', { type: 'text', id: 'rise', inputMode: 'decimal', autocomplete: 'off' }))), el('p', { id: 'measured', role: 'status' })));
		$('view-look').append(section);
	}
	$('view-look').append(el('button', { type: 'button', className: 'main', id: 'see-matches' }));
	$('view-look').addEventListener('change', e => {
		const test = TESTS.find(({ id }) => e.target.name === `test-${id}`);
		if (!test) return;
		const picked = [...document.querySelectorAll(`[name="${e.target.name}"]:checked`)].map(input => input.value);
		if (picked.length) data.picks[test.id] = test.many ? picked : picked[0]; else delete data.picks[test.id];
		changed();
	});
	for (const id of ['dry', 'rise']) $(id).addEventListener('input', () => { data[id] = $(id).value; changed(); });
	const changed = () => { $('undo').hidden = true; keep(); update(); };
	function fillIn() {
		for (const { id } of TESTS) for (const input of document.querySelectorAll(`[name="test-${id}"]`)) input.checked = [].concat(data.picks[id] || []).includes(input.value);
		for (const id of ['dry', 'rise']) $(id).value = data[id];
		if (data.dry || data.rise) $('measure').open = true;
	}

	// ── Matches ──────────────────────────────────
	const FEW = 12;
	let showsAll = false, found;
	function update() {
		const density = measured();
		found = Tests.sortOut(LIST, data.picks, density);
		const { fits, close, next, answered } = found, count = fits.length;
		$('measured').textContent = density ? `Density ${density.toFixed(2)}. This is used instead of the choices above.` : data.dry.trim() && data.rise.trim() ? 'Type two numbers, with the rise smaller than the dry weight.' : '';
		$('match-count').textContent = answered ? String(count) : '';
		$('see-matches').textContent = !answered ? 'See every mineral' : count ? `See ${count === 1 ? 'the match' : `all ${count} matches`}` : 'See what comes close';
		for (const { id } of TESTS) $(`test-${id}`).querySelector('.best-next').hidden = !answered || !next || next.id !== id;

		$('matches-title').textContent = !answered ? 'Nothing picked yet' : count === 0 ? 'Nothing fits everything' : count === 1 ? fits[0].mineral.name : `${count} minerals fit`;
		$('matches-note').textContent = !answered ? 'Answer a question or two under Look. Shine, hardness and streak are a good start.'
			: count === 0 ? close.length ? 'Check your answers against the close ones below. It may also be a mineral that isn\u2019t in the list, or a mix of two.' : 'Try taking back the answer you\u2019re least sure of. It may also be a mineral that isn\u2019t in the list, or a mix of two.'
			: count === 1 ? `It\u2019s the only one here that fits${answered < 3 ? ', but that\u2019s on very little. Test a bit more.' : ' everything. Check it the way it says below.'}`
			: count <= 5 ? 'Check each one the way it says below.' : 'Another test or two will cut that down.';
		$('next-test').hidden = !answered || !next;
		if (next) { $('next-test-how').textContent = `${next.ask} ${next.how}`; $('next-test-go').onclick = () => { showView('look'); $(`test-${next.id}`).scrollIntoView(); }; }
		$('fits').hidden = !answered || !count;
		$('fits-list').replaceChildren(...fits.slice(0, showsAll ? count : FEW).map(row));
		$('fits-more').hidden = showsAll || count <= FEW;
		$('fits-compare').hidden = count < 2 || count > FEW;
		$('fits-compare').textContent = count === 2 ? 'Compare them' : 'Compare the first two';
		// With lots that fit, the close ones are only noise
		const shown = answered && count <= FEW ? close.slice(0, 8) : [];
		$('close-ones').hidden = !shown.length;
		$('close-list').replaceChildren(...shown.map(row));
		if (answered) $('fits-more').textContent = `Show all ${count}`;
	}
	$('fits-more').addEventListener('click', () => { showsAll = true; update(); showsAll = false; });
	const missWords = (mineral, { test, answer, fit }) => {
		if (test.id === 'extras') return `${Tests.choiceOf(test, answer).name}: not expected`;
		if (test.id === 'setting') return `Not usually in ${lower(Tests.choiceOf(test, answer).name)}`;
		return `${test.name}: ${fit ? 'nearly. ' : ''}${test.id === 'hardness' || test.id === 'density' ? 'It\u2019s' : 'Expect'} ${lower(Tests.saysOf(mineral, test.id))}`;
	};
	const row = ({ mineral, misses }) => mineralRow(mineral, misses.length ? misses.map(miss => missWords(mineral, miss)).join('. ') : mineral.sure);
	function starFor(mineral) {
		const star = el('span', { className: 'favourite-star', innerHTML: '<svg viewBox="0 0 24 24" role="img" aria-label="Favourite"><use href="#star"/></svg>', hidden: !isFavourite(mineral) });
		star.dataset.mineral = mineral.name;
		return star;
	}
	const mineralRow = (mineral, text) => el('li', {}, el('button', { type: 'button', className: 'mineral-row', onclick: () => showMineral(mineral) }, el('span', { className: 'mineral-row-name' }, el('b', { textContent: mineral.name }), starFor(mineral), el('span', { className: 'muted', textContent: mineral.formula })), ...(text ? [el('span', { className: 'mineral-row-text', textContent: text })] : [])));

	// ── One mineral, in a pop-up ─────────────────
	const colourOf = (test, id) => Tests.choiceOf(Tests.testOf(test), id).colour;
	function showMineral(mineral, why = '') {
		shown = mineral;
		$('mineral-why').textContent = why;
		$('mineral-name').textContent = mineral.name;
		$('mineral-formula').textContent = `${mineral.formula}. ${mineral.group}`;
		$('mineral-text').textContent = mineral.text;
		$('mineral-sure').textContent = mineral.sure;
		const { misses } = Tests.match([mineral], data.picks, measured())[0];
		$('mineral-misses').hidden = !misses.length;
		$('mineral-misses-list').replaceChildren(...misses.map(miss => el('li', { textContent: missWords(mineral, miss) })));
		const looks = TESTS.filter(({ id }) => mineral[id].length && !(['magnet', 'acid'].includes(id) && mineral[id].join() === 'none'));
		$('mineral-looks').replaceChildren(...looks.map(({ id, name }) => el('div', {}, el('dt', { textContent: { density: 'Density', setting: 'Found in' }[id] || name }), el('dd', {}, ...(id === 'streak' || id === 'colour' ? mineral[id].map(answer => swatch(colourOf(id, answer))) : []), Tests.saysOf(mineral, id)))));
		$('mineral-like').replaceChildren(...mineral.like.map(name => {
			const other = Minerals.find(name), apart = Tests.differences(mineral, other).slice(0, 3).map(({ name, other }) => `${name}: ${lower(other)}`);
			return mineralRow(other, apart.length ? `${apart.join('. ')}.` : other.sure);
		}));
		showFavourites();
		if (!$('mineral').open) $('mineral').showModal();
		$('mineral').querySelector('.dialog-body').scrollTop = 0;
	}

	// ── Two side by side ─────────────────────────
	const compared = { one: '', other: '' }, byName = LIST.map(({ name }) => name).sort();
	for (const side of ['one', 'other']) {
		$(`compare-${side}`).append(el('option', { value: '', textContent: 'Pick one' }), ...byName.map(name => el('option', { value: name, textContent: name })));
		$(`compare-${side}`).addEventListener('change', e => { compared[side] = e.target.value; showCompared(); });
	}
	function openCompare(one, other) {
		if (one) Object.assign(compared, { one: one.name, other: other ? other.name : '' });
		$('mineral').close();
		showCompared();
		if (!$('compare').open) $('compare').showModal();
		$('compare').querySelector('.dialog-body').scrollTop = 0;
	}
	const sideBySide = (one, other) => el('div', { className: 'compare-pair' }, el('div', {}, ...[].concat(one)), el('div', {}, ...[].concat(other)));
	function showCompared() {
		const [one, other] = [compared.one, compared.other].map(Minerals.find);
		for (const side of ['one', 'other']) $(`compare-${side}`).value = compared[side];
		if (!one || !other || one === other) return $('compare-answer').replaceChildren(el('p', { className: 'muted', textContent: one && one === other ? 'That\u2019s the same one twice. Change either side.' : 'Pick two minerals to see what tells them apart.' }));
		const apart = Tests.differences(one, other).map(({ id }) => Tests.testOf(id)), rest = TESTS.filter(test => !apart.includes(test) && (one[test.id].length || other[test.id].length) && !(['magnet', 'acid'].includes(test.id) && [one, other].every(mineral => mineral[test.id].join() === 'none')));
		const says = (mineral, { id }) => mineral[id].length ? [...(id === 'streak' || id === 'colour' ? mineral[id].map(answer => swatch(colourOf(id, answer))) : []), Tests.saysOf(mineral, id)] : '\u2013';
		const line = (test, ...how) => el('div', { className: 'compare-line' }, el('h4', { textContent: { density: 'Density', setting: 'Found in' }[test.id] || test.name }), sideBySide(says(one, test), says(other, test)), ...how);
		$('compare-answer').replaceChildren(
			el('h3', { textContent: 'What tells them apart' }),
			...(apart.length ? apart.map(test => line(test, el('p', { className: 'muted', textContent: test.how }))) : [el('p', { textContent: 'Nothing you can test in the hand does for certain. Go by how to be sure of each, below.' })]),
			el('h3', { textContent: 'To be sure' }), sideBySide(one.sure, other.sure),
			...(rest.length ? [el('h3', { textContent: 'Where they overlap' }), ...rest.map(test => line(test))] : []),
			el('h3', { textContent: 'What they are' }), sideBySide([el('p', { className: 'muted', textContent: one.formula }), one.text], [el('p', { className: 'muted', textContent: other.formula }), other.text]));
	}
	$('compare-two').addEventListener('click', () => openCompare());
	$('mineral-compare').addEventListener('click', () => openCompare(shown, Minerals.find(shown.like[0])));
	$('fits-compare').addEventListener('click', () => openCompare(...found.fits.slice(0, 2).map(({ mineral }) => mineral)));

	// ── Links to a mineral: ?mineral=today, ?mineral=random or ?mineral=quartz ──
	//    and to two: ?compare=pyrite,chalcopyrite
	const showToday = () => showMineral(Minerals.ofTheDay(new Date()), 'Mineral of the day');
	const showRandom = () => showMineral(Minerals.atRandom(shown), 'Picked at random');
	$('mineral-today').addEventListener('click', showToday);
	$('mineral-random').addEventListener('click', showRandom);
	function openLink() {
		const link = new URLSearchParams(location.search), asked = link.get('mineral'), pair = (link.get('compare') || '').split(',').map(Minerals.findLoosely);
		if (pair[0]) return openCompare(...pair);
		if (!asked) return;
		const mineral = Minerals.findLoosely(asked);
		if (asked.toLowerCase() === 'today') showToday();
		else if (asked.toLowerCase() === 'random') showRandom();
		else if (mineral) showMineral(mineral);
		else { showView('all'); $('find').value = asked; findMinerals(); showFavourites(); }
	}
	// Once it's closed, a refresh shouldn't bring it back
	for (const id of ['mineral', 'compare']) $(id).addEventListener('close', () => { if (location.search) history.replaceState(history.state, '', location.pathname); });

	// ── All of them ──────────────────────────────
	const inGroup = new Map();
	for (const mineral of LIST) inGroup.set(mineral.group, [...(inGroup.get(mineral.group) || []), mineral]);
	const plain = text => text.toLowerCase().normalize('NFKD');  // so CuFeS2 finds CuFeS₂
	const sections = [...inGroup].map(([group, minerals]) => {
		const rows = [...minerals].sort((a, b) => a.name < b.name ? -1 : 1).map(mineral => ({ made: mineralRow(mineral), name: plain(mineral.name), words: plain(`${mineral.name} ${mineral.formula} ${mineral.group} ${mineral.text} ${mineral.sure}`) }));
		const made = el('section', {}, el('h2', { textContent: group }), el('ul', { className: 'minerals' }, ...rows.map(({ made }) => made)));
		$('all-list').append(made);
		return { made, rows };
	});
	function findMinerals() {
		const wanted = plain($('find').value).split(/\s+/).filter(Boolean);
		let count = 0;
		for (const { made, rows } of sections) {
			for (const { made, words } of rows) { made.hidden = !wanted.every(word => words.split(/[^\p{L}\p{N}]+/u).some(other => other.startsWith(word)) || words.includes(wanted.join(' '))); if (!made.hidden) count++; }
			made.hidden = rows.every(({ made }) => made.hidden);
		}
		$('find-status').textContent = !wanted.length ? `${LIST.length} minerals` : count ? `${count} ${count === 1 ? 'mineral' : 'minerals'}` : 'Nothing matches. Try fewer letters.';
	}
	$('find').addEventListener('input', () => { findMinerals(); showFavourites(); });
	$('find').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

	// ── Settings ─────────────────────────────────
	$('open-settings').addEventListener('click', () => { settings.fill(); $('settings').showModal(); });
	$('export').addEventListener('click', () => downloadCsv([Favourites.COLUMNS.map(([name]) => name), ...Favourites.listed(kept.favourites).map(({ name }) => Favourites.row(kept.favourites[name]))], `favourite-minerals-${today()}.csv`));

	// ── Starting over, with a way back ───────────
	let before = null;
	const restore = saved => { data = saved; keep(); fillIn(); update(); };
	$('start-over').addEventListener('click', () => { before = data; restore({ ...START, picks: {} }); $('undo').hidden = false; });
	$('undo').addEventListener('click', () => { restore(before); $('undo').hidden = true; });

	// ── Tabs ─────────────────────────────────────
	function showView(name) {
		const tab = document.querySelector(`[name="view"][value="${name}"]`);
		if (!tab.checked) { tab.checked = true; tab.dispatchEvent(new Event('change', { bubbles: true })); }
	}
	const showTab = () => { const picked = document.querySelector('[name="view"]:checked').value; for (const name of ['look', 'matches', 'all']) $(`view-${name}`).hidden = name !== picked; };
	$('tabs').addEventListener('change', () => { showTab(); if (scrollY > $('tabs').offsetTop) scrollTo(0, 0); });
	$('see-matches').addEventListener('click', () => { const { answered } = found; showView(answered ? 'matches' : 'all'); scrollTo(0, 0); });

	fillIn();
	update();
	findMinerals();
	showFavourites();
	showTab();
	openLink();
	syncer.show();
	syncer.run();
	keepSyncing(syncer, () => kept.lastSync);
})();
