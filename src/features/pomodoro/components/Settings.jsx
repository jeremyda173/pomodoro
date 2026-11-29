import { useEffect, useState } from 'react';

function NumberSetting({ label, value, min, max, onCommit }) {
	const [draft, setDraft] = useState(String(value));

	useEffect(() => {
		setDraft(String(value));
	}, [value]);

	const commit = () => {
		const parsed = Number(draft);
		const clamped = Number.isFinite(parsed) && draft.trim() !== ''
			? Math.min(max, Math.max(min, Math.round(parsed)))
			: value;
		setDraft(String(clamped));
		if (clamped !== value) onCommit(clamped);
	};

	return (
		<label>
			<span>{label}</span>
			<input
				type="number"
				min={min}
				max={max}
				value={draft}
				onChange={(e) => setDraft(e.target.value)}
				onBlur={commit}
				onKeyDown={(e) => {
					if (e.key === 'Enter') e.currentTarget.blur();
				}}
			/>
		</label>
	);
}

export default function Settings({ settings, setSetting, onTestSound, onReset }) {
	return (
		<div className="card">
			<div className="row space-between">
				<h3>Configuración</h3>
				{onReset && (
					<button type="button" className="btn btn--sm btn--ghost" onClick={onReset}>
						Restablecer
					</button>
				)}
			</div>
			<div className="grid two">
				<NumberSetting
					label="Trabajo (min)"
					value={settings.workMinutes}
					min={1}
					max={90}
					onCommit={(v) => setSetting('workMinutes', v)}
				/>
				<NumberSetting
					label="Descanso corto (min)"
					value={settings.shortBreakMinutes}
					min={1}
					max={60}
					onCommit={(v) => setSetting('shortBreakMinutes', v)}
				/>
				<NumberSetting
					label="Descanso largo (min)"
					value={settings.longBreakMinutes}
					min={1}
					max={60}
					onCommit={(v) => setSetting('longBreakMinutes', v)}
				/>
				<NumberSetting
					label="Intervalos antes del largo"
					value={settings.intervalsBeforeLongBreak}
					min={1}
					max={10}
					onCommit={(v) => setSetting('intervalsBeforeLongBreak', v)}
				/>
			</div>
			<div className="settings-toggles">
				<div className="toggle-row">
					<div className="toggle-info">
						<label className="toggle-label" htmlFor="toggle-auto-start">Auto iniciar siguiente fase</label>
						<span className="toggle-desc">Inicia automáticamente la siguiente fase al completar</span>
					</div>
					<label className="toggle-switch" aria-label="Auto iniciar siguiente fase">
						<input id="toggle-auto-start" type="checkbox" checked={settings.autoStartNext}
							onChange={(e) => setSetting('autoStartNext', e.target.checked)} />
						<span className="toggle-slider"></span>
					</label>
				</div>
				<div className="toggle-row">
					<div className="toggle-info">
						<label className="toggle-label" htmlFor="toggle-sound-enabled">Sonido al finalizar</label>
						<span className="toggle-desc">Reproduce un sonido cuando la fase termine</span>
					</div>
					<label className="toggle-switch" aria-label="Sonido al finalizar">
						<input id="toggle-sound-enabled" type="checkbox" checked={settings.soundEnabled}
							onChange={(e) => setSetting('soundEnabled', e.target.checked)} />
						<span className="toggle-slider"></span>
					</label>
				</div>
				{settings.soundEnabled && (
					<div className="volume-row">
						<label className="volume-label" htmlFor="sound-volume-range">
							Volumen ({Math.round((settings.soundVolume ?? 0.6) * 100)}%)
						</label>
						<div className="volume-controls">
							<input
								id="sound-volume-range"
								type="range"
								min="0"
								max="1"
								step="0.05"
								value={settings.soundVolume ?? 0.6}
								onChange={(e) => setSetting('soundVolume', Number(e.target.value))}
							/>
							{onTestSound && (
								<button type="button" className="btn btn--sm btn--ghost" onClick={onTestSound}>
									Probar
								</button>
							)}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}


