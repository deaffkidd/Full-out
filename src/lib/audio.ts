let enabled = true
let ctx: AudioContext | null = null
let speakTimer = 0

export function setSoundEnabled(on: boolean): void {
  enabled = on
  if (!on) cancelSpeak()
}

export function unlockAudio(): void {
  try {
    const audio = context()
    if (audio.state === 'suspended') void audio.resume()
  } catch {
    /* ignore */
  }
  try {
    const synth = window.speechSynthesis
    if (!synth) return
    synth.resume()
    const primer = new SpeechSynthesisUtterance(' ')
    primer.volume = 0
    synth.speak(primer)
  } catch {
    /* ignore */
  }
}

function context(): AudioContext {
  if (!ctx) ctx = new AudioContext()
  return ctx
}

function tone(freq: number, when: number, dur: number, type: OscillatorType, gain = 0.05): void {
  const audio = context()
  const osc = audio.createOscillator()
  const amp = audio.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, when)
  amp.gain.setValueAtTime(gain, when)
  amp.gain.exponentialRampToValueAtTime(0.0001, when + dur)
  osc.connect(amp)
  amp.connect(audio.destination)
  osc.start(when)
  osc.stop(when + dur + 0.02)
}

function noise(when: number, dur: number, gain = 0.12): void {
  const audio = context()
  const length = Math.max(1, Math.floor(audio.sampleRate * dur))
  const buffer = audio.createBuffer(1, length, audio.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  const source = audio.createBufferSource()
  source.buffer = buffer
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1600
  const amp = audio.createGain()
  amp.gain.setValueAtTime(gain, when)
  amp.gain.exponentialRampToValueAtTime(0.0001, when + dur)
  source.connect(filter)
  filter.connect(amp)
  amp.connect(audio.destination)
  source.start(when)
  source.stop(when + dur)
}

function safe(play: () => void): void {
  if (!enabled) return
  try {
    play()
  } catch {
    /* ignore */
  }
}

export function playCorrect(): void {
  safe(() => {
    const now = context().currentTime
    tone(523.25, now, 0.12, 'triangle', 0.05)
    tone(659.25, now + 0.09, 0.12, 'triangle', 0.05)
    tone(783.99, now + 0.18, 0.22, 'triangle', 0.06)
  })
}

export function playAlmost(): void {
  safe(() => {
    const now = context().currentTime
    tone(392, now, 0.08, 'sine', 0.03)
    tone(311, now + 0.08, 0.12, 'sine', 0.025)
  })
}

export function playCheer(): void {
  safe(() => {
    const now = context().currentTime
    noise(now, 0.06, 0.14)
    noise(now + 0.16, 0.06, 0.14)
    noise(now + 0.32, 0.07, 0.16)
    tone(392, now + 0.48, 0.16, 'triangle', 0.04)
    tone(523.25, now + 0.6, 0.28, 'triangle', 0.05)
  })
}

export function playUnlock(): void {
  safe(() => {
    const now = context().currentTime
    tone(523.25, now, 0.1, 'triangle', 0.05)
    tone(659.25, now + 0.1, 0.1, 'triangle', 0.05)
    tone(783.99, now + 0.2, 0.1, 'triangle', 0.05)
    tone(1046.5, now + 0.3, 0.28, 'triangle', 0.06)
    noise(now + 0.28, 0.08, 0.1)
  })
}

export function playTick(): void {
  safe(() => {
    const now = context().currentTime
    tone(880, now, 0.05, 'square', 0.02)
  })
}

export function cancelSpeak(): void {
  window.clearTimeout(speakTimer)
  try {
    window.speechSynthesis?.cancel()
  } catch {
    /* ignore */
  }
}

export function speak(text: string, rate = 0.92): void {
  if (!enabled) return
  const synth = window.speechSynthesis
  if (!synth || !text.trim()) return
  window.clearTimeout(speakTimer)
  try {
    synth.cancel()
  } catch {
    /* ignore */
  }
  speakTimer = window.setTimeout(() => {
    try {
      const utter = new SpeechSynthesisUtterance(text)
      utter.rate = rate
      utter.lang = 'en-US'
      const voices = synth.getVoices()
      const voice = voices.find((item) => item.lang === 'en-US') ?? voices.find((item) => item.lang.startsWith('en'))
      if (voice) utter.voice = voice
      synth.resume()
      synth.speak(utter)
    } catch {
      /* ignore */
    }
  }, 80)
}
