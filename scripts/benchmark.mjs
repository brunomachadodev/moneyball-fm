// Run against a production build. The optional reference CSV never leaves this machine.
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, statSync, mkdtempSync, unlinkSync, rmdirSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { chromium } from 'playwright'
import { preview } from 'vite'

const header='Inf,Player,Nation,Club,Age,Position,Personality,Minutes,Goals,Goals per 90 minutes,NP-xG/90,Transfer Value,NP-xG,xG/shot,ShT/90,Shots From Outside The Box Per 90 minutes,Goals From Outside The Box,Free Kick Shots,Conv %,Shot %,ShT,Shot/90,Shots,xG/90,xG-OP,xA,xA/90,Pens,Apps,Based In,Salary,Division,Expires,Contract Status,Minimum Fee Release Clause (Domestic Clubs),Set For Release,Contract Type,Expires,Minimum Fee Release Clause (Foreign Clubs),Minimum Fee Release Clause (Domestic Clubs in Higher Division),Min WD,Max WD'
function synthetic(n){
  const rows=Array.from({length:n},(_,i)=>{
    const x=2+i%5, rate=(x/10).toFixed(2)
    const value=['€1M - €4M','€2M','-','€11M - €30M','€8M'][i%5]
    const cells=['','Synthetic Long Prospect Álvarez '+i,'ESP','Club '+i%20,21+i%15,'ST (C)','',900,4,'0.40',rate,value,x,
      (x/20).toFixed(2),'0.8','0.5',0,0,'20%','40%',8,2,20,rate,4-x,1,'0.10',0,10,'Spain','€1M p/a','League',
      '-','-','-','-','-','-','-','-','-','-']
    assert.equal(cells.length,42)
    return cells.join(',')
  })
  return Buffer.from([header,...rows].join('\r\n'))
}

// Sample the browser tree, including renderer and workers. RSS can count shared pages twice.
function monitor(pid,out){
  if(process.platform!=='linux')return ()=>{}
  let pending=false
  const id=setInterval(()=>{
    if(pending)return
    pending=true
    execFile('ps',['-eo','pid=,ppid=,rss='],(error,data)=>{
      pending=false
      if(error)return
      const rows=data.trim().split('\n').map(line=>line.trim().split(/\s+/).map(Number))
      const rss=id=>rows.reduce((sum,[child,parent,kb])=>sum+(parent===id?kb+rss(child):0),0)
      const kb=rows.find(([p])=>p===pid)?.[2]
      if(kb)out.peakMiB=Math.max(out.peakMiB??0,Math.round((kb+rss(pid))/1024))
    })
  },75)
  return ()=>clearInterval(id)
}

