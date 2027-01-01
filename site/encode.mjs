// Optional web delivery codec. Use the Orbit project's existing Playwright
// installation. Android sources, dimensions and UV coordinates stay untouched.
import { createRequire } from 'node:module'
const requireOrbit = createRequire(new URL('../work/orbit/package.json',import.meta.url))
export async function encode(read) {
  const { chromium } = requireOrbit('playwright')
  const browser = await chromium.launch({channel:process.env.CHROME_CHANNEL || undefined})
  const output = new Map()
  try {
    const page = await browser.newPage()
    for (const name of ['armorFront','armorBack','cryptFront','cryptBack']) {
      const png = read('work/orbit/web/'+name+'.png')
      const data = await page.evaluate(async base64 => {
        const image = new Image()
        image.src = 'data:image/png;base64,'+base64
        await image.decode()
        const canvas = document.createElement('canvas')
        canvas.width = image.width
        canvas.height = image.height
        canvas.getContext('2d').drawImage(image,0,0)
        return canvas.toDataURL('image/webp',0.94)
      },png.toString('base64'))
      if (!data.startsWith('data:image/webp;base64,')) throw new Error('缺少 WebP 编码器')
      output.set(name+'.png',Buffer.from(data.split(',')[1],'base64'))
    }
  } finally { await browser.close() }
  return output
}
