// Short guided routes through the atlas. Each step is [concept name, why it comes next].
// Names must match public/concepts.json exactly; `npm run validate-data` checks them.
export const PATHS = [
  {
    slug: 'free-will',
    title: 'Free will',
    note: 'Are your choices really yours?',
    steps: [
      ['Free Will vs Determinism', 'Start with the question itself: if everything has a cause, were your choices ever open?'],
      ['Causation', 'The worry rests on causes. Hume asks what we actually see when one thing makes another happen.'],
      ['Philosophy of Action', 'Now look from the inside: what makes raising your arm different from your arm going up?'],
      ['Free Will and Moral Responsibility', 'Perhaps we need less freedom than we thought to be held responsible.'],
      ['Moral Luck', 'But we praise and blame people for things they never controlled.'],
      ['Freedom and Responsibility', 'Sartre turns the question round: you cannot escape choosing.'],
      ['Karma and Free Will', 'End with an older view, in which past actions shape you without settling what you do next.'],
    ],
  },
  {
    slug: 'knowledge',
    title: 'What can I know?',
    note: 'From total doubt to a modest answer',
    steps: [
      ['Skepticism', 'Begin by doubting everything, and see how much is left.'],
      ['Cogito Ergo Sum', 'Descartes finds one thing that doubt cannot touch.'],
      ['Rationalism', 'If reason found that, perhaps reason can find the rest.'],
      ['Empiricism', 'Locke disagrees: the mind starts empty, and experience fills it.'],
      ['The Problem of Induction', 'Yet experience only tells us about the past. Why trust it about tomorrow?'],
      ['The Gettier Problem', 'Even a belief that is true and well supported can be right by accident.'],
      ['Epistemic Humility', 'Where does that leave us? Confident enough to act, and open to being wrong.'],
    ],
  },
  {
    slug: 'right-and-wrong',
    title: 'Right and wrong',
    note: 'Four ways to decide, and how to test them',
    steps: [
      ['The Trolley Problem', 'Start with a hard case, and notice what your instinct says.'],
      ['Utilitarianism', 'One answer: count the consequences and do the most good.'],
      ['Categorical Imperative', 'Kant objects that some things are wrong however good the result.'],
      ['Virtue Ethics', 'Aristotle asks a different question: what kind of person should I be?'],
      ['Care Ethics', 'Others start from the people who depend on us, not from principles.'],
      ['Ubuntu', 'An African tradition goes further: we become persons through one another.'],
      ['Moral Relativism', 'With so many answers, is any of them right for everyone?'],
    ],
  },
  {
    slug: 'meaning',
    title: 'The meaning of life',
    note: 'What to do when the universe is silent',
    steps: [
      ['Nihilism', 'Face the worst case first: perhaps nothing matters.'],
      ['The Absurd', 'Camus finds the trouble in the gap between our need for meaning and a silent world.'],
      ['The Leap of Faith', 'Kierkegaard crosses that gap by faith, where reason cannot follow.'],
      ['Absurdism and Revolt', 'Camus refuses the leap, and lives fully without it.'],
      ['Existentialism', 'If no purpose is given, you are free to make one, and answerable for it.'],
      ['Eternal Recurrence', 'Nietzsche’s test: would you live this same life again, for ever?'],
      ['The Meaning of Life', 'Finish with a recent, practical account of what makes a life meaningful.'],
    ],
  },
  {
    slug: 'mind-and-machines',
    title: 'Minds and machines',
    note: 'Could a computer ever think, or feel?',
    steps: [
      ['The Mind-Body Problem', 'First, the old puzzle: how does a thought move an arm?'],
      ['Substance Dualism', 'Descartes answers that mind and body are two different kinds of thing.'],
      ['Functionalism', 'A rival view: a mind is what it does, whatever it is made of.'],
      ['The Turing Test', 'If so, a machine that talks like us might deserve the same credit.'],
      ['Chinese Room', 'Searle replies that following rules is not understanding.'],
      ['Hard Problem of Consciousness', 'And why should any of this processing feel like something?'],
      ['Artificial Intelligence and Mind', 'Bring it together, and ask what today’s machines do and do not show.'],
    ],
  },
  {
    slug: 'who-am-i',
    title: 'Who am I?',
    note: 'The self, from a ship to a story',
    steps: [
      ['The Ship of Theseus', 'Warm up with a ship: replace every plank, and is it still the same one?'],
      ['Personal Identity', 'Now ask it of yourself. What links you to the child you were?'],
      ['Memory and Personal Identity', 'Locke says memory does. But memories fade, and some are false.'],
      ['Bundle Theory', 'Hume looked inside for a self and found only passing experiences.'],
      ['Anatta', 'The Buddha had taught something close, as a way out of suffering.'],
      ['Brahman and Atman', 'The Upanishads answer the other way: the deepest self is real, and more than personal.'],
      ['Narrative Identity', 'Perhaps the self is neither thing nor illusion, but a story you keep telling.'],
    ],
  },
  {
    slug: 'fair-society',
    title: 'A fair society',
    note: 'Why obey, and who gets what',
    steps: [
      ['State of Nature', 'Imagine life with no government at all. Would you want one?'],
      ['Social Contract', 'If so, authority rests on agreement, and agreement has terms.'],
      ['Liberalism', 'Locke’s terms: government is there to protect the individual.'],
      ['Original Position', 'Rawls asks which rules you would choose without knowing who you would be.'],
      ['Property Rights and Libertarianism', 'Nozick answers that fairness is about how things were acquired, not how they are shared.'],
      ['The Capabilities Approach', 'Sen changes the measure: what are people actually able to do and be?'],
      ['Civil Disobedience', 'And when the rules are unjust, may you break them?'],
    ],
  },
]

export const pathBySlug = (slug) => PATHS.find((p) => p.slug === slug) || null
