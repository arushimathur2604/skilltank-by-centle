'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Task, getTaskById, toggleTaskCompletion, getCurrentEmployee, Employee } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, BookOpen, CheckCircle2, Clock, Trophy, Check, XCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import Link from 'next/link';

export default function ReaderPage() {
  const { id } = useParams();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const currentUser = await getCurrentEmployee();
        const taskData = await getTaskById(id as string);
        setEmployee(currentUser || null);
        setTask(taskData);
        if (taskData?.type === 'quiz') {
          try {
            setQuizQuestions(JSON.parse(taskData.content));
          } catch (e) {
            console.error("Failed to parse quiz content");
          }
        }
      } catch (error) {
        console.error("Failed to load task:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 font-bold p-6">Loading...</div>;
  if (!task) return <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-950 p-6"><h1 className="text-2xl font-bold mb-4">Task not found</h1><Button onClick={() => router.back()}>Go Back</Button></div>;

  const isCompleted = employee?.completedTasks.includes(task.id) || false;

  const handleFinish = async () => {
    if (employee && !isCompleted) {
      await toggleTaskCompletion(employee.id, task.id);
    }
    router.back();
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-gray-100 shrink-0">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="hidden md:flex items-center gap-3">
            <div className="bg-pwc-orange/15 p-2 rounded-lg shadow-inner shrink-0">
              <BookOpen className="w-5 h-5 text-pwc-orange" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-gray-50 tracking-tight leading-none">
                {task.title}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-[9px] font-bold uppercase tracking-widest text-pwc-orange border-pwc-orange/30">Knowledge Material</Badge>
                <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {task.estimatedTime}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {task.type !== 'quiz' && (
            <Button variant="outline" asChild className="hidden sm:flex items-center gap-2 rounded-xl font-bold text-pwc-orange border-pwc-orange/20 hover:bg-pwc-orange/5">
              <a href={task.content} target="_blank" rel="noopener noreferrer">
                Open Origin Link
              </a>
            </Button>
          )}
          <Button 
            onClick={handleFinish}
            disabled={task.type === 'quiz' && !quizFinished && !isCompleted}
            className={cn(
              "font-bold rounded-xl px-6 shadow-md transition-all",
              isCompleted 
                ? "bg-green-500 hover:bg-green-600 text-white" 
                : (task.type === 'quiz' && !quizFinished)
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "bg-pwc-orange hover:bg-pwc-orange/90 text-white"
            )}
          >
            {isCompleted ? <><CheckCircle2 className="w-4 h-4 mr-2" /> Completed</> : (task.type === 'quiz' && !quizFinished) ? 'Finish Quiz to Complete' : 'Mark Complete'}
          </Button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col w-full animate-in fade-in zoom-in-95 duration-300">
        {task.type === 'pdf' ? (
          <iframe
            src={`${task.content}#view=FitH`}
            className="w-full flex-1 border-none min-h-[calc(100vh-80px)]"
            title={task.title}
          />
        ) : task.type === 'quiz' ? (
          <div className="flex-1 w-full max-w-4xl mx-auto p-6 flex flex-col justify-center">
             <QuizRenderer 
                questions={quizQuestions} 
                onComplete={() => setQuizFinished(true)} 
             />
             {quizFinished && (
               <div className="text-center pb-20">
                 <Button 
                   onClick={handleFinish}
                   size="lg"
                   className="mt-8 bg-pwc-orange hover:bg-pwc-orange/90 text-white font-black px-12 rounded-2xl shadow-xl shadow-pwc-orange/20 border-b-4 border-orange-700 active:border-b-0 active:translate-y-1 transition-all"
                 >
                   {isCompleted ? 'BACK TO JOURNEY' : 'SAVE PROGRESS & RETURN'}
                 </Button>
               </div>
             )}
          </div>
        ) : (
          <article className="w-full max-w-4xl mx-auto py-12 px-6">
            <div className="md:hidden mb-8 space-y-3">
              <h1 className="text-3xl font-black text-gray-900 dark:text-gray-50 tracking-tight leading-none uppercase">
                {task.title}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest text-pwc-orange border-pwc-orange/30">Knowledge Material</Badge>
                <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {task.estimatedTime}
                </span>
              </div>
            </div>
            
            <div className="prose dark:prose-invert prose-pwc prose-lg md:prose-xl max-w-none text-gray-700 dark:text-gray-200 selection:bg-pwc-orange selection:text-white">
              <ReactMarkdown>{task.content.replace(/\r?\n/g, '\n\n')}</ReactMarkdown>
            </div>
            
            {/* End Marker */}
            <div className="mt-16 pt-8 border-t border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center text-center space-y-4">
               <span className="text-xs uppercase tracking-[0.2em] text-gray-400 font-bold">End of Material</span>
               <h3 className="text-xl font-bold text-gray-900 dark:text-gray-50">You're all caught up!</h3>
               <Button 
                 onClick={handleFinish}
                 size="lg"
                 className="mt-2 bg-pwc-orange hover:bg-pwc-orange/90 text-white font-black px-12 rounded-2xl shadow-xl shadow-pwc-orange/20 border-b-4 border-orange-700 active:border-b-0 active:translate-y-1 transition-all"
               >
                 {isCompleted ? 'BACK TO JOURNEY' : 'FINISH READING & RETURN'}
               </Button>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

function QuizRenderer({ questions, onComplete }: { questions: any[], onComplete: (score: number) => void }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | string | null)[]>(new Array(questions.length).fill(null));
  const [showResult, setShowResult] = useState(false);

  const handleSelect = (answer: number | string) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = answer;
    setUserAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setShowResult(true);
      const finalScore = questions.reduce((acc: number, q, idx) => {
        const ans = userAnswers[idx];
        if (q.type === 'short_answer') {
          return String(ans || '').trim().toLowerCase() === String(q.correctAnswer || '').trim().toLowerCase() ? acc + 1 : acc;
        }
        return ans === q.correctIndex ? acc + 1 : acc;
      }, 0);
      onComplete(finalScore);
    }
  };

  const score = questions.reduce((acc: number, q, idx) => {
    const ans = userAnswers[idx];
    if (q.type === 'short_answer') {
      return String(ans || '').trim().toLowerCase() === String(q.correctAnswer || '').trim().toLowerCase() ? acc + 1 : acc;
    }
    return ans === q.correctIndex ? acc + 1 : acc;
  }, 0);
  const percentage = Math.round((score / questions.length) * 100);

  if (showResult) {
    return (
      <div className="text-center py-10 space-y-6 animate-in fade-in zoom-in duration-500">
        <div className="relative inline-block">
          <div className="w-32 h-32 rounded-full border-8 border-pwc-orange/10 flex items-center justify-center mx-auto">
            <Trophy className="w-12 h-12 text-pwc-orange" />
          </div>
          <motion.div 
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 bg-green-500 text-white p-2 rounded-full shadow-lg"
          >
            <CheckCircle2 className="w-6 h-6" />
          </motion.div>
        </div>
        <div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-gray-50">Quiz Complete!</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 font-medium">You scored {score} out of {questions.length}</p>
        </div>
        <div className="max-w-xs mx-auto space-y-2">
           <div className="flex justify-between text-xs font-bold uppercase text-gray-400">
             <span>Your Proficiency</span>
             <span>{percentage}%</span>
           </div>
           <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden shadow-inner border border-gray-100 dark:border-gray-800">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${percentage}%` }}
               transition={{ duration: 1, ease: "easeOut" }}
               className="h-full bg-pwc-orange shadow-[0_0_15px_rgba(208,74,2,0.3)]"
             />
           </div>
        </div>
        <div className="pt-8 text-gray-400 flex items-center justify-center gap-2">
           <Clock className="w-4 h-4" />
           <p className="text-xs font-medium">Your score has been recorded. Click below to return.</p>
        </div>
      </div>
    );
  }

  const q = questions[currentQuestionIndex];
  if (!q) return null;

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-8 animate-in slide-in-from-bottom-4 duration-500">
       <div className="space-y-4">
         <div className="flex justify-between items-end">
           <Badge className="bg-pwc-orange hover:bg-pwc-orange/90 rounded-full px-4 py-1">Question {currentQuestionIndex + 1} of {questions.length}</Badge>
           <span className="text-xs font-black text-pwc-orange uppercase tracking-widest leading-none">
             Progress: {Math.round(((currentQuestionIndex) / questions.length) * 100)}%
           </span>
         </div>
         <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full border border-gray-100 dark:border-gray-800 shadow-inner overflow-hidden">
            <div 
              className="h-full bg-pwc-orange transition-all duration-700 ease-out shadow-[0_0_10px_rgba(208,74,2,0.5)]" 
              style={{ width: `${((currentQuestionIndex) / questions.length) * 100}%` }} 
            />
         </div>
       </div>

       <div className="space-y-8 bg-white dark:bg-gray-900 p-8 rounded-[32px] border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-200/20">
         <h2 className="text-2xl font-black text-gray-900 dark:text-gray-50 leading-tight">
           {q.question}
         </h2>
         
         {q.type === 'mcq' ? (
           <div className="grid gap-3">
             {q.options.map((opt: string, i: number) => (
               <button
                 key={i}
                 onClick={() => handleSelect(i)}
                 className={cn(
                   "p-5 rounded-2xl border-2 text-left transition-all duration-200 group flex items-center justify-between",
                   userAnswers[currentQuestionIndex] === i 
                     ? "border-pwc-orange bg-pwc-orange/5 shadow-md -translate-y-1" 
                     : "border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50/50 dark:hover:bg-gray-800/50"
                 )}
               >
                 <span className={cn("font-bold text-lg", userAnswers[currentQuestionIndex] === i ? "text-pwc-orange" : "text-gray-700 dark:text-gray-300")}>
                   {opt}
                 </span>
                 <div className={cn(
                   "w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all duration-300",
                   userAnswers[currentQuestionIndex] === i ? "border-pwc-orange bg-pwc-orange text-white scale-110" : "border-gray-200 dark:border-gray-700"
                 )}>
                   {userAnswers[currentQuestionIndex] === i && <Check className="w-4 h-4" />}
                 </div>
               </button>
             ))}
           </div>
         ) : (
           <div className="space-y-4">
             <div className="relative">
               <input 
                 autoFocus
                 type="text"
                 value={String(userAnswers[currentQuestionIndex] || '')}
                 onChange={(e) => handleSelect(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && userAnswers[currentQuestionIndex] && handleNext()}
                 placeholder="Type your answer here..."
                 className="w-full bg-gray-50 dark:bg-gray-950 border-2 border-gray-100 dark:border-gray-800 focus:border-pwc-orange rounded-2xl p-6 text-xl font-bold transition-all outline-none"
               />
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: userAnswers[currentQuestionIndex] ? 1 : 0 }}
                 className="absolute right-4 top-1/2 -translate-y-1/2 text-pwc-orange font-bold text-xs uppercase tracking-widest"
               >
                 Ready
               </motion.div>
             </div>
             <p className="text-center text-xs text-gray-400 font-medium">Press <span className="px-1.5 py-0.5 border rounded bg-gray-100 dark:bg-gray-800">Enter</span> to continue</p>
           </div>
         )}
       </div>

       <div className="flex justify-end pt-4">
          <Button 
            onClick={handleNext}
            disabled={userAnswers[currentQuestionIndex] === null}
            size="lg"
            className="bg-pwc-orange hover:bg-pwc-orange/90 px-12 rounded-2xl font-black h-14 shadow-xl shadow-pwc-orange/20 text-white min-w-[200px]"
          >
            {currentQuestionIndex === questions.length - 1 ? 'See Results' : 'Next Question'}
          </Button>
       </div>
    </div>
  );
}
