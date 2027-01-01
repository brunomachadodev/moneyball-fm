import { ClubChoice } from './ClubChoice'
import { checkCount, CountCheck, ScoringChecks } from './ImportChecks'
import type { Controller } from './useProject'
import { ReviewPage } from './Projects'
import { Analysis } from './Analysis'
import { useMemo, useState } from 'react'
import { cells, ownership, summarize, type Market, type Settings, type Summary } from '../import/market'
import type { Row } from '../import/reader'
import s from './App.module.css'

function Stats({ meta,verified=false }: { meta: Summary;verified?:boolean }) {
  return <>
    <p className={s.meta}>{meta.rowCount} rows · {meta.divisions.length>1?meta.divisionLabels+(meta.divisionLabels===1?' division':' divisions'):meta.divisions[0]||'Unknown division'} · {meta.clubs.length} clubs{meta.locations>1 && ' · '+meta.locations+' locations'} · {meta.columns.length} columns</p>
    {meta.divisions.length>1 && <p>Explore all divisions in one project. {meta.divisions.length!==meta.divisionLabels && 'Shared division names are split by club location into '+meta.divisions.length+' groups.'}</p>}
    {meta.missingDivision>0 && <p>{meta.missingDivision} rows without a division remain available in All imported.</p>}
    <ScoringChecks checks={meta.checks} rows={meta.rowCount} verified={verified}/>
    {meta.clubs.length===1 && <p className={s.warning}>Only one club appears. Check whether you exported First Team instead of Player Search.</p>}
    <details className={s.importNotes}>
    <summary>Column and identity checks · {meta.unresolved} unresolved identities · {meta.invalid} rows with invalid values</summary>
    <p>{meta.validMinutes} with positive minutes. Invalid values stay unavailable. Review the source columns for details.</p>
    <p>English view · EUR valuations · annual EUR pay only. Other units stay unusable.</p>
    {meta.optionalMissing.length > 0 && <p>Optional fields missing — {meta.optionalMissing.join(', ')}</p>}
    </details>
  </>
}

function Records({ rows, market }: { rows: Row[]; market?: Market }) {
  return <><p className={s.scrollHint}>Scroll sideways for more columns.</p><div className={s.scroll} role="region" aria-label="Player records" tabIndex={0}>
    <table><thead><tr><th>Row</th><th>Player</th><th>Club</th><th>Minutes</th><th>Expected goals<br/>excluding penalties</th>{market && <th>Identity / club</th>}</tr></thead>
      <tbody>{rows.map(r => <tr key={r.id}>
        <td>{r.recordNumber}</td><td>{r.context.displayName?.raw || 'Unknown'}</td>
        <td>{r.context.club?.raw || 'Unknown'}</td><td>{r.performance.minutes?.raw || 'Unknown'}</td>
        <td>{r.performance.nonPenaltyExpectedGoals?.raw || (r.performance.nonPenaltyExpectedGoalsPer90?.raw ? r.performance.nonPenaltyExpectedGoalsPer90.raw + ' per 90' : 'Unknown')}</td>
        {market && <td>{ownership(r, market)}</td>}
      </tr>)}</tbody>
    </table>
  </div></>
}

function Inspect({ meta, rows }: { meta: Summary; rows: Row[] }) {
  const [index, setIndex] = useState(0)
  const row = rows[index]!
  const values = cells(row)
  return <details>
    <summary>Inspect source columns and values</summary>
    <p>Original CSV · SHA-256 <code>{meta.sourceDigest}</code></p>
    <label>Source record <select value={index} onChange={e => setIndex(Number(e.target.value))}>
      {rows.map((r,i) => <option key={r.id} value={i}>{r.recordNumber} · {r.context.displayName?.raw}</option>)}
    </select></label>
    <ol>{meta.columns.map(c => {
      const cell = values.find(v => v.columnPosition === c.position)
      return <li key={c.position}><strong>{c.label}</strong> · {cell ? (cell.raw || '(blank)') : 'Ignored'}
        {cell?.reason && ' · ' + cell.reason}</li>
    })}</ol>
  </details>
}

export function Review({ meta, active, accept }: { meta: Summary & {practice?:boolean}; active?: Market; accept: (settings: Settings) => void }) {
  const [expected, setExpected] = useState('')
  const [partial, setPartial] = useState(false)
  const [club, setClub] = useState('')
  const [check, setCheck] = useState<Settings['ownClubCheck']>(meta.practice?'preExcluded':'unconfirmed')
  const [period, setPeriod] = useState('')
  const [competitions, setCompetitions] = useState('')
  const [verified, setVerified] = useState(false)
  const {count,badCount,mismatch}=checkCount(expected,meta.rowCount)
  const same = active?.sourceDigest === meta.sourceDigest
  if(meta.practice)return <>
    <p className={s.eyebrow}>Practice · 24 fictional strikers</p>
    <h1>Review market import</h1>
    <section className={s.panel}>
      <h2>Start with a sample league</h2>
      <p>Your club is already excluded. Import the sample to find six leads, then try a transfer budget.</p>
      <button className={s.primary} onClick={()=>accept({ownClubCheck:'preExcluded',ownClub:'',period:'Practice season',competitions:'Practice League',rateVerified:false,expectedCount:24,partialAccepted:false})}>Import market</button>
    </section>
    <h2>First three records</h2>
    <Records rows={meta.samples}/>
  </>
  return <>
    <h1>Review market import</h1>
    <Stats meta={meta} verified={verified}/>
    {meta.conflicts.length > 0 && <p className={s.warning}>{meta.conflicts.length} groups share a name and club. You can review them later. Other players are ready.</p>}
    <div className={s.importGrid}>
    <section className={s.panel}>
      <h2>Player Search · first records</h2>
      <Records rows={meta.samples}/>
      <Inspect meta={meta} rows={[...meta.samples,...meta.flagged]}/>
    </section>
    <form onSubmit={event => {
      event.preventDefault()
      if(badCount || mismatch && !partial || check==='identified' && !club)return
      accept({ ownClubCheck: check, ownClub: club, period, competitions, rateVerified: verified,
        expectedCount: count, partialAccepted: mismatch && partial })
    }}>
      <h2>Review scope</h2>
      <p>Exclude your club to rank players. Confirm match coverage after import.</p>
      <div className={s.grid}>
        <label className={s.fullField}>Your club
          <select value={check} onChange={e => setCheck(e.target.value as Settings['ownClubCheck'])}>
            <option value="unconfirmed">Unconfirmed · inspect only</option>
            <option value="identified">Exclude a club in this file</option>
            <option value="preExcluded">My club is absent from this export</option>
          </select>
        </label>
        {check === 'identified' && <div className={s.fullField}><ClubChoice clubs={meta.clubs} value={club} choose={setClub}/></div>}
        <label className={s.fullField}>Expected rows in FM (optional)
          <input type="text" inputMode="numeric" value={expected} onChange={e => { setExpected(e.target.value); setPartial(false) }}/>
        </label>
        <div className={s.fullField}><CountCheck actual={meta.rowCount} expected={expected}/></div>
        <label>Period {meta.rateOnly ? '(required)' : '(optional)'}<input placeholder="Unconfirmed" value={period} required={meta.rateOnly} onChange={e => { setPeriod(e.target.value); setVerified(false) }}/></label>
        <label>Competitions (optional)<input placeholder="Unconfirmed" value={competitions} onChange={e => setCompetitions(e.target.value)}/></label>
      </div>
      {check==='unconfirmed' && <p className={s.warning}>Inspect only · Select an exclusion option above to enable rankings.</p>}
      {meta.rateOnly && <label><input type="checkbox" required checked={verified} onChange={e => setVerified(e.target.checked)}/> I verified expected goals exclude penalties and are per 90 minutes for this period.</label>}
      {mismatch && !badCount && <label className={s.warning}><input type="checkbox" required checked={partial} onChange={e => setPartial(e.target.checked)}/> FM count differs. Use only these {meta.rowCount} rows. Rankings will reflect this sample.</label>}
      {active && <p className={s.warning}>{same ? 'This is the same file. Cancel to resume or start separately.' : 'Replacing the market discards the current session.'}</p>}
      <button className={s.primary} disabled={check==='identified' && !club || badCount || mismatch && !partial || meta.rateOnly && (!verified || !period.trim())}>
        {same ? 'Start separately' : active ? 'Replace market' : 'Import market'}
      </button>
    </form>
    </div>
  </>
}

// Keep the table and the source selector on the same bounded slice.
const pageSize=100
function SourceRecords({market,meta}:{market:Market;meta:Summary}) {
  const [page,setPage]=useState(0)
  const start=page*pageSize
  const rows=market.rows.slice(start,start+pageSize)
  return <>
    {market.rowCount>pageSize && <div className={s.actions}>
      <label>Source page <select value={page} onChange={e=>setPage(Number(e.target.value))}>
        {Array.from({length:Math.ceil(market.rowCount/pageSize)},(_,i)=>
          <option key={i} value={i}>{i+1}</option>)}
      </select></label>
      <span role="status">Records {start+1}–{start+rows.length} of {market.rowCount}</span>
    </div>}
    <Inspect key={"inspect-"+start} meta={meta} rows={rows}/>
    <Records key={start} rows={rows} market={market}/>
  </>
}

export function Workspace({c}:{c:Controller}) {
  const market=c.market!
  const [sources,show]=useState(false)
  const resolve=c.resolve
  const meta=useMemo(()=>summarize(market),[market])
  return <>
    <Analysis c={c} {...c.controls!} market={market} divisions={meta.divisions}/>
    {market.conflicts.length>0 && <details className={s.sources}>
      <summary>Review possible duplicates · {market.conflicts.length} groups with the same name and club</summary>
      <p>Review one group at a time. Unresolved rows stay outside rankings.</p>
    {market.conflicts.slice(0,1).map(group => <section key={group[0]} className={s.panel}>
      <h2>Same name and club · review identity</h2>
      <p>These records stay unresolved until you choose separate players or one representative. Other rows remain as duplicates.</p>
      <Records rows={group.map(i => market.rows[i]!)}/>
      <button className={s.primary} onClick={() => resolve(group, 'separate')}>Separate players</button>
      {group.map(i => <button className={s.secondary} key={i} onClick={() => resolve(group, i)}>Use row {i+1}</button>)}
    </section>)}
    </details>}
    <details className={s.sources} onToggle={e=>show(e.currentTarget.open)}>
      <summary>Source records</summary>
      {sources && market.rowCount<=500 && <ReviewPage c={c}/>}
      <Stats meta={meta}/>
      {sources && <SourceRecords market={market} meta={meta}/>}
    </details>
  </>
}
