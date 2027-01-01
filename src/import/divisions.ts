import type { Row } from './reader'

// The export supplies club location, not a persistent competition ID.
// Disambiguate repeated labels without changing the original evidence.
export function divisionIndex(rows:Row[]){
  const labels=new Map<string,Set<string>>()
  for(const {context:c} of rows){
    const label=String(c.division?.value??'')
    if(!label)continue
    const places=labels.get(label)??new Set<string>()
    places.add(String(c.basedIn?.value??''))
    labels.set(label,places)
  }
  const names=new Set(labels.keys())
  const split=new Map<string,Map<string,string>>()
  for(const [label,places] of labels){
    if(places.size<2)continue
    const parts=new Map<string,string>()
    for(const place of places){
      let key=label+' · '+(place||'Location unknown')
      while(names.has(key))key+=' *'
      parts.set(place,key)
      names.add(key)
    }
    split.set(label,parts)
  }
  const keys=rows.map(({context:c})=>{
    const label=String(c.division?.value??'')
    return split.get(label)?.get(String(c.basedIn?.value??''))??label
  })
  return {keys,names:[...new Set(keys.filter(Boolean))].sort(),labels:labels.size}
}
