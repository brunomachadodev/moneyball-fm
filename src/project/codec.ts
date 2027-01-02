import { compress, decompress, container } from './compression'
import { compressed } from './storage'
import { projectBytes } from '../device/limits'
import { digest } from '../device/digest'
import canonicalize from 'canonicalize'
import { parseStrict as parse } from '../device/strictJson'
import type { Project, Document } from './schema'
import validate from './validate.js'
import { semantics } from './check'

export const maxBytes = projectBytes
const encoder = new TextEncoder()

async function checksum(doc:Document) {
  const {digest:omit,...settings}=doc.integrity
  return digest(encoder.encode(canonicalize({...doc,integrity:settings})).buffer)
}

function structure(value:unknown): asserts value is Document {
  if (value && typeof value==='object' && 'formatVersion' in value && value.formatVersion!==1 && value.formatVersion!==2 && value.formatVersion!==3)
    throw Error('Unsupported project version. Use a compatible app.')
  if (!validate(value)) throw Error('Invalid project structure or mapping. Choose another copy.')
}

export async function encode(project:Project) {
  const doc={...project,savedAt:new Date().toISOString(),integrity:{
    algorithm:'SHA-256',canonicalization:'RFC 8785',digest:'0'.repeat(64)}}
  structure(doc)
  semantics(doc)
  if(compressed(project)){
    const output=await compress(doc)
    if(output)return output
  }
  // Only the integrity member changes after hashing. Reuse the canonical
  // encodings of every other top-level value, especially the market.
  const {digest:omit,...settings}=doc.integrity
  const keys=Object.keys(doc).sort() as (keyof Document)[]
  const members=keys.map(key=>canonicalize(key)+':'+canonicalize(key==='integrity'?settings:doc[key]))
  const serialize=()=>encoder.encode('{'+members.join(',')+'}')
  const unsigned=serialize()
  const integrity=keys.indexOf('integrity')
  const extra=canonicalize(doc.integrity)!.length-canonicalize(settings)!.length
  if(unsigned.byteLength+extra>maxBytes) throw Error('Project exceeds the 64 MiB file limit.')
  doc.integrity.digest=await digest(unsigned.buffer)
  members[integrity]=canonicalize('integrity')+':'+canonicalize(doc.integrity)
  const bytes=serialize()
  return {bytes,checksum:doc.integrity.digest,compressed:false}
}

export async function decode(file:Blob) {
  if(file.size>maxBytes) throw Error('Choose a project up to 64 MiB.')
  const bytes=await file.arrayBuffer()
  const raw=parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes),'project')
  const packed=!!raw && typeof raw==='object' && 'format' in raw && raw.format===container
  const value=packed?await decompress(raw):raw
  structure(value)
  if(!packed && await checksum(value)!==value.integrity.digest) throw Error('Checksum mismatch. Choose an unchanged copy.')
  semantics(value)
  const {integrity,savedAt,...project}=value
  return {project,savedAt,compressed:packed,checksum:integrity.digest,fingerprint:await digest(bytes)}
}
