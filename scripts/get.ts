import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'

/** Downloads once into .cache, with a few tries. */
export async function get(url: string, name: string): Promise<ArrayBuffer> {
  const path = `.cache/${name}`
  const file = Bun.file(path)
  if (await file.exists()) return file.arrayBuffer()
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(60_000) })
      if (!r.ok) throw new Error(`${r.status} ${url}`)
      const body = await r.arrayBuffer()
      await mkdir(dirname(path), { recursive: true })
      await Bun.write(path, body)
      return body
    } catch (e) {
      if (n === 4) throw e
      await Bun.sleep(n * 1500)
    }
  }
}
export async function pool<T>(items: T[], size: number, run: (item: T) => Promise<unknown>) {
  const queue = [...items]
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (queue.length) await run(queue.shift()!)
    }),
  )
}
