import { shareEvidence } from './sharedCells'
import { encode, decode } from './codec'
import { discover } from '../analysis/discover'
import { filters, terms, toMarket } from './model'
import type { Project } from './schema'

self.onmessage = async ({data}:MessageEvent<{project:Project}|{file:Blob;verify?:true}>)=>{
  try {
    if ('project' in data) {
      const result=await encode(data.project)
      self.postMessage(result,[result.bytes.buffer])
    } else {
      const result=await decode(data.file)
      const p=result.project
      if(p.rules.methodVersion==='0.2') discover(toMarket(p),filters(p),terms(p))
      if(!data.verify && !result.compressed){
        shareEvidence(p.market.rows)
        for(const snapshot of p.history?.snapshots??[])shareEvidence(snapshot.source.rows)
      }
      self.postMessage(data.verify?{checksum:result.checksum,fingerprint:result.fingerprint}:result)
    }
  } catch (error) {
    self.postMessage({error:error instanceof Error ? error.message : 'Project operation failed.'})
  }
}
