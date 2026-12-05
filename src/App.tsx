import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExamWorkspace } from './components/ExamWorkspace';
import { GuideView } from './components/GuideView';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { ResultView } from './components/ResultView';
import { TopBar } from './components/TopBar';
import { AnswerValue, AppView, ExamMode, ExamResult, Question, SubjectId } from './types/exam';
import {
  addHistoryEntry,
  buildExamQuestions,
  clearHistoryStorage,
  computeHistoryStats,
  evaluateExam,
  getSubjectInfo,
  loadHistory,
  validateStudentName,
} from './utils/examEngine';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [studentName, setStudentName] = useState<string>('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('ipas');
  const [selectedMode, setSelectedMode] = useState<ExamMode>('ujian');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [examSessionKey, setExamSessionKey] = useState<number>(0);
  const [activeResult, setActiveResult] = useState<ExamResult | null>(null);
  const [history, setHistory] = useState<ExamResult[]>(() => loadHistory());

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Support ?autostart=1 query parameter to jump straight into the exam workspace
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const demoSubject = (params.get('subject') as SubjectId) || 'matematika';
      const validSubject: SubjectId = [
        'ipas',
        'matematika',
        'bahasa_indonesia',
        'pancasila',
        'bahasa_inggris',
        'pai',
        'bahasa_arab',
        'tryout',
      ].includes(demoSubject)
        ? demoSubject
        : 'matematika';

      setStudentName('Raka Pratama');
      setSelectedSubject(validSubject);
      setActiveQuestions(buildExamQuestions(validSubject));
      setView('exam');
    }
  }, []);

  const historyStats = useMemo(() => computeHistoryStats(history), [history]);

  const handleStudentNameChange = (value: string) => {
    setStudentName(value);
    if (nameError) {
      setNameError(validateStudentName(value));
    }
  };

  const launchExam = useCallback(
    (subjectOverride?: SubjectId) => {
      const targetSubject = subjectOverride ?? selectedSubject;
      const validationError = validateStudentName(studentName);
      if (validationError) {
        setNameError(validationError);
        if (view !== 'home') {
          setView('home');
        }
        window.setTimeout(() => {
          nameInputRef.current?.focus();
          nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
        return;
      }

      setNameError(null);
      setSelectedSubject(targetSubject);
      setActiveQuestions(buildExamQuestions(targetSubject));
      setExamSessionKey((k) => k + 1);
      setView('exam');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [selectedSubject, studentName, view]
  );

  const handleFinishExam = useCallback(
    (answers: Record<string, AnswerValue>, timeSpentSeconds: number) => {
      const subjectInfo = getSubjectInfo(selectedSubject);
      const result = evaluateExam({
        questions: activeQuestions,
        answers,
        studentName,
        subjectId: selectedSubject,
        mode: selectedMode,
        timeSpentSeconds,
        durationSeconds: subjectInfo.durationMinutes * 60,
      });

      const updatedHistory = addHistoryEntry(result);
      setHistory(updatedHistory);
      setActiveResult(result);
      setView('result');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeQuestions, selectedMode, selectedSubject, studentName]
  );

  const handleNavigate = (nextView: AppView, sectionId?: string) => {
    setView(nextView);
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleQuickStartFromTopBar = () => {
    if (view !== 'home') {
      setView('home');
      window.setTimeout(() => {
        nameInputRef.current?.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 40);
      return;
    }
    launchExam();
  };

  const handleRetryExam = () => {
    const previousIds = activeResult?.questionIds ?? activeQuestions.map((q) => q.id);
    setActiveQuestions(buildExamQuestions(selectedSubject, { excludeIds: previousIds }));
    setExamSessionKey((k) => k + 1);
    setView('exam');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleClearHistory = () => {
    clearHistoryStorage();
    setHistory([]);
  };

  if (view === 'exam' && activeQuestions.length > 0) {
    return (
      <ExamWorkspace
        key={examSessionKey}
        studentName={studentName.trim()}
        subjectInfo={getSubjectInfo(selectedSubject)}
        mode={selectedMode}
        questions={activeQuestions}
        onFinish={handleFinishExam}
        onExit={() => setView('home')}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <TopBar
        currentView={view}
        onNavigate={handleNavigate}
        onQuickStart={handleQuickStartFromTopBar}
      />

      <div className="flex-1">
        {view === 'home' && (
          <HomeView
            studentName={studentName}
            onStudentNameChange={handleStudentNameChange}
            selectedSubject={selectedSubject}
            onSelectSubject={setSelectedSubject}
            selectedMode={selectedMode}
            onSelectMode={setSelectedMode}
            nameError={nameError}
            bestScoreBySubject={historyStats.bestScoreBySubject}
            totalCompletedExams={historyStats.totalExams}
            onStartExam={launchExam}
            nameInputRef={nameInputRef}
          />
        )}

        {view === 'result' && activeResult && (
          <ResultView
            result={activeResult}
            onRetry={handleRetryExam}
            onBackHome={() => handleNavigate('home', 'daftar-mapel')}
            onOpenHistory={() => handleNavigate('history')}
          />
        )}

        {view === 'history' && (
          <HistoryView
            history={history}
            onViewResult={(item) => {
              setActiveResult(item);
              setSelectedSubject(item.subjectId);
              setStudentName(item.studentName);
              setSelectedMode(item.mode);
              setView('result');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onClearHistory={handleClearHistory}
            onStartNew={() => handleNavigate('home')}
          />
        )}

        {view === 'guide' && (
          <GuideView onStartExam={() => handleNavigate('home')} />
        )}
      </div>

      <footer className="no-print mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>Cerdas 5 · Aplikasi Latihan &amp; Simulasi Ujian Kelas 5 SD (Kurikulum Merdeka)</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('home', 'daftar-mapel')}
              className="hover:text-slate-900"
            >
              Mata Pelajaran
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('history')}
              className="hover:text-slate-900"
            >
              Riwayat Nilai
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('guide')}
              className="hover:text-slate-900"
            >
              Panduan
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
