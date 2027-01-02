import { compressed, packedBytes } from './storage'
import type { Project, Source } from './schema'
import { compactRow } from './packedRow'

// The import and restore paths validate evidence. For immutable project edits
// only the link metadata or the newly attached source changes. Count the wire
// representation without retaining another copy of the raw evidence.
const encoder=new TextEncoder()
const size=(value:unknown)=>encoder.encode(JSON.stringify(value)).length
const rowSizes=new WeakMap<Source['rows'][number],number>()
const arraySizes=new WeakMap<Source['rows'],number>()

function contents({columns,rows}:Source){
  const cached=arraySizes.get(rows)
  if(cached!==undefined)return cached
  const fields=columns.flatMap(c=>c.field?[c.field]:[])
  let length=Math.max(0,rows.length-1)
  for(const row of rows){
    let n=rowSizes.get(row)
    if(n===undefined){
      n=size(compactRow(row,fields))
      rowSizes.set(row,n)
    }
    length+=n
  }
  arraySizes.set(rows,length)
  return length
}

export function compactSize(p:Project){
  const {market,history,...rest}=p
  const empty={...rest,savedAt:'2000-01-01T00:00:00.000Z',market:{...market,rows:[]},
    ...(history?{history:{...history,snapshots:history.snapshots.map(s=>({...s,source:{...s.source,rows:[]}}))}}:{})}
  // Key order does not affect UTF-8 byte count for the supported JSON values.
  return size(empty)+contents(market)+(history?.snapshots.reduce((n,s)=>n+contents(s.source),0)??0)
}

export function needsFullCheck(p:Project){
  // Plain files and large payloads need the exact writer. Reserve ample room
  // for even incompressible gzip data, Base64 and the outer envelope.
  return !compressed(p) || compactSize(p)>packedBytes/2
}
