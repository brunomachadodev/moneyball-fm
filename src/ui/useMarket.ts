import { captureCsv, pairHint } from '../import/captureName'
import { useEffect, useRef, useState } from 'react'
import type { Market, Reply, Settings, Summary } from '../import/market'


type Job = { worker: Worker; generation: number; revision: number }
type Stage = (Summary & {practice:boolean}) | 'reading' | 'applying' | { error: string } | null

export function useMarket(publish:(m:Market,practice:boolean)=>void, captureHint=pairHint) {
  const publishLatest=useRef(publish)
  useEffect(()=>{publishLatest.current=publish},[publish])
  const [stage, setStage] = useState<Stage>(null)
  const current = useRef<Job | null>(null)
  const session = useRef({ generation: 0, revision: 0 })
  function stop() {
    current.current?.worker.terminate()
    current.current = null
  }
  useEffect(() => stop, [])
  function cancel() { stop(); setStage(null) }
  function start(files: FileList | File[] | null, practice=false) {
    if (!files?.length) return
    stop()
    const file = files[0]!
    if(Array.from(files).some(f=>captureCsv.test(f.name)||f.name.toLowerCase().endsWith('.capture.json'))){
      setStage({error:captureHint})
      return
    }
    if (files.length !== 1 || !file.name.toLowerCase().endsWith('.csv')) {
      setStage({ error: 'Choose one .csv file at a time.' })
      return
    }
    setStage('reading')
    try {
      const worker = new Worker(new URL('../import/import.worker.ts', import.meta.url), { type: 'module' })
      const job = { worker, ...session.current }
      current.current = job
      function receive(reply: Reply) {
        if (current.current !== job) return
        if (session.current.generation !== job.generation || session.current.revision !== job.revision) {
          stop()
          setStage({ error: 'Market changed. Choose the file again to review replacement.' })
        } else if ('preview' in reply) setStage({...reply.preview,practice})
        else {
          stop()
          if ('error' in reply) setStage(reply)
          else {
            session.current = { generation: job.generation + 1, revision: 0 }
            publishLatest.current(reply.market,practice)
            setStage(null)
          }
        }
      }
      worker.onmessage = ({ data }: MessageEvent<Reply>) => receive(data)
      worker.onerror = worker.onmessageerror = () => receive({ error: 'Import interrupted. Choose the file again.' })
      worker.postMessage(file)
    } catch {
      stop()
      setStage({ error: 'Import unavailable. Check offline access and retry.' })
    }
  }
  function accept(settings: Settings) {
    setStage('applying')
    current.current?.worker.postMessage(settings)
  }
  return { stage, start, cancel, accept }
}
