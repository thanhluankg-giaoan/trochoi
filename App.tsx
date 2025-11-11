import React, { useState, useEffect } from 'react';
import SetupScreen from './components/SetupScreen';
import GameScreen from './components/GameScreen';
import ThemeSelector from './components/ThemeSelector';
import { Student, Question, Result } from './types';
import { GameStage } from './types';

const themes = {
  slate: {
    '--color-bg-primary': '#0f172a',
    '--color-bg-secondary': '#1e293b',
    '--color-bg-tertiary': '#334155',
    '--color-text-primary': '#f8fafc',
    '--color-text-secondary': '#94a3b8',
    '--color-border': '#475569',
    '--color-accent-primary': '#22d3ee',
    '--color-accent-primary-hover': '#0891b2',
    '--color-accent-secondary': '#f472b6',
    '--color-accent-secondary-hover': '#db2777',
    '--color-success': '#4ade80',
    '--color-danger': '#f87171',
    '--color-header': '#22c55e',
  },
  forest: {
    '--color-bg-primary': '#14281D',
    '--color-bg-secondary': '#223D30',
    '--color-bg-tertiary': '#3E614A',
    '--color-text-primary': '#F3E9D2',
    '--color-text-secondary': '#C6AD8F',
    '--color-border': '#5A8465',
    '--color-accent-primary': '#C8963E',
    '--color-accent-primary-hover': '#A77D35',
    '--color-accent-secondary': '#E85D04',
    '--color-accent-secondary-hover': '#DC5502',
    '--color-success': '#90A955',
    '--color-danger': '#D44D5C',
    '--color-header': '#C8963E',
  },
  royal: {
    '--color-bg-primary': '#0B132B',
    '--color-bg-secondary': '#1C2541',
    '--color-bg-tertiary': '#3A506B',
    '--color-text-primary': '#E0E1DD',
    '--color-text-secondary': '#A9B4C2',
    '--color-border': '#5BC0BE',
    '--color-accent-primary': '#FFD700',
    '--color-accent-primary-hover': '#E6C200',
    '--color-accent-secondary': '#8AFFC1',
    '--color-accent-secondary-hover': '#73D9A5',
    '--color-success': '#98FB98',
    '--color-danger': '#F08080',
    '--color-header': '#FFD700',
  },
  ocean: {
    '--color-bg-primary': '#0a192f',
    '--color-bg-secondary': '#172a45',
    '--color-bg-tertiary': '#304a6e',
    '--color-text-primary': '#ccd6f6',
    '--color-text-secondary': '#8892b0',
    '--color-border': '#4f678e',
    '--color-accent-primary': '#64ffda',
    '--color-accent-primary-hover': '#52d9c0',
    '--color-accent-secondary': '#ffc700',
    '--color-accent-secondary-hover': '#e6b300',
    '--color-success': '#70e000',
    '--color-danger': '#ff595e',
    '--color-header': '#64ffda',
  },
  sunset: {
    '--color-bg-primary': '#2c2a4a',
    '--color-bg-secondary': '#4f4a6d',
    '--color-bg-tertiary': '#7a739d',
    '--color-text-primary': '#fde2e4',
    '--color-text-secondary': '#c5b8d3',
    '--color-border': '#988db0',
    '--color-accent-primary': '#ff8fab',
    '--color-accent-primary-hover': '#ff6b93',
    '--color-accent-secondary': '#fca311',
    '--color-accent-secondary-hover': '#e3920f',
    '--color-success': '#a2d2ff',
    '--color-danger': '#ff5c8a',
    '--color-header': '#ff8fab',
  },
  minty: {
    '--color-bg-primary': '#f0f5f3',
    '--color-bg-secondary': '#e1e8e5',
    '--color-bg-tertiary': '#cdd8d4',
    '--color-text-primary': '#1a4331',
    '--color-text-secondary': '#587467',
    '--color-border': '#b8c8c2',
    '--color-accent-primary': '#2ec4b6',
    '--color-accent-primary-hover': '#28a89b',
    '--color-accent-secondary': '#ff9f1c',
    '--color-accent-secondary-hover': '#e68f19',
    '--color-success': '#00a896',
    '--color-danger': '#e71d36',
    '--color-header': '#2ec4b6',
  },
  sakura: {
    '--color-bg-primary': '#fff0f5',
    '--color-bg-secondary': '#ffe3ec',
    '--color-bg-tertiary': '#fccddf',
    '--color-text-primary': '#5c374c',
    '--color-text-secondary': '#8d6b7d',
    '--color-border': '#f2b7c6',
    '--color-accent-primary': '#ff8da1',
    '--color-accent-primary-hover': '#ff738a',
    '--color-accent-secondary': '#a2d2ff',
    '--color-accent-secondary-hover': '#85c3ff',
    '--color-success': '#40916c',
    '--color-danger': '#c9184a',
    '--color-header': '#ff8da1',
  }
};


