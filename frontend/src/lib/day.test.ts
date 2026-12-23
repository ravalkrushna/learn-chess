import { expect, test } from 'bun:test'
import { dayKey, streak, weekday } from './day'

test('a streak counts back from today', () => expect(streak(['2026-12-20', '2026-12-21', '2026-12-22'], '2026-12-22')).toBe(3))
test('a streak survives until the end of the next day', () => expect(streak(['2026-12-20', '2026-12-21'], '2026-12-22')).toBe(2))
test('a missed day resets it', () => expect(streak(['2026-12-19', '2026-12-20'], '2026-12-22')).toBe(0))
test('a streak crosses a clock change and a new year', () => expect(streak(['2026-12-31', '2027-01-01'], '2027-01-01')).toBe(2))
test('weekday matches the calendar', () => expect(weekday('2026-12-22')).toBe(new Date(2026, 11, 22).getDay()))
test('dayKey is local and padded', () => expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05'))
