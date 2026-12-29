import { useEffect, useRef, useState } from 'react'
import { monitorShell, type Availability } from '../device/offline'
import styles from './App.module.css'

export function fileMessage(name: string, kind: 'market' | 'project') {
  const extension = kind === 'market' ? '.csv' : '.moneyball.json'
  if (!name.toLowerCase().endsWith(extension)) return 'Choose a ' + extension + ' file.'
  return name + ' selected. This preview does not read or import file contents.'
}

export function App() {
  const [availability, setAvailability] = useState<Availability>('Checking offline access')
  const [message, setMessage] = useState('')
  const market = useRef<HTMLInputElement>(null)
  const project = useRef<HTMLInputElement>(null)
  useEffect(() => monitorShell(setAvailability), [])

  function select(files: FileList | null, kind: 'market' | 'project') {
    if (!files?.length) return
    setMessage(files.length === 1
      ? fileMessage(files[0]!.name, kind)
      : 'Choose one file at a time.')
  }

  return <>
    <header className={styles.header}>
      <div className={styles.brand}>
        <svg width="46" height="24" viewBox="0 0 46 24" aria-hidden="true">
          <path d="M3 23a20 20 0 0 1 40 0" fill="none" stroke="currentColor" strokeWidth="6"/>
          <path d="M23 5v7M10 10l5 5m21-5-5 5" stroke="currentColor" strokeWidth="3"/>
        </svg>
        Moneyball
      </div>
      <nav aria-label="Workspace">
        <span aria-current="page">Discover</span>
        <button disabled>Explorer</button><button disabled>Shortlist</button>
      </nav>
      <span role="status" className={styles.status}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <rect x="4" y="4" width="16" height="13" rx="1"/><path d="M4 17l-2 3h20l-2-3"/>
        </svg>
        {availability}
      </span>
    </header>
    <main>
      <p className={styles.eyebrow}>Market discovery</p>
      <h1>Start with your player search</h1>
      <p className={styles.intro}>Choose a Football Manager CSV or a saved Moneyball project.</p>
      <section aria-labelledby="drop-title" className={styles.drop}
        onDragOver={event => event.preventDefault()}
        onDrop={event => { event.preventDefault(); select(event.dataTransfer.files, 'market') }}>
        <svg aria-hidden="true" width="52" height="58" viewBox="0 0 48 56" stroke="currentColor" fill="none" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
          <path d="M28 3H9a4 4 0 0 0-4 4v42a4 4 0 0 0 4 4h30a4 4 0 0 0 4-4V18L28 3v15h15M24 43V26m-8 8 8-8 8 8"/>
        </svg>
        <h2 id="drop-title">Drop your Player Search CSV here</h2>
        <input hidden type="file" accept=".csv" ref={market} onChange={e => {
          select(e.target.files, 'market'); e.target.value = ''
        }}/>
        <button className={styles.primary} onClick={() => market.current?.click()}>Choose CSV</button>
        <p>Using FM27 Exporter? Hover over the player list and press F8.</p>
      </section>
      <input hidden type="file" accept=".json" ref={project} onChange={e => {
        select(e.target.files, 'project'); e.target.value = ''
      }}/>
      <button className={styles.secondary} onClick={() => project.current?.click()}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M2 19V5q0-2 2-2h5l3 3h8q2 0 2 2v11q0 2-2 2H4q-2 0-2-2ZM2 10h20"/>
        </svg>
        Choose saved project
      </button>
      <p role="status" className={styles.notice}>{message || 'Preview only. Files stay on this device. Import is not available yet.'}</p>
    </main>
  </>
}