const App: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [gameStage, setGameStage] = useState<GameStage>(GameStage.SETUP);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [theme, setTheme] = useState('slate');

  useEffect(() => {
    const savedTheme = localStorage.getItem('fun_classroom_theme') || 'slate';
    setTheme(savedTheme);

    const savedEmail = localStorage.getItem('userEmail');
    if (savedEmail) {
      setUserEmail(savedEmail);
    }
  }, []);

  useEffect(() => {
    const selectedTheme = themes[theme as keyof typeof themes] || themes.slate;
    for (const [key, value] of Object.entries(selectedTheme)) {
        document.documentElement.style.setProperty(key, value);
    }
    localStorage.setItem('fun_classroom_theme', theme);
  }, [theme]);


  const handleLogin = () => {
    const email = prompt("Vui lòng nhập địa chỉ email Google của bạn:", "teacher@google.com");
    if (email && email.includes('@') && email.endsWith('.com')) {
      localStorage.setItem('userEmail', email);
      setUserEmail(email);
    } else if (email) {
      alert("Vui lòng sử dụng một địa chỉ email hợp lệ.");
    }
  };

  const handleLogout = () => {
    if (confirm("Bạn có chắc chắn muốn đăng xuất?")) {
      localStorage.removeItem('userEmail');
      setUserEmail(null);
      handleFullReset(); // Reset the entire app state
    }
  };

  const handleGameStart = (newStudents: Student[], newQuestions: Question[]) => {
    const seenNames = new Set<string>();
    const uniqueStudents = newStudents.filter(student => {
        const lowerCaseName = student.name.toLowerCase().trim();
        if (seenNames.has(lowerCaseName)) {
            return false;
        } else {
            seenNames.add(lowerCaseName);
            return true;
        }
    });

    if (uniqueStudents.length < newStudents.length) {
        alert(`Đã tự động loại bỏ ${newStudents.length - uniqueStudents.length} tên học sinh bị trùng lặp để đảm bảo vòng quay công bằng.`);
    }

    setStudents(uniqueStudents);
    setQuestions(newQuestions);
    setGameStage(GameStage.GAME);
  };

  const handleGameEnd = (finalResults: Result[]) => {
    setResults(finalResults);
    setGameStage(GameStage.RESULTS);
  };

  // Clears everything - for logout
  const handleFullReset = () => {
    setStudents([]);
    setQuestions([]);
    setResults([]);
    setGameStage(GameStage.SETUP);
  };

  // Returns to setup screen, preserving student/question lists
  const handleRestart = () => {
    setResults([]);
    setGameStage(GameStage.SETUP);
  };

  return (
    <div className="bg-[var(--color-bg-primary)] text-[var(--color-text-primary)] min-h-screen font-sans flex flex-col items-center p-4 transition-colors duration-300">
      <div className="w-full max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-8">
            <div className="flex-1"></div>
            <div className="flex-1 text-center">
                 <div className="flex justify-center items-center gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[var(--color-header)]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zm-7 10.18v-3.36l6 3.27 6-3.27v3.36L12 16l-7-2.82z"/>
                    </svg>
                    <h1 className="text-4xl md:text-4xl font-bold text-[var(--color-header)]">
                        VÒNG QUAY MAY MẮN
                    </h1>
                 </div>
                <p className="text-[var(--color-text-primary)] mt-2 text-[16pt]">Trợ lý AI - Mr_Luân - Zalo: 0987.881.443</p>
            </div>
          <div className="flex-1 flex justify-end items-center gap-4">
            <ThemeSelector currentTheme={theme} setTheme={setTheme} themes={themes} />
            {userEmail ? (
              <div className="flex items-center gap-4">
                <span className="text-[var(--color-text-secondary)] hidden sm:block">{userEmail}</span>
                <button onClick={handleLogout} className="bg-[var(--color-danger)] hover:opacity-80 text-white font-bold py-2 px-4 rounded transition-colors">
                  Đăng xuất
                </button>
              </div>
            ) : (
              <button onClick={handleLogin} className="bg-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary-hover)] text-white font-bold py-2 px-4 rounded flex items-center gap-2 transition-colors whitespace-nowrap">
                <svg className="w-5 h-5" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 381.5 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 25.5 169.3 65.5l-69.2 69.2c-29.3-27.8-68.5-44.9-113.8-44.9-86.4 0-156.4 70-156.4 156.4s70 156.4 156.4 156.4c98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 26.9 3.9 41.4z"></path></svg>
                Đăng nhập với Google
              </button>
            )}
          </div>
        </header>
        
        <main className="w-full">
          {gameStage === GameStage.SETUP && <SetupScreen onStart={handleGameStart} userEmail={userEmail} />}
          {gameStage === GameStage.GAME && <GameScreen initialStudents={students} questions={questions} onGameEnd={handleGameEnd} onReturnToSetup={handleRestart} />}
          {gameStage === GameStage.RESULTS && (
            <div className="bg-[var(--color-bg-secondary)] p-8 rounded-xl shadow-2xl text-center animate-fade-in">
              <h2 className="text-3xl font-bold text-[var(--color-accent-primary)] mb-6">Kết quả chung cuộc</h2>
              <div className="max-h-96 overflow-y-auto mb-6">
                <table className="w-full text-left">
                  <thead className="bg-[var(--color-bg-tertiary)]">
                    <tr>
                      <th className="p-3">Học sinh</th>
                      <th className="p-3">Câu hỏi</th>
                      <th className="p-3">Kết quả</th>
                      <th className="p-3">Thời gian (giây)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((result, index) => (
                      <tr key={index} className="border-b border-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-tertiary)]/50">
                        <td className="p-3">{result.studentName}</td>
                        <td className="p-3 truncate max-w-xs">{result.question.question}</td>
                        <td className={`p-3 font-bold ${result.isCorrect ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
                          {result.isCorrect ? 'Đúng' : 'Sai'}
                        </td>
                        <td className="p-3">{result.timeTaken}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                onClick={handleRestart}
                className="mt-4 bg-[var(--color-accent-secondary)] hover:bg-[var(--color-accent-secondary-hover)] text-white font-bold py-3 px-8 rounded-full shadow-lg transform hover:scale-105 transition-all duration-300"
              >
                Chơi lại
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;