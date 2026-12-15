const BACKSLASH = String.fromCharCode(92)

export function embed(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll('<', `${BACKSLASH}u003c`)
    .replaceAll(String.fromCharCode(0x2028), `${BACKSLASH}u2028`)
    .replaceAll(String.fromCharCode(0x2029), `${BACKSLASH}u2029`)
}
