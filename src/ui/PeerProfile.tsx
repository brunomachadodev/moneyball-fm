import { useState } from 'react'
import { peerProfile } from '../analysis/profile'
import { rate, type Results } from './Evidence'
import s from './PeerProfile.module.css'

type Item=Results['inspected'][number]
function Value({raw,rank}:{raw:number|null;rank:number|null}){
  return <div className={s.value}>
    <div><span>{raw===null?'Unavailable':rate(raw*100)}</span>
      {rank!==null && <strong><span className={s.sr}>Percentile </span>{rank} / 100</strong>}
    </div>
    {rank!==null && <div className={s.track} aria-hidden="true"><i style={{width:rank+'%'}}/></div>}
  </div>
}

type Props={
  result:Results;a:Item;b:Item;left:string;right:string
}

export function PeerProfile(props:Props){
  const [open,setOpen]=useState(false)
  return <details className={s.profile} onToggle={e=>setOpen(e.currentTarget.open)}>
    <summary>Compare market percentiles</summary>
    {open && <ProfileRows {...props}/>}
  </details>
}

export function ProfileRows({result,a,b,left,right}:Props){
  if(result.divisions.length && a.division!==b.division)return <p>Different division groups · {a.division||'Unknown'} and {b.division||'Unknown'}. Choose two players from one group for shared percentiles.</p>
  return <div className={s.body}>
      {result.divisions.length>0 && <p>Division group · {a.division||'Unknown'}</p>}
      <p>Bars show percentiles among eligible strikers. Ties share a rank. A higher percentile means more of that measure, without predicting future performance.</p>
      {(!a.eligible || !b.eligible) && <p>Outside the eligible group · {[!a.eligible && left,!b.eligible && right].filter(Boolean).join(', ')}. Only eligible players receive ranks.</p>}
      <div className={s.head}><span>Measure</span><b>{left}</b><b>{right}</b></div>
      {peerProfile(result,a,b).map(row=><section key={row.label} aria-label={row.label} className={s.row}>
        <div>{row.label}<small>{row.count} usable {row.count===1?'player':'players'}{row.count<20?' · Need 20 for percentiles':''}</small></div>
        <div><span className={s.identity}>{left}</span><Value {...row.left}/></div>
        <div><span className={s.identity}>{right}</span><Value {...row.right}/></div>
      </section>)}
      <p>The budget leaves the peer group unchanged. Shot measures may include penalties.</p>
  </div>
}
