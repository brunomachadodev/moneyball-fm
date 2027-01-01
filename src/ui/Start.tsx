import { useState, type RefObject } from 'react'
import s from './App.module.css'

export const sampleName='Practice market'
export function sampleFile(){
  const clubs=['Redwood','West Bay','Meadow Park','Southgate','Old Port','Northbridge']
  const first=['Leo','Rui','Jules','Abel','Davi','Emil']
  const last=['Costa','Silva','Meyer','Ramos']
  const rows=Array.from({length:24},(_,i)=>{
    const x=20+(i*7)%41
    // 1,800 minutes = twenty 90s. This fictional sample has no penalties.
    const expected=x/5, shots=32+(i*13)%47, goals=Math.round(expected)+i%5-2
    const price=1+(i*23)%26
    return [first[i%6]+' '+last[Math.floor(i/6)],clubs[(i+Math.floor(i/6))%6],
      'Practice League','ST (C)',20+i%14,1800,(x/5).toFixed(2),(x/100).toFixed(2),
      '€'+price+'M - €'+(price+5)+'M',shots,goals,
      (expected/shots).toFixed(2),(goals-expected).toFixed(2),((i*11%25)/5).toFixed(2),i%4].join(',')
  })
  const heading='Player,Club,Division,Position,Age,Minutes,NP-xG,NP-xG/90,Transfer Value,Shots,Goals,xG/shot,xG-OP,xA,Free Kick Shots'
  return new File([[heading,...rows].join('\n')],'practice.csv',{type:'text/csv'})
}

type Props={
  choose:RefObject<HTMLButtonElement|null>
  busy:boolean
  csv:()=>void
  open:()=>void
  edit:()=>void
  pair:()=>void
  practice:()=>void
  drop:(files:FileList)=>void
}
export function Start({choose,busy,csv,open,edit,pair,practice,drop}:Props){
  const [over,highlight]=useState(false)
  return <div className={s.start}>
    <p className={s.eyebrow}>Striker recruitment</p>
    <h1>Scout the market</h1>
    <p className={s.intro}>Find strikers who get good chances within your transfer budget.</p>
    <section className={s.launch} aria-label="Start or resume" data-over={over}
      onDragOver={e=>{e.preventDefault();highlight(true)}}
      onDragLeave={e=>{if(!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)))highlight(false)}}
      onDrop={e=>{e.preventDefault();highlight(false);if(!busy)drop(e.dataTransfer.files)}}>
      <div className={s.launchGrid}>
        <div>
          <svg aria-hidden="true" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="3"/><path d="M3 12h26M12 12v15M3 19h26"/></svg>
          <h2>New market</h2>
          <p>Import your Player Search export from Football Manager 27.</p>
          <button ref={choose} disabled={busy} className={s.primary} onClick={csv}>Choose CSV</button>
          <button className={s.link} disabled={busy} id="practice" onClick={practice}>Try a practice market</button>
        </div>
        <div>
          <svg aria-hidden="true" viewBox="0 0 32 32"><path d="M3 25V7a2 2 0 0 1 2-2h8l4 4h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 14h26"/></svg>
          <h2>Resume scouting</h2>
          <p>Restore your filters, shortlist and notes from a Moneyball JSON file.</p>
          <button className={s.openCopy} disabled={busy} onClick={open} aria-keyshortcuts="Control+O">Open a project copy</button>
          {typeof window.showOpenFilePicker==='function' && typeof window.showSaveFilePicker==='function'
            ? <button className={s.link} disabled={busy} onClick={edit} aria-description="Save updates the selected file">Open for editing</button>
            : <small>Save downloads a new copy.</small>}
        </div>
      </div>
      <p className={s.dropHint}>Drop one CSV or project JSON here · <button className={s.link} disabled={busy} onClick={pair}>Import a capture pair</button></p>
    </section>
    <p className={s.notice}>Save before closing. Project files include readable notes. Keep them in a private folder.</p>
    <details className={s.guide}>
      <summary>First time exporting from FM27?</summary>
      <ol>
        <li>In Recruitment → Player Database, find central strikers across the divisions you want to scout. Keep a broad price range.</li>
        <li>In an English view include Player, Club, Position, Division, Minutes and Non Penalty Expected Goals. Add Transfer Value in euros and Shots.</li>
        <li>With FM27 Exporter installed, clear any partial selection, hover over the list and press F8. Choose the CSV and check the row count.</li>
        <li>Identify your club or confirm it was excluded. Choose Import market, then review match coverage before comparing players.</li>
      </ol>
      <p>Up to 10,000 rows and 16 MiB per CSV. Project files can be up to 64 MiB.</p>
    </details>
  </div>
}
