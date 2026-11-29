export function getStartOfWeek(date = new Date()) {
	const d = new Date(date);
	const day = d.getDay(); // 0 Sun ... 6 Sat
	const diff = (day + 6) % 7; // make Monday=0
	d.setHours(0, 0, 0, 0);
	d.setDate(d.getDate() - diff);
	return d;
}

export function getMondayDayIndex(date = new Date()) {
	return (date.getDay() + 6) % 7;
}

export function getDayBounds(weekStart, dayIndex) {
	const dayStart = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + dayIndex);
	const dayEnd = new Date(dayStart.getFullYear(), dayStart.getMonth(), dayStart.getDate() + 1);
	return { dayStart, dayEnd };
}
