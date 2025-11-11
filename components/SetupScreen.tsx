import React, { useState, useRef, useEffect } from 'react';
import type { Student, Question, AnswerOption } from '../types';

declare const XLSX: any;

interface SetupScreenProps {
  onStart: (students: Student[], questions: Question[]) => void;
  userEmail: string | null;
}

const SetupScreen: React.FC<SetupScreenProps> = ({ onStart, userEmail }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [studentListText, setStudentListText] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<Set<number>>(new Set());
  const [shuffleAnswers, setShuffleAnswers] = useState(true);
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);

  const studentFileRef = useRef<HTMLInputElement>(null);
  const questionFileRef = useRef<HTMLInputElement>(null);
  const imageFileRef = useRef<HTMLInputElement>(null);
  const questionFormRef = useRef<HTMLDivElement>(null);

  const initialQuestionState: Omit<Question, 'id'> = {
    question: '',
    imageUrl: '',
    options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }] as AnswerOption[],
    correctAnswer: 0,
  };

  const [currentQuestion, setCurrentQuestion] = useState(initialQuestionState);
  
  const getQuestionStorageKey = () => userEmail ? `fun_classroom_questions_${userEmail}` : null;
  const getStudentStorageKey = () => userEmail ? `fun_classroom_students_${userEmail}` : null;

  useEffect(() => {
    const storageKey = getStudentStorageKey();
    if (storageKey) {
      const savedStudents = localStorage.getItem(storageKey);
      if (savedStudents) {
        try {
          const parsedStudents: Student[] = JSON.parse(savedStudents);
          if (Array.isArray(parsedStudents)) setStudents(parsedStudents);
        } catch (e) {
          console.error("Failed to parse saved students:", e);
        }
      } else {
        setStudents([]);
      }
    } else {
      setStudents([]);
    }
  }, [userEmail]);

  useEffect(() => {
    const storageKey = getQuestionStorageKey();
    if (storageKey) {
      const savedQuestions = localStorage.getItem(storageKey);
      if (savedQuestions) {
        try {
          const parsedQuestions: Question[] = JSON.parse(savedQuestions);
          if (Array.isArray(parsedQuestions)) {
            const migratedQuestions = parsedQuestions.map(q => ({
                ...q,
                options: q.options.map(opt => typeof opt === 'string' ? { text: opt } : (opt || { text: '' }))
            }));
            setQuestions(migratedQuestions);
            setSelectedQuestionIds(new Set(migratedQuestions.map(q => q.id)));
          }
        } catch (e) {
          console.error("Failed to parse saved questions:", e);
        }
      } else {
        setQuestions([]);
        setSelectedQuestionIds(new Set());
      }
    } else {
      setQuestions([]);
      setSelectedQuestionIds(new Set());
    }
  }, [userEmail]);

  useEffect(() => {
    const storageKey = getStudentStorageKey();
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(students));
    }
  }, [students, userEmail]);

  useEffect(() => {
    const storageKey = getQuestionStorageKey();
    if (storageKey) {
      localStorage.setItem(storageKey, JSON.stringify(questions));
    }
  }, [questions, userEmail]);

  const handleClearAllQuestions = () => {
    if (confirm("Bạn có chắc chắn muốn xóa TẤT CẢ các câu hỏi đã lưu cho tài khoản này? Hành động này không thể hoàn tác.")) {
        setQuestions([]);
        setSelectedQuestionIds(new Set());
    }
  };

  const handleAddStudentsFromTextArea = () => {
    const namesFromText = studentListText.split('\n').map(name => name.trim()).filter(name => name !== '');
    if (namesFromText.length === 0) return;

    const existingNames = new Set(students.map(s => s.name.toLowerCase()));
    const newStudents: Student[] = [];
    namesFromText.forEach((name, index) => {
      if (!existingNames.has(name.toLowerCase())) {
        newStudents.push({ id: Date.now() + index, name });
        existingNames.add(name.toLowerCase());
      }
    });

    if (newStudents.length > 0) setStudents(prev => [...prev, ...newStudents]);
    const duplicateCount = namesFromText.length - newStudents.length;
    if (duplicateCount > 0) alert(`Đã thêm ${newStudents.length} học sinh mới. Bỏ qua ${duplicateCount} tên bị trùng lặp hoặc đã tồn tại.`);
    setStudentListText('');
  };

  const handleStudentFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        const existingNames = new Set(students.map(s => s.name.toLowerCase()));
        const newStudentsFromFile = json.flat().map(name => String(name || '').trim()).filter(name => name !== '');
        const uniqueNewStudents: Student[] = [];
        newStudentsFromFile.forEach((name, index) => {
            if (!existingNames.has(name.toLowerCase())) {
                uniqueNewStudents.push({ id: Date.now() + index, name });
                existingNames.add(name.toLowerCase());
            }
        });
        
        setStudents(prev => [...prev, ...uniqueNewStudents]);
        const duplicateCount = newStudentsFromFile.length - uniqueNewStudents.length;
        if (duplicateCount > 0) alert(`Đã bỏ qua ${duplicateCount} tên học sinh bị trùng lặp.`);
      };
      reader.readAsArrayBuffer(file);
      if (studentFileRef.current) studentFileRef.current.value = '';
    }
  };

  const getNextQuestionId = () => {
    if (questions.length === 0) return 1;
    const maxId = Math.max(...questions.map(q => (typeof q.id === 'number' ? q.id : 0)));
    return maxId + 1;
  };

  const handleSaveQuestion = () => {
    if (!currentQuestion.question.trim() || !currentQuestion.options.every(o => o.text.trim())) {
      alert('Vui lòng điền đầy đủ nội dung câu hỏi và các phương án trả lời.');
      return;
    }
  
    if (editingQuestionId !== null) {
      setQuestions(prev => prev.map(q => q.id === editingQuestionId ? { ...currentQuestion, id: editingQuestionId } : q));
    } else {
      const newId = getNextQuestionId();
      const newQuestion = { id: newId, ...currentQuestion };
      setQuestions(prev => [...prev, newQuestion]);
      setSelectedQuestionIds(prev => new Set(prev).add(newId));
    }
  
    setEditingQuestionId(null);
    setCurrentQuestion(initialQuestionState);
    if (imageFileRef.current) imageFileRef.current.value = '';
  };

  const handleStartEdit = (id: number) => {
    const questionToEdit = questions.find(q => q.id === id);
    if (questionToEdit) {
      setEditingQuestionId(id);
      setCurrentQuestion({
        question: questionToEdit.question,
        imageUrl: questionToEdit.imageUrl || '',
        options: JSON.parse(JSON.stringify(questionToEdit.options)),
        correctAnswer: questionToEdit.correctAnswer
      });
      questionFormRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCancelEdit = () => {
    setEditingQuestionId(null);
    setCurrentQuestion(initialQuestionState);
    if (imageFileRef.current) imageFileRef.current.value = '';
  };

  const handleDeleteQuestion = (id: number) => {
    if (confirm('Bạn có chắc chắn muốn xóa câu hỏi này?')) {
      setQuestions(prev => prev.filter(q => q.id !== id));
      setSelectedQuestionIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
      if (editingQuestionId === id) {
        handleCancelEdit();
      }
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Kích thước tệp ảnh không được vượt quá 2MB.");
        if (event.target) event.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setCurrentQuestion(prev => ({ ...prev, imageUrl: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

 const handleOptionImageUpload = (index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("Kích thước tệp ảnh không được vượt quá 2MB.");
        if (event.target) event.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const newOptions = [...currentQuestion.options];
        newOptions[index].imageUrl = reader.result as string;
        setCurrentQuestion(prev => ({ ...prev, options: newOptions }));
      };
      reader.readAsDataURL(file);
    }
     if (event.target) event.target.value = '';
  };

  const handleQuestionFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        
        const highestId = questions.length > 0 ? Math.max(...questions.map(q => (typeof q.id === 'number' ? q.id : 0))) : 0;
        
        const newQuestions: Question[] = json.slice(1).filter(row => row && row.length >= 6 && row[0] && row[1] && row[2] && row[3] && row[4] && row[5]).map((row, index) => ({
            id: highestId + 1 + index,
            question: String(row[0]).trim(),
            options: [{ text: String(row[1]).trim() }, { text: String(row[2]).trim() }, { text: String(row[3]).trim() }, { text: String(row[4]).trim() }],
            correctAnswer: ['A', 'B', 'C', 'D'].indexOf(String(row[5]).toUpperCase()),
            imageUrl: undefined,
        })).filter(q => q.correctAnswer !== -1);
        
        if (newQuestions.length > 0) {
            const questionTexts = new Set(questions.map(q => q.question));
            const uniqueNewQuestions = newQuestions.filter(q => !questionTexts.has(q.question));
            
            setQuestions(prev => [...prev, ...uniqueNewQuestions]);
            setSelectedQuestionIds(prev => {
                const newSet = new Set(prev);
                uniqueNewQuestions.forEach(q => newSet.add(q.id));
                return newSet;
            });
            
            const duplicateCount = newQuestions.length - uniqueNewQuestions.length;
            if (duplicateCount > 0) alert(`Đã bỏ qua ${duplicateCount} câu hỏi bị trùng lặp.`);
        }
      };
      reader.readAsArrayBuffer(file);
      if(questionFileRef.current) questionFileRef.current.value = '';
    }
  };
  
  const handleQuestionSelection = (questionId: number) => {
    setSelectedQuestionIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(questionId)) newSet.delete(questionId);
        else newSet.add(questionId);
        return newSet;
    });
  };

  const handleSelectAllQuestions = () => setSelectedQuestionIds(new Set(questions.map(q => q.id)));
  const handleDeselectAllQuestions = () => setSelectedQuestionIds(new Set());

  const handleStartGame = () => {
    if (students.length > 0 && selectedQuestionIds.size > 0) {
      const gameQuestions = questions.filter(q => selectedQuestionIds.has(q.id));
      let processedQuestions = [...gameQuestions];

      if (shuffleAnswers) {
        processedQuestions = processedQuestions.map(q => {
          if (q.correctAnswer < 0 || q.correctAnswer >= q.options.length) return q;
          const correctAnswer = q.options[q.correctAnswer];
          const shuffledOptions = [...q.options];
          for (let i = shuffledOptions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffledOptions[i], shuffledOptions[j]] = [shuffledOptions[j], shuffledOptions[i]];
          }
          const newCorrectAnswerIndex = shuffledOptions.findIndex(opt => opt.text === correctAnswer.text && opt.imageUrl === correctAnswer.imageUrl);
          
          return { ...q, options: shuffledOptions, correctAnswer: newCorrectAnswerIndex };
        });
      }

      const shuffledGameQuestions = processedQuestions.sort(() => Math.random() - 0.5);
      onStart(students, shuffledGameQuestions);
    } else {
      alert('Vui lòng nhập danh sách học sinh và chọn ít nhất một câu hỏi để bắt đầu!');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-fade-in-up">
      {/* Student Setup */}
      <div className="bg-[var(--color-bg-secondary)] p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-[var(--color-accent-primary)]">1. Nhập danh sách học sinh</h2>
        <div className="mb-4">
          <textarea
            value={studentListText}
            onChange={(e) => setStudentListText(e.target.value)}
            placeholder="Dán danh sách học sinh tại đây, mỗi tên một dòng."
            className="w-full h-24 bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] p-2 rounded border border-[var(--color-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-primary)]"
          />
          <button 
            onClick={handleAddStudentsFromTextArea} 
            className="mt-2 w-full bg-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary-hover)] text-white font-bold py-2 px-4 rounded transition-colors"
          >
            Thêm từ danh sách
          </button>
        </div>
        <div className="flex gap-2 mb-4">
            <button onClick={() => studentFileRef.current?.click()} className="flex-1 bg-[var(--color-accent-secondary)] hover:bg-[var(--color-accent-secondary-hover)] text-white font-bold py-2 px-4 rounded transition-colors">Nhập từ Excel</button>
            <input type="file" ref={studentFileRef} onChange={handleStudentFile} className="hidden" accept=".xlsx, .xls, .csv"/>
            <button onClick={() => setStudents([])} className="flex-1 bg-[var(--color-danger)] hover:opacity-80 text-white font-bold py-2 px-4 rounded transition-colors">Xoá tất cả</button>
        </div>
        <div className="bg-[var(--color-bg-primary)] rounded p-2 h-48 overflow-y-auto">
          {students.map((s, i) => <div key={s.id} className="p-2 text-sm">{i+1}. {s.name}</div>)}
        </div>
      </div>

      {/* Question Setup */}
      <div ref={questionFormRef} className="bg-[var(--color-bg-secondary)] p-6 rounded-lg shadow-lg">
        <h2 className="text-2xl font-bold mb-4 text-[var(--color-accent-secondary)]">2. Nhập câu hỏi trắc nghiệm</h2>
        <div className="space-y-3 mb-4">
            <input type="text" value={currentQuestion.question} onChange={e => setCurrentQuestion({...currentQuestion, question: e.target.value})} placeholder="Nội dung câu hỏi" className="w-full bg-[var(--color-bg-tertiary)] p-2 rounded border border-[var(--color-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-secondary)]"/>
            <div className="flex items-center gap-2">
                <label htmlFor="question-image-upload" className="cursor-pointer bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-border)] text-sm text-[var(--color-text-secondary)] py-1 px-3 rounded whitespace-nowrap">
                    Thêm ảnh câu hỏi...
                </label>
                <input type="file" id="question-image-upload" ref={imageFileRef} className="hidden" accept="image/png, image/jpeg, image/gif" onChange={handleImageUpload} />
                {currentQuestion.imageUrl && (
                <div className="flex items-center gap-2 overflow-hidden">
                    <img src={currentQuestion.imageUrl} alt="Xem trước" className="h-8 w-8 object-cover rounded flex-shrink-0" />
                    <span className="text-xs text-[var(--color-text-secondary)] truncate">...ảnh câu hỏi đã được thêm</span>
                    <button onClick={() => { setCurrentQuestion(prev => ({...prev, imageUrl: ''})); if (imageFileRef.current) imageFileRef.current.value = ''; }} className="text-red-500 hover:text-red-400 text-sm font-bold flex-shrink-0 px-2" title="Xóa ảnh">X</button>
                </div>
                )}
            </div>
            {currentQuestion.options.map((opt, i) => (
                <div key={i} className="flex items-start gap-2">
                    <input type="radio" name="correctAnswer" checked={currentQuestion.correctAnswer === i} onChange={() => setCurrentQuestion({...currentQuestion, correctAnswer: i})} className="form-radio h-5 w-5 mt-2 text-[var(--color-accent-secondary)] bg-[var(--color-bg-tertiary)] border-[var(--color-border)] focus:ring-[var(--color-accent-secondary)]" />
                    <div className="w-full space-y-1">
                        <input type="text" value={opt.text} onChange={e => { const newOptions = [...currentQuestion.options]; newOptions[i] = {...newOptions[i], text: e.target.value}; setCurrentQuestion({...currentQuestion, options: newOptions}); }} placeholder={`Phương án ${String.fromCharCode(65 + i)}`} className="w-full bg-[var(--color-bg-tertiary)] p-2 rounded border border-[var(--color-border)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent-secondary)]"/>
                        <div className="flex items-center gap-2">
                            <label htmlFor={`option-image-upload-${i}`} className="cursor-pointer bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-border)] text-xs text-[var(--color-text-secondary)] py-1 px-2 rounded">Thêm ảnh...</label>
                             <input type="file" id={`option-image-upload-${i}`} className="hidden" accept="image/png, image/jpeg, image/gif" onChange={(e) => handleOptionImageUpload(i, e)} />
                             {opt.imageUrl && (
                                <div className="flex items-center gap-1 overflow-hidden">
                                    <img src={opt.imageUrl} alt="Xem trước" className="h-6 w-6 object-cover rounded" />
                                    <button onClick={() => { const newOptions = [...currentQuestion.options]; newOptions[i].imageUrl = undefined; setCurrentQuestion(prev => ({...prev, options: newOptions})); }} className="text-red-500 hover:text-red-400 text-xs font-bold px-1" title="Xóa ảnh">X</button>
                                </div>
                             )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <button onClick={handleSaveQuestion} className="bg-[var(--color-accent-secondary)] hover:bg-[var(--color-accent-secondary-hover)] text-white font-bold py-2 px-4 rounded transition-colors">
            {editingQuestionId !== null ? 'Cập nhật câu hỏi' : 'Thêm câu hỏi'}
          </button>
          {editingQuestionId !== null ? (
            <button onClick={handleCancelEdit} className="bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-border)] text-white font-bold py-2 px-4 rounded transition-colors">Hủy</button>
          ) : (
            <button onClick={() => questionFileRef.current?.click()} className="bg-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary-hover)] text-white font-bold py-2 px-4 rounded transition-colors">Nhập từ Excel</button>
          )}
        </div>
        {userEmail && 
            <button onClick={handleClearAllQuestions} className="w-full bg-[var(--color-danger)] hover:opacity-80 text-white font-bold py-2 px-4 rounded transition-colors mb-2">
                Xoá tất cả câu hỏi đã lưu
            </button>
        }
        <input type="file" ref={questionFileRef} onChange={handleQuestionFile} className="hidden" accept=".xlsx, .xls, .csv"/>
        <p className="text-xs text-[var(--color-text-secondary)] mb-2">Định dạng file Excel: Cột A (Câu hỏi), B-E (Đáp án A-D), F (Đáp án đúng, vd: A). Chèn ảnh chỉ hỗ trợ thêm thủ công.</p>
        
        <div className="flex justify-between items-center mb-1">
            <p className="text-sm font-semibold text-[var(--color-text-secondary)]">Chọn câu hỏi ({selectedQuestionIds.size}/{questions.length})</p>
            <div className="flex gap-2">
                <button onClick={handleSelectAllQuestions} className="text-xs px-2 py-1 rounded bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-border)] transition-colors">Tất cả</button>
                <button onClick={handleDeselectAllQuestions} className="text-xs px-2 py-1 rounded bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-border)] transition-colors">Bỏ chọn</button>
            </div>
        </div>
        <div className="bg-[var(--color-bg-primary)] rounded p-2 h-24 overflow-y-auto">
          {questions.map((q, i) => (
            <div key={q.id} className="flex items-center p-1.5 text-sm hover:bg-[var(--color-bg-tertiary)] rounded">
              <input
                type="checkbox"
                id={`q-${q.id}`}
                checked={selectedQuestionIds.has(q.id)}
                onChange={() => handleQuestionSelection(q.id)}
                className="mr-3 h-4 w-4 flex-shrink-0 rounded border-[var(--color-border)] bg-[var(--color-bg-tertiary)] text-[var(--color-accent-secondary)] focus:ring-[var(--color-accent-secondary)] focus:ring-offset-0"
              />
              <label htmlFor={`q-${q.id}`} className="truncate cursor-pointer flex-1 flex items-center gap-2">
                <span className="truncate">{i + 1}. {q.question}</span>
                {q.imageUrl && (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-[var(--color-text-secondary)] flex-shrink-0" viewBox="0 0 20 20" fill="currentColor" title="Câu hỏi có hình ảnh">
                      <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                )}
              </label>
              <div className="ml-auto flex items-center gap-3 pl-2 flex-shrink-0">
                  <button onClick={() => handleStartEdit(q.id)} className="text-xs text-blue-400 hover:text-blue-300 font-semibold" title="Sửa câu hỏi">Sửa</button>
                  <button onClick={() => handleDeleteQuestion(q.id)} className="text-xs text-red-500 hover:text-red-400 font-semibold" title="Xóa câu hỏi">Xóa</button>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="md:col-span-2 text-center mt-4">
        <div className="flex items-center justify-center gap-4 mb-4">
          <label htmlFor="shuffleAnswers" className="text-[var(--color-text-secondary)] cursor-pointer select-none">
            Tự động đảo đáp án
          </label>
           <input
            type="checkbox"
            id="shuffleAnswers"
            checked={shuffleAnswers}
            onChange={(e) => setShuffleAnswers(e.target.checked)}
            className="h-5 w-5 rounded border-[var(--color-border)] bg-[var(--color-bg-tertiary)] text-[var(--color-accent-primary)] focus:ring-[var(--color-accent-primary)]"
          />
        </div>
        <button onClick={handleStartGame} disabled={students.length === 0 || selectedQuestionIds.size === 0} className="bg-[var(--color-accent-primary)] hover:bg-[var(--color-accent-primary-hover)] text-white font-bold py-4 px-12 rounded-full text-xl shadow-lg transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100">
            Bắt đầu trò chơi ({selectedQuestionIds.size} câu hỏi)
        </button>
      </div>
    </div>
  );
};

export default SetupScreen;