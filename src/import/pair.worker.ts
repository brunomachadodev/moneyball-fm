import { readPair } from './pair'

self.onmessage=async({data}:MessageEvent<{files:File[],squadOnly:boolean}>)=>{
  try {
    self.postMessage(await readPair(data.files,data.squadOnly))
  } catch(error){
    self.postMessage({error:error instanceof Error?error.message:'Could not check this pair.'})
  }
}
