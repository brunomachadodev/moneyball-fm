import { test, expect } from 'vitest'
import { readCsv, readMarket } from '../../src/import/reader'
import { squadPreview } from '../../src/import/quality'
import { summarize } from '../../src/import/market'

async function team(text:string){
  const {columns,records,sourceDigest}=await readCsv(new Blob([text]),true)
  return squadPreview(columns,records,sourceDigest)
}

test('scoring checks partition records before eligibility and honor rate verification',async()=>{
  const samples=['900,0,0','0,0,0',',,','900,,','900,5,0.90','900,bad,','900,,0.50','bad,4,','900,,']
  const market=await readMarket(new Blob([['Player,Club,Division,Position,Minutes,NP-xG,NP-xG/90',
    ...samples.map((r,i)=>'Player '+i+',North,League,ST (C),'+r)].join('\n')]))
  const {checks}=summarize(market)
  expect(checks).toEqual({usable:1,zero:1,minutesMissing:2,missing:2,conflicts:1,invalid:1,rateOnly:1,examples:[3,4,5,6,8]})
  expect(summarize({...market,scope:{period:'Spring',rateVerified:true}}).checks).toEqual({...checks,usable:2,rateOnly:0})
})

test('squad file checks distinguish absent columns from blank cells and all-shot rates',async()=>{
  const wrong='Player,Gls,xG/90\nCaptain,5,0.40'
  expect((await team(wrong)).missing).toEqual(['Minutes','Non Penalty Expected Goals (NP-xG or NP-xG/90)'])
  await expect(readMarket(new Blob([wrong]))).rejects.toThrow(/First Team/)
  expect(await team('Player,Minutes,NP-xG\nCaptain,900,')).toMatchObject({missing:[],checks:{missing:1}})
  await expect(team('Player,Gls\n-,5')).rejects.toThrow(/No named players/)
  await expect(team('Position,Gls\nST (C),5')).rejects.toThrow(/Missing Player/)
})

test.each([['Player;Club\nA;B','comma-separated'],['<table></table>','HTML'],['Player\0,Club\nA,B','null character']])('rejects incorrect CSV format %s',async(text,error)=>{
  await expect(team(text)).rejects.toThrow(error)
})
