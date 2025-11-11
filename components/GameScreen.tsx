import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { Student, Question, Result } from '../types';
import { GamePhase } from '../types';
import Wheel from './Wheel';
import Confetti from './Confetti';

interface GameScreenProps {
  initialStudents: Student[];
  questions: Question[];
  onGameEnd: (results: Result[]) => void;
  onReturnToSetup: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ initialStudents, questions, onGameEnd, onReturnToSetup }) => {
  const [phase, setPhase] = useState<GamePhase>(GamePhase.READY_TO_SPIN);
  const [availableStudents, setAvailableStudents] = useState<Student[]>(initialStudents);
  const [calledStudents, setCalledStudents] = useState<Student[]>([]);
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>(questions);
  const [currentStudent, setCurrentStudent] = useState<Student | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [timer, setTimer] = useState(30);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Memoize shuffled questions for consistent random order throughout the game
  const shuffledQuestions = useMemo(() => [...questions].sort(() => Math.random() - 0.5), [questions]);

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop any previous speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'vi-VN';
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    } else {
      console.warn('Speech synthesis not supported in this browser.');
    }
  };

  const selectRandomQuestion = useCallback(() => {
    if (availableQuestions.length === 0) {
      setAvailableQuestions(shuffledQuestions); // Reset if all questions have been used
      return shuffledQuestions[0];
    }
    const randomIndex = Math.floor(Math.random() * availableQuestions.length);
    const question = availableQuestions[randomIndex];
    setAvailableQuestions(availableQuestions.filter((_, i) => i !== randomIndex));
    return question;
  }, [availableQuestions, shuffledQuestions]);

  const handleSpin = () => {
    setPhase(GamePhase.SPINNING);
  };
  
  const handleSpinEnd = (winner: Student) => {
    setCurrentStudent(winner);
    setPhase(GamePhase.STUDENT_SELECTED);
    setAvailableStudents(availableStudents.filter(s => s.id !== winner.id));
    setCalledStudents([...calledStudents, winner]);
  };
  
  const handleAnswer = (answerIndex: number, time: number) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedAnswer(answerIndex);
    const isCorrect = answerIndex === currentQuestion?.correctAnswer;

    if (isCorrect) {
      speak("Chúc mừng em, câu trả lời thật chính xác!");
    } else {
      speak("Tiếc quá, sai rồi!");
    }

    if (currentStudent && currentQuestion) {
        setResults([...results, { studentName: currentStudent.name, question: currentQuestion, isCorrect, timeTaken: 30 - time }]);
    }
    
    setTimeout(() => {
        setPhase(GamePhase.ANSWER_RESULT);
    }, 500);
  };

  useEffect(() => {
    // Fix: Use ReturnType<typeof setTimeout> for browser compatibility instead of NodeJS.Timeout.
    let timeoutId: ReturnType<typeof setTimeout>;
    if (phase === GamePhase.STUDENT_SELECTED) {
      timeoutId = setTimeout(() => {
        const nextQuestion = selectRandomQuestion();
        setCurrentQuestion(nextQuestion);
        setPhase(GamePhase.QUESTION_TIME);

        setIsAnswered(false);
        setSelectedAnswer(null);
        setTimer(30);
      }, 5000);
    }
    return () => clearTimeout(timeoutId);
  }, [phase, selectRandomQuestion]);

  useEffect(() => {
    // Fix: Use ReturnType<typeof setInterval> for browser compatibility instead of NodeJS.Timeout.
    let intervalId: ReturnType<typeof setInterval>;
    if (phase === GamePhase.QUESTION_TIME && timer > 0 && !isAnswered) {
      intervalId = setInterval(() => {
        setTimer(t => t - 1);
      }, 1000);
    } else if (phase === GamePhase.QUESTION_TIME && timer === 0 && !isAnswered) {
        handleAnswer(-1, 0); // Times out, incorrect answer
    }
    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timer, isAnswered]);

  const nextTurn = () => {
    if (availableStudents.length > 0) {
      setPhase(GamePhase.READY_TO_SPIN);
      setCurrentStudent(null);
      setCurrentQuestion(null);
    } else {
      onGameEnd(results);
    }
  }
  
  const handleReturn = () => {
    onReturnToSetup();
  };


  const getButtonClass = (index: number) => {
    if (phase !== GamePhase.ANSWER_RESULT) {
      return selectedAnswer === index 
        ? 'bg-[var(--color-accent-primary)] scale-105' 
        : 'bg-[var(--color-accent-secondary)] hover:bg-[var(--color-accent-secondary-hover)]';
    }
    
    if (index === currentQuestion?.correctAnswer) {
      return 'bg-[var(--color-success)] animate-pulse';
    }
    if (index === selectedAnswer && index !== currentQuestion?.correctAnswer) {
      return 'bg-[var(--color-danger)]';
    }
    return 'bg-[var(--color-bg-tertiary)] opacity-70';
  }

  return (
    <div className="w-full flex flex-row gap-2 md:gap-8">
      {/* Student Lists */}
      <div className="w-1/3 md:w-1/4 lg:w-1/5 bg-[var(--color-bg-secondary)] p-2 md:p-4 rounded-lg shadow-lg flex flex-col">
        <h3 className="font-bold text-base md:text-lg mb-2 text-[var(--color-accent-primary)]">Sẵn sàng ({availableStudents.length})</h3>
        <ul className="h-40 overflow-y-auto mb-2 md:mb-4">
          {availableStudents.map(s => <li key={s.id} className="p-1 text-sm md:text-base">{s.name}</li>)}
        </ul>
        <h3 className="font-bold text-base md:text-lg mb-2 text-[var(--color-accent-secondary)]">Đã gọi ({calledStudents.length})</h3>
        <ul className="flex-1 overflow-y-auto">
          {calledStudents.map(s => <li key={s.id} className="p-1 text-sm md:text-base text-[var(--color-text-secondary)] opacity-60 line-through">{s.name}</li>)}
        </ul>
      </div>

      {/* Main Game Area */}
      <div className="flex-1 bg-[var(--color-bg-secondary)] p-2 md:p-6 rounded-lg shadow-2xl flex items-center justify-center min-h-[60vh] relative overflow-hidden">
        <button
            onClick={handleReturn}
            className="absolute top-4 left-4 z-30 bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-border)] text-white p-2 rounded-full transition-colors shadow-lg"
            aria-label="Về màn hình chính"
            title="Về màn hình chính"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3M9 21v-6a2 2 0 012-2h2a2 2 0 012 2v6" />
            </svg>
        </button>
        
        {phase === GamePhase.READY_TO_SPIN && (
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-8">Sẵn sàng cho lượt tiếp theo!</h2>
            <button
                onClick={handleSpin}
                className="bg-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary-hover)] text-white font-bold py-4 px-12 rounded-full text-2xl shadow-lg transform hover:scale-110 transition-all duration-300"
            >
                QUAY NGAY
            </button>
          </div>
        )}
        {phase === GamePhase.SPINNING && <Wheel items={availableStudents.map(s => s.name)} onSpinEnd={winnerName => {
            const winner = availableStudents.find(s => s.name === winnerName);
            if (winner) handleSpinEnd(winner);
        }} />}
        
        {phase === GamePhase.STUDENT_SELECTED && currentStudent && (
            <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center z-10 animate-fade-in">
                <Confetti />
                <div className="text-center">
                    <p className="text-2xl text-[var(--color-text-secondary)] mb-2">Xin chúc mừng</p>
                    <h2 className="text-5xl sm:text-7xl md:text-9xl font-extrabold text-[var(--color-accent-primary)] animate-bounce" style={{textShadow: '0 0 20px var(--color-accent-primary), 0 0 30px var(--color-accent-primary)'}}>
                        {currentStudent.name}
                    </h2>
                    <p className="mt-6 text-xl text-[var(--color-text-secondary)]">Hãy sẵn sàng trả lời câu hỏi!</p>
                </div>
            </div>
        )}

        {(phase === GamePhase.QUESTION_TIME || phase === GamePhase.ANSWER_RESULT) && currentQuestion && (
            <div className="w-full text-center animate-fade-in-up">
                <div className="absolute top-4 right-4 text-3xl font-bold bg-[var(--color-bg-tertiary)] w-16 h-16 rounded-full flex items-center justify-center border-4 border-[var(--color-accent-primary)]">{timer}</div>
                <p className="text-[var(--color-text-secondary)] mb-2">Câu hỏi cho: <span className="font-bold text-[var(--color-accent-primary)]">{currentStudent?.name}</span></p>
                
                <div className="mb-8">
                  <h2 className="text-2xl md:text-3xl font-bold min-h-[3rem]">{currentQuestion.question}</h2>
                  {currentQuestion.imageUrl && (
                    <div className="mt-4 flex justify-center">
                      <img 
                        src={currentQuestion.imageUrl} 
                        alt="Minh họa câu hỏi" 
                        className="max-h-52 md:max-h-60 w-auto object-contain rounded-lg shadow-md"
                      />
                    </div>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
                    {currentQuestion.options.map((opt, i) => (
                        <button key={i} onClick={() => handleAnswer(i, timer)} disabled={isAnswered} className={`p-2 rounded-lg text-lg font-semibold transition-all duration-300 transform ${getButtonClass(i)}`}>
                            <div className="flex flex-col items-center justify-center gap-2 p-2">
                                {opt.imageUrl && (
                                <img 
                                    src={opt.imageUrl} 
                                    alt={`Phương án ${String.fromCharCode(65 + i)}`}
                                    className="h-24 md:h-32 w-auto object-contain rounded-md mb-2" 
                                />
                                )}
                                <p className="text-center"><span className="font-bold mr-2">{String.fromCharCode(65 + i)}.</span> {opt.text}</p>
                            </div>
                        </button>
                    ))}
                </div>
                 {phase === GamePhase.ANSWER_RESULT && (
                    <div className="mt-8 animate-fade-in">
                        <h3 className={`text-4xl font-bold ${selectedAnswer === currentQuestion.correctAnswer ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
                            {selectedAnswer === currentQuestion.correctAnswer ? 'Chính xác!' : 'Tiếc quá, sai rồi!'}
                        </h3>
                        <button onClick={nextTurn} className="mt-6 bg-[var(--color-accent-secondary)] hover:bg-[var(--color-accent-secondary-hover)] text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg transform hover:scale-105 transition-all">
                           {availableStudents.length > 0 ? 'Lượt tiếp theo' : 'Xem kết quả'}
                        </button>
                    </div>
                )}
            </div>
        )}

      </div>
    </div>
  );
};

export default GameScreen;