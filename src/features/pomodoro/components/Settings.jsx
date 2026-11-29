export default function Settings({ settings, setSetting }) {
	return (
		<div className="card">
			<h3>Configuración</h3>
			<div className="grid two">
				<label>
					<span>Trabajo (min)</span>
					<input type="number" min="1" max="90" value={settings.workMinutes}
						onChange={(e) => setSetting('workMinutes', Number(e.target.value) || 1)} />
				</label>
				<label>
					<span>Descanso corto (min)</span>
					<input type="number" min="1" max="60" value={settings.shortBreakMinutes}
						onChange={(e) => setSetting('shortBreakMinutes', Number(e.target.value) || 1)} />
				</label>
				<label>
					<span>Descanso largo (min)</span>
					<input type="number" min="1" max="60" value={settings.longBreakMinutes}
						onChange={(e) => setSetting('longBreakMinutes', Number(e.target.value) || 1)} />
				</label>
				<label>
					<span>Intervalos antes del largo</span>
					<input type="number" min="1" max="10" value={settings.intervalsBeforeLongBreak}
						onChange={(e) => setSetting('intervalsBeforeLongBreak', Math.max(1, Number(e.target.value) || 1))} />
				</label>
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
			</div>
		</div>
	);
}


