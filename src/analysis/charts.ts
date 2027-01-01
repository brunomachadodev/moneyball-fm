import type { discover } from './discover'
import { allShotExpected } from './rates'

type Results=ReturnType<typeof discover>
type Item=Results['inspected'][number]
export type Chart='fee'|'shots'|'goals'
export type Point={item:Item;x:number;y:number}
export const closeFee=40*100000000

// Currency stays in cents. All football axes use hundredths, including goal totals.
function point(item:Item,kind:Chart):Point|null{
  if(kind==='fee') return item.price ? {item,x:item.price.highMinor,y:item.stats.primary.value!}:null
  if(kind==='shots'){
    const x=item.stats.volume.value, y=item.stats.metrics['High-quality chances']
    return x===null || y===null ? null : {item,x,y}
  }
  const expected=allShotExpected(item.row.performance)
  const goals=item.row.performance.goals?.value
  if(expected===null || expected<0n || expected>BigInt(Number.MAX_SAFE_INTEGER)
    || typeof goals!=='number' || !Number.isSafeInteger(goals*100)) return null
  return {item,x:Number(expected),y:goals*100}
}

export function chartData(result:Results,kind:Chart) {
  const points:Point[]=[]
  let missing=0, unavailable=0
  for(const item of result.inspected){
    if(!item.eligible) continue
    const p=point(item,kind)
    if(!p){
      if(kind==='fee' && item.fee==='unavailable') unavailable++
      else missing++
    }else points.push(p)
  }
  return {points,missing,unavailable}
}
