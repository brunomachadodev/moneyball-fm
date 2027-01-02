import type { Source } from './schema'

export function compactRow({context,performance,financials,...row}:Source['rows'][number],fields:string[]){
  return {...row,raw:fields.map(key=>(context[key]??performance[key]??financials[key])!.raw)}
}
