import type { Source } from './schema'

// Worker-owned rows only. Call after validation, before structured cloning.
// A field within a single source has fixed mapping, units and position.
export function shareEvidence(rows:Source['rows']){
  if(rows.length<500)return
  const fields=new Map<string,Map<string,Source['rows'][number]['context'][string]>>()
  for(const row of rows){
    for(const group of [row.context,row.performance,row.financials]){
      for(const field of Object.keys(group)){
        const cell=group[field]!
        let values=fields.get(field)
        if(!values){values=new Map();fields.set(field,values)}
        const prior=values.get(cell.raw)
        if(prior)group[field]=prior
        else values.set(cell.raw,cell)
      }
    }
  }
}
