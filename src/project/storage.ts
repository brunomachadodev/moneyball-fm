import { projectBytes } from '../device/limits'
import type { Project } from './schema'

export const maxMarketRows=40000
export const packedBytes=projectBytes

export function marketRows(p:Project){
  return p.market.rows.length+(p.history?.snapshots.reduce((n,s)=>n+s.source.rows.length,0)??0)
}

export function compressed(p:Project){
  const rows=marketRows(p)
  // Very narrow legacy files above the new archive ceiling retain their plain path.
  return rows>=1000 && rows<=maxMarketRows
}
