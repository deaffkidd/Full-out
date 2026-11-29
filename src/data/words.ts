import type { CustomList, WordItem } from '../types.ts'

function w(pattern: string, word: string, sentence: string, wrong?: string[], group?: string): WordItem {
  return { id: `${pattern}:${word}`, word, sentence, pattern, wrong, group }
}

export const LISTS: { id: string; title: string; tip: string }[] = [
  { id: 'mix', title: 'Mix my words', tip: 'Words you miss come back sooner. Mastered words rest.' },
  { id: 'short', title: 'Short vowels', tip: 'Short vowels say their sound, like a in clap and i in hit.' },
  { id: 'silent-e', title: 'Silent e', tip: 'Silent e at the end makes the vowel say its name.' },
  { id: 'ai-ay', title: 'AI and AY', tip: 'AI and AY usually say the long a sound.' },
  { id: 'ee-ea', title: 'EE and EA', tip: 'EE and EA often say the long e sound.' },
  { id: 'oa-ow', title: 'OA and OW', tip: 'OA and OW often say the long o sound.' },
  { id: 'digraphs', title: 'Digraphs', tip: 'Two letters, one sound: sh, ch, th, wh, ph.' },
  { id: 'r-controlled', title: 'R-controlled', tip: 'The r changes the vowel, like in start and turn.' },
  { id: 'doubling', title: 'Doubling rule', tip: 'Short vowel before -ed or -ing? Double the last consonant.' },
  { id: 'tion-sion', title: 'Tion and sion', tip: 'These endings say “shun,” like motion and decision.' },
  { id: 'homophones', title: 'Homophones', tip: 'Same sound, different spelling. Use the sentence.' },
  { id: 'tricky', title: 'Tricky words', tip: 'These words do not play fair. Learn the odd parts.' },
  { id: 'cheer', title: 'Cheer words', tip: 'Words from the mat, the music, and the meet.' },
]

