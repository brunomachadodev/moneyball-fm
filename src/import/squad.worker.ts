import { squadPreview } from './quality'
import { readCsv } from './reader'
import { evidence } from './evidence'

let source:Awaited<ReturnType<typeof readCsv>>|undefined
self.onmessage=async({data}:MessageEvent<File|number>)=>{
  try {
    if(data instanceof File){
      source=await readCsv(data,true)
      self.postMessage(squadPreview(source.columns,source.records,source.sourceDigest))
    } else if(source){
      const {columns,sourceDigest,records}=source
      self.postMessage({columns,sourceDigest,rowCount:records.length,recordNumber:data,
        ...evidence(columns,records[data-1]!)})
    }
  } catch(error){
    self.postMessage({error:error instanceof Error?error.message:'Could not read squad data.'})
  }
}
