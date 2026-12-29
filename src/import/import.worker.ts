import { readMarket, type Candidate } from './reader'
import { publish, summarize, type Settings, type Reply } from './market'

let candidate: Candidate | undefined
const send = (reply: Reply) => self.postMessage(reply)
self.onmessage = async ({ data }: MessageEvent<File | Settings>) => {
  try {
    if (data instanceof File) {
      candidate = await readMarket(data)
      send({ preview: summarize(candidate) })
    } else if (candidate) send({ market: publish(candidate, data) })
  } catch (error) {
    send({ error: error instanceof Error ? error.message : 'Unable to read this file.' })
  }
}
