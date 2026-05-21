/**
 * Generates a random alphanumeric string of a given length.
 */
function randomString(length: number): string {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generates a dynamic ID for QMS forms.
 * Pattern: PREFIX + YYYY + 4-char random alphanumeric string.
 * Example: DIV2026XJ9A
 */
export function generateDynamicId(prefix: string): string {
  const year = new Date().getFullYear();
  return `${prefix}${year}${randomString(4)}`;
}
