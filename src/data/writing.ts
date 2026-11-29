import type { WriteMode } from '../types.ts'

export type FixWord = { text: string; correct: string; options?: string[] }

export type FixTask = {
  id: string
  words: FixWord[]
  end: string
  correctEnd: '.' | '!' | '?'
}

export type BuildTask = {
  id: string
  clue: string
  tokens: string[]
  answer: string
}

export type ExpandTask = {
  id: string
  base: string
  choices: { word: string; result: string }[]
}

export type PromptTask = {
  id: string
  prompt: string
  bank: string[]
  starter: string
}

export const FIX_TASKS: FixTask[] = [
  {
    id: 'fix-clap',
    words: [
      { text: 'the', correct: 'The' },
      { text: 'squad', correct: 'squad' },
      { text: 'claped', correct: 'clapped', options: ['clapped', 'claped', 'clappd'] },
      { text: 'on', correct: 'on' },
      { text: 'count', correct: 'count' },
      { text: 'one', correct: 'one' },
    ],
    end: '',
    correctEnd: '.',
  },
  {
    id: 'fix-smile',
    words: [
      { text: 'she', correct: 'She' },
      { text: 'forgeted', correct: 'forgot', options: ['forgot', 'forgeted', 'forgott'] },
      { text: 'to', correct: 'to' },
      { text: 'smile', correct: 'smile' },
    ],
    end: '.',
    correctEnd: '.',
  },
  {
    id: 'fix-beat',
    words: [
      { text: 'can', correct: 'Can' },
      { text: 'the', correct: 'the' },
      { text: 'team', correct: 'team' },
      { text: 'hear', correct: 'hear' },
      { text: 'the', correct: 'the' },
      { text: 'beat', correct: 'beat' },
    ],
    end: '',
    correctEnd: '?',
  },
  {
    id: 'fix-ready',
    words: [
      { text: 'their', correct: "They're", options: ["They're", 'Their', 'There'] },
      { text: 'going', correct: 'going' },
      { text: 'to', correct: 'to' },
      { text: 'the', correct: 'the' },
      { text: 'mat', correct: 'mat' },
    ],
    end: '',
    correctEnd: '.',
  },
  {
    id: 'fix-are',
    words: [
      { text: 'we', correct: 'We' },
      { text: 'is', correct: 'are', options: ['are', 'is', 'am'] },
      { text: 'ready', correct: 'ready' },
      { text: 'now', correct: 'now' },
    ],
    end: '',
    correctEnd: '.',
  },
  {
    id: 'fix-sign',
    words: [
      { text: 'put', correct: 'Put' },
      { text: 'the', correct: 'the' },
      { text: 'sign', correct: 'sign' },
      { text: 'over', correct: 'over' },
      { text: 'their', correct: 'there', options: ['there', 'their', "they're"] },
    ],
    end: '.',
    correctEnd: '.',
  },
  {
    id: 'fix-really',
    words: [
      { text: 'the', correct: 'The' },
      { text: 'pose', correct: 'pose' },
      { text: 'was', correct: 'was' },
      { text: 'realy', correct: 'really', options: ['really', 'realy', 'realey'] },
      { text: 'sharp', correct: 'sharp' },
    ],
    end: '',
    correctEnd: '.',
  },
  {
    id: 'fix-wow',
    words: [
      { text: 'wow', correct: 'Wow' },
      { text: 'that', correct: 'that' },
      { text: 'hit', correct: 'hit' },
      { text: 'was', correct: 'was' },
      { text: 'clean', correct: 'clean' },
    ],
    end: '',
    correctEnd: '!',
  },
]

export const BUILD_TASKS: BuildTask[] = [
  {
    id: 'build-clap',
    clue: 'Tell the squad when to clap.',
    tokens: ['We', 'clap', 'on', 'count', 'one', '.'],
    answer: 'We clap on count one.',
  },
  {
    id: 'build-sharp',
    clue: 'Describe the motion.',
    tokens: ['Hit', 'the', 'motion', 'sharp', 'and', 'clean', '.'],
    answer: 'Hit the motion sharp and clean.',
  },
  {
    id: 'build-bow',
    clue: 'How does the routine end?',
    tokens: ['The', 'squad', 'takes', 'a', 'proud', 'bow', '.'],
    answer: 'The squad takes a proud bow.',
  },
  {
    id: 'build-smile',
    clue: 'What do you do for the judges?',
    tokens: ['Smile', 'at', 'the', 'judges', 'and', 'hold', '.'],
    answer: 'Smile at the judges and hold.',
  },
  {
    id: 'build-energy',
    clue: 'Say what the team is full of.',
    tokens: ['Our', 'team', 'is', 'full', 'of', 'energy', '.'],
    answer: 'Our team is full of energy.',
  },
  {
    id: 'build-spot',
    clue: 'Where do your feet go?',
    tokens: ['Step', 'to', 'your', 'spot', 'on', 'the', 'mat', '.'],
    answer: 'Step to your spot on the mat.',
  },
]