export const WORDS: WordItem[] = [
  w('short', 'clap', 'The squad will clap on count one.'),
  w('short', 'hit', 'Hit the motion sharp and clean.'),
  w('short', 'jump', 'She will jump on count five.'),
  w('short', 'mat', 'Stand on the blue mat.'),
  w('short', 'stunt', 'The hit pose looks strong, like a stunt.'),
  w('short', 'block', 'Block your arms into a clean T.'),
  w('short', 'lift', 'Lift your arms into a high V.'),
  w('short', 'snap', 'Snap your hands to your hips.'),
  w('short', 'grip', 'Grip the poms tight.'),
  w('short', 'rest', 'Rest your voice, then cheer again.'),
  w('short', 'plan', 'Plan the routine one part at a time.'),
  w('short', 'spot', 'Find your spot on the tape.'),

  w('silent-e', 'make', 'Make a sharp T motion.'),
  w('silent-e', 'pose', 'Hold the pose and smile.'),
  w('silent-e', 'line', 'Line up for the jump section.'),
  w('silent-e', 'wave', 'Wave to the crowd at the end.'),
  w('silent-e', 'time', 'Keep time with the beat.'),
  w('silent-e', 'place', 'Place your feet on the tape mark.'),
  w('silent-e', 'shine', 'Let your smile shine for the judges.'),
  w('silent-e', 'note', 'The coach wrote a kind note.'),
  w('silent-e', 'huge', 'The ending got a huge cheer.'),
  w('silent-e', 'smile', 'Smile from the walk-in to the bow.'),

  w('ai-ay', 'train', 'The squad will train the chant.'),
  w('ai-ay', 'wait', 'Wait for count one.'),
  w('ai-ay', 'raise', 'Raise your poms high.'),
  w('ai-ay', 'paint', 'Paint a sign that says GO.'),
  w('ai-ay', 'stay', 'Stay in your formation.'),
  w('ai-ay', 'play', 'Play the music from the top.'),
  w('ai-ay', 'away', 'Step away from the edge of the mat.'),
  w('ai-ay', 'today', 'Today we add the jump section.'),
  w('ai-ay', 'always', 'Always point your toes in the pose.'),
  w('ai-ay', 'spray', 'Gold spray paint is for the sign.'),

  w('ee-ea', 'team', 'Our team hits the ending together.'),
  w('ee-ea', 'beat', 'Clap on the beat.'),
  w('ee-ea', 'clean', 'Clean motions look sharp.'),
  w('ee-ea', 'reach', 'Reach up for the final pose.'),
  w('ee-ea', 'please', 'Please hold still on the hit.'),
  w('ee-ea', 'need', 'We need one more 8-count.'),
  w('ee-ea', 'keep', 'Keep your chin up.'),
  w('ee-ea', 'ready', 'She is ready to go full out.'),
  w('ee-ea', 'lead', 'Lead the chant with a strong voice.'),
  w('ee-ea', 'cheer', 'The crowd will cheer at the bow.'),

  w('oa-ow', 'coach', 'The coach counts 5, 6, 7, 8.'),
  w('oa-ow', 'goal', 'Her goal is a full routine.'),
  w('oa-ow', 'show', 'Show the judges your smile.'),
  w('oa-ow', 'grow', 'Skills grow each practice.'),
  w('oa-ow', 'follow', 'Follow the captain to your spot.'),
  w('oa-ow', 'yellow', 'Yellow poms match the gold bow.'),
  w('oa-ow', 'crowd', 'The crowd claps the counts.'),
  w('oa-ow', 'bow', 'Take a bow at the end.'),
  w('oa-ow', 'throw', 'Do not throw your poms on the mat.'),
  w('oa-ow', 'know', 'Know your counts before the music.'),

  w('digraphs', 'chant', 'The chant starts the routine.'),
  w('digraphs', 'sharp', 'Sharp arms make the hit look clean.'),
  w('digraphs', 'finish', 'Finish with a bow.'),
  w('digraphs', 'three', 'Three jumps in a row.'),
  w('digraphs', 'when', 'When the music starts, smile.'),
  w('digraphs', 'phone', 'The phone plays the routine music.'),
  w('digraphs', 'shake', 'Shake out your hands.'),
  w('digraphs', 'thank', 'Thank your coach after practice.'),
  w('digraphs', 'check', 'Check your counts, then your spelling.'),
  w('digraphs', 'with', 'Jump with your team.'),

  w('r-controlled', 'start', 'Start on the left side of the mat.'),
  w('r-controlled', 'turn', 'Turn toward the audience.'),
  w('r-controlled', 'form', 'Hold your form in the pose.'),
  w('r-controlled', 'first', 'First, find your spot.'),
  w('r-controlled', 'sport', 'Cheer is her favorite sport.'),
  w('r-controlled', 'word', 'Say the word, then spell it.'),
  w('r-controlled', 'learn', 'Learn the chant in small parts.'),
  w('r-controlled', 'perform', 'Perform the ending full out.'),
  w('r-controlled', 'mark', 'Mark the routine before you go full out.'),
  w('r-controlled', 'circle', 'The squad makes a circle, then opens.'),

  w('doubling', 'clapping', 'The fans are clapping the beat.', ['claping', 'clapeping']),
  w('doubling', 'stepped', 'She stepped to her new spot.', ['steped', 'steppt']),
  w('doubling', 'planning', 'They are planning the walk-in.', ['planing', 'plannig']),
  w('doubling', 'skipping', 'She is skipping to the music.', ['skiping', 'skippping']),
  w('doubling', 'stopped', 'The music stopped on the hit.', ['stoped', 'stoppd']),
  w('doubling', 'grinning', 'She was grinning at the ending.', ['grining', 'grinningg']),
  w('doubling', 'dropped', 'She dropped a pom and kept going.', ['droped', 'droppd']),
  w('doubling', 'running', 'She is running the routine from the top.', ['runing', 'runnig']),
  w('doubling', 'hugged', 'The team hugged after the bow.', ['huged', 'hugd']),
  w('doubling', 'sitting', 'They are sitting for a quick stretch.', ['siting', 'sittting']),

  w('tion-sion', 'motion', 'That motion is called a high V.'),
  w('tion-sion', 'action', 'The dance section is full of action.'),
  w('tion-sion', 'station', 'Meet at the sign station.'),
  w('tion-sion', 'competition', 'The competition is on Saturday.'),
  w('tion-sion', 'celebration', 'The celebration bow uses gold poms.'),
  w('tion-sion', 'direction', 'Face the direction of the judges.'),
  w('tion-sion', 'attention', 'Give your attention to the coach.'),
  w('tion-sion', 'decision', 'The squad made a decision about the ending.'),
  w('tion-sion', 'permission', 'Ask permission before you leave the mat.'),
  w('tion-sion', 'formation', 'The formation opens on count five.'),

  w('homophones', 'their', 'The athletes lifted their poms.', ['there', "they're"], 'their'),
  w('homophones', 'there', 'Stand over there on the tape.', ['their', "they're"], 'their'),
  w('homophones', "they're", "They're ready for the hit.", ['their', 'there'], 'their'),
  w('homophones', 'to', 'Run to your spot.', ['too', 'two'], 'to'),
  w('homophones', 'too', 'The music is too fast.', ['to', 'two'], 'to'),
  w('homophones', 'two', 'Hold for two counts.', ['to', 'too'], 'to'),
  w('homophones', 'your', 'Point your toes.', ["you're", 'yore'], 'your'),
  w('homophones', "you're", "You're on count five.", ['your', 'yur'], 'your'),
  w('homophones', 'its', 'The sign lost its sticker.', ["it's", 'ites'], 'its'),
  w('homophones', "it's", "It's time for the jump section.", ['its', 'itz'], 'its'),
  w('homophones', 'hear', 'I can hear the beat.', ['here', 'heer'], 'hear'),
  w('homophones', 'here', 'Place the sign here.', ['hear', 'heer'], 'hear'),
  w('homophones', 'write', 'Write a chant for the squad.', ['right', 'rite'], 'write'),
  w('homophones', 'right', 'Step to the right.', ['write', 'rite'], 'write'),
  w('homophones', 'where', 'Where is your bow?', ['wear', 'wher'], 'where'),
  w('homophones', 'wear', 'Wear the navy uniform.', ['where', 'wair'], 'where'),
  w('homophones', 'one', 'Pass one pom to the left.', ['won', 'wun'], 'one'),
  w('homophones', 'won', 'The squad won a spirit award.', ['one', 'wun'], 'one'),
  w('homophones', 'for', 'This chant is for the crowd.', ['four', 'fore'], 'for'),
  w('homophones', 'four', 'Hold the pose for four counts.', ['for', 'fore'], 'for'),

  w('tricky', 'because', 'She smiled because the hit was clean.', ['becuase', 'becaus']),
  w('tricky', 'friend', 'A friend holds the sign.', ['freind', 'frend']),
  w('tricky', 'beautiful', 'The ending looks beautiful.', ['beatiful', 'beutiful']),
  w('tricky', 'enough', 'One run-through is enough for today.', ['enouf', 'enought']),
  w('tricky', 'again', 'Run the chant again.', ['agian', 'agen']),
  w('tricky', 'people', 'The people in the stands clap along.', ['peopel', 'peple']),
  w('tricky', 'different', 'Try a different jump shape.', ['diferent', 'diffrent']),
  w('tricky', 'through', 'They move through the formation.', ['thru', 'thorugh']),
  w('tricky', 'thought', 'She thought the count was five.', ['thoght', 'thawt']),
  w('tricky', 'caught', 'She caught the beat just in time.', ['cought', 'caugt']),
  w('tricky', 'especially', 'She especially loves the jump section.', ['especialy', 'expecially']),
  w('tricky', 'really', 'That pose is really sharp.', ['realy', 'relly']),
  w('tricky', 'until', 'Smile until the music ends.', ['untill', 'intil']),
  w('tricky', 'remember', 'Remember to snap on count eight.', ['rember', 'remeber']),
  w('tricky', 'favorite', 'Toe touch is her favorite jump.', ['favorit', 'favrite']),
  w('tricky', 'another', 'Add another 8-count to the dance.', ['anoter', 'anothr']),
  w('tricky', 'surprise', 'The gold bow was a surprise.', ['suprise', 'surprize']),
  w('tricky', 'finally', 'Finally the whole routine is filled.', ['finaly', 'finnaly']),
  w('tricky', 'rhythm', 'Keep the rhythm of the chant.', ['rythm', 'rhythym']),
  w('tricky', 'practice', 'Practice the walk-in slowly.', ['practise', 'practace']),

  w('cheer', 'routine', 'The routine has six parts.'),
  w('cheer', 'uniform', 'Her uniform is magenta and gold.'),
  w('cheer', 'audience', 'Smile at the audience.'),
  w('cheer', 'energy', 'Keep your energy up.'),
  w('cheer', 'balance', 'Balance, then hit the pose.'),
  w('cheer', 'athlete', 'She is a strong athlete.'),
  w('cheer', 'captain', 'The captain calls the first count.'),
  w('cheer', 'music', 'The music starts after the chant.'),
  w('cheer', 'stretch', 'Stretch your arms before you practice.'),
  w('cheer', 'together', 'Hit the motion together.'),
  w('cheer', 'confident', 'Look confident on the walk-in.'),
  w('cheer', 'breathe', 'Breathe, then start the chant.', ['breath', 'brethe']),
  w('cheer', 'award', 'They hope for a spirit award.'),
  w('cheer', 'spirit', 'Show your spirit at the ending.'),
  w('cheer', 'proud', 'Take a proud bow.'),
]

export function customWords(lists: CustomList[]): WordItem[] {
  return lists.flatMap((list) =>
    list.words.map((entry) => ({
      id: `custom:${list.id}:${entry.word.toLowerCase()}`,
      word: entry.word.toLowerCase(),
      sentence: entry.sentence,
      pattern: `custom:${list.id}`,
    })),
  )
}

export function poolFor(listId: string, lists: CustomList[]): WordItem[] {
  const custom = customWords(lists)
  if (listId === 'mix') return [...WORDS, ...custom]
  if (listId.startsWith('custom:')) return custom.filter((word) => word.pattern === listId)
  return WORDS.filter((word) => word.pattern === listId)
}

export function patternLabel(id: string, lists: CustomList[]): string {
  if (id.startsWith('custom:')) return lists.find((list) => `custom:${list.id}` === id)?.name ?? 'Your words'
  return LISTS.find((list) => list.id === id)?.title ?? 'Words'
}

export function listMeta(id: string, lists: CustomList[]): { title: string; tip: string } {
  const known = LISTS.find((list) => list.id === id)
  if (known) return known
  return { title: patternLabel(id, lists), tip: 'Words from your grown-up.' }
}
