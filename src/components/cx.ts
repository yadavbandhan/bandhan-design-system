/** Joins class names, skipping empty values: cx('a', false && 'b', 'c') === 'a c'. */
export function cx(...names: Array<string | false | null | undefined>): string {
  return names.filter(Boolean).join(' ');
}
