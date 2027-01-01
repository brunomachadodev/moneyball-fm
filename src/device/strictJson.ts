import { visit } from 'jsonc-parser'

export function parseStrict(text:string, kind:'project'|'receipt'):unknown {
  const keys:Set<string>[]=[]
  let depth=0
  const fail=():never=>{throw Error(kind==='project'?'Invalid JSON. Choose an intact project copy.':'Invalid JSON. Choose an intact receipt.')}
  const enter=()=>{if (++depth>32) fail()}
  const leave=()=>{depth--}
  function unicode(s:string) { if (/[\uD800-\uDFFF]/u.test(s)) fail() }
  visit(text,{
    onObjectBegin(){enter();keys.push(new Set())},
    onObjectProperty(key){
      unicode(key)
      const seen=keys.at(-1)!
      if (seen.has(key)) throw Error('Duplicate JSON property.')
      seen.add(key)
    },
    onObjectEnd(){keys.pop();leave()},
    onArrayBegin:enter,onArrayEnd:leave,
    onLiteralValue(value,offset,length){
      if(typeof value==='string') unicode(value)
      if(typeof value==='number' && (!Number.isSafeInteger(value) || String(value)!==text.slice(offset,offset+length)))
        throw Error('Invalid number. '+(kind==='project'?'Project':'Receipt')+' quantities use exact integer tokens.')
    },
    onError:fail
  },{disallowComments:true,allowTrailingComma:false})
  return JSON.parse(text)
}
