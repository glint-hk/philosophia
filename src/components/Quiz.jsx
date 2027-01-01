import { useEffect, useRef, useState } from 'react'
import { makeQuiz } from '../utils/quiz'

export function Quiz({ concepts, onSelect }) {
  const [quiz, setQuiz] = useState(null)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState([])
  const headingRef = useRef(null)

  // Each new question replaces the button that was just pressed, so move focus with it
  useEffect(() => {
    if (quiz) headingRef.current?.focus({ preventScroll: true })
  }, [quiz, step])

  function start() {
    setQuiz(makeQuiz(concepts))
    setStep(0)
    setAnswers([])
  }

  const question = quiz?.[step]
  const answer = answers[step]
  const right = quiz ? quiz.filter((q, i) => q.answer.name === answers[i]).length : 0

  return (
    <section className="quiz" aria-labelledby="quiz-title">
      <div className="quiz-card">
        {!quiz && (
          <>
            <p className="section-kicker">Test yourself</p>
            <h2 id="quiz-title">Which idea is this?</h2>
            <p>Five short clues. Name the idea each one describes.</p>
            <button className="hero-primary" onClick={start}>Start the quiz</button>
          </>
        )}
        {question && (
          <>
            <p className="section-kicker">Clue {step + 1} of {quiz.length} · {question.answer.category}</p>
            <h2 id="quiz-title" ref={headingRef} tabIndex={-1} className="quiz-clue">{question.clue}</h2>
            <div className="quiz-options" role="group" aria-label="Your answer">
              {question.options.map(name => {
                const correct = name === question.answer.name
                const state = !answer ? '' : correct ? 'right' : name === answer ? 'wrong' : 'other'
                return (
                  <button key={name} className={`quiz-option ${state}`} aria-disabled={Boolean(answer)} onClick={() => !answer && setAnswers([...answers, name])}>
                    {name}
                    {state === 'right' && <span>✓ <span className="sr-only">Correct answer</span></span>}
                    {state === 'wrong' && <span>× <span className="sr-only">Your answer</span></span>}
                  </button>
                )
              })}
            </div>
            <div className="quiz-foot">
              <p role="status">{answer && (answer === question.answer.name ? 'That’s right.' : `It is ${question.answer.name}.`)}</p>
              {answer && (
                <div>
                  <button className="hero-secondary" onClick={() => onSelect(question.answer)}>Read about it</button>
                  <button className="hero-primary" onClick={() => setStep(step + 1)}>{step + 1 < quiz.length ? 'Next clue' : 'See your score'}</button>
                </div>
              )}
            </div>
          </>
        )}
        {quiz && !question && (
          <>
            <p className="section-kicker">Your score</p>
            <h2 id="quiz-title" ref={headingRef} tabIndex={-1}>{right} of {quiz.length}</h2>
            <p>{right === quiz.length ? 'Every one of them.' : 'Open any of these to read more.'}</p>
            <ul className="quiz-review">
              {quiz.map((q, i) => (
                <li key={q.answer.name}><button onClick={() => onSelect(q.answer)}><span aria-hidden="true">{answers[i] === q.answer.name ? '✓' : '×'}</span>{q.answer.name}<span className="sr-only">{answers[i] === q.answer.name ? ' (you got this)' : ' (missed)'}</span></button></li>
              ))}
            </ul>
            <button className="hero-primary" onClick={start}>Five more</button>
          </>
        )}
      </div>
    </section>
  )
}
