export const ROUND = 5

const sentences = text => text.split(/(?<=[.!?])\s+(?=[A-Z“"'])/)
const stems = name => name.toLowerCase().match(/\p{L}{4,}/gu)?.map(w => w.slice(0, 5)) || [name.toLowerCase()]

/** A sentence about the concept that does not give its name away, or null. */
export function clue(concept) {
  const given = stems(concept.name)
  const fits = sentences(concept.description).filter(s => s.length >= 70 && s.length <= 320 && !given.some(w => s.toLowerCase().includes(w)))
  return fits[0] || null
}

function pick(list, count, random) {
  const pool = [...list]
  return Array.from({ length: Math.min(count, pool.length) }, () => pool.splice(Math.floor(random() * pool.length), 1)[0])
}

/** Questions of one clue and four names from the same tradition, so the wrong answers are believable. */
export function makeQuiz(concepts, random = Math.random) {
  const usable = concepts.filter(c => clue(c) && concepts.filter(o => o.category === c.category).length >= 4)
  return pick(usable, ROUND, random).map(answer => {
    const others = pick(concepts.filter(c => c.category === answer.category && c.name !== answer.name), 3, random)
    return { answer, clue: clue(answer), options: pick([answer, ...others], 4, random).map(c => c.name) }
  })
}
