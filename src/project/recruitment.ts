import type { Project } from './schema'
import { applyNote } from './model'

export type Review=Project['reviews'][number]
export type Quote=Project['quotes'][number]
export type Input={amount:string;date:string;source:string;period:''|'year'|'week';clear:boolean}
export const blank:Input={amount:'',date:'',source:'',period:'',clear:false}
export type Draft={playerId:string;text:string;decision:Review['decision'];askingPrice?:Input;wageRequest?:Input}

function cents(value:string){
  const [whole,part='']=value.trim().split('.')
  const n=Number(whole+part.padEnd(2,'0'))
  return /^\d+(\.\d{1,2})?$/.test(value.trim()) && Number.isSafeInteger(n)?n:null
}
function validate(input:Input|undefined,wage:boolean){
  if(!input||input.clear||!(input.amount||input.date||input.source||input.period))return
  const n=cents(input.amount)
  if(n===null||!Number.isSafeInteger(n*(input.period==='week'?52:1)))return 'Enter a nonnegative EUR amount with up to two decimals within the supported range.'
  if(wage&&!input.period)return 'Choose a wage period.'
  if(!input.source.trim())return 'Enter a source.'
  const date=new Date(input.date)
  if(!/^\d{4}-\d\d-\d\d$/.test(input.date)||!Number.isFinite(+date)||date.toISOString().slice(0,10)!==input.date)return 'Enter a valid in-game date.'
}
export function problemWith(d:Draft){
  if([d.text,d.askingPrice?.source,d.wageRequest?.source].some(v=>v&&/[\uD800-\uDFFF]/u.test(v)))return 'Remove invalid Unicode before applying.'
  const price=validate(d.askingPrice,false),wage=validate(d.wageRequest,true)
  return price?'Asking price · '+price:wage?'Requested wage · '+wage:undefined
}

export function commitReview(p:Project,d:Draft):Project{
  if(problemWith(d))throw Error('Invalid review')
  const next=applyNote(p,d.playerId,d.text)
  const quotes=[...next.quotes]
  function record(kind:Quote['kind'],previous:string|null){
    const value=d[kind]
    if(value?.clear)return null
    if(!value?.amount)return previous
    const n=cents(value.amount)!
    const id=crypto.randomUUID()
    quotes.push({id,kind,playerId:d.playerId,source:value.source.trim(),gameDate:value.date,recordedAt:new Date().toISOString(),
      amount:{currency:'EUR',lowMinor:n,highMinor:n,period:kind==='askingPrice'?'once':value.period||'year'}})
    return id
  }
  const reviews=next.reviews.map(r=>r.playerId===d.playerId?{...r,decision:d.decision,
    activeAskingPriceId:record('askingPrice',r.activeAskingPriceId),activeWageRequestId:record('wageRequest',r.activeWageRequestId)}:r)
  return {...next,reviews,quotes}
}
export function activeTerms(p:Project,id:string){
  const r=p.reviews.find(v=>v.playerId===id)
  const price=p.quotes.find(v=>v.id===r?.activeAskingPriceId)
  const wage=p.quotes.find(v=>v.id===r?.activeWageRequestId)
  return {price,wage,fee:price?.amount.lowMinor,annual:wage?wage.amount.lowMinor*(wage.amount.period==='week'?52:1):undefined}
}
export function outstanding(r?:Review){
  return [!r?.activeAskingPriceId&&'asking price',!r?.activeWageRequestId&&'requested wage'].filter(Boolean).join(' and ')
}
export function euros(cents:number){
  const digits=String(cents).padStart(3,'0')
  return '€'+Number(digits.slice(0,-2)).toLocaleString('en-US')+(digits.endsWith('00')?'':'.'+digits.slice(-2))
}
export const quoteText=(q:Quote)=>euros(q.amount.lowMinor)+(q.amount.period==='once'?'':' / '+q.amount.period)+' · '+q.gameDate+' · '+q.source
