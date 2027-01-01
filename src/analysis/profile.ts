import type { discover } from './discover'

type Results=ReturnType<typeof discover>
type Item=Results['inspected'][number]
type Measure={ label:string; read:(item:Item)=>number|null }

const measures:Measure[]=[
  {label:'Expected goals per 90 excluding penalties',read:i=>i.stats.primary.value},
  {label:'Shots per 90',read:i=>i.stats.volume.value},
  {label:'Expected goals per shot',read:i=>i.stats.metrics['High-quality chances']},
  {label:'Expected assists per 90',read:i=>i.stats.creation.value},
]

// The midpoint of tied ascending ranks. The sample includes the player.
function percentile(values:number[],value:number|null) {
  if(value===null || values.length<20) return null
  let below=0, equal=0
  for(const point of values){
    if(point<value) below++
    if(point===value) equal++
  }
  return equal ? Math.round(50*(2*below+equal-1)/(values.length-1)) : null
}

export function peerProfile(result:Results,left:Item,right:Item){
  const peers=result.inspected.filter(i=>i.eligible && (!result.divisions.length || (left.division===right.division && i.division===left.division)))
  return measures.map(({label,read})=>{
    const sample=peers.map(read).filter(v=>v!==null)
    function assess(item:Item){
      const raw=read(item)
      const rank=item.eligible ? percentile(sample,raw) : null
      return {raw,rank}
    }
    return {label,count:sample.length,left:assess(left),right:assess(right)}
  })
}
