import { describe, expect, it } from 'vitest';
import {
  formatCalendarDatePtBR,
  isCalendarDateOverdue,
  toDateInputValue,
  toIsoDateFromInput,
} from '../dateHelper';

describe('dateHelper — Datas Calendário sem Deslocamento de Fuso', () => {
  it('converte input YYYY-MM-DD para ISO UTC e preserva o dia na leitura de volta', () => {
    const iso = toIsoDateFromInput('2026-12-20');
    expect(iso).toBe('2026-12-20T23:59:59.000Z');
    expect(toDateInputValue(iso)).toBe('2026-12-20');
    expect(toDateInputValue('2026-12-20T00:00:00.000Z')).toBe('2026-12-20');
  });

  it('retorna null/vazio para entradas inválidas ou nulas', () => {
    expect(toIsoDateFromInput('')).toBeNull();
    expect(toIsoDateFromInput('2026-02-31')).toBeNull();
    expect(toDateInputValue(null)).toBe('');
    expect(toDateInputValue('data-invalida')).toBe('');
    expect(formatCalendarDatePtBR(null)).toBeNull();
  });

  it('formata data em pt-BR mantendo o dia UTC exato', () => {
    const formatted = formatCalendarDatePtBR('2026-01-01T00:00:00.000Z');
    expect(formatted).toContain('01');
    expect(formatted).toContain('2026');
  });

  it('identifica corretamente prazos vencidos e não vencidos com referenceDate fixo', () => {
    const reference = new Date(2026, 11, 15, 14, 0, 0); // 15 dez 2026 14:00 local

    expect(isCalendarDateOverdue('2026-12-14T23:59:59.000Z', reference)).toBe(true);
    expect(isCalendarDateOverdue('2026-12-15T23:59:59.000Z', reference)).toBe(false);
    expect(isCalendarDateOverdue('2026-12-16T23:59:59.000Z', reference)).toBe(false);
    expect(isCalendarDateOverdue(null, reference)).toBe(false);
  });
});