export const EXPAND_TASKS: ExpandTask[] = [
  {
    id: 'ex-routine',
    base: 'The routine is new.',
    choices: [
      { word: 'bright', result: 'The routine is bright and new.' },
      { word: 'fast', result: 'The routine is fast and new.' },
      { word: 'bold', result: 'The routine is bold and new.' },
    ],
  },
  {
    id: 'ex-mat',
    base: 'The mat is blue.',
    choices: [
      { word: 'wide', result: 'The wide mat is blue.' },
      { word: 'springy', result: 'The mat is springy and blue.' },
      { word: 'quiet', result: 'The quiet mat is blue.' },
    ],
  },
  {
    id: 'ex-bow',
    base: 'Her bow is gold.',
    choices: [
      { word: 'sparkly', result: 'Her sparkly bow is gold.' },
      { word: 'tiny', result: 'Her tiny bow is gold.' },
      { word: 'huge', result: 'Her huge bow is gold.' },
    ],
  },
  {
    id: 'ex-chant',
    base: 'The chant is loud.',
    choices: [
      { word: 'short', result: 'The short chant is loud.' },
      { word: 'proud', result: 'The proud chant is loud.' },
      { word: 'clear', result: 'The chant is loud and clear.' },
    ],
  },
  {
    id: 'ex-jump',
    base: 'The jump was high.',
    choices: [
      { word: 'sharp', result: 'The jump was sharp and high.' },
      { word: 'quick', result: 'The quick jump was high.' },
      { word: 'strong', result: 'The strong jump was high.' },
    ],
  },
  {
    id: 'ex-ending',
    base: 'The ending was great.',
    choices: [
      { word: 'smooth', result: 'The ending was smooth and great.' },
      { word: 'brave', result: 'The brave ending was great.' },
      { word: 'golden', result: 'The golden ending was great.' },
    ],
  },
]

export const STORY_TASKS: PromptTask[] = [
  {
    id: 'story-walk',
    prompt: 'Your squad walks into a big gym. What happens in the first minute?',
    bank: ['mat', 'music', 'breath', 'smile', 'coach'],
    starter: 'Our squad walked onto the mat.',
  },
  {
    id: 'story-ending',
    prompt: 'Invent a brand-new ending for the routine. What does the crowd see?',
    bank: ['bow', 'pose', 'crowd', 'gold', 'together'],
    starter: 'The ending starts with a tall pose.',
  },
  {
    id: 'story-sign',
    prompt: 'You make a sign for your squad to hold at the competition.',
    bank: ['paint', 'letters', 'bold', 'cheer', 'gold'],
    starter: 'I painted a bold sign.',
  },
  {
    id: 'story-count',
    prompt: 'A teammate forgets a count. How do you help?',
    bank: ['friend', 'count', 'calm', 'again', 'team'],
    starter: 'I stayed calm and helped my friend.',
  },
]

export const THREE_TASKS: PromptTask[] = [
  {
    id: 'three-walk',
    prompt: 'Describe your walk-in in three sentences.',
    bank: ['smile', 'spot', 'arms', 'music', 'team'],
    starter: 'I walk in with a smile.',
  },
  {
    id: 'three-jump',
    prompt: 'Tell about a jump you want in your routine.',
    bank: ['toe', 'high', 'sharp', 'counts', 'land'],
    starter: 'I want a toe touch in the routine.',
  },
  {
    id: 'three-end',
    prompt: 'What should the crowd see at the very end?',
    bank: ['bow', 'hold', 'gold', 'proud', 'still'],
    starter: 'The crowd should see a proud bow.',
  },
  {
    id: 'three-sign',
    prompt: 'Write three sentences about a sign for your squad.',
    bank: ['letters', 'paint', 'bold', 'hold', 'cheer'],
    starter: 'Our sign has bold letters.',
  },
]

export const WRITE_MODES: { id: WriteMode; title: string; detail: string }[] = [
  { id: 'fix', title: 'Fix the sentence', detail: 'Capitals, end marks, and spelling' },
  { id: 'build', title: 'Build a chant', detail: 'Tap the words into order' },
  { id: 'expand', title: 'Add a describing word', detail: 'Make a short sentence bigger' },
  { id: 'story', title: 'Story spark', detail: 'A few sentences and a word bank' },
  { id: 'three', title: 'Write 3 sentences', detail: 'Capital, end mark, makes sense' },
]
