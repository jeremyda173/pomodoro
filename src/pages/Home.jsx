import { useEffect, useState, useCallback } from 'react';
import { useLocalStorage } from '../shared/hooks/useLocalStorage';
import { usePomodoro } from '../features/pomodoro/hooks/usePomodoro';
import Timer from '../features/pomodoro/components/Timer';
import Controls from '../features/pomodoro/components/Controls';
import Settings from '../features/pomodoro/components/Settings';
import Stats from '../features/pomodoro/components/Stats';
import { ensureNotificationPermission } from '../features/pomodoro/services/notifications';
import { initAudio } from '../features/pomodoro/services/soundManager';
import { updateFavicon } from '../features/pomodoro/services/favicon';
import { useTasks } from '../features/tasks/hooks/useTasks';
import TaskList from '../features/tasks/components/TaskList';

export default function Home() {
	const {
		tasks,
		activeTaskId,
		activeTask,
		addTask,
		toggleTask,
		removeTask,
		selectTask,
		incrementActiveTask,
		clearCompleted,
	} = useTasks();

	const {
		phase,
		isRunning,
		formattedTime,
		remainingMs,
		settings,
		stats,
		completedWorkIntervals,
		start,
		pause,
		reset,
		switchPhase,
		setSetting,
		resetSettings,
		clearStats,
		testSound,
	} = usePomodoro({ onWorkComplete: incrementActiveTask });

	useEffect(() => {
		ensureNotificationPermission();
	}, []);

	useEffect(() => {
		document.title = `${formattedTime} • ${phase === 'work' ? 'Trabajo' : phase === 'short' ? 'Descanso corto' : 'Descanso largo'} | Pomodoro`;
	}, [formattedTime, phase]);

	useEffect(() => {
		updateFavicon(phase, isRunning);
	}, [phase, isRunning]);

	const [focus, setFocus] = useState(false);
	const [theme, setTheme] = useLocalStorage('ui_theme', 'dark'); // 'dark' | 'light'
	const [accent, setAccent] = useLocalStorage('ui_accent', 'default'); // 'default' | 'rose' | 'aqua' | 'violet'

	useEffect(() => {
		document.body.classList.toggle('theme-dark', theme === 'dark');
		document.body.classList.toggle('theme-light', theme === 'light');
		document.body.classList.toggle('accent-rose', accent === 'rose');
		document.body.classList.toggle('accent-aqua', accent === 'aqua');
		document.body.classList.toggle('accent-violet', accent === 'violet');
		document.body.classList.toggle('accent-default', accent === 'default');
	}, [accent, theme]);

	const handleStart = useCallback(() => {
		initAudio();
		start();
	}, [start]);

	const toggleFocus = useCallback(async () => {
		setFocus((f) => !f);
		try {
			if (!document.fullscreenElement) {
				await document.documentElement.requestFullscreen();
			} else {
				await document.exitFullscreen();
			}
		} catch (err) {
			void err;
		}
	}, []);

	useEffect(() => {
		const onKey = (e) => {
			if (e.ctrlKey || e.metaKey || e.altKey) return;
			if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
			if (e.code === 'Space' && e.target.tagName !== 'BUTTON') {
				e.preventDefault();
				if (isRunning) pause(); else handleStart();
				return;
			}
			if (e.key.toLowerCase() === 'p') {
				if (isRunning) pause(); else handleStart();
			}
			if (e.key.toLowerCase() === 'r') {
				reset();
			}
			if (e.key.toLowerCase() === 'n') {
				switchPhase(phase === 'work' ? 'short' : phase === 'short' ? 'long' : 'work');
			}
			if (e.key.toLowerCase() === 'f') {
				toggleFocus();
			}
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [isRunning, pause, reset, switchPhase, phase, handleStart, toggleFocus]);

	const totalMs = phase === 'work' ? settings.workMinutes * 60000 : phase === 'short' ? settings.shortBreakMinutes * 60000 : settings.longBreakMinutes * 60000;
	const progress = Math.max(0, Math.min(1, 1 - (remainingMs / totalMs)));

	return (
		<div className={`app${focus ? ' focus' : ''} phase-${phase}`}>
			<header className="header">
				<div className="header-top">
					<h1>Temporizador Pomodoro</h1>
					<p className="subtitle">Mejora tu productividad con sesiones enfocadas</p>
				</div>
				<div className="toolbar">
					<div className="toolbar-left">
						<div className="accent-swatches">
							<button className={`swatch default${accent==='default'?' active':''}`} onClick={() => setAccent('default')} aria-label="Tema default" />
							<button className={`swatch rose${accent==='rose'?' active':''}`} onClick={() => setAccent('rose')} aria-label="Tema rosa" />
							<button className={`swatch aqua${accent==='aqua'?' active':''}`} onClick={() => setAccent('aqua')} aria-label="Tema aqua" />
							<button className={`swatch violet${accent==='violet'?' active':''}`} onClick={() => setAccent('violet')} aria-label="Tema violeta" />
						</div>
					</div>
					<div className="toolbar-right">
						<button
							type="button"
							className="btn btn--md btn--ghost"
							onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
							aria-label="Cambiar tema"
						>
							{theme === 'dark' ? 'Tema claro' : 'Tema oscuro'}
						</button>
						<button className="btn btn--md btn--secondary" onClick={toggleFocus}>{focus ? 'Salir enfoque (F)' : 'Modo enfoque (F)'}</button>
					</div>
				</div>
			</header>
			<main className="layout">
				<section className="panel primary">
					<div className="segmented" role="tablist" aria-label="Seleccionar fase">
						<button
							type="button"
							role="tab"
							aria-selected={phase === 'work'}
							className={`btn btn--sm${phase === 'work' ? ' is-active' : ''}`}
							onClick={() => switchPhase('work')}
						>
							Trabajo
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={phase === 'short'}
							className={`btn btn--sm${phase === 'short' ? ' is-active' : ''}`}
							onClick={() => switchPhase('short')}
						>
							Descanso corto
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={phase === 'long'}
							className={`btn btn--sm${phase === 'long' ? ' is-active' : ''}`}
							onClick={() => switchPhase('long')}
						>
							Descanso largo
						</button>
					</div>
					<Timer
						phase={phase}
						formattedTime={formattedTime}
						progress={progress}
						completedWorkIntervals={completedWorkIntervals}
						intervalsBeforeLongBreak={settings.intervalsBeforeLongBreak}
					/>
					<Controls
						isRunning={isRunning}
						onStart={handleStart}
						onPause={pause}
						onReset={reset}
						onNext={() => switchPhase(phase === 'work' ? 'short' : phase === 'short' ? 'long' : 'work')}
					/>
					{activeTask && (
						<div className="active-task-banner">
							Enfocado en: <strong>{activeTask.title}</strong> ({activeTask.completedPomodoros || 0}/{activeTask.targetPomodoros || 1})
						</div>
					)}
					<TaskList
						tasks={tasks}
						activeTaskId={activeTaskId}
						onAdd={addTask}
						onToggle={toggleTask}
						onRemove={removeTask}
						onSelect={selectTask}
						onClearCompleted={clearCompleted}
					/>
				</section>
				<section className="panel side">
					<Settings settings={settings} setSetting={setSetting} onTestSound={testSound} onReset={resetSettings} />
					<Stats stats={stats} onClear={clearStats} />
				</section>
			</main>
			<footer className="footer">Hecho con React • Notificaciones • Web Audio • LocalStorage</footer>
		</div>
	);
}


