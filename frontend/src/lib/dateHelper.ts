const DATE_INPUT_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseCalendarParts(
  isoDate?: string | null
): { year: number; month: number; day: number } | null {
  if (!isoDate) return null;

  const trimmed = isoDate.trim();
  const directMatch = DATE_INPUT_REGEX.exec(trimmed);
  if (directMatch) {
    const year = Number(directMatch[1]);
    const month = Number(directMatch[2]);
    const day = Number(directMatch[3]);
    const check = new Date(Date.UTC(year, month - 1, day));
    if (
      check.getUTCFullYear() === year &&
      check.getUTCMonth() + 1 === month &&
      check.getUTCDate() === day
    ) {
      return { year, month, day };
    }
    return null;
  }

  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) {
    return null;
  }

  return {
    year: parsed.getUTCFullYear(),
    month: parsed.getUTCMonth() + 1,
    day: parsed.getUTCDate(),
  };
}

/**
 * Converte uma data de input HTML (`YYYY-MM-DD`) para string ISO 8601 UTC consistente.
 */
export function toIsoDateFromInput(dateInput: string): string | null {
  const parts = parseCalendarParts(dateInput);
  if (!parts || !DATE_INPUT_REGEX.test(dateInput.trim())) {
    return null;
  }

  const yyyy = String(parts.year).padStart(4, '0');
  const mm = String(parts.month).padStart(2, '0');
  const dd = String(parts.day).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T23:59:59.000Z`;
}

/**
 * Extrai o valor `YYYY-MM-DD` de uma data ISO em UTC para popular `<input type="date">` sem deslocamento de fuso.
 */
export function toDateInputValue(isoDate?: string | null): string {
  const parts = parseCalendarParts(isoDate);
  if (!parts) return '';

  const yyyy = String(parts.year).padStart(4, '0');
  const mm = String(parts.month).padStart(2, '0');
  const dd = String(parts.day).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Formata uma data calendário ISO em `pt-BR` preservando o dia UTC sem deslocamento por fuso local.
 */
export function formatCalendarDatePtBR(isoDate?: string | null): string | null {
  const parts = parseCalendarParts(isoDate);
  if (!parts) return null;

  const utcMidday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0));
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(utcMidday);
}

/**
 * Verifica se a data calendário (considerando o fim daquele dia no fuso local) já venceu em relação a `referenceDate`.
 */
export function isCalendarDateOverdue(
  isoDate?: string | null,
  referenceDate: Date = new Date()
): boolean {
  const parts = parseCalendarParts(isoDate);
  if (!parts) return false;

  const endOfDueDayLocal = new Date(parts.year, parts.month - 1, parts.day, 23, 59, 59, 999);
  return endOfDueDayLocal.getTime() < referenceDate.getTime();
}
