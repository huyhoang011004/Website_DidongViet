import { describe, expect, it } from 'vitest';
import {
  formatVnDate,
  getVnTodayStr,
  parseVnDateEndOfDay,
  parseVnDateStartOfDay,
  toVnDateInputValue,
} from './vn-date';

describe('vn-date helpers (Asia/Ho_Chi_Minh)', () => {
  it('formats today date string in YYYY-MM-DD according to GMT+7', () => {
    // 2026-12-06T20:00:00Z is 2026-12-07T03:00:00+07:00 in Vietnam
    const utcLateEvening = new Date('2026-12-06T20:00:00.000Z');
    expect(getVnTodayStr(utcLateEvening)).toBe('2026-12-07');
    expect(toVnDateInputValue(utcLateEvening)).toBe('2026-12-07');
  });

  it('parses start and end of day with +07:00 offset', () => {
    const start = parseVnDateStartOfDay('2026-12-06');
    const end = parseVnDateEndOfDay('2026-12-06');
    expect(start.toISOString()).toBe('2026-12-05T17:00:00.000Z');
    expect(end.toISOString()).toBe('2026-12-06T16:59:59.999Z');
  });

  it('formats invalid or null dates as em-dash', () => {
    expect(formatVnDate(null)).toBe('—');
    expect(formatVnDate('invalid-date')).toBe('—');
  });
});
