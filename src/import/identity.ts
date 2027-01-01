type IdentityRow={
  context:Record<string,{value:unknown}|undefined>
  resolution:'unresolved'|'representative'|'duplicate'
  playerId:string|null
}

const fold=(s:string)=>s.trim().normalize('NFC').toLowerCase().replace(/\s+/g,' ')

// A missing club is no evidence of a shared identity. Never revisit a
// representative or duplicate explicitly chosen in an older project.
export function identityGroups(rows:IdentityRow[]){
  const groups=new Map<string,number[]>()
  const independent:number[]=[]
  rows.forEach(({context,resolution},i)=>{
    const name=context.displayName?.value, club=context.club?.value
    if(resolution!=='unresolved'||typeof name!=='string'||!fold(name))return
    if(typeof club!=='string'||!fold(club)){independent.push(i);return}
    const key=JSON.stringify([fold(name),fold(club)])
    const group=groups.get(key)??[]
    group.push(i)
    groups.set(key,group)
  })
  const conflicts:number[][]=[]
  for(const group of groups.values()){
    if(group.length===1)independent.push(group[0]!)
    else conflicts.push(group)
  }
  return {independent,conflicts}
}

export function separateIndependent<T extends IdentityRow>(rows:T[]){
  const {independent,conflicts}=identityGroups(rows)
  const resolved=rows.slice()
  const players=independent.map(i=>{
    const id=crypto.randomUUID()
    resolved[i]={...rows[i]!,playerId:id,resolution:'representative'}
    return {id,externalNamespace:null,externalId:null}
  })
  return {rows:resolved,players,conflicts}
}
