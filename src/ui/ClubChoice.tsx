import {useId,useState} from 'react'

export function ClubChoice({clubs,value,choose}:{clubs:string[];value:string;choose:(club:string)=>void}){
  const id=useId()
  const [query,search]=useState(value)
  if(clubs.length<=100)return <label>Club to exclude<select required value={value} onChange={e=>choose(e.target.value)}>
    <option value="">Select club</option>{clubs.map(c=><option key={c}>{c}</option>)}
  </select></label>
  const matches=clubs.filter(c=>c.toLowerCase().includes(query.trim().toLowerCase()))
  return <label>Club to exclude
    <input required type="search" value={query} list={id} placeholder="Type a club name" onChange={e=>{
      const text=e.target.value
      search(text)
      choose(clubs.includes(text)?text:'')
    }}/>
    <datalist id={id}>{matches.slice(0,30).map(c=><option key={c} value={c}/>)}</datalist>
    <small role="status">{value?'Selected · '+value:matches.length?matches.length+' matches · Select the exact club name':'No match in this file'}</small>
  </label>
}
