import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalStorage } from '../../../shared/hooks/useLocalStorage';
import { playEndChime, playTestChime } from '../services/soundManager';
import { notify } from '../services/notifications';

const DEFAULT_SETTINGS = {
	workMinutes: 25,
	shortBreakMinutes: 5,
	longBreakMinutes: 15,
	intervalsBeforeLongBreak: 4,
	autoStartNext: true,
	soundEnabled: true,
	soundVolume: 0.6,
};

function getPhaseDurationMs(p, s) {
	if (p === 'work') return s.workMinutes * 60_000;
	if (p === 'short') return s.shortBreakMinutes * 60_000;
	return s.longBreakMinutes * 60_000;
}

export function usePomodoro({ onWorkComplete } = {}) {
	const [settings, setSettings] = useLocalStorage('pomodoro_settings', DEFAULT_SETTINGS);
	const [stats, setStats] = useLocalStorage('pomodoro_stats', { sessions: [] });
	const [phase, setPhase] = useLocalStorage('pomodoro_phase', 'work'); // 'work' | 'short' | 'long'
	const [isRunning, setIsRunning] = useState(false);
	const [completedWorkIntervals, setCompletedWorkIntervals] = useLocalStorage('pomodoro_completed_intervals', 0);
	const [remainingMs, setRemainingMs] = useState(() => getPhaseDurationMs(phase, settings));
	const remainingMsRef = useRef(remainingMs);
	const intervalRef = useRef(null);
	const endTimeRef = useRef(null);
	const sessionStartRef = useRef(null);
	const completionInProgressRef = useRef(false);
	const lastCompletionAtRef = useRef(0);
	const isRunningRef = useRef(isRunning);
	const completePhaseRef = useRef();

	useEffect(() => {
		remainingMsRef.current = remainingMs;
	}, [remainingMs]);

	const currentPhaseDurationMs = getPhaseDurationMs(phase, settings);

	useEffect(() => {
		if (!isRunning && !sessionStartRef.current) {
			setRemainingMs(currentPhaseDurationMs);
		}
	}, [currentPhaseDurationMs, isRunning]);

	const formattedTime = useMemo(() => {
		const totalSeconds = Math.max(0, Math.round(remainingMs / 1000));
		const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
		const s = Math.floor(totalSeconds % 60).toString().padStart(2, '0');
		return `${m}:${s}`;
	}, [remainingMs]);

	const start = useCallback(() => {
		if (isRunning) return;
		endTimeRef.current = Date.now() + remainingMsRef.current;
		setIsRunning(true);
		if (!sessionStartRef.current) sessionStartRef.current = Date.now();
	}, [isRunning, setIsRunning]);

	const pause = useCallback(() => {
		if (endTimeRef.current) {
			const next = Math.max(0, endTimeRef.current - Date.now());
			setRemainingMs(next);
			remainingMsRef.current = next;
		}
		endTimeRef.current = null;
		setIsRunning(false);
		if (intervalRef.current) {
			clearInterval(intervalRef.current);
			intervalRef.current = null;
		}
	}, [setIsRunning]);

	const reset = useCallback(() => {
		pause();
		const duration = getPhaseDurationMs(phase, settings);
		setRemainingMs(duration);
		remainingMsRef.current = duration;
		sessionStartRef.current = null;
	}, [pause, phase, settings]);

	const switchPhase = useCallback((nextPhase) => {
		endTimeRef.current = null;
		setIsRunning(false); // Stop current timer first
		setPhase(nextPhase);
		const duration = getPhaseDurationMs(nextPhase, settings);
		setRemainingMs(duration);
		remainingMsRef.current = duration;
		sessionStartRef.current = null;
		// Auto-start logic will be handled by useEffect that watches for phase changes
	}, [setIsRunning, setPhase, settings]);

	const completePhase = useCallback(() => {
		if (completionInProgressRef.current) return;
		completionInProgressRef.current = true;
		if (settings.soundEnabled) playEndChime(settings.soundVolume ?? 0.6);
		notify('Pomodoro', { body: phase === 'work' ? '¡Tiempo de descanso!' : '¡Hora de trabajar!' });
		if (phase === 'work') {
			const now = Date.now();
			setStats((prev) => {
				const head = prev.sessions[0];
				if (head && Math.abs((head.completedAt || 0) - now) < 1000) return prev;
				if (Math.abs(now - lastCompletionAtRef.current) < 1000) return prev;
				lastCompletionAtRef.current = now;
				return {
					...prev,
					sessions: [
						{ id: crypto.randomUUID(), type: 'work', completedAt: now, durationMs: settings.workMinutes * 60_000 },
						...prev.sessions,
					],
				};
			});
			setCompletedWorkIntervals((n) => n + 1);
			if (onWorkComplete) onWorkComplete();
		}
		if (phase === 'work') {
			const shouldLong = (completedWorkIntervals + 1) % settings.intervalsBeforeLongBreak === 0;
			switchPhase(shouldLong ? 'long' : 'short');
		} else {
			switchPhase('work');
		}
		setTimeout(() => { completionInProgressRef.current = false; }, 300);
	}, [phase, settings, completedWorkIntervals, switchPhase, setStats, setCompletedWorkIntervals, onWorkComplete]);

	useEffect(() => {
		isRunningRef.current = isRunning;
	}, [isRunning]);

	useEffect(() => {
		completePhaseRef.current = completePhase;
	}, [completePhase]);

	const syncTimer = useCallback(() => {
		if (!isRunningRef.current || !endTimeRef.current) return;
		const next = Math.max(0, endTimeRef.current - Date.now());
		setRemainingMs(next);
		remainingMsRef.current = next;
		if (next <= 0) {
			endTimeRef.current = null;
			setIsRunning(false);
			if (intervalRef.current) {
				clearInterval(intervalRef.current);
				intervalRef.current = null;
			}
			if (completePhaseRef.current) {
				setTimeout(() => completePhaseRef.current(), 0);
			}
		}
	}, [setIsRunning]);

	useEffect(() => {
		if (isRunning) {
			if (!endTimeRef.current) {
				endTimeRef.current = Date.now() + remainingMsRef.current;
			}
			intervalRef.current = setInterval(syncTimer, 250);
		} else {
			if (intervalRef.current) {
				clearInterval(intervalRef.current);
				intervalRef.current = null;
			}
		}
		return () => {
			if (intervalRef.current) {
				clearInterval(intervalRef.current);
				intervalRef.current = null;
			}
		};
	}, [isRunning, syncTimer]);

	useEffect(() => {
		const onVisibilityChange = () => {
			if (document.visibilityState === 'visible') {
				syncTimer();
			}
		};
		document.addEventListener('visibilitychange', onVisibilityChange);
		return () => document.removeEventListener('visibilitychange', onVisibilityChange);
	}, [syncTimer]);

	// Auto-start when phase changes if autoStartNext is enabled
	const previousPhaseRef = useRef(phase);
	useEffect(() => {
		// Check if phase actually changed
		if (previousPhaseRef.current !== phase && settings.autoStartNext && !isRunning) {
			const timer = setTimeout(() => {
				if (!isRunning) {
					endTimeRef.current = Date.now() + remainingMsRef.current;
					setIsRunning(true);
					sessionStartRef.current = Date.now();
				}
			}, 200);
			previousPhaseRef.current = phase;
			return () => clearTimeout(timer);
		} else if (previousPhaseRef.current !== phase) {
			previousPhaseRef.current = phase;
		}
	}, [phase, settings.autoStartNext, isRunning, setIsRunning]);

	const setSetting = useCallback((name, value) => {
		setSettings((prev) => ({ ...prev, [name]: value }));
	}, [setSettings]);

	const resetSettings = useCallback(() => {
		setSettings(DEFAULT_SETTINGS);
	}, [setSettings]);

	const clearStats = useCallback(() => setStats({ sessions: [] }), [setStats]);

	const testSound = useCallback(() => {
		playTestChime(settings.soundVolume ?? 0.6);
	}, [settings.soundVolume]);

	return {
		phase,
		isRunning,
		remainingMs,
		formattedTime,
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
	};
}


