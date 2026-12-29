import { digest } from '../device/digest'
import canonicalize from 'canonicalize'
import { visit } from 'jsonc-parser'
import type { Project, Document } from './schema'
import validate from './validate.js'
import { semantics } from './check'

export const maxBytes = 64 * 1024 * 1024
const encoder = new TextEncoder()

function parse(text:string):unknown {
  const keys:Set<string>[]=[]
  let depth=0
  const fail=():never=>{throw Error('Invalid JSON. Choose an intact project copy.')}
  const enter=()=>{if (++depth>32) fail()}
  const leave=()=>{depth--}
  function unicode(s:string) { if (/[\uD800-\uDFFF]/u.test(s)) fail() }
  visit(text,{
    onObjectBegin(){enter();keys.push(new Set())},
    onObjectProperty(key){
      unicode(key)
      const seen=keys.at(-1)!
      if (seen.has(key)) throw Error('Duplicate JSON property.')
      seen.add(key)
    },
    onObjectEnd(){keys.pop();leave()},
    onArrayBegin:enter,onArrayEnd:leave,
    onLiteralValue(value,offset,length){
      if(typeof value==='string') unicode(value)
      if(typeof value==='number' && (!Number.isSafeInteger(value) || String(value)!==text.slice(offset,offset+length)))
        throw Error('Invalid number. Project quantities use exact integer tokens.')
    },
    onError:fail
  },{disallowComments:true,allowTrailingComma:false})
  return JSON.parse(text)
}

async function checksum(doc:Document) {
  const {digest:omit,...settings}=doc.integrity
  return digest(encoder.encode(canonicalize({...doc,integrity:settings})).buffer)
}

function structure(value:unknown): asserts value is Document {
  if (value && typeof value==='object' && 'formatVersion' in value && value.formatVersion!==1)
    throw Error('Unsupported project version. Use a compatible app.')
  if (!validate(value)) throw Error('Invalid project structure or mapping. Choose another copy.')
}

export async function encode(project:Project) {
  const doc={...project,savedAt:new Date().toISOString(),integrity:{
    algorithm:'SHA-256',canonicalization:'RFC 8785',digest:'0'.repeat(64)}}
  structure(doc)
  semantics(doc)
  doc.integrity.digest=await checksum(doc)
  const bytes=encoder.encode(canonicalize(doc))
  if(bytes.byteLength>maxBytes) throw Error('Project exceeds the 64 MiB file limit.')
  return {bytes,checksum:doc.integrity.digest}
}

export async function decode(file:Blob) {
  if(file.size>maxBytes) throw Error('Choose a project up to 64 MiB.')
  const bytes=await file.arrayBuffer()
  const value=parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))
  structure(value)
  if(await checksum(value)!==value.integrity.digest) throw Error('Checksum mismatch. Choose an unchanged copy.')
  semantics(value)
  const {integrity,savedAt,...project}=value
  return {project,savedAt,checksum:integrity.digest,fingerprint:await digest(bytes)}
}
