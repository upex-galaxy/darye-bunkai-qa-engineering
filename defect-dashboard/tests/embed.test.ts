import { expect, test } from 'bun:test'
import { embed } from '../lib/embed'

test('embedded JSON cannot close the script tag and still round-trips', () => {
  const payload = { title: '</script><img src=x onerror=alert(1)>', sep: `a${String.fromCharCode(0x2028)}b` }
  const out = embed(payload)
  expect(out.includes('<')).toBe(false)
  expect(out.includes(String.fromCharCode(0x2028))).toBe(false)
  expect(JSON.parse(out)).toEqual(payload)
})
