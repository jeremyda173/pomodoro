import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePomodoro } from './usePomodoro';

vi.mock('../services/soundManager', () => ({
	playEndChime: vi.fn(),
	playTestChime: vi.fn(),
}));

vi.mock('../services/notifications', () => ({
	notify: vi.fn(),
}));

describe('usePomodoro', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('initializes with default 25:00 work phase', () => {
		const { result } = renderHook(() => usePomodoro());
		expect(result.current.phase).toBe('work');
		expect(result.current.formattedTime).toBe('25:00');
		expect(result.current.isRunning).toBe(false);
	});

	it('switches phases and updates formattedTime', () => {
		const { result } = renderHook(() => usePomodoro());
		act(() => {
			result.current.switchPhase('short');
		});
		expect(result.current.phase).toBe('short');
		expect(result.current.formattedTime).toBe('05:00');

		act(() => {
			result.current.switchPhase('long');
		});
		expect(result.current.phase).toBe('long');
		expect(result.current.formattedTime).toBe('15:00');
	});

	it('updates and resets settings', () => {
		const { result } = renderHook(() => usePomodoro());
		act(() => {
			result.current.setSetting('workMinutes', 40);
		});
		expect(result.current.settings.workMinutes).toBe(40);
		expect(result.current.formattedTime).toBe('40:00');

		act(() => {
			result.current.resetSettings();
		});
		expect(result.current.settings.workMinutes).toBe(25);
		expect(result.current.formattedTime).toBe('25:00');
	});

	it('completes a work session, records stats, and invokes onWorkComplete', () => {
		const onWorkComplete = vi.fn();
		const { result } = renderHook(() => usePomodoro({ onWorkComplete }));

		act(() => {
			result.current.setSetting('workMinutes', 1);
			result.current.setSetting('autoStartNext', false);
		});

		act(() => {
			result.current.start();
		});
		expect(result.current.isRunning).toBe(true);

		act(() => {
			vi.advanceTimersByTime(60_500);
		});

		expect(result.current.isRunning).toBe(false);
		expect(result.current.phase).toBe('short');
		expect(result.current.stats.sessions).toHaveLength(1);
		expect(result.current.stats.sessions[0].type).toBe('work');
		expect(onWorkComplete).toHaveBeenCalledTimes(1);
	});
});
