import { useEffect, useRef } from 'react'
import type { Point } from '../analysis/charts'
import m from './MarketCharts.module.css'

type Axis={max:number; label:string; display:(value:number)=>string}
type Props={points:Point[]; x:Axis; y:Axis; active:Point; diagonal:boolean; cap:number|null; select:(point:Point)=>void}

// The adjacent list is the keyboard and text equivalent. Draw in CSS pixels so
// thousands of players don't require thousands of individual DOM controls.
export function MarketPlot({points,x,y,active,diagonal,cap,select}:Props){
  const ref=useRef<HTMLCanvasElement>(null)
  const hover=useRef<HTMLDivElement>(null)
  function nearest(event:React.PointerEvent<HTMLCanvasElement> | React.MouseEvent<HTMLCanvasElement>){
    const bounds=event.currentTarget.getBoundingClientRect()
    const px=event.clientX-bounds.left-11, py=event.clientY-bounds.top-11
    let best:Point|undefined, distance=18**2
    for(const p of points){
      const d=(px-p.x/x.max*(bounds.width-22))**2+(py-(1-p.y/y.max)*(bounds.height-22))**2
      if(d<distance){distance=d;best=p}
    }
    return best
  }
  useEffect(()=>{
    const node=ref.current!
    const ctx=node.getContext('2d')!
    function paint(){
      const {width,height}=node.getBoundingClientRect()
      const w=width-22,h=height-22
      if(w<=0 || h<=0)return
      const ratio=window.devicePixelRatio||1
      node.width=Math.round(width*ratio)
      node.height=Math.round(height*ratio)
      ctx.scale(ratio,ratio)
      ctx.translate(11,11)
      function line(a:number,b:number,c:number,d:number){
        ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()
      }
      ctx.strokeStyle='#dbe4df'
      for(const t of [0,.25,.5,.75,1]){
        line(0,t*h,w,t*h)
        line(t*w,0,t*w,h)
      }
      ctx.strokeStyle='#995416'
      ctx.setLineDash([6,4])
      ctx.lineWidth=2
      if(diagonal) line(0,h,w,0)
      if(cap!==null && cap<=x.max)line(cap/x.max*w,0,cap/x.max*w,h)
      ctx.setLineDash([])
      function draw(p:Point,r:number){
        ctx.beginPath()
        ctx.arc(p.x/x.max*w,(1-p.y/y.max)*h,r,0,Math.PI*2)
        ctx.fill()
      }
      ctx.fillStyle='#21644fc9'
      for(const p of points)draw(p,5)
      ctx.fillStyle='#fff'
      draw(active,10)
      ctx.strokeStyle='#102f25'
      ctx.stroke()
      ctx.fillStyle='#bf5909'
      draw(active,6)
    }
    const observer=new ResizeObserver(paint)
    observer.observe(node)
    return ()=>observer.disconnect()
  },[points,x.max,y.max,active,diagonal,cap])
  return <div className={m.plot} aria-hidden="true">
    <b>{y.label}</b>
    <div className={m.axes}>
      <canvas ref={ref} onClick={e=>{const p=nearest(e);if(p)select(p)}}
        onPointerLeave={()=>{hover.current!.hidden=true}}
        onPointerMove={e=>{
          const p=nearest(e), tip=hover.current!
          tip.hidden=!p
          if(p){
            tip.textContent=String(p.item.row.context.displayName?.value??'Unknown')+' · '+x.display(p.x)+' / '+y.display(p.y)
            tip.style.left=Math.min(70,p.x/x.max*100)+'%'
            tip.style.top=(p.y/y.max>.5?1-p.y/y.max+.05:1-p.y/y.max-.22)*100+'%'
          }
        }}/>
      {[0,.5,1].map(t=><span key={t} className={m.y} style={{bottom:100*t+'%'}}>{y.display(y.max*t)}</span>)}
      <div className={m.x}><span>0</span><span>{x.display(x.max/2)}</span><span>{x.display(x.max)}</span></div>
      <div ref={hover} hidden className={m.tip}/>
    </div>
    <b>{x.label}</b>
  </div>
}
