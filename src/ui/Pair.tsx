import { useEffect, useRef, useState } from 'react'
import type { PairReport } from '../import/pair'
import { useModal } from './Evidence'
import { ScoringChecks } from './ImportChecks'
import s from './App.module.css'

export function Pair({close,squadOnly=false}:{close:()=>void;squadOnly?:boolean}){
  const dialog=useModal()
  const current=useRef<Worker|null>(null)
  const [result,set]=useState<PairReport|{error:string}|'reading'|null>(null)
  function stop(){current.current?.terminate();current.current=null}
  useEffect(()=>stop,[])
  function load(files:FileList|null){
    if(!files?.length)return
    stop()
    if(files.length!==2){set({error:'Select one CSV and its .capture.json receipt together.'});return}
    try{
      const job=new Worker(new URL('../import/pair.worker.ts',import.meta.url),{type:'module'})
      current.current=job
      const done=(data:PairReport|{error:string})=>{
        if(current.current!==job)return
        stop()
        set(data)
      }
      job.onmessage=({data})=>done(data)
      job.onerror=job.onmessageerror=()=>done({error:'Check interrupted. Choose the pair again.'})
      set('reading')
      job.postMessage({files:Array.from(files),squadOnly})
    }catch{stop();set({error:'Could not start the local check.'})}
  }
  return <dialog ref={dialog} className={s.drawer} aria-labelledby="pairTitle" onCancel={e=>{e.stopPropagation();close()}}>
    <div className={s.line}><h2 id="pairTitle">Import a capture pair</h2><button onClick={close}>Close</button></div>
    <p>Select the {squadOnly?'First Team ':''}CSV and its matching .capture.json receipt together. For a regular F8 export, use {squadOnly?'Squad CSV':'Choose CSV'} instead.</p>
    <p className={s.notice}>Toolkit replay · Fictional data stays in this preview. Your project won’t change.</p>
    <label>CSV and receipt<input type="file" multiple accept=".csv,.capture.json,.json" onChange={e=>{load(e.target.files);e.target.value=''}}/></label>
    {result==='reading'?<p role="status">Checking both files…</p>:result && ('error' in result?
      <p role="alert">{result.error}</p>:
      <section className={s.fixView} aria-live="polite">
        <h3>Files match · {result.profile==='squad'?'First Team':result.profile==='audit'?'Market audit':'Market'}</h3>
        <p>{result.skin==='native'?'Native FM':'Heffem'} · {result.rows} rows · {result.columns} columns</p>
        <p>Checksum and headings match. The receipt reports two stable scans of the full list.</p>
        <p>First player · <bdi>{result.example}</bdi></p>
        <ScoringChecks checks={result.checks} rows={result.rows}/>
        <p>A matching checksum cannot confirm the save, club or match period.</p>
      </section>)}
  </dialog>
}
