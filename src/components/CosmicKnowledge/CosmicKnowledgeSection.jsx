import { useState } from 'react';
import { COSMIC_FACTS, QUIZ_QUESTIONS, COSMIC_FAQS } from '../../data/cosmicKnowledge';
import './CosmicKnowledgeSection.css';

export default function CosmicKnowledgeSection() {
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const currentQ = QUIZ_QUESTIONS[qIndex];

  const handleAnswer = (idx) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    if (idx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 < QUIZ_QUESTIONS.length) {
      setQIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setQuizDone(true);
    }
  };

  const resetQuiz = () => {
    setQIndex(0);
    setSelectedOption(null);
    setScore(0);
    setQuizDone(false);
  };

  return (
    <section id="cosmic-knowledge" className="section-shell cosmic-knowledge-section">
      <div className="section-header">
        <p className="section-kicker">09 — COSMIC KNOWLEDGE</p>
        <h2 className="section-title">Keep Looking Up</h2>
        <p className="section-lead">
          Test your astronomical intuition, explore cosmic discoveries, and
          uncover answers to timeless questions about the night sky.
        </p>
      </div>

      {/* Facts Row */}
      <div className="facts-grid">
        {COSMIC_FACTS.map((fact) => (
          <div key={fact.title} className="fact-card glass-panel">
            <h4>{fact.title}</h4>
            <p>{fact.text}</p>
          </div>
        ))}
      </div>

      {/* Quiz + FAQ Grid */}
      <div className="knowledge-split">
        {/* Interactive Quiz */}
        <div className="quiz-card glass-panel">
          <p className="telemetry-kicker">Astronomy Quiz</p>
          {!quizDone ? (
            <>
              <p className="quiz-progress">
                Question {qIndex + 1} of {QUIZ_QUESTIONS.length}
              </p>
              <h3 className="quiz-question">{currentQ.question}</h3>
              <div className="quiz-options">
                {currentQ.options.map((opt, idx) => {
                  const isCorrect = idx === currentQ.correctIndex;
                  const isSelected = idx === selectedOption;
                  let stateClass = '';
                  if (selectedOption !== null) {
                    if (isCorrect) stateClass = 'is-correct';
                    else if (isSelected) stateClass = 'is-wrong';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`quiz-option ${stateClass}`}
                      onClick={() => handleAnswer(idx)}
                      disabled={selectedOption !== null}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {selectedOption !== null && (
                <div className="quiz-feedback">
                  <p>{currentQ.explanation}</p>
                  <button type="button" className="pill-btn" onClick={handleNextQuestion}>
                    {qIndex + 1 < QUIZ_QUESTIONS.length ? 'Next Question' : 'See Results'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="quiz-complete">
              <h3>
                You scored {score} / {QUIZ_QUESTIONS.length}
              </h3>
              <p>
                {score === QUIZ_QUESTIONS.length
                  ? 'Stellar! You navigate the cosmos like an astronomer.'
                  : 'Great exploration—every stargazer learns something new each night.'}
              </p>
              <button type="button" className="pill-btn" onClick={resetQuiz}>
                Retake Quiz
              </button>
            </div>
          )}
        </div>

        {/* FAQs */}
        <div className="faq-card glass-panel">
          <p className="telemetry-kicker">Frequently Asked Questions</p>
          <div className="faq-list">
            {COSMIC_FAQS.map((item, idx) => (
              <div key={item.q} className="faq-item">
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  aria-expanded={openFaq === idx}
                >
                  <span>{item.q}</span>
                  <span>{openFaq === idx ? '−' : '+'}</span>
                </button>
                {openFaq === idx && <p className="faq-answer">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Final Cinematic Message */}
      <footer className="cosmic-footer">
        <p className="cosmic-closing-quote">
          “Somewhere, something incredible is waiting to be known.”
        </p>
        <p className="cosmic-closing-sub">
          CONSTELLATION — Every Star Has a Story. Every Constellation Has a Universe.
        </p>
      </footer>
    </section>
  );
}
