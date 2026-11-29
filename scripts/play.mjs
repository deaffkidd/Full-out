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
page.on('console', (msg) => {
  if (msg.type() === 'error') console.log('CONSOLE', msg.text())
})
await page.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1, hasTouch: true, isMobile: true })

async function wordNow() {
  const prompt = await page.$eval('[data-testid=prompt]', (el) => el.textContent?.trim() ?? '')
  const found = WORDS.find((item) => cloze(item.sentence, item.word) === prompt)
  if (!found) throw new Error(`No match for prompt: ${prompt}`)
  return found
}

async function clickLetter(letter) {
  const clicked = await page.evaluate((target) => {
    const buttons = [...document.querySelectorAll('[data-testid=bank-letter]')]
    const button = buttons.find((el) => el.textContent?.trim() === target && !el.hasAttribute('disabled'))
    if (!button) return false
    button.click()
    return true
  }, letter)
  if (!clicked) throw new Error(`missing bank letter ${letter}`)
}

async function answer() {
  const kind = await page.$eval('[data-testid=activity]', (el) => el.getAttribute('data-kind'))
  const word = await wordNow()
  if (kind === 'pick') {
    const clicked = await page.evaluate((target) => {
      const button = [...document.querySelectorAll('[data-testid=choice]')].find((el) => el.textContent?.trim() === target)
      if (!button) return false
      button.click()
      return true
    }, word.word)
    if (!clicked) throw new Error(`choice missing ${word.word}`)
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
  } else throw new Error(`unknown ${kind}`)
  await page.waitForSelector('[data-testid=next]')
}

await page.goto('http://127.0.0.1:8734/', { waitUntil: 'networkidle0' })
await page.type('[data-testid=name-input]', 'Riley')
await page.click('[data-testid=avatar-pony]')
await page.click('[data-testid=begin]')
await page.waitForSelector('[data-testid=start-spelling]')
await page.screenshot({ path: '/tmp/shot-home.png' })

await page.click('[data-testid=start-spelling]')
await page.click('[data-testid=list-mix]')
await page.waitForSelector('[data-testid=activity]')
await page.screenshot({ path: '/tmp/shot-spell.png' })

let missed = false
for (let i = 0; i < 6; i += 1) {
  const kind = await page.$eval('[data-testid=activity]', (el) => el.getAttribute('data-kind'))
  const word = await wordNow()
  console.log(i, kind, word.word)
  if (!missed && (kind === 'pick' || kind === 'type')) {
    missed = true
    if (kind === 'pick') {
      await page.evaluate((target) => {
        const buttons = [...document.querySelectorAll('[data-testid=choice]')]
        const wrong = buttons.find((el) => el.textContent?.trim() !== target) ?? buttons[0]
        wrong?.click()
      }, word.word)
    } else {
      await page.type('[data-testid=spell-input]', 'zzzz')
      await page.click('[data-testid=check]')
    }
  } else {
    await answer()
  }
  await page.waitForSelector('[data-testid=next]')
  await page.click('[data-testid=next]')
  if (i < 5) await page.waitForSelector('[data-testid=activity]')
}
await page.waitForSelector('[data-testid=celebrate]')
await page.screenshot({ path: '/tmp/shot-celebrate.png' })
const offer = await page.$('[data-testid=add-reward]')
if (offer) await offer.click()
await page.click('[data-testid=go-home]')
await page.waitForSelector('[data-testid=open-locker]')
await page.click('[data-testid=open-locker]')
await page.waitForSelector('[data-testid=locker]')
await page.screenshot({ path: '/tmp/shot-locker.png' })
await page.click('[data-testid=back]')
await page.click('[data-testid=start-writing]')
await page.click('[data-testid=write-fix]')
await page.waitForSelector('[data-testid=fix-card]')
await page.screenshot({ path: '/tmp/shot-write.png' })

await page.goto('http://127.0.0.1:8734/', { waitUntil: 'networkidle0' })
const name = await page.$eval('.kicker', (el) => el.textContent)
console.log('persisted', name)
await page.click('[data-testid=parent-link]')
const question = await page.$eval('[data-testid=gate-question]', (el) => el.textContent ?? '')
const match = question.match(/(\d+) × (\d+)/)
const product = Number(match?.[1]) * Number(match?.[2])
console.log('gate', question, product)
for (const digit of String(product)) await page.evaluate((d) => {
  const button = [...document.querySelectorAll('.pad button')].find((el) => el.textContent?.trim() === d)
  button?.click()
}, digit)
await page.evaluate(() => {
  const button = [...document.querySelectorAll('.pad button')].find((el) => el.textContent?.trim() === 'OK')
  button?.click()
})
await page.waitForSelector('[data-testid=parent-dash]')
await page.screenshot({ path: '/tmp/shot-parent.png' })
await page.evaluate(() => {
  const setValue = (el, value) => {
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
    setter?.call(el, value)
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const inputs = [...document.querySelectorAll('.parent input, .parent textarea')]
  const name = inputs.find((el) => el.getAttribute('placeholder') === 'Meet week words')
  const words = inputs.find((el) => el.tagName === 'TEXTAREA')
  if (name) setValue(name, 'Meet week')
  if (words) setValue(words, 'pyramid | The squad holds a pyramid pose.')
})
await page.evaluate(() => {
  const button = [...document.querySelectorAll('button')].find((el) => el.textContent?.trim() === 'Save list')
  button?.click()
})
await page.waitForFunction(() => document.body.innerText.includes('Added 1 word'))
console.log('custom list saved')
await page.click('[data-testid=toggle-font]')
await page.click('[data-testid=toggle-timer]')
const flags = await page.evaluate(() => ({
  dyslexia: document.documentElement.classList.contains('dyslexia'),
  text: document.body.innerText.includes('Meet week'),
}))
console.log(flags)

const reg = await page.evaluate(async () => {
  const ready = await navigator.serviceWorker.ready
  return { scope: ready.scope, controlled: !!navigator.serviceWorker.controller }
})
console.log('sw', reg)
await page.setOfflineMode(true)
await page.reload({ waitUntil: 'domcontentloaded' })
const offlineText = await page.evaluate(() => document.body.innerText.slice(0, 180))
console.log('offline', offlineText.replaceAll('\n', ' | '))
await browser.close()
