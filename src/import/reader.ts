import Papa from 'papaparse'
import { mapColumns, evidence } from './evidence'

// Papa tolerates stray quotes inside unquoted fields. Validate framing separately.
function checkFraming(text: string) {
  let quoted = false, start = true, record = 0, column = 1
  let linebreak: '\r' | '\n' | '\r\n' | undefined
  const error = () => Error('Malformed quote in ' + (record ? 'record ' + record : 'header') + ', column ' + column + '.')
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { i++; continue }
      if (!quoted && !start) throw error()
      quoted = !quoted
      if (!quoted && text[i + 1] && !/[,\r\n]/.test(text[i + 1]!)) throw error()
    }
    if (quoted) continue
    start = c === ',' || c === '\r' || c === '\n'
    if (c === ',' && ++column > 256) throw Error('Too many columns at record ' + record + ' (256 maximum).')
    if (c === '\n' || c === '\r') {
      const ending = c === '\r' && text[i+1] === '\n' ? '\r\n' : c
      if (linebreak && ending !== linebreak) throw Error('Mixed line endings at record ' + record + '. Export the CSV again.')
      linebreak = ending
      if (ending.length === 2) i++
      if (++record > 10000 && i < text.length - 1) throw Error('Preview limit is 10,000 rows. Narrow your search.')
      column = 1
    }
  }
  if (quoted) throw error()
  return linebreak
}

export async function readCsv(file: Blob, squad:boolean, replay=false) {
  if (file.size > 16 * 1024 * 1024) throw Error('Choose a smaller export (16 MiB preview limit).')
  const bytes = await file.arrayBuffer()
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  const sourceDigest = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('')
  let text: string
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes) }
  catch { throw Error('Choose a UTF-8 CSV. This file could not be decoded.') }
  if(text.includes('\0'))throw Error('Unexpected null character. Export a UTF-8 CSV, not a UTF-16 or binary file.')
  if(/^\s*<(?:!doctype|html|table)\b/i.test(text))throw Error('This looks like HTML. Choose the CSV from the same export.')
  const header=text.split(/\r?\n|\r/,1)[0]!
  if(!/[",]/.test(header) && /[;\t|]/.test(header))throw Error('Choose the original comma-separated CSV. This header uses another separator.')
  const newline = checkFraming(text)
  const parsed = Papa.parse<string[]>(text, { delimiter: ',', newline, header: false, dynamicTyping: false, skipEmptyLines: false })
  const fault = parsed.errors[0]
  if (fault) throw Error('CSV record ' + (fault.row ?? 0) + ' — ' + fault.message)
  const labels = parsed.data.shift()
  if (text.endsWith(parsed.meta.linebreak) && parsed.data.at(-1)?.length === 1 && parsed.data.at(-1)?.[0] === '') parsed.data.pop()
  if (!labels || !parsed.data.length) throw Error('Choose a CSV with a header and at least one player.')
  parsed.data.forEach((values, i) => {
    if (values.every(value => !value.trim())) throw Error('Blank record ' + (i + 1) + '. Remove it before importing.')
    if (values.length !== labels.length) throw Error('Record ' + (i + 1) + ' has ' + values.length + ' columns. Expected ' + labels.length + '.')
  })
  if(replay){
    // Compare the parsed strings with the original framing, including quoted newlines.
    const raw=new Uint8Array(bytes)
    let offset=0
    function match(row:string[]){
      const line=row.map(cell=>'"'+cell.replaceAll('"','""')+'"').join(',')+'\r\n'
      if(!text.startsWith(line,offset))throw Error('Expected the original quoted toolkit CSV with CRLF records.')
      offset+=line.length
    }
    match(labels)
    parsed.data.forEach(match)
    if(offset!==text.length||raw[0]!==239||raw[1]!==187||raw[2]!==191)
      throw Error('Expected the original UTF-8 toolkit CSV with a byte order mark.')
  }
  const columns = mapColumns(labels, parsed.data.length, squad)
  return { columns, sourceDigest, records:parsed.data }
}

export async function readMarket(file:Blob) {
  const {columns,sourceDigest,records}=await readCsv(file,false)
  const groups = new Map<string, number[]>()
  const rows = records.map((values, index) => {
    const data = evidence(columns, values)
    const name = data.context.displayName?.value
    if (typeof name === 'string') {
      const key = name.normalize('NFC').toLowerCase().replace(/\s+/g, ' ')
      const indices = groups.get(key) ?? []
      indices.push(index)
      groups.set(key, indices)
    }
    return { ...data, id: crypto.randomUUID(), recordNumber: index + 1, playerId: null as string | null,
      resolution: 'unresolved' as 'unresolved' | 'representative' | 'duplicate' }
  })
  const conflicts: number[][] = []
  for (const indices of groups.values()) {
    if (indices.length > 1) conflicts.push(indices)
    else {
      const row = rows[indices[0]!]!
      row.playerId = crypto.randomUUID()
      row.resolution = 'representative'
    }
  }
  return { id: crypto.randomUUID(), kind: 'marketCsv' as const, columns, rows, sourceDigest, rowCount: rows.length, conflicts }
}

export type Candidate = Awaited<ReturnType<typeof readMarket>>
export type Row = Candidate['rows'][number]
