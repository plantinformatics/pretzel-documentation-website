/** The text to insert for a block, with the blank lines it needs around it. */
export function padBlock(before: string, block: string, after: string) {
  const start = before === '' || /\n[ \t]*\n$/.test(before) ? '' : before.endsWith('\n') ? '\n' : '\n\n';
  const end = after === '' ? '\n' : /^\n[ \t]*\n/.test(after) ? '' : after.startsWith('\n') ? '\n' : '\n\n';
  return start + block + end;
}

/** Add something to the start of each line, or take it away if they all have it. */
export function toggleLines(text: string, prefix: (index: number) => string, pattern: RegExp) {
  const lines = text.split('\n');
  const remove = lines.every((line) => pattern.test(line));
  return lines
    .map((line, index) => (remove ? line.replace(pattern, '') : prefix(index) + line))
    .join('\n');
}