async function run(url,n,buffer){
  const out={n,csv:buffer.length}
  let start=performance.now()
  const reset=()=>{start=performance.now()}
  const end=key=>{out[key]=Math.round(performance.now()-start)}
  const browser=await chromium.launch()
  const dir=mkdtempSync(join(tmpdir(),'fm-bench-'))
  const file=join(dir,'copy.json')
  const session=await browser.newBrowserCDPSession()
  const pid=(await session.send('SystemInfo.getProcessInfo')).processInfo.find(p=>p.type==='browser').id
  const stop=monitor(pid,out)
  try{
    out.browser=browser.version()
    const p=await browser.newPage()
    p.setDefaultTimeout(45000)
    const click=name=>p.getByRole('button',{name,exact:true}).click()
    const csv=()=>p.locator('input[accept=".csv"]').setInputFiles({name:'market.csv',mimeType:'text/csv',buffer})
    const club=p.getByLabel('Your club')
    const ready=()=>p.getByText('Ready offline',{exact:true}).waitFor()
    const status=p.locator('strong[role=status]')
    const checkRows=async()=>{
      assert.ok((await status.innerText()).startsWith('1–50 of '+n+' ·'))
      assert.equal(await p.locator('tbody [data-row]').count(),50)
    }
    await p.goto(url)
    await ready()
    end('cold')
    await p.context().setOffline(true)
    await p.evaluate(()=>{
      let prior=performance.now()
      window.worstGap=0
      function frame(){
        const now=performance.now()
        window.worstGap=Math.max(window.worstGap,now-prior)
        prior=now
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    const frames=async key=>{
      const gap=await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>{
        done(Math.round(window.worstGap))
        window.worstGap=0
      })))
      if(key)out[key]=gap
    }
    reset()
    await csv()
    if(n===25000 && !process.env.M12_LAB){
      await p.getByRole('alert').filter({hasText:'10,000 rows'}).waitFor()
      end('refused')
      await click('Cancel')
      await ready()
      return out
    }
    await club.waitFor()
    end('preview')
    await click('Cancel')
    await ready()
    await csv()
    await club.selectOption('preExcluded')
    reset()
    await click('Import market')
    const leads=n===125?9:n*2/5
    await p.getByRole('button',{name:'Explore '+leads+' players →'}).waitFor()
    end('accept')
    const verify=async()=>{
      const region=p.getByRole('region',{name:'Striker analysis'})
      const metrics=await region.locator('div:has(> strong + span > small)').evaluateAll(nodes=>
        nodes.map(node=>[node.querySelector('strong').textContent,node.querySelector('span').textContent.split(node.querySelector('small').textContent)[0].trim()]))
      const [eligible,median,threshold]=n===125?['31','0.39','0.45']:[String(n),'0.40','0.50']
      assert.deepEqual(metrics.slice(0,4),[[eligible,'Eligible of '+n+' imported'],[median,'Market median'],[threshold,'Top quarter'],[String(leads),'Matching leads']])
    }
    await verify()
    reset()
    await click('Explorer')
    await p.getByRole('combobox',{name:'Rows',exact:true}).selectOption('imported')
    await checkRows()
    end('table')
    // Dispatch browser events and wait two frames. Assert every transition in the rendered table.
    const timings=await p.evaluate(async ({n,query})=>{
      const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      const series=async(kind)=>{
        const times=[]
        for(let i=0;i<30;i++){
          const th=document.querySelector('th[aria-sort]')
          const input=document.querySelector('input[type=search]')
          const before=th.getAttribute('aria-sort')
          const start=performance.now()
          if(kind==='sort')th.querySelector('button').click()
          else{
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,i%2?'':query)
            input.dispatchEvent(new Event('input',{bubbles:true}))
          }
          await paint()
          times.push(Math.round(performance.now()-start))
          const total=Number(document.querySelector('strong[role=status]').textContent.match(/of (\d+)/)?.[1])
          if(kind==='sort'&&th.getAttribute('aria-sort')===before)throw Error('Sort unchanged')
          const narrowing=kind==='search'&&i%2===0
          if(narrowing ? !(total>0&&total<n) : total!==n)throw Error('Incorrect matched count')
        }
        return times
      }
      return {sort:await series('sort'),search:await series('search')}
    },{n,query:n===125?'a':'alvarez 1'})
    await click('Filters')
    timings.filter=await p.evaluate(async leads=>{
      const input=document.querySelector('input[name=transferCap]')
      const times=[]
      for(let i=0;i<30;i++){
        const start=performance.now()
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,i%2?'':'0')
        input.dispatchEvent(new Event('input',{bubbles:true}))
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
        times.push(Math.round(performance.now()-start))
        const label=input.form.querySelector('button[type=submit]').textContent
        if(label!=='Show '+(i%2?leads:0)+' players')throw Error('Unexpected filter count: '+label)
      }
      return times
    },leads)
    await click('Cancel preview')
    await checkRows()
    for(const [key,series] of Object.entries(timings)){
      out[key]=series
      out[key+'95']=[...series].sort((a,b)=>a-b)[28]
    }
    await click('Project files')
    await frames()
    reset()
    if(n===25000){
      await click('Download')
      await p.getByText(/Project exceeds the 64 MiB/).waitFor()
      end('saveRefused')
      await checkRows()
      return out
    }
    const download=p.waitForEvent('download')
    await click('Download')
    await (await download).saveAs(file)
    end('save')
    await frames('saveGap')
    out.json=statSync(file).size
    reset()
    await p.locator('input[accept=".json"]').setInputFiles(file)
    await click('Discard and replace')
    await p.getByText('Project verified and reopened.').waitFor()
    await checkRows()
    end('reopen')
    await frames('reopenGap')
    await click('Discover')
    await p.getByRole('button',{name:'Explore '+leads+' players →'}).waitFor()
    await verify()
    const source=p.getByText('Source records',{exact:true})
    await source.scrollIntoViewIfNeeded()
    reset()
    await source.click()
    const records=p.getByRole('region',{name:'Player records'}).locator('tbody tr')
    await records.first().waitFor()
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    end('source')
    out.sourceRows=await records.count()
    assert.equal(out.sourceRows,process.env.M12_BASELINE==='1'?n:100)
    if(out.sourceRows===100){
      await p.getByRole('combobox',{name:'Source page'}).selectOption({value:String(Math.ceil(n/100)-1)})
      assert.equal(await records.last().locator('td').first().innerText(),String(n))
    }
    await source.click()
    await p.locator('article h3 button').first().click()
    reset()
    await p.getByRole('dialog').getByRole('button',{name:/^Review /}).click()
    const note=p.getByRole('textbox',{name:/Note for/})
    await note.waitFor()
    end('review')
    out.typing=await note.evaluate(async input=>{
      const times=[]
      for(let i=1;i<=30;i++){
        const start=performance.now()
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,'x'.repeat(i))
        input.dispatchEvent(new Event('input',{bubbles:true}))
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
        times.push(Math.round(performance.now()-start))
        if(input.value.length!==i)throw Error('Note update lost')
      }
      return times
    })
    out.typing95=[...out.typing].sort((a,b)=>a-b)[28]
    return out
  }finally{
    stop()
    await browser.close()
    try{unlinkSync(file)}catch(e){if(e.code!=='ENOENT')throw e}
    rmdirSync(dir)
  }
}

const host=await preview({preview:{host:'127.0.0.1',port:0}})
try{
  const sizes=process.argv.slice(2).map(Number)
  for(const n of sizes.length?sizes:[...(process.env.MARKET?[125]:[]),1000,5000,10000,25000]){
    assert.ok([125,1000,5000,10000,25000].includes(n))
    const buffer=n===125?readFileSync(process.env.MARKET):synthetic(n)
    if(n===125)assert.equal(createHash('sha256').update(buffer).digest('hex'),'8e9eb1247a4c7cc882d7beacee1900c2c7838272b385f21f1a32f886f6a42fce')
    console.log(JSON.stringify(await run(host.resolvedUrls.local[0],n,buffer)))
  }
}finally{await host.close()}
