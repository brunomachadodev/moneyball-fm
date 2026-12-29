import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'

test('production entry uses bundled local scripts and styles', () => {
  const html = readFileSync('dist/index.html', 'utf8')
  expect(html).toMatch(/src="\/assets\/[^"]+\.js"/)
  expect(html).toMatch(/href="\/assets\/[^"]+\.css"/)
  expect(html).not.toMatch(/https?:\/\//)
})
