// The drawings of breaks and crystal shapes, made from flat faces. Light, middle and dark
// make them look solid. Nothing here touches the page.
const Drawings = (function () {
	const face = (points, shade) => `<polygon points="${points}" class="face-${shade}"/>`;
	const line = path => `<path d="${path}" class="edge"/>`;
	// A box seen from the corner: x and y are its front, bottom left
	const box = (x, y, wide, tall, deep, lean = 0) => {
		const back = deep * 0.7, up = deep * 0.5;
		return face(`${x},${y} ${x + wide},${y} ${x + wide + lean},${y - tall} ${x + lean},${y - tall}`, 2) + face(`${x + lean},${y - tall} ${x + wide + lean},${y - tall} ${x + wide + lean + back},${y - tall - up} ${x + lean + back},${y - tall - up}`, 1) + face(`${x + wide},${y} ${x + wide + back},${y - up} ${x + wide + lean + back},${y - tall - up} ${x + wide + lean},${y - tall}`, 3);
	};
	const DRAWINGS = {
		uneven: () => face('24,60 14,42 24,22 46,12 72,16 88,34 82,54 60,66 38,64', 2) + line('M24 60Q34 46 30 34T46 12M88 34Q72 32 64 42T60 66M30 34Q46 40 64 42'),
		sheets: () => [0, 1, 2, 3].map(i => box(16 + (i % 2) * 5, 64 - i * 12, 48, 3, 26)).join(''),
		squarePrism: () => box(18, 62, 26, 26, 52) + line('M18 49H44M31 62V36'),
		slantedPrism: () => face('16,46 36,34 56,46 36,58', 2) + face('16,46 36,34 72,16 52,28', 1) + face('36,34 56,46 92,28 72,16', 1) + face('56,46 36,58 72,40 92,28', 3) + line('M26 40L46 52M46 40L26 52'),
		steps: () => box(16, 64, 54, 16, 22) + box(26, 48, 36, 14, 22) + box(36, 34, 18, 12, 22),
		cube: () => box(24, 62, 34, 34, 30),
		rhomb: () => box(14, 60, 40, 28, 26, 14),
		cutCube: () => face('50,8 78,24 78,48 50,64 22,48 22,24', 2) + face('50,8 78,24 50,36 22,24', 1) + face('78,24 78,48 50,64 50,36', 3) + face('50,24 62,31 50,46 38,31', 1),
		octahedron: () => face('50,6 20,38 44,46', 1) + face('50,6 44,46 82,36', 2) + face('50,68 20,38 44,46', 2) + face('50,68 44,46 82,36', 3),
		ball: () => face('50,8 72,16 50,28 28,16', 1) + face('28,16 50,28 50,48 26,44 20,30', 2) + face('72,16 80,30 74,44 50,48 50,28', 3) + face('26,44 50,48 50,66 32,60', 2) + face('74,44 68,60 50,66 50,48', 3),
		hexagon: () => face('28,20 40,12 60,12 72,20 60,28 40,28', 1) + face('28,20 40,28 40,66 28,58', 1) + face('40,28 60,28 60,66 40,66', 2) + face('60,28 72,20 72,58 60,66', 3),
		needles: () => [-34, -22, -11, 0, 11, 22, 34].map((x, i) => face(`48,66 52,66 ${52 + x},${14 + Math.abs(x) * 0.5} ${50 + x},${9 + Math.abs(x) * 0.5}`, 1 + i % 3)).join(''),
		blades: () => face('14,56 22,60 74,22 64,14', 2) + face('22,60 26,56 76,20 74,22', 3) + face('40,64 50,66 88,38 78,32', 1) + face('50,66 53,62 90,36 88,38', 3) + face('10,36 18,40 48,16 40,10', 1),
		block: () => box(24, 62, 28, 40, 26),
		pyramid: () => face('50,6 28,56 48,66', 1) + face('50,6 48,66 72,54', 3),
		wedge: () => face('12,40 50,18 88,30 50,46', 1) + face('12,40 50,46 50,56', 2) + face('50,46 88,30 50,56', 3),
		grapes: () => [[30, 48, 15], [54, 52, 15], [74, 44, 12], [42, 32, 14], [62, 28, 12]].map(([x, y, size], i) => `<circle cx="${x}" cy="${y}" r="${size}" class="face-${1 + i % 3}"/>`).join(''),
		branches: () => line('M50 66Q46 44 52 8M49 50Q34 44 24 28M49 44Q64 38 76 20M50 30Q42 22 38 10M36 40L22 42M64 34L78 38').replace('edge', 'branch'),
		powder: () => face('10,64 26,48 44,42 58,34 72,46 90,64', 2) + [[24, 58], [36, 52], [48, 47], [58, 42], [44, 58], [56, 54], [68, 52], [78, 60], [64, 61], [32, 61]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="1.6" class="speck"/>`).join(''),
	};
	return { has: name => name in DRAWINGS, draw: name => `<svg class="drawing" viewBox="0 0 100 74" aria-hidden="true">${DRAWINGS[name]()}</svg>` };
})();
