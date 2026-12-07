interface WeekInfo {
	week: number;
	year: number;
}

function getNorwegianWeekInfo(date: Date): WeekInfo {
	if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
		throw new TypeError("A valid Date object is required");
	}

	// Use local calendar date, but perform calculations in UTC
	const target = new Date(0);
	target.setUTCHours(0, 0, 0, 0);
	target.setUTCFullYear(
		date.getFullYear(),
		date.getMonth(),
		date.getDate()
	);

	// Move to Thursday of the current ISO week
	const weekday = (target.getUTCDay() + 6) % 7; // Monday = 0
	target.setUTCDate(target.getUTCDate() - weekday + 3);

	// Thursday determines the ISO week-year
	const weekYear = target.getUTCFullYear();

	// Find the first Thursday of the ISO week-year
	const firstThursday = new Date(0);
	firstThursday.setUTCHours(0, 0, 0, 0);
	firstThursday.setUTCFullYear(weekYear, 0, 4);

	const firstWeekday = (firstThursday.getUTCDay() + 6) % 7;
	firstThursday.setUTCDate(
		firstThursday.getUTCDate() - firstWeekday + 3
	);

	const week = 1 + Math.round(
		(target.getTime() - firstThursday.getTime()) / 604800000
	);

	return { week, year: weekYear };
}

export default function getWeek(date?:Date): number {
	if (!date) {
		return getNorwegianWeekInfo(new Date()).week;
	}
	return getNorwegianWeekInfo(date).week;
}
