const PHASE_COLORS = {
	work: '#ff5f6d',
	short: '#3da4ff',
	long: '#7c6cff',
};

export function updateFavicon(phase, isRunning) {
	const color = PHASE_COLORS[phase] || PHASE_COLORS.work;
	const inner = isRunning
		? '<circle cx="16" cy="16" r="5" fill="#ffffff" />'
		: '<rect x="12" y="11" width="3" height="10" rx="1" fill="#ffffff" /><rect x="17" y="11" width="3" height="10" rx="1" fill="#ffffff" />';

	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14" fill="${color}" />${inner}</svg>`;
	const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;

	let link = document.querySelector("link[rel~='icon']");
	if (!link) {
		link = document.createElement('link');
		link.rel = 'icon';
		document.head.appendChild(link);
	}
	link.type = 'image/svg+xml';
	link.href = href;
}
