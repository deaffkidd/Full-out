import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: '/usr/local/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true, isMobile: true })
page.on('pageerror', (err) => console.log('PAGE', err.message))
await page.goto('http://127.0.0.1:8734/', { waitUntil: 'networkidle0' })
await page.screenshot({ path: '/tmp/onboard.png' })
await page.type('[data-testid=name-input]', 'Riley')
await page.click('[data-testid=avatar-braids]')
await page.click('[data-testid=begin]')
await page.waitForSelector('[data-testid=start-spelling]')
await page.screenshot({ path: '/tmp/home.png' })
const overflow = await page.evaluate(() => ({
  body: document.body.scrollHeight,
  shell: document.querySelector('.app-shell')?.scrollHeight,
  bodyScroll: document.body.scrollWidth,
  inner: document.querySelector('.app-body')?.scrollHeight,
  client: document.querySelector('.app-body')?.clientHeight,
}))
console.log(overflow)
await browser.close()
