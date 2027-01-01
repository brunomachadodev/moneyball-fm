import { currentAnnualPay } from '../analysis/costs'
import type { Project } from '../project/schema'
import { name, price, rate, type Results } from './Evidence'
import s from './App.module.css'

export type Settings=Project['workspace']['explorer']
export type Item=Results['inspected'][number]
type Field={label:string; value:(i:Item,e:Settings)=>string|number|null; display?:(i:Item)=>string}
const metric=(label:string,value:(i:Item)=>number|null):Field=>({
  label,value,display:i=>{const n=value(i);return rate(n===null?null:n*100)}
})
const fields:Record<string,Field>={
  player:{label:'Player',value:name},
  age:{label:'Age',value:i=>Number(i.row.context.ageYears?.value??NaN)||null},
  minutes:{label:'Minutes',value:i=>i.row.performance.minutes?.value==null?null:i.stats.minutes},
  rate:metric('Expected goals / 90 excluding penalties',i=>i.stats.primary.value),
  shots:metric('Shots / 90',i=>i.stats.volume.value),
  quality:metric('Expected goals / shot',i=>i.stats.metrics['High-quality chances']),
  assists:metric('Expected assists / 90',i=>i.stats.creation.value),
  transferValue:{label:'Transfer value',value:(i,e)=>i.price?.[e.sortEndpoint==='lower'?'lowMinor':'highMinor']??null,display:i=>price(i,true)},
  wage:{label:'Incoming / year',value:i=>i.wage.range?.highMinor??null,display:i=>{
    const r=i.wage.range
    return r?'€'+r.lowMinor/100+(r.lowMinor===r.highMinor?'':' – €'+r.highMinor/100)+' · '+i.wage.basis:'Unknown'
  }},
}
const presets={
  compact:['age','minutes','rate','transferValue'],
  shooting:['minutes','rate','shots','quality','assists'],
  financials:['minutes','rate','transferValue','wage']
}

const fold=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
export function matching(r:Results,e:Settings){
  const query=fold(e.search.trim())
  const rows=e.rowScope==='results'?r.visible:e.rowScope==='eligible'?r.inspected.filter(i=>i.eligible):r.inspected
  return rows.filter(i=>!query || fold([name(i),i.row.context.club?.raw,i.row.context.division?.raw,i.row.context.basedIn?.raw].join(' ')).includes(query))
}
export function sortLabel(e:Settings){
  if(!Object.hasOwn(fields,e.sortField))return 'Source order'
  const up=e.sortDirection==='ascending'
  if(e.sortField==='player')return up?'Name · A to Z':'Name · Z to A'
  const label=e.sortField==='transferValue'?(e.sortEndpoint==='lower'?'Lowest estimate':'Highest estimate'):fields[e.sortField]!.label
  return label+(up?' · low to high':' · high to low')
}
export function sorted(rows:Item[],e:Settings){
  if(!Object.hasOwn(fields,e.sortField)) return [...rows].sort((a,b)=>a.row.recordNumber-b.row.recordNumber)
  const field=fields[e.sortField]!
  const direction=e.sortDirection==='ascending'?1:-1
  return [...rows].sort((a,b)=>{
    const x=field.value(a,e),y=field.value(b,e)
    const diff=x===null||y===null?Number(x===null)-Number(y===null):
      direction*(typeof x==='string'?x.localeCompare(String(y),'en'):x-Number(y))
    return diff || a.row.recordNumber-b.row.recordNumber
  })
}
export function ExplorerTable({rows,e,identity,hasWages,slots,sort,inspect,toggle,bookmarks}:{
  rows:Item[];e:Settings;identity:(i:Item)=>string;hasWages:boolean;slots:(string|null)[];sort:(field:string)=>void
  inspect:(i:Item)=>void;toggle:(i:Item)=>void;bookmarks:Set<string>
}){
  const columns=['player',...presets[e.preset].filter(k=>k!=='wage'||hasWages)]
  return <div className={s.sheet} role="region" aria-label="Player results" tabIndex={0}>
    <table aria-label="Market explorer"><thead><tr>
      <th>Pair</th>
      {columns.map(k=><th key={k} aria-sort={e.sortField===k?e.sortDirection:undefined}>
        <button aria-describedby={['rate','quality','shots','assists','transferValue'].includes(k)?'units':undefined} onClick={()=>sort(k)}>{k==='rate'?<>Expected goals / 90<small>excluding penalties</small></>:fields[k]!.label}
          <span aria-hidden="true">{e.sortField!==k?' ↕':e.sortDirection==='ascending'?' ↑':' ↓'}</span>
        </button>
      </th>)}
      {e.preset==='financials' && <th>Current annual pay</th>}
      <th>Status</th>
    </tr></thead>
    <tbody>{rows.map(i=>{
      const id=i.row.resolution==='representative'?i.row.playerId:null
      const slot=id?slots.indexOf(id):-1
      const label=name(i)
      return <tr key={i.row.id} data-selected={slot>=0}>
        <td>{id && <button aria-label={'Select '+identity(i)} aria-pressed={slot>=0}
          onClick={()=>toggle(i)}>{slot>=0?slot+1:'+'}</button>}</td>
        <td><button aria-label={identity(i)} data-row={i.row.id} className={s.link} onClick={()=>inspect(i)}>{label}</button>
          <small>{i.row.context.club?.raw||'Unknown club'}{id&&bookmarks.has(id)?' · Bookmarked':''}</small>
          <small>{[i.row.context.division?.value,i.row.context.basedIn?.value].filter(Boolean).join(' · ')}</small>
        </td>
        {columns.slice(1).map(k=>{
          const field=fields[k]!
          return <td key={k} data-sorted={e.sortField===k}>{field.display?.(i)??field.value(i,e)??'—'}</td>
        })}
        {e.preset==='financials' && <td>{currentAnnualPay(i.row.financials.currentWage)}</td>}
        <td><span className={s.badge} data-fee={i.reason?'other':i.fee}>{i.reason??(i.short?'Short sample':i.fee==='fit'?'Range fits':i.fee==='overlap'?'Check price':'Lead')}
        </span></td>
      </tr>
    })}</tbody></table>
  </div>
}
