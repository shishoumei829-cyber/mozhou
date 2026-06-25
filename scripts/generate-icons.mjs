import { readFileSync, writeFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import sharp from 'sharp'
import toIco from 'to-ico'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const publicDir = join(root, 'public')
const svgPath = join(publicDir, 'icon-192.svg')
const svg = readFileSync(svgPath)

async function main() {
  const png192 = await sharp(svg).resize(192, 192).png().toBuffer()
  const png512 = await sharp(svg).resize(512, 512).png().toBuffer()
  const png180 = await sharp(svg).resize(180, 180).png().toBuffer()

  const pad = Math.round(512 * 0.1)
  const inner = 512 - pad * 2
  const maskableInner = await sharp(svg).resize(inner, inner).png().toBuffer()
  const maskable512 = await sharp({
    create: { width: 512, height: 512, channels: 4, background: { r: 253, g: 249, b: 249, alpha: 1 } },
  })
    .composite([{ input: maskableInner, left: pad, top: pad }])
    .png()
    .toBuffer()

  writeFileSync(join(publicDir, 'icon-192.png'), png192)
  writeFileSync(join(publicDir, 'icon-512.png'), png512)
  writeFileSync(join(publicDir, 'apple-touch-icon-180.png'), png180)
  writeFileSync(join(publicDir, 'maskable-512.png'), maskable512)

  const buf16 = await sharp(svg).resize(16, 16).png().toBuffer()
  const buf32 = await sharp(svg).resize(32, 32).png().toBuffer()
  const buf48 = await sharp(svg).resize(48, 48).png().toBuffer()
  writeFileSync(join(publicDir, 'favicon.ico'), await toIco([buf16, buf32, buf48]))
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
