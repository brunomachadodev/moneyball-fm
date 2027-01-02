import { compressed } from '../project/storage'
import { projectBytes } from './limits'
import type { encode, decode } from '../project/codec'
import type { Project } from '../project/schema'
import { digest } from './digest'

export type Opened = Awaited<ReturnType<typeof decode>>
type Verification=Pick<Opened,'fingerprint'|'checksum'>
type Output = Awaited<ReturnType<typeof encode>>
type Destination = { handle:FileSystemFileHandle; fingerprint:string; version:Project['formatVersion'];compressed:boolean }
export function job(data:{project:Project}):Promise<Output>
export function job(data:{file:Blob;verify:true}):Promise<Verification>
export function job(data:{file:Blob}):Promise<Opened>
export function job(data:{project:Project}|{file:Blob;verify?:true}) {
  return new Promise<Output|Opened|Verification>((resolve,reject)=>{
    const worker=new Worker(new URL('../project/project.worker.ts',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{
      worker.terminate()
      if ('error' in data) reject(Error(data.error))
      else resolve(data)
    }
    worker.onerror=worker.onmessageerror=()=>{
      worker.terminate()
      reject(Error('Project worker unavailable. Retry after checking offline access.'))
    }
    worker.postMessage(data)
  })
}

class Conflict extends Error {}

export async function write(handle:FileSystemFileHandle,bytes:Uint8Array<ArrayBuffer>,expected?:string) {
  async function commit() {
    const file=await handle.getFile().catch(()=>{
      throw new Conflict('Cannot verify the destination. Save as a new file.')
    })
    if (expected ? file.size>projectBytes || await digest(await file.arrayBuffer())!==expected : file.size!==0)
      throw new Conflict('Destination changed or already contains data. Save as a new file.')
    const stream=await handle.createWritable()
    try { await stream.write(bytes); await stream.close() }
    catch (error) { await stream.abort().catch(()=>{}); throw error }
    return {handle,fingerprint:await digest(bytes.buffer)}
  }
  return navigator.locks ? navigator.locks.request('moneyball-file-write',commit) : commit()
}

function download(bytes:Uint8Array<ArrayBuffer>, name:string) {
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/json'}))
  const link=document.createElement('a')
  link.href=url
  link.download=name
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}

export type Action = 'Save'|'Save as'|'Download'
export class Files {
  conflict=false
  destination?:Destination
  confirmed?:number
  requested?:{revision:number;checksum:string}
  busy=false

  needsCopy(project:Project) {
    return !!this.destination && (this.destination.version!==project.formatVersion || this.destination.compressed!==compressed(project))
  }

  async save(project:Project,revision:number,action:Action) {
    if(this.busy) throw Error('A save is already in progress.')
    this.busy=true
    try {
      const name=[project.project.saveAlias,project.workspace.benchmark.division,project.market.scope.gameDate]
        .filter(Boolean).join(' - ').replace(/[<>:"/\\|?*\u0000-\u001f]/g,'-').slice(0,140)+'.moneyball.json'
      const known=action==='Save' && !this.needsCopy(project) ? this.destination : undefined
      const direct=action!=='Download' && typeof window.showSaveFilePicker==='function'
      const handle=direct ? known?.handle ?? await window.showSaveFilePicker({suggestedName:name}) : null
      if(handle && !known && this.destination && await handle.isSameEntry(this.destination.handle))
        throw Error('Choose a separate new file for Save as.')
      const output=await job({project})
      if(known && known.compressed!==output.compressed)throw Error('Storage changed. Save as a new file.')
      if(handle) {
        try {
          const written=await write(handle,output.bytes,known?.fingerprint)
          if((project.formatVersion>=2 || output.compressed) && !known) {
            const reopened=await job({file:await handle.getFile(),verify:true})
            if(reopened.fingerprint!==written.fingerprint) throw Error('Could not verify the new copy. Save again to a new file.')
          }
          this.destination={...written,version:project.formatVersion,compressed:output.compressed}
        } catch(error) {
          if (known && error instanceof Conflict) { this.confirmed=undefined; this.conflict=true }
          throw error
        }
        this.conflict=false
        this.confirmed=revision
        return 'Saved to file'
      }
      download(output.bytes,name)
      this.requested={revision,checksum:output.checksum}
      return 'Download requested'
    } finally { this.busy=false }
  }

  verify(copy:Verification) {
    if (!this.requested) return 'Valid project file. No pending download to match.'
    if (copy.checksum!==this.requested.checksum) throw Error('Valid file, but it does not match the requested download.')
    this.confirmed=Math.max(this.confirmed ?? -1,this.requested.revision)
    this.requested=undefined
    return 'Downloaded copy verified.'
  }
}
