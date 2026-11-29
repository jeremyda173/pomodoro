import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
	it('returns initialValue when key is not in localStorage', () => {
		const { result } = renderHook(() => useLocalStorage('test_key', { count: 0 }));
		expect(result.current[0]).toEqual({ count: 0 });
	});

	it('reads existing JSON value from localStorage', () => {
		window.localStorage.setItem('test_key', JSON.stringify({ count: 5 }));
		const { result } = renderHook(() => useLocalStorage('test_key', { count: 0 }));
		expect(result.current[0]).toEqual({ count: 5 });
	});

	it('persists updated state to localStorage', () => {
		const { result } = renderHook(() => useLocalStorage('test_key', 1));
		act(() => {
			result.current[1](42);
		});
		expect(result.current[0]).toBe(42);
		expect(window.localStorage.getItem('test_key')).toBe('42');
	});

	it('falls back to initialValue when stored JSON is invalid', () => {
		window.localStorage.setItem('broken_key', '{not-json');
		const { result } = renderHook(() => useLocalStorage('broken_key', 'fallback'));
		expect(result.current[0]).toBe('fallback');
	});
});
