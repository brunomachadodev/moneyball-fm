import { expect, test } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileMessage } from '../../src/ui/App'

test('production entry uses bundled local scripts and styles', () => {
  const html = readFileSync('dist/index.html', 'utf8')
  expect(html).toMatch(/src="\/assets\/[^"]+\.js"/)
  expect(html).toMatch(/href="\/assets\/[^"]+\.css"/)
  expect(html).not.toMatch(/https?:\/\//)
})

test('selection distinguishes extensions without claiming validation', () => {
  expect(fileMessage('A.CSV', 'market')).toContain('does not read')
  expect(fileMessage('a.csv.json', 'market')).toBe('Choose a .csv file.')
  expect(fileMessage('a.json', 'project')).toBe('Choose a .moneyball.json file.')
})
