import { squadPreview } from './quality'
import { readCsv } from './reader'
import { evidence } from './evidence'

let source:Awaited<ReturnType<typeof readCsv>>|undefined
self.onmessage=async({data}:MessageEvent<File|number|number[]>)=>{
  try {
    if(data instanceof File){
      source=await readCsv(data,true)
      self.postMessage(squadPreview(source.columns,source.records,source.sourceDigest))
    } else if(source){
      const {columns,sourceDigest,records}=source
      const sample=(recordNumber:number)=>({columns,sourceDigest,rowCount:records.length,recordNumber,
        ...evidence(columns,records[recordNumber-1]!)})
      self.postMessage(Array.isArray(data)?data.map(sample):sample(data))
    }
  } catch(error){
    self.postMessage({error:error instanceof Error?error.message:'Could not read squad data.'})
  }
}
