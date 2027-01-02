import canonicalize from 'canonicalize'
import { digest } from '../device/digest'
import { projectBytes } from '../device/limits'
import { parseStrict } from '../device/strictJson'
import { evidence, mapColumns } from '../import/evidence'
import type { Document, Packed, Source } from './schema'
import { maxMarketRows, packedBytes } from './storage'
import validatePacked from './validatePacked.js'

const encoder=new TextEncoder()
export const container='moneyball-fm-compressed'

function pack(source:Source):Packed['market']{
  const mapped=source.columns.filter(c=>c.field)
  const rows=source.rows.map(({context,performance,financials,...row})=>{
    const cells={...context,...performance,...financials}
    return {...row,raw:mapped.map(c=>cells[c.field!]!.raw)}
  })
  return {...source,rows}
}

function restore(source:Packed['market']):Source{
  const columns=mapColumns(source.columns.map(c=>c.label),source.rowCount)
  const width=columns.filter(c=>c.field).length
  const rows=source.rows.map(({raw,...row})=>{
    if(raw.length!==width)
      throw Error('Invalid compressed row. Choose another copy.')
    let i=0
    return {...row,...evidence(columns,columns.map(c=>c.field?raw[i++]!:''))}
  })
  return {...source,rows}
}

function base64(bytes:Uint8Array){
  const chunks:string[]=[]
  for(let i=0;i<bytes.length;i+=24576)
    chunks.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))))
  return chunks.join('')
}

export async function compress(doc:Document){
  const {integrity,market,history,...rest}=doc
  const packed:Packed={...rest,market:pack(market),...(history?{history:{...history,
    snapshots:history.snapshots.map(s=>({...s,source:pack(s.source)}))}}:{})}
  const raw=encoder.encode(canonicalize(packed))
  if(raw.byteLength>packedBytes)throw Error('Project exceeds 64 MiB of compact data. Keep fewer snapshots in this copy.')
  const stream=new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))
  const zipped=await new Response(stream).arrayBuffer()
  const checksum=await digest(zipped)
  const bytes=encoder.encode(JSON.stringify({format:container,version:1,encoding:'gzip+base64',
    sha256:checksum,data:base64(new Uint8Array(zipped))}))
  if(bytes.length>projectBytes)return null
  return {bytes,checksum,compressed:true}
}

export async function inflate(bytes:Uint8Array<ArrayBuffer>,limit=packedBytes){
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  const decoder=new TextDecoder('utf-8',{fatal:true})
  let total=0
  const chunks:string[]=[]
  for(;;){
    const {value,done}=await reader.read()
    if(done)break
    total+=value.byteLength
    if(total>limit){
      await reader.cancel()
      throw Error('Compressed project expands beyond the safe size limit.')
    }
    chunks.push(decoder.decode(value,{stream:true}))
  }
  chunks.push(decoder.decode())
  return chunks.join('')
}

export async function decompress(value:object){
  if(!('version' in value)||value.version!==1)throw Error('Unsupported compressed project version.')
  if(Object.keys(value).length!==5 || !('encoding' in value)||value.encoding!=='gzip+base64' ||
     !('sha256' in value)||typeof value.sha256!=='string'||!('data' in value)||typeof value.data!=='string')
    throw Error('Invalid compressed project header.')
  let bytes:Uint8Array<ArrayBuffer>
  try{
    const binary=atob(value.data)
    if(btoa(binary)!==value.data)throw Error()
    bytes=new Uint8Array(binary.length)
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
  }catch{throw Error('Invalid compressed project data. Choose another copy.')}
  if(await digest(bytes.buffer)!==value.sha256)throw Error('Checksum mismatch. Choose an unchanged copy.')
  const packed=parseStrict(await inflate(bytes),'project')
  if(!validatePacked(packed))throw Error('Invalid compact project structure.')
  const {market,history,...rest}=packed
  const sources=[market,...(history?.snapshots.map(s=>s.source)??[])]
  if(sources.reduce((n,s)=>n+s.rows.length,0)>maxMarketRows)
    throw Error('Compressed project exceeds the market row limit.')
  const doc:Document={...rest,market:restore(market),...(history?{history:{...history,
    snapshots:history.snapshots.map(s=>({...s,source:restore(s.source)}))}}:{}),
    integrity:{algorithm:'SHA-256',canonicalization:'RFC 8785',digest:value.sha256}}
  return doc
}
