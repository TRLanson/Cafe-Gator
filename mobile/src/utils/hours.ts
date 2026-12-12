// Google lists Monday first; JavaScript's getDay() starts on Sunday
export function todayHours(lines: string[]): string | null {
  if (lines.length !== 7) return null;
  return lines[(new Date().getDay() + 6) % 7].replace(/^[^:]+:\s*/, '');
}