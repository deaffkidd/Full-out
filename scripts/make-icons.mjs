import puppeteer from 'puppeteer-core'

const svg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#D31266"/>
  <rect x="36" y="286" width="440" height="176" rx="28" fill="#2457D6"/>
  <rect x="58" y="308" width="396" height="132" fill="none" stroke="#ffffff" stroke-width="10"/>
  <circle cx="256" cy="176" r="58" fill="#F6C7A1" stroke="#241B3A" stroke-width="10"/>
  <path d="M190 150 Q256 104 330 146" fill="#3A271F"/>
  <ellipse cx="336" cy="132" rx="28" ry="16" fill="#FFC24D" stroke="#241B3A" stroke-width="8"/>
  <ellipse cx="386" cy="132" rx="28" ry="16" fill="#FFC24D" stroke="#241B3A" stroke-width="8"/>
  <circle cx="360" cy="132" r="8" fill="#241B3A"/>
  <path d="M196 236 h120 l36 92 h-192 z" fill="#ffffff" stroke="#241B3A" stroke-width="10" stroke-linejoin="round"/>
  <path d="M214 250 L120 150" stroke="#F6C7A1" stroke-width="26" stroke-linecap="round"/>
  <path d="M298 250 L392 150" stroke="#F6C7A1" stroke-width="26" stroke-linecap="round"/>
  <circle cx="112" cy="138" r="30" fill="#FFC24D" stroke="#241B3A" stroke-width="8"/>
  <circle cx="404" cy="138" r="30" fill="#FFC24D" stroke="#241B3A" stroke-width="8"/>
  <circle cx="236" cy="172" r="6" fill="#241B3A"/>
  <circle cx="276" cy="172" r="6" fill="#241B3A"/>
  <path d="M236 196 Q256 210 278 196" fill="none" stroke="#241B3A" stroke-width="6" stroke-linecap="round"/>
</svg>`

const browser = await puppeteer.launch({
  executablePath: '/usr/local/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
})
const page = await browser.newPage()

async function shoot(size, file) {
  await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 })
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#D31266">${svg(size)}</body></html>`, { waitUntil: 'load' })
  const el = await page.$('svg')
  await el.screenshot({ path: file, type: 'png' })
  console.log(file)
}

await shoot(512, 'public/pwa-512.png')
await shoot(192, 'public/pwa-192.png')
await shoot(180, 'public/apple-touch-icon.png')
await browser.close()
