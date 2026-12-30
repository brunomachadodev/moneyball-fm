import { readCsv } from './reader'
import { evidence } from './evidence'

let source:Awaited<ReturnType<typeof readCsv>>|undefined
self.onmessage=async({data}:MessageEvent<File|number>)=>{
  try {
    if(data instanceof File){
      source=await readCsv(data,true)
      const {columns,records}=source
      const at=(field:string)=>columns.findIndex(c=>c.field===field)
      const name=at('displayName'),club=at('club'),position=at('positionText')
      if(name<0) throw Error('Missing Player column. Choose the First Team view.')
      self.postMessage({choices:records.map((r,k)=>[k+1,r[name],r[club],r[position]].filter(Boolean).join(' · '))})
    } else if(source){
      const {columns,sourceDigest,records}=source
      self.postMessage({columns,sourceDigest,rowCount:records.length,recordNumber:data,
        ...evidence(columns,records[data-1]!)})
    }
  } catch(error){
    self.postMessage({error:error instanceof Error?error.message:'Could not read squad data.'})
  }
}
