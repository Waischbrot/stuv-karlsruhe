import { describe, expect, it } from 'vitest';
import { groupByWeekday, isoWeekday, weekdayLabel } from './weekdays.ts';

describe('groupByWeekday', () => {
	it('returns all seven days and groups items', () => {
		const groups = groupByWeekday([
			{ weekday: 2, name: 'a' },
			{ weekday: 2, name: 'b' },
			{ weekday: 7, name: 'c' }
		]);
		expect(groups).toHaveLength(7);
		expect(groups[0]).toMatchObject({ weekday: 1, label: 'Montag', items: [] });
		expect(groups[1].items.map((i) => i.name)).toEqual(['a', 'b']);
		expect(groups[6].label).toBe('Sonntag');
	});
});

describe('weekday helpers', () => {
	it('labels and computes ISO weekday in Berlin', () => {
		expect(weekdayLabel(3)).toBe('Mittwoch');
		expect(isoWeekday(new Date('2026-12-06T23:30:00Z'), 'Europe/Berlin')).toBe(1);
		expect(isoWeekday(new Date('2026-12-06T12:00:00Z'), 'Europe/Berlin')).toBe(7);
	});
});
