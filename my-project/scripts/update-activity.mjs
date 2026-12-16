// Refresh a static snapshot so visits to the portfolio never depend on GitHub.
import { readFile, writeFile } from 'node:fs/promises'
import { profile } from '../src/data.ts'

const url = profile.socials.find(link => link.label === 'GitHub').url
const username = new URL(url).pathname.slice(1)
async function calendar() {
  const response = await fetch(`https://github.com/users/${username}/contributions`)
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
  return response.text()
}

const html = process.argv[2] ? await readFile(process.argv[2], 'utf8') : await calendar()
const counts = new Map()
for (const [, id, count] of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>(No|\d+) contributions? on/g)) {
  counts.set(id, count === 'No' ? 0 : Number(count))
}
const days = Array.from(html.matchAll(/data-date="([\d-]+)"[^>]*id="(contribution-day-component-[\d-]+)"[^>]*data-level="(\d)"/g),
  ([, date, id, level]) => ({ date, count: counts.get(id), level })).sort((a,b) => a.date.localeCompare(b.date))
if (days.length < 365 || days.some(day => day.count === undefined)) {
  throw new Error('Incomplete GitHub calendar. Previous snapshot kept.')
}
const snapshot = {
  username, start: days[0].date, end: days.at(-1).date,
  levels: days.map(day => day.level).join(''),
  counts: Object.fromEntries(days.flatMap((day, i) => day.count ? [[i, day.count]] : [])),
}
await writeFile(new URL('../src/activity.json', import.meta.url), JSON.stringify(snapshot, null, 2) + '\n')
