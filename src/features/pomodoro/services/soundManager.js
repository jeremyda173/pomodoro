let audioContext;

export function initAudio() {
	if (!audioContext) {
		try {
			audioContext = new (window.AudioContext || window.webkitAudioContext)();
		} catch {
			return undefined;
		}
	}
	if (audioContext.state === 'suspended') {
		audioContext.resume().catch(() => {});
	}
	return audioContext;
}

function clampVolume(volume) {
	const num = Number(volume);
	if (Number.isNaN(num)) return 0.5;
	return Math.max(0, Math.min(1, num));
}

export function playBeep({ durationMs = 300, frequency = 880, volume = 0.1, delayMs = 0 } = {}) {
	const ctx = initAudio();
	if (!ctx) return;
	const safeGain = Math.max(0.001, clampVolume(volume));
	const oscillator = ctx.createOscillator();
	const gain = ctx.createGain();
	const startAt = ctx.currentTime + delayMs / 1000;
	const stopAt = startAt + durationMs / 1000;

	oscillator.type = 'sine';
	oscillator.frequency.setValueAtTime(frequency, startAt);
	gain.gain.setValueAtTime(safeGain, startAt);
	gain.gain.exponentialRampToValueAtTime(0.001, stopAt);

	oscillator.connect(gain);
	gain.connect(ctx.destination);
	oscillator.onended = () => {
		oscillator.disconnect();
		gain.disconnect();
	};
	oscillator.start(startAt);
	oscillator.stop(stopAt);
}

export function playEndChime(volume = 0.5) {
	const scaled = clampVolume(volume) * 0.25;
	if (scaled <= 0) return;
	playBeep({ durationMs: 180, frequency: 660, volume: scaled, delayMs: 0 });
	playBeep({ durationMs: 220, frequency: 520, volume: scaled, delayMs: 200 });
}

export function playTestChime(volume = 0.5) {
	playEndChime(volume);
}


