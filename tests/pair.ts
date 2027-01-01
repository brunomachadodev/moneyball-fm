import { createHash } from 'node:crypto'

export function fixture(squad=false){
  const id='00000000-0000-4000-8000-000000000001'
  const headers=squad?['Player','Club','Position','Minutes','NP-xG','NP-xG/90','Gls','Shots','xG/shot','xA','Age']:
    ['Player','Club','Position','Division','Minutes','NP-xG','Transfer Value','Shots','xG/shot','xA','Goals','NP-xG/90','Age']
  const columnIds=squad?['portrait-name','club','position','stats-minutes','non-penalty-expected-goals',
    'non-penalty-expected-goals-per90','goals','chalkboard-stats-shots','chalkboard-stats-expected-goals-per-shot','expected-assists','age']:
    ['portrait-name','club','position','club-division','stats-minutes','non-penalty-expected-goals','transfer-value',
      'chalkboard-stats-shots','chalkboard-stats-expected-goals-per-shot','expected-assists','goals','non-penalty-expected-goals-per90','age']
  const row=squad?['Example','Club','ST (C)','900','5','0.50','4','40','0.13','3','22']:
    ['Example','Club','ST (C)','League','900','5','€1M','40','0.13','3','4','0.50','22']
  const csv='\uFEFF'+[headers,row].map(r=>r.map(v=>'"'+v+'"').join(',')+'\r\n').join('')
  const receipt={version:1,id,capturedUtc:'2027-01-01T12:00:00.1234567+00:00',producer:'toolkit-replay/1',
    synthetic:true,profile:squad?'squad':'market',revision:1,kind:squad?'squad':'market',skin:'native',
    screen:squad?'FirstTeam':'PlayerDatabase',collection:squad?'FirstTeamSquadAndYouthTeamSquadCollection':'PlayerSearchResultsViewCollection',
    language:'en',currency:'unknown',payPeriod:'unknown',fmBuild:'unknown',skinBuild:'unknown',
    headers,columnIds,byteLength:Buffer.byteLength(csv),sha256:createHash('sha256').update(csv).digest('hex'),
    coverage:{scope:'full',found:1,displayed:1,selected:0,paged:false,capped:false,firstIndex:0,lastIndex:0,unique:1,
      written:1,missing:0,unsettled:0,anomalies:0,hiddenRequired:0,stable:true,scans:2,end:'complete'}}
  return {id,csv,receipt}
}
