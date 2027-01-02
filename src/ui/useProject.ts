import { separateIndependent } from '../import/identity'
import { commitReview, problemWith, type Draft, type Review } from '../project/recruitment'
import { useState, useEffect, useRef, useMemo } from 'react'
import { Files, job, type Action } from '../device/files'
import { resolveGroup, type Market } from '../import/market'
import { applyNote, filters, fromMarket, terms, toMarket, workspace } from '../project/model'
import type { Project } from '../project/schema'
import type { Filters } from '../analysis/discover'

type Session = { project:Project; opened?:string; revision:number; files:Files; key:string }
type Candidate = { project:Project; opened?:string; saved:boolean; destination?:Files['destination'] }
type Undo = { playerId:string; previous?:Review }

export function useProject() {
  const [session,setSession]=useState<Session>()
  const [draft,setDraft]=useState<Draft>()
  const [undo,setUndo]=useState<Undo>()
  const [preview,setPreview]=useState(false)
  const [pending,setPending]=useState<Candidate>()
  const [inspection,setInspection]=useState<Project>()
  const [action,setAction]=useState<Action>()
  const [message,report]=useState('')
  const [saving,setSaving]=useState(false)
  const [reading,setReading]=useState(false)
  const squadCaller=useRef('reuse-caller')
  const returnFocus=useRef<string|null>(null)
  const sequence=useRef(0)
  const p=session?.project
  const market=useMemo(()=>p && toMarket(p),[p?.market,p?.corrections,p?.project.ownClub])
  const applied=useMemo(()=>p && filters(p),[p?.workspace])
  const quotes=useMemo(()=>p && terms(p),[p?.quotes,p?.reviews,p?.market.scope.demandEvidence])
  const dirty=!!session && session.revision!==session.files.confirmed
  const busy=saving||reading
  useEffect(()=>{
    if(!dirty&&!draft&&!saving&&!preview) return
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true}
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[dirty,draft,saving,preview])

  function replace(candidate:Candidate) {
    squadCaller.current='reuse-caller'
    const files=new Files()
    files.destination=candidate.destination
    if(candidate.saved) files.confirmed=0
    const original=candidate.project
    const repair=candidate.saved?separateIndependent(original.market.rows):undefined
    const changed=!!repair?.players.length
    const project=changed?{...original,market:{...original.market,rows:repair.rows},
      players:[...original.players,...repair.players]}:original
    setSession({project,opened:candidate.opened,revision:changed?1:0,files,key:crypto.randomUUID()})
    setDraft(undefined);setUndo(undefined);setPreview(false);setPending(undefined);setAction(undefined)
    report(changed?repair.players.length+' previously unresolved rows separated by club. Save to keep these changes.':candidate.saved?'Project verified and reopened.':'')
  }
  function offer(candidate:Candidate) {
    if(candidate.project.rules.methodVersion!=='0.2') {setInspection(candidate.project);return}
    // Always reconfirm against the live session, even when edits happened during the read.
    if(session) setPending(candidate)
    else replace(candidate)
  }
  function migrate() {
    if (!inspection) return
    const project={...inspection,rules:{...inspection.rules,methodVersion:'0.2'}}
    setInspection(undefined)
    offer({project,saved:false})
  }
  async function read(file:File | undefined,verify=false,handle?:FileSystemFileHandle) {
    if(!file || saving) return
    const token=++sequence.current
    if(file.name.toLowerCase().endsWith('.capture.json')){
      setReading(false);report('This is a receipt. Use Import a capture pair with the matching CSV.');return
    }
    setReading(true);report('')
    try {
      if(verify){
        const copy=await job({file,verify:true})
        if(token===sequence.current)report(session?.files.verify(copy)??'Valid project file.')
        return
      }
      const result=await job({file})
      if(token!==sequence.current) return
      offer({project:result.project,opened:file.name,saved:true,destination:handle?{handle,fingerprint:result.fingerprint,compressed:result.compressed,version:result.project.formatVersion}:undefined})
    } catch(error) { if(token===sequence.current) report(problem(error)) }
    finally { if(token===sequence.current) setReading(false) }
  }
  async function openDirect() {
    const token=++sequence.current
    setReading(true)
    try {
      const [handle]=await window.showOpenFilePicker({multiple:false})
      const file=await handle?.getFile()
      if(token===sequence.current && file) await read(file,false,handle)
    } catch(error){if(token===sequence.current) report(problem(error))}
    finally {if(token===sequence.current) setReading(false)}
  }
  function edit(project:Project) {
    if(!session) throw Error('No project')
    const next={...session,project,revision:session.revision+1}
    setSession(next); report('')
    return next
  }
  function navigate(view:'discover'|'shortlist'|'explorer'|'comparison',id:string|null=null,entry:Project['workspace']['explorer']['entryScope']=null,viaTerms=false) {
    if(!p || draft || preview) return
    const current=p.workspace.navigation
    const returning=current.returnView==='explorer' && current.view==='shortlist' && view==='explorer'
    const explorer={...p.workspace.explorer,entryScope:id || returning || view==='comparison'?p.workspace.explorer.entryScope:entry}
    // The shortlist list and its review editor share one route. Switching the
    // reviewed player must retain the original caller, including across saves.
    const caller=current.view==='shortlist'?current.returnView:current.view
    const fromList=caller===null || (caller==='comparison' && p.workspace.comparison.origin==='shortlist')
    const anchor=fromList && id?p.market.rows.find(r=>r.playerId===id&&r.resolution==='representative')?.id:null
    const inspectedPlayerId=caller==='comparison' && id && current.reviewPlayerId
      ? current.inspectedPlayerId : viaTerms?null:id
    const navigation:Project['workspace']['navigation']={...current,view,reviewPlayerId:id,inspectedPlayerId,
      rowAnchorId:entry?null:anchor??current.rowAnchorId,
      returnView:id?caller:view==='comparison'?p.workspace.comparison.origin:view==='explorer'?'discover':null}
    edit({...p,workspace:{...p.workspace,explorer,navigation}})
  }
  function select(id:string,viaTerms=false) { navigate('shortlist',id||null,null,viaTerms) }
  function bookmark(id:string) {
    if(!p || draft || preview) return
    const existing=p.reviews.find(r=>r.playerId===id)
    const project=existing?p:applyNote(p,id,'')
    edit({...project,reviews:project.reviews.map(r=>r.playerId===id ? {...r,shortlisted:!r.shortlisted}:r)})
  }
  function undoNote() {
    if(!p || !undo || draft) return
    const reviews=p.reviews.flatMap(r=>{
      if(r.playerId!==undo.playerId) return [r]
      if(!undo.previous && !r.shortlisted && !p.quotes.some(q=>q.playerId===r.playerId)) return []
      return [{...r,note:undo.previous?.note??'',decision:undo.previous?.decision??null,
        activeAskingPriceId:undo.previous?.activeAskingPriceId??null,activeWageRequestId:undo.previous?.activeWageRequestId??null}]
    })
    edit({...p,reviews})
    setUndo(undefined)
  }
  const draftError=draft && problemWith(draft)
  const invalidDraft=!!draftError
  function apply() {
    if(!p||!draft||invalidDraft) return
    setUndo({playerId:draft.playerId,previous:p.reviews.find(r=>r.playerId===draft.playerId)})
    setDraft(undefined)
    const updated=edit(commitReview(p,draft))
    report('Review applied. Save project to keep your changes.')
    return updated
  }
  function resolve(group:number[],choice:number|'separate') {
    if(!p||!market) return
    const result=resolveGroup({...market,rows:p.market.rows as Market['rows']},group,choice)
    const {players}=fromMarket(result)
    const existing=new Set(p.players.map(player=>player.id))
    edit({...p,market:{...p.market,rows:result.rows},players:[...p.players,...players.filter(a=>!existing.has(a.id))]})
  }
  async function save(kind:Action,decision?:'apply'|'discard') {
    if(!session||busy||preview) return
    if(draft && !decision){setAction(kind);return}
    const snapshot=decision==='apply'?apply():session
    if(!snapshot) return
    setAction(undefined);setDraft(undefined);setSaving(true);report('')
    try {
      const result=await snapshot.files.save(snapshot.project,snapshot.revision,kind)
      report(result==='Download requested' ? 'Download requested. Verify the file to confirm receipt.' : 'Write completed for revision '+snapshot.revision+'.')
    } catch(error) { report(problem(error)) }
    finally {setSaving(false)}
  }
  const status=!session?'':dirty ? session.files.confirmed===undefined?'Unsaved':'Changes since save' : 'Saved to file'
  return {returnFocus,squadCaller,p,session,market,invalidDraft,draftError,draft,setDraft,select,apply,undo,undoNote,navigate,bookmark,edit,
    pending,setPending,inspection,setInspection,migrate,replace,read,openDirect,save,action,setAction,
    publish:(market:Market,alias?:string)=>{
      const project=fromMarket(market)
      if(alias)project.project.saveAlias=alias
      offer({project,saved:false})
    },
    busy,saving,reading,status,message,report,resolve,preview,dirty,
    controls:p && {applied:applied!,terms:quotes!,onEdit:setPreview,
      setApplied:(f:Filters)=>edit({...p,workspace:{...workspace(f,p.workspace),explorer:p.workspace.explorer}})}}
}
function problem(error:unknown) {
  if(error instanceof DOMException) return error.name==='AbortError'?'Canceled. Your work is unchanged.':'File access failed. Check permissions or choose a new file.'
  return error instanceof Error?error.message:'File operation failed. Retry or choose a new copy.'
}
export type Controller = ReturnType<typeof useProject>
