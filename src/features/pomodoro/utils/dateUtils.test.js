import { describe, expect, it } from 'vitest';
import { getDayBounds, getMondayDayIndex, getStartOfWeek } from './dateUtils';

describe('dateUtils', () => {
	it('computes Monday as index 0 and Sunday as index 6', () => {
		const monday = new Date(2026, 10, 23); // Nov 23, 2026 is Monday
		const sunday = new Date(2026, 10, 29); // Nov 29, 2026 is Sunday
		expect(getMondayDayIndex(monday)).toBe(0);
		expect(getMondayDayIndex(sunday)).toBe(6);
	});

	it('returns Monday 00:00:00 for getStartOfWeek', () => {
		const wednesday = new Date(2026, 10, 25, 15, 30, 45);
		const start = getStartOfWeek(wednesday);
		expect(start.getDay()).toBe(1);
		expect(start.getDate()).toBe(23);
		expect(start.getHours()).toBe(0);
		expect(start.getMinutes()).toBe(0);
		expect(start.getSeconds()).toBe(0);
	});

	it('returns 24-hour day bounds from weekStart and dayIndex', () => {
		const weekStart = new Date(2026, 10, 23, 0, 0, 0, 0);
		const { dayStart, dayEnd } = getDayBounds(weekStart, 2);
		expect(dayStart.getDate()).toBe(25);
		expect(dayEnd.getDate()).toBe(26);
		expect(dayEnd.getTime() - dayStart.getTime()).toBe(24 * 60 * 60 * 1000);
	});
});
