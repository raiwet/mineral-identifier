// Favourite minerals, as rows for the Google Sheet, and back. Nothing here touches the page.
// { [name]: { id: name, added: '2026-12-24' } }. A mineral's name is its ID, so once one can be
// a favourite, don't rename it in minerals.js: it would drop off people's lists.
const Favourites = (function () {
	const TABLE = 'Favourite minerals';
	const COLUMNS = [['Mineral', '@'], ['Formula', '@'], ['Group', '@'], ['Added', 'yyyy-mm-dd']];
	function row({ id, added }) {
		const { formula = '', group = '' } = Minerals.find(id) || {};
		return [id, formula, group, added];
	}
	// A row that isn't a mineral here is left out, and left alone in the Sheet
	function fromTable({ headers, rows }) {
		const all = {}, column = Object.fromEntries(headers.map((name, i) => [name, i]));
		for (const cells of rows) {
			const cell = name => String(cells[column[name]] ?? ''), id = cell('Mineral');
			if (Minerals.find(id)) all[id] = { id, added: cell('Added').slice(0, 10) };
		}
		return all;
	}
	// The minerals themselves, A to Z
	const listed = favourites => Object.keys(favourites).map(Minerals.find).filter(Boolean).sort((a, b) => a.name < b.name ? -1 : 1);
	return { TABLE, COLUMNS, row, fromTable, listed };
})();
