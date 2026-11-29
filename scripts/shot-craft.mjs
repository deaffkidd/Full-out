import puppeteer from 'puppeteer-core'
import { WORDS } from '../src/data/words.ts'
import { blankIndexes, cloze } from '../src/lib/letters.ts'

const browser = await puppeteer.launch({
  executablePath: '/usr/local/bin/google-chrome',
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
})
const page = await browser.newPage()
page.on('pageerror', (err) => console.log('PAGE', err.message))
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true, isMobile: true })

async function wordNow() {
  const prompt = await page.$eval('[data-testid=prompt]', (el) => el.textContent?.trim() ?? '')
  const found = WORDS.find((item) => cloze(item.sentence, item.word) === prompt)
  if (!found) throw new Error(`No match for prompt: ${prompt}`)
  return found
}

async function clickLetter(letter) {
  const clicked = await page.evaluate((target) => {
    const button = [...document.querySelectorAll('[data-testid=bank-letter]')].find((el) => el.textContent?.trim() === target)
    if (!button) return false
    button.click()
    return true
  }, letter)
  if (!clicked) throw new Error(`missing ${letter}`)
}

async function answer() {
  const kind = await page.$eval('[data-testid=activity]', (el) => el.getAttribute('data-kind'))
  const word = await wordNow()
  if (kind === 'pick') {
    await page.evaluate((target) => {
      const button = [...document.querySelectorAll('[data-testid=choice]')].find((el) => el.textContent?.trim() === target)
      button?.click()
    }, word.word)
  } else if (kind === 'type') {
    await page.click('[data-testid=spell-input]')
    await page.type('[data-testid=spell-input]', word.word)
    await page.click('[data-testid=check]')
  } else if (kind === 'unscramble' || kind === 'tiles') {
    for (const letter of word.word) await clickLetter(letter)
    await page.click('[data-testid=check]')
  } else if (kind === 'missing') {
    for (const index of blankIndexes(word.word)) await clickLetter(word.word[index])
    await page.click('[data-testid=check]')
  }
  await page.waitForSelector('[data-testid=next]')
  await page.click('[data-testid=next]')
}

await page.goto('http://127.0.0.1:8734/', { waitUntil: 'networkidle0' })
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'networkidle0' })
await page.type('[data-testid=name-input]', 'Riley')
await page.click('[data-testid=avatar-pony]')
await page.click('[data-testid=begin]')
await page.waitForSelector('[data-testid=start-spelling]')
await page.click('[data-testid=start-spelling]')
await page.click('[data-testid=list-mix]')
await page.waitForSelector('[data-testid=activity]')
for (let i = 0; i < 6; i += 1) {
  await answer()
  if (i < 5) await page.waitForSelector('[data-testid=activity]')
}
await page.waitForSelector('[data-testid=celebrate]')
const offer = await page.$('[data-testid=add-reward]')
if (offer) await offer.click()
await page.click('[data-testid=go-home]')
await page.waitForSelector('[data-testid=open-craft]')
await page.click('[data-testid=open-craft]')
await page.waitForSelector('[data-testid=craft-room]')
await page.click('[data-testid=tool-pattern]')
await page.click('[data-testid=supply-pattern-stripes]')
await page.click('[data-testid=tool-glitter]')
await page.click('[data-testid=supply-glitter]')
await page.click('[data-testid=tool-sticker]')
await page.click('[data-testid=supply-sticker-star]')
await page.click('[data-testid=piece-bow]')
await page.click('[data-testid=tool-color]')
await page.click('[data-testid=supply-dye-teal]')
await page.click('[data-testid=piece-sign]')
await page.click('[data-testid=tool-sticker]')
await page.click('[data-testid=supply-sticker-heart]')
await page.screenshot({ path: '/tmp/shot-craft.png' })

await page.click('[data-testid=back]')
await page.click('[data-testid=open-gym]')
await page.waitForSelector('[data-testid=gym-screen]')
await page.click('[data-testid=block-pink]')
for (const index of [0, 7, 8, 15]) await page.click(`[data-testid=cell-${index}]`)
await page.click('[data-testid=block-gold]')
for (const index of [1, 6]) await page.click(`[data-testid=cell-${index}]`)
await page.click('[data-testid=block-teal]')
for (const index of [2, 5, 11, 12]) await page.click(`[data-testid=cell-${index}]`)
await page.click('[data-testid=gym-toggle]')
await page.screenshot({ path: '/tmp/shot-gym.png' })

await page.click('[data-testid=back]')
await page.waitForSelector('[data-testid=open-craft]')
const fit = await page.evaluate(() => ({
  scroll: document.querySelector('.app-body')?.scrollHeight,
  client: document.querySelector('.app-body')?.clientHeight,
}))
console.log('home fit', fit)
await page.screenshot({ path: '/tmp/shot-home.png' })
await browser.close()
