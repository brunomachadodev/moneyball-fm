import { shareEvidence } from '../project/sharedCells'
import { readMarket, type Candidate } from './reader'
import { publish, summarize, type Settings, type Reply } from './market'

let candidate: Candidate | undefined
const send = (reply: Reply) => self.postMessage(reply)
self.onmessage = async ({ data }: MessageEvent<File | Settings>) => {
  try {
    if (data instanceof File) {
      candidate = await readMarket(data)
      send({ preview: summarize(candidate) })
    } else if(candidate){
      const market=publish(candidate,data)
      shareEvidence(market.rows)
      send({market})
    }
  } catch (error) {
    send({ error: error instanceof Error ? error.message : 'Unable to read this file.' })
  }
}
