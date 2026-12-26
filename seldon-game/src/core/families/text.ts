/** Filling name placeholders. */

export type Names = Record<string, string>;

export function phrase(template: string, names: Names): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => names[key] ?? whole);
}

export function sentence(template: string, names: Names): string {
  const text = phrase(template, names);
  return text.charAt(0).toUpperCase() + text.slice(1);
}
