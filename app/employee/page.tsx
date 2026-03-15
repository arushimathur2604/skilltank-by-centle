'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Employee, Task, getEmployee, getTasks, toggleTaskCompletion, getAllEmployees, getCurrentEmployee } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Circle, FileText, Link as LinkIcon, PlayCircle, Lock, Trophy, Calendar, X, LogOut, Clock, AlertCircle, Megaphone, Bell, Bookmark, HelpCircle, BookOpen, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';
import { differenceInCalendarDays, formatDistanceToNow } from 'date-fns';
import * as Dialog from '@radix-ui/react-dialog';
import { TaskComments } from '@/components/task-comments';
import { ThemeToggle } from '@/components/theme-toggle';
import { SavedTasksPanel } from '@/components/saved-tasks-panel';
import { HelpCenter } from '@/components/help-center';
import { Day1Welcome } from '@/components/day1-welcome';
import { StreakCalendar } from '@/components/streak-calendar';
import { Chatbot } from '@/components/chatbot';

function EmployeeDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get('id');
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState<Employee[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const [taskFilter, setTaskFilter] = useState<'day' | 'all' | 'pending' | 'completed' | 'locked'>('day');
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'courses' | 'journey'>('courses');
  const [readingTask, setReadingTask] = useState<Task | null>(null);

  useEffect(() => {
    setSelectedCourseId(null);
    async function fetchData() {
      const emp = employeeId ? await getEmployee(employeeId) : await getCurrentEmployee();
      const allTasks = await getTasks();
      if (emp) {
        setEmployee(emp);
        // Fetch history
        try {
          const histRes = await fetch(`/api/history?employeeId=${emp.id}`);
          if (histRes.ok) {
            setHistoryData(await histRes.json());
          }
        } catch (e) {
          console.error("Failed to load history");
        }
      }
      setTasks(allTasks);

      try {
        const annRes = await fetch('/api/announcements');
        if (annRes.ok) {
          setAnnouncements(await annRes.json());
        }
      } catch (e) {
        console.error("Failed to fetch announcements");
      }

      try {
        const bookRes = await fetch('/api/bookmarks');
        if (bookRes.ok) {
          const data = await bookRes.json();
          setBookmarks(data.map((b: any) => b.taskId));
        }
      } catch (e) {
        console.error("Failed to fetch bookmarks");
      }

      try {
        const coursesRes = await fetch(`/api/employee/courses${emp ? `?userId=${emp.id}` : ''}`);
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json();
          setCourses(coursesData);
          // Auto-select the first assigned course
          const assignedCourse = coursesData.find((c: any) => c.userEnrollment);
          if (assignedCourse && !selectedCourseId) {
            setSelectedCourseId(assignedCourse.id);
            setActiveView('journey');
          }
        }
      } catch (e) {
        console.error("Failed to fetch courses");
      }

      setLoading(false);
    }
    fetchData();
  }, [employeeId]);

  // Update selectedDay whenever the selected course changes
  useEffect(() => {
    if (selectedCourseId && courses.length > 0 && tasks.length > 0 && employee) {
      const selectedCourse = courses.find(c => c.id === selectedCourseId);
      const enrollment = selectedCourse?.userEnrollment;
      if (enrollment && enrollment.startDate) {
        const start = new Date(enrollment.startDate);
        const today = new Date();
        const calendarDay = differenceInCalendarDays(today, start) + 1;
        
        const courseTasks = tasks.filter(t => t.courseId === selectedCourseId);
        const maxCompletedDay = courseTasks
          .filter(t => employee.completedTasks.includes(t.id))
          .reduce((max, t) => Math.max(max, t.day), 0);
          
        const currentDay = Math.max(calendarDay, maxCompletedDay);
        const totalMaxDay = courseTasks.length > 0 ? Math.max(...courseTasks.map(t => t.day)) : 1;
        
        setSelectedDay(Math.min(Math.max(1, currentDay), totalMaxDay));
      } else {
        setSelectedDay(1);
      }
    }
  }, [selectedCourseId, courses, tasks.length, employee?.id]);

  const handleShowLeaderboard = async () => {
    setShowLeaderboard(true);
    const emps = await getAllEmployees();
    setLeaderboardData(emps.sort((a, b) => b.completedTasks.length - a.completedTasks.length));
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  const handleToggleTask = async (taskId: string) => {
    if (!employee) return;
    
    // Optimistic update
    const isCompleting = !employee.completedTasks.includes(taskId);
    const updatedCompletedTasks = isCompleting 
      ? [...employee.completedTasks, taskId]
      : employee.completedTasks.filter(id => id !== taskId);
      
    setEmployee({ ...employee, completedTasks: updatedCompletedTasks });

    if (isCompleting) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D04A02', '#E0301E', '#FFB600']
      });
    }

    await toggleTaskCompletion(employee.id, taskId);
  };

  const handleToggleBookmark = async (taskId: string) => {
    // Optimistic update
    const isBookmarked = bookmarks.includes(taskId);
    setBookmarks(prev => 
      isBookmarked ? prev.filter(id => id !== taskId) : [...prev, taskId]
    );

    try {
      const res = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId }),
      });
      if (!res.ok) {
        // Rollback on error
        setBookmarks(prev => 
          isBookmarked ? [...prev, taskId] : prev.filter(id => id !== taskId)
        );
        const errorData = await res.json();
        console.error("Failed to toggle bookmark:", errorData.error);
      }
    } catch (e) {
      console.error("Failed to toggle bookmark");
      // Rollback on error
      setBookmarks(prev => 
        isBookmarked ? [...prev, taskId] : prev.filter(id => id !== taskId)
      );
    }
  };

  const handleStartCourse = async (courseId: string) => {
    try {
      const res = await fetch('/api/employee/courses/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId }),
      });
      if (res.ok) {
        const updatedEnrollment = await res.json();
        setCourses(prev => prev.map(c => c.id === courseId ? { ...c, userEnrollment: updatedEnrollment } : c));
        setSelectedCourseId(courseId);
        setActiveView('journey');
        setSelectedDay(1);
      }
    } catch (error) {
      console.error("Failed to start course", error);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading your journey...</div>;
  if (!employee) return <div className="min-h-screen flex items-center justify-center">Employee not found</div>;

  // Filter tasks by course if one is selected
  const filteredTasks = selectedCourseId 
    ? tasks.filter(t => t.courseId === selectedCourseId)
    : tasks;

  // Group tasks by day
  const tasksByDay = filteredTasks.reduce((acc, task) => {
    if (!acc[task.day]) acc[task.day] = [];
    acc[task.day].push(task);
    return acc;
  }, {} as Record<number, Task[]>);

  const days = Object.keys(tasksByDay).map(Number).sort((a, b) => a - b);
  const totalTasks = filteredTasks.length;
  const completedCount = employee.completedTasks.filter(id => filteredTasks.some(t => t.id === id)).length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  // Calculate current day relative to start date of selected course
  const today = new Date();
  const selectedCourse = courses.find(c => c.id === selectedCourseId);
  const enrollment = selectedCourse?.userEnrollment;
  const courseStart = enrollment?.startDate ? new Date(enrollment.startDate) : null;
  
  let currentDayNumber = 1;
  if (courseStart) {
    const calendarDay = differenceInCalendarDays(today, courseStart) + 1;
    const maxCompletedDay = filteredTasks
      .filter(t => employee.completedTasks.includes(t.id))
      .reduce((max, t) => Math.max(max, t.day), 0);
    const totalMaxDay = filteredTasks.length > 0 ? Math.max(...filteredTasks.map(t => t.day)) : 1;
    currentDayNumber = Math.min(Math.max(1, calendarDay, maxCompletedDay), totalMaxDay);
  }

  // Determine deadline status
  const getTaskDeadlineStatus = (taskDay: number, isCompleted: boolean) => {
    if (isCompleted) return null;
    if (currentDayNumber > taskDay) return 'Pending';
    if (currentDayNumber === taskDay) return 'Due Soon';
    return 'On Time';
  };

  const pendingTasks = filteredTasks.filter(task => {
    const isCompleted = employee.completedTasks.includes(task.id);
    return getTaskDeadlineStatus(task.day, isCompleted) === 'Pending';
  });

  let displayTasks = [];
  if (taskFilter === 'day') {
    displayTasks = tasksByDay[selectedDay] || [];
  } else if (taskFilter === 'all') {
    displayTasks = filteredTasks;
  } else {
    displayTasks = filteredTasks.filter(task => {
      const isCompleted = employee.completedTasks.includes(task.id);
      if (taskFilter === 'pending') return !isCompleted && task.day <= currentDayNumber;
      if (taskFilter === 'completed') return isCompleted;
      if (taskFilter === 'locked') return task.day > currentDayNumber;
      return true;
    });
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col md:flex-row">
      {/* Sidebar / Journey Map */}
      <aside className="w-full md:w-80 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-auto md:h-screen sticky top-0 overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-end mb-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleLogout} 
              className="text-gray-400 hover:text-pwc-orange hover:bg-red-50 h-8 w-8" 
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="relative w-24 h-24 rounded-full border-4 border-white dark:border-gray-800 shadow-xl overflow-hidden mb-4 ring-2 ring-pwc-orange/20">
              <Image 
                src={employee.avatar || ''} 
                alt={employee.name} 
                fill
                className="object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50 mb-1">{employee.name}</h2>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6 uppercase tracking-wider">{employee.role}</p>
            
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => router.push(`/profile?id=${employee.id}`)} 
              className="w-full font-bold text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:text-pwc-orange hover:bg-pwc-orange/5 transition-all"
            >
              My Profile
            </Button>
          </div>
          
          <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800 space-y-4">
            <div className="flex justify-between items-end">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Your Progress</span>
              <span className="text-lg font-black text-pwc-orange leading-none">{progressPercentage}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2.5 bg-gray-100 dark:bg-gray-800" />
          </div>
        </div>

          <div className="p-4 space-y-4">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">Navigation</h3>
            <Button 
              variant={activeView === 'courses' ? 'default' : 'ghost'} 
              className={cn("w-full justify-start gap-2", activeView === 'courses' && "bg-pwc-orange")}
              onClick={() => { setActiveView('courses'); setSelectedCourseId(null); }}
            >
              <BookOpen className="w-4 h-4" /> My Courses
            </Button>

            {courses.filter(c => c.userEnrollment).map(course => (
              <Button 
                key={course.id}
                variant={selectedCourseId === course.id ? 'default' : 'ghost'} 
                className={cn("w-full justify-start gap-2 text-left truncate", selectedCourseId === course.id && "bg-pwc-orange")}
                onClick={() => { setSelectedCourseId(course.id); setActiveView('journey'); }}
              >
                <Trophy className="w-4 h-4 shrink-0" /> <span className="truncate">{course.title}</span>
              </Button>
            ))}
            
            {activeView === 'journey' && selectedCourseId && (
              <>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-2">Your Journey</h3>
                <StreakCalendar 
                  days={days}
                  tasksByDay={tasksByDay}
                  completedTasks={employee.completedTasks}
                  currentDayNumber={currentDayNumber}
                  selectedDay={selectedDay}
                  onSelectDay={(day) => {
                    setShowHistory(false);
                    setTaskFilter('day');
                    setSelectedDay(day);
                  }}
                />
              </>
            )}
          </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 xl:p-10 overflow-y-auto">
        <div className="max-w-[1400px] mx-auto">
        <header className="flex flex-col gap-6 mb-8">
          <div className="hidden md:flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-gray-900 p-3 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex flex-wrap items-center gap-2">
               <Button variant="outline" onClick={() => setShowHistory(!showHistory)} className="gap-2 dark:border-gray-700 dark:hover:bg-gray-800 transition-colors">
                  <Clock className="w-4 h-4 text-pwc-orange" /> {showHistory ? 'Back to Journey' : 'Completion History'}
               </Button>
               <Button variant="outline" onClick={() => setShowBookmarks(true)} className="gap-2 relative">
                  <Bookmark className="w-4 h-4 text-pwc-orange" /> Saved Tasks
                  {bookmarks.length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-pwc-orange text-[10px] font-bold text-white">
                      {bookmarks.length}
                    </span>
                  )}
               </Button>
               <Button variant="outline" onClick={handleShowLeaderboard} className="gap-2">
                  <Trophy className="w-4 h-4 text-pwc-yellow" /> Leaderboard
               </Button>
               <Button variant="outline" onClick={() => setShowHelp(true)} className="gap-2">
                  <HelpCircle className="w-4 h-4 text-pwc-orange" /> Help
               </Button>
            </div>

            <div className="flex items-center gap-3">
               <Button variant="outline" onClick={() => setShowAnnouncements(true)} className="gap-2 relative h-12">
                <Bell className="w-4 h-4 text-pwc-orange" /> Notifications
                {announcements.length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                    {announcements.length}
                  </span>
                )}
              </Button>
              <div className="bg-gray-50 dark:bg-gray-800/50 px-4 py-2 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center gap-3 h-12 shadow-inner">
                 <div className="bg-pwc-yellow/20 p-1.5 rounded-lg">
                   <Trophy className="w-4 h-4 text-pwc-yellow" />
                 </div>
                 <div>
                   <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase font-bold leading-none mb-1">Current Streak</p>
                   <p className="text-sm font-bold text-gray-900 dark:text-gray-50 leading-none">{currentDayNumber} Days</p>
                 </div>
              </div>
              <div className="pl-3 border-l border-gray-200 dark:border-gray-700 h-8 flex items-center">
                <ThemeToggle />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 text-pwc-orange font-medium mb-1">
                <BookOpen className="w-4 h-4" />
                <span>{selectedCourse ? selectedCourse.title : 'Select a Course'}</span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 font-display">
                {activeView === 'journey' ? `Day ${selectedDay}` : 'Welcome back!'}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-2 transition-colors">
                {activeView === 'journey' 
                  ? 'Complete today\'s tasks to unlock the next stage of your journey.'
                  : 'Select a course to continue your learning journey.'}
              </p>
            </div>
          </div>
        </header>

        {currentDayNumber === 1 && selectedDay === 1 && taskFilter === 'day' && (
          <Day1Welcome 
            employeeName={employee.name} 
            taskCount={tasksByDay[1]?.length || 0} 
          />
        )}

        <div className="grid gap-5">
          {activeView === 'courses' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => {
                const enrollment = course.userEnrollment;
                const isStarted = enrollment && !!enrollment.startDate;
                return (
                  <Card key={course.id} className="overflow-hidden hover:shadow-lg transition-shadow border-t-4 border-t-pwc-orange">
                    <CardHeader>
                      <CardTitle className="flex justify-between items-start italic">
                        {course.title}
                        {enrollment ? (
                          isStarted ? (
                            <Badge className="bg-green-100 text-green-700">In Progress</Badge>
                          ) : (
                            <Badge variant="outline" className="border-pwc-orange text-pwc-orange">Assigned</Badge>
                          )
                        ) : null}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-sm text-gray-500 line-clamp-2">{course.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> {course._count?.tasks || 0} Tasks</span>
                        {isStarted && (
                          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> Started {new Date(enrollment.startDate).toLocaleDateString()}</span>
                        )}
                      </div>
                      <Button 
                        className={cn(
                          "w-full gap-2",
                          enrollment ? "bg-pwc-orange hover:bg-pwc-orange/90" : "bg-gray-400 cursor-not-allowed"
                        )}
                        disabled={!enrollment}
                        onClick={() => isStarted 
                          ? (() => { setSelectedCourseId(course.id); setActiveView('journey'); })() 
                          : handleStartCourse(course.id)}
                      >
                        {!enrollment ? 'Course Not Assigned' : (isStarted ? 'Continue Course' : 'Start Course')} <ArrowRight className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
              {courses.length === 0 && (
                <div className="col-span-full py-20 text-center bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200">
                  <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No courses available in the system.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-5" id="tasks-section">
              {/* Existing journey tasks rendering logic */}
              {!showHistory && (
                <div className="flex items-center gap-2 mb-4 bg-white dark:bg-gray-900 p-1.5 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-x-auto hide-scrollbar w-fit">
                  {(['day', 'all', 'pending', 'completed', 'locked'] as const).map(filter => (
                    <button
                      key={filter}
                      onClick={() => setTaskFilter(filter)}
                      className={cn(
                        "capitalize px-5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all outline-none",
                        taskFilter === filter 
                          ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-50 shadow-sm" 
                          : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-50 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                      )}
                    >
                      {filter === 'day' ? `Day ${selectedDay}` : `${filter} Tasks`}
                    </button>
                  ))}
                  <Button variant="ghost" size="sm" onClick={() => setActiveView('courses')} className="text-pwc-orange">
                    Change Course
                  </Button>
                </div>
              )}

              {showHistory ? (
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 md:p-8">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2 mb-8">
                    <Clock className="w-6 h-6 text-pwc-orange" /> Task Completion History
                  </h2>
                  
                  {historyData.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                      <Clock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                      <p>You haven't completed any tasks yet.</p>
                      <p className="text-sm mt-1">Check back once you finish your first assignment!</p>
                    </div>
                  ) : (
                    <div className="space-y-4 relative">
                      {/* Timeline vertical line */}
                      <div className="absolute left-[23px] top-6 bottom-6 w-0.5 bg-gray-100 -z-10" />
                      
                      {historyData.map((record: any, idx: number) => (
                        <motion.div 
                          key={record.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex gap-6 items-start group"
                        >
                          <div className="flex flex-col items-center gap-2 mt-1">
                            <div className="w-12 h-12 rounded-full bg-white dark:bg-gray-900 border-2 border-green-500 flex items-center justify-center shadow-sm">
                              <CheckCircle2 className="w-6 h-6 text-green-500" />
                            </div>
                          </div>
                          
                          <Card className="flex-1 hover:shadow-md transition-shadow border-gray-100 dark:border-gray-800">
                            <CardContent className="p-5">
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                  <div className="flex items-center gap-3 mb-1">
                                    <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100 whitespace-nowrap">
                                      Day {record.taskDay}
                                    </Badge>
                                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                      {record.taskType}
                                    </span>
                                  </div>
                                  <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 group-hover:text-pwc-orange transition-colors">
                                    {record.taskTitle}
                                  </h3>
                                </div>
                                <div className="text-right text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2 md:justify-end">
                                  <Calendar className="w-4 h-4 text-gray-400" />
                                  <span className="font-medium whitespace-nowrap">
                                    {new Date(record.completedAt).toLocaleDateString(undefined, { 
                                      weekday: 'short', month: 'short', day: 'numeric' 
                                    })}
                                  </span>
                                  <span className="text-gray-300 mx-1">•</span>
                                  <span className="whitespace-nowrap">
                                    {new Date(record.completedAt).toLocaleTimeString(undefined, {
                                      hour: '2-digit', minute: '2-digit'
                                    })}
                                  </span>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
              {taskFilter === 'day' && pendingTasks.length > 0 && selectedDay === currentDayNumber && (
                <div className="mb-4">
                  <h2 className="text-lg font-bold text-red-600 flex items-center gap-2 mb-4">
                    <AlertCircle className="w-5 h-5" /> Pending Tasks
                  </h2>
                  <div className="grid gap-4">
                    {pendingTasks.map((task, index) => (
                      <Card key={task.id} className="border-l-4 border-l-red-500 hover:shadow-md transition-all shadow-sm overflow-hidden">
                        <CardContent className="p-6">
                          {/* Top Section */}
                          <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-4">
                              <div className="p-3 rounded-xl bg-red-50 flex-shrink-0 shadow-sm">
                                {task.type === 'video' && <PlayCircle className="w-6 h-6 text-red-500" />}
                                {task.type === 'pdf' && <FileText className="w-6 h-6 text-red-500" />}
                                {task.type === 'link' && <LinkIcon className="w-6 h-6 text-red-500" />}
                                {task.type === 'text' && <FileText className="w-6 h-6 text-red-500" />}
                              </div>
                              <div className="space-y-1">
                                <h3 className="text-xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
                                  {task.title}
                                </h3>
                                <Badge variant="destructive" className="text-[10px] font-bold uppercase tracking-wider h-5 bg-red-500">Day {task.day}</Badge>
                              </div>
                            </div>

                            <div className="flex-shrink-0">
                              <Badge variant="destructive" className="bg-red-500 hover:bg-red-600 gap-1.5 px-3 py-1">
                                <AlertCircle className="w-3.5 h-3.5" /> Pending
                              </Badge>
                            </div>
                          </div>

                          {/* Middle Section */}
                          <div className="space-y-4 mb-8 pl-0 md:pl-16">
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                              {task.description}
                            </p>
                            
                            <div className="flex flex-wrap items-center gap-4">
                               {task.type !== 'text' && task.type !== 'pdf' && (
                                 <Button 
                                   variant="outline" 
                                   size="sm" 
                                   asChild 
                                   className="h-9 gap-2 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                                 >
                                   <a href={task.content} target="_blank" rel="noopener noreferrer">
                                     {task.type === 'video' ? 'Watch Video' : 'Access Resource'}
                                     <ArrowUpRight className="w-4 h-4" />
                                   </a>
                                 </Button>
                               )}
                               {task.type === 'text' && (
                                 <div className="w-full text-sm text-gray-800 dark:text-gray-200 bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-inner italic">
                                   &quot;{task.content}&quot;
                                 </div>
                               )}
                               <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                                 <Clock className="w-3.5 h-3.5" />
                                 Est. time: {task.estimatedTime}
                               </div>
                            </div>
                          </div>

                          {/* Bottom Section */}
                          <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-6">
                            <div className="flex justify-between items-center">
                              <Button
                                size="sm"
                                className="font-bold px-6 bg-red-500 hover:bg-red-600 text-white"
                                onClick={() => handleToggleTask(task.id)}
                              >
                                <Circle className="w-4 h-4 mr-2" /> Mark Complete
                              </Button>
                            </div>
                            
                            <TaskComments 
                              taskId={task.id} 
                              employeeId={employee.id} 
                              currentUserId={employee.id} 
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              <AnimatePresence mode="popLayout">
                {displayTasks.map((task, index) => {
                  const isCompleted = employee.completedTasks.includes(task.id);
                  
                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className={cn(
                        "transition-all duration-300 border-l-4 overflow-hidden shadow-sm hover:shadow-md",
                        isCompleted ? "border-l-pwc-orange bg-gray-50/50 dark:bg-gray-950/30" : "border-l-gray-200 dark:border-l-gray-800"
                      )}>
                        <CardContent className="p-6">
                          {/* Top Section */}
                          <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "p-3 rounded-xl flex-shrink-0 shadow-sm",
                                isCompleted ? "bg-white dark:bg-gray-800" : "bg-pwc-orange/5"
                              )}>
                                {task.type === 'video' && <PlayCircle className={cn("w-6 h-6", isCompleted ? "text-gray-400" : "text-pwc-orange")} />}
                                {task.type === 'pdf' && <FileText className={cn("w-6 h-6", isCompleted ? "text-gray-400" : "text-pwc-orange")} />}
                                {task.type === 'link' && <LinkIcon className={cn("w-6 h-6", isCompleted ? "text-gray-400" : "text-pwc-orange")} />}
                                {task.type === 'text' && <FileText className={cn("w-6 h-6", isCompleted ? "text-gray-400" : "text-pwc-orange")} />}
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <h3 className={cn("text-xl font-bold tracking-tight", isCompleted ? "text-gray-500 line-through" : "text-gray-900 dark:text-gray-50")}>
                                    {task.title}
                                  </h3>
                                  <button 
                                    onClick={(e) => { e.stopPropagation(); handleToggleBookmark(task.id); }}
                                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors flex-shrink-0"
                                    title={bookmarks.includes(task.id) ? "Remove from Saved" : "Save for Later"}
                                  >
                                    <Bookmark className={cn("w-4 h-4", bookmarks.includes(task.id) ? "text-pwc-orange fill-pwc-orange" : "text-gray-400")} />
                                  </button>
                                </div>
                                {taskFilter !== 'day' && (
                                  <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wider h-5">Day {task.day}</Badge>
                                )}
                              </div>
                            </div>

                            <div className="flex-shrink-0">
                              {isCompleted ? (
                                 <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200 dark:bg-green-900/30 dark:text-green-400 gap-1.5 px-3 py-1">
                                   <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                                 </Badge>
                              ) : task.day > currentDayNumber ? (
                                 <Badge variant="secondary" className="bg-gray-100 text-gray-500 border-gray-200 dark:bg-gray-800 dark:text-gray-400 gap-1.5 px-3 py-1">
                                   <Lock className="w-3.5 h-3.5" /> Locked
                                 </Badge>
                              ) : (() => {
                                const status = getTaskDeadlineStatus(task.day, isCompleted);
                                if (status === 'Pending') return <Badge variant="destructive" className="bg-red-500 hover:bg-red-600 gap-1.5 px-3 py-1"><AlertCircle className="w-3.5 h-3.5" /> Pending</Badge>;
                                if (status === 'Due Soon') return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-yellow-200 gap-1.5 px-3 py-1"><Clock className="w-3.5 h-3.5" /> Due Soon</Badge>;
                                return <Badge variant="outline" className="text-gray-500 dark:text-gray-400 gap-1.5 px-3 py-1 font-medium"><CheckCircle2 className="w-3.5 h-3.5" /> On Time</Badge>;
                              })()}
                            </div>
                          </div>

                          {/* Middle Section */}
                          <div className="space-y-4 mb-8 pl-0 md:pl-16">
                            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                              {task.description}
                            </p>
                            
                            <div className="flex flex-wrap items-center gap-4">
                               {task.type !== 'text' && task.type !== 'pdf' && (
                                 <Button 
                                   variant="outline" 
                                   size="sm" 
                                   asChild 
                                   className="h-9 gap-2 text-pwc-orange border-pwc-orange/20 hover:bg-pwc-orange/5 hover:text-pwc-orange"
                                 >
                                   <a href={task.content} target="_blank" rel="noopener noreferrer">
                                     {task.type === 'video' ? 'Watch Video' : 'Access Resource'}
                                     <ArrowUpRight className="w-4 h-4" />
                                   </a>
                                 </Button>
                               )}
                                {task.type === 'pdf' && (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    onClick={() => setReadingTask(task)}
                                    className="h-9 gap-2 text-pwc-orange border-pwc-orange/20 hover:bg-pwc-orange/5 hover:text-pwc-orange font-bold rounded-xl shadow-sm"
                                  >
                                    <FileText className="w-4 h-4" />
                                    Open Document Reader
                                  </Button>
                                )}
                               {task.type === 'text' && (
                                 <div className="w-full flex flex-col gap-3">
                                   <Button 
                                     variant="outline" 
                                     size="sm" 
                                     onClick={() => setReadingTask(task)}
                                     className="w-fit h-9 gap-2 text-pwc-orange border-pwc-orange/20 hover:bg-pwc-orange/5 hover:text-pwc-orange font-bold rounded-xl shadow-sm"
                                   >
                                     <BookOpen className="w-4 h-4" />
                                     Click to Read Content
                                   </Button>
                                 </div>
                               )}
                               <div className="flex items-center gap-1.5 text-xs text-gray-400 font-medium">
                                 <Clock className="w-3.5 h-3.5" />
                                 Est. time: {task.estimatedTime}
                               </div>
                            </div>
                          </div>

                          {/* Bottom Section */}
                          <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-6">
                            <div className="flex justify-between items-center">
                              <Button
                                variant={isCompleted ? "outline" : "default"}
                                disabled={task.day > currentDayNumber && !isCompleted}
                                size="sm"
                                className={cn(
                                  "font-bold px-6",
                                  isCompleted 
                                    ? "text-green-600 border-green-200 bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:border-green-900" 
                                    : (task.day > currentDayNumber ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "bg-pwc-orange hover:bg-pwc-orange/90 text-white")
                                )}
                                onClick={() => handleToggleTask(task.id)}
                              >
                                {isCompleted ? <><CheckCircle2 className="w-4 h-4 mr-2" /> Mark Incomplete</> : <><Circle className="w-4 h-4 mr-2" /> Mark Complete</>}
                              </Button>
                            </div>
                            
                            <TaskComments 
                              taskId={task.id} 
                              employeeId={employee.id} 
                              currentUserId={employee.id} 
                            />
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {displayTasks.length === 0 && (
                <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-200 dark:border-gray-800 shadow-sm">
                  <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-50 mb-2">
                    {selectedCourseId ? 'No tasks in this course' : 'No tasks found'}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
                    {selectedCourseId 
                      ? "The admin hasn't added any tasks to this journey yet. Check back later!" 
                      : "Try changing your filter to see more tasks."}
                  </p>
                </div>
              )}
                </>
              )}
            </div>
          )}
        </div>
        </div>
      </main>
      
      {/* Text Reader Progress Modal */}
      <Dialog.Root open={!!readingTask} onOpenChange={(open) => !open && setReadingTask(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/60 z-50 backdrop-blur-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[90vh] w-[95vw] max-w-[900px] translate-x-[-50%] translate-y-[-50%] rounded-[24px] bg-white dark:bg-gray-900 p-0 shadow-2xl focus:outline-none z-50 flex flex-col data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] overflow-hidden border border-gray-100 dark:border-gray-800">
            {readingTask && (
              <>
                {/* Header padding and gradient */}
                <div className="relative p-8 border-b border-gray-100 dark:border-gray-800 bg-gradient-to-r from-gray-50/80 to-white dark:from-gray-800/80 dark:to-gray-900 flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="bg-pwc-orange/15 p-3 rounded-2xl shadow-inner">
                      {readingTask.type === 'pdf' ? (
                        <FileText className="w-8 h-8 text-pwc-orange" />
                      ) : (
                        <BookOpen className="w-8 h-8 text-pwc-orange" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <Dialog.Title className="text-2xl font-black text-gray-900 dark:text-gray-50 tracking-tight leading-none uppercase">
                        {readingTask.title}
                      </Dialog.Title>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase tracking-widest text-pwc-orange border-pwc-orange/30">
                          {readingTask.type === 'pdf' ? 'Document Viewer' : 'Knowledge Material'}
                        </Badge>
                        <span className="text-xs text-gray-400 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {readingTask.estimatedTime}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Dialog.Close asChild>
                    <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 hover:bg-gray-200 dark:hover:bg-gray-800 transition-all active:scale-95 shadow-sm border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
                      <X className="w-6 h-6" />
                    </Button>
                  </Dialog.Close>
                </div>
                
                {/* Scrollable Content Body */}
                <div className="flex-1 overflow-y-auto custom-scrollbar bg-white dark:bg-gray-950">
                  {readingTask.type !== 'pdf' ? (
                    <div className="p-10 md:p-16">
                      <article className="max-w-[720px] mx-auto">
                        <div className="text-gray-700 dark:text-gray-200 text-xl leading-relaxed whitespace-pre-wrap font-sans font-medium selection:bg-pwc-orange selection:text-white">
                          {readingTask.content}
                        </div>
                      </article>
                    </div>
                  ) : (
                    <div className="w-full h-full min-h-[60vh] flex flex-col">
                      <iframe 
                        src={`${readingTask.content}#toolbar=0`}
                        className="w-full flex-1 border-none"
                        title={readingTask.title}
                      />
                    </div>
                  )}
                </div>

                {/* Footer with actions */}
                <div className="p-8 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex justify-between items-center backdrop-blur-sm">
                   <div className="hidden md:flex flex-col">
                     <span className="text-[10px] uppercase tracking-tighter text-gray-400 font-bold">
                       {readingTask.type === 'pdf' ? 'Document Review' : 'End of Material'}
                     </span>
                     <span className="text-sm font-bold text-gray-900 dark:text-gray-50">You're all caught up!</span>
                   </div>
                   <div className="flex gap-4 w-full md:w-auto">
                     <Dialog.Close asChild>
                       <Button 
                         variant="outline" 
                         className="flex-1 md:flex-none font-bold rounded-2xl px-6 border-gray-200 dark:border-gray-700 shadow-sm"
                       >
                         Back to Journey
                       </Button>
                     </Dialog.Close>
                     <Dialog.Close asChild>
                       <Button className="flex-[2] md:flex-none bg-pwc-orange hover:bg-pwc-orange/90 text-white font-black px-12 rounded-2xl shadow-xl shadow-pwc-orange/20 border-b-4 border-orange-700 active:border-b-0 active:translate-y-1 transition-all">
                         {readingTask.type === 'pdf' ? 'DONE VIEWING' : 'FINISH READING'}
                       </Button>
                     </Dialog.Close>
                   </div>
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Announcements Modal */}
      <Dialog.Root open={showAnnouncements} onOpenChange={setShowAnnouncements}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[600px] translate-x-[-50%] translate-y-[-50%] rounded-[12px] bg-white dark:bg-gray-900 p-[25px] shadow-xl focus:outline-none z-50 flex flex-col data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
            <div className="flex items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-4 mb-4 flex-shrink-0">
              <div className="bg-orange-50 p-2 rounded-full">
                <Bell className="w-5 h-5 text-pwc-orange" />
              </div>
              <Dialog.Title className="text-xl font-bold">Notifications</Dialog.Title>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {announcements.length === 0 ? (
                <div className="text-center py-10">
                  <Megaphone className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">No new announcements right now.</p>
                </div>
              ) : (
                announcements.map((ann) => (
                  <div key={ann.id} className="bg-gray-50 dark:bg-gray-950 rounded-lg p-5 border border-gray-100 dark:border-gray-800 transition-colors hover:bg-orange-50/30">
                    <div className="flex justify-between items-start gap-4 mb-2">
                      <h4 className="font-semibold text-gray-900 dark:text-gray-50">{ann.title}</h4>
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap bg-white dark:bg-gray-900 px-2 py-1 rounded shadow-sm border border-gray-100 dark:border-gray-800">
                        {formatDistanceToNow(new Date(ann.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{ann.message}</p>
                  </div>
                ))
              )}
            </div>

            <Dialog.Close asChild>
              <button className="absolute top-[25px] right-[25px] inline-flex h-[25px] w-[25px] appearance-none items-center justify-center rounded-full hover:bg-gray-100 transition-colors focus:shadow-[0_0_0_2px] focus:outline-none" aria-label="Close">
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Leaderboard Modal */}
      <Dialog.Root open={showLeaderboard} onOpenChange={setShowLeaderboard}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[500px] translate-x-[-50%] translate-y-[-50%] rounded-[6px] bg-white dark:bg-gray-900 p-[25px] shadow-[hsl(206_22%_7%_/_35%)_0px_10px_38px_-10px,_hsl(206_22%_7%_/_20%)_0px_10px_20px_-15px] focus:outline-none z-50">
            <Dialog.Title className="text-xl font-bold mb-4 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-pwc-yellow" /> Leaderboard
            </Dialog.Title>
            <div className="space-y-4">
              {leaderboardData.map((emp, index) => (
                <div key={emp.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-950 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className={cn(
                      "w-6 h-6 flex items-center justify-center font-bold rounded-full text-xs",
                      index === 0 ? "bg-pwc-yellow text-white" : 
                      index === 1 ? "bg-gray-300 text-white" : 
                      index === 2 ? "bg-orange-300 text-white" : "text-gray-500 dark:text-gray-400"
                    )}>
                      {index + 1}
                    </span>
                    <div className="relative w-8 h-8 rounded-full overflow-hidden">
                      <Image src={emp.avatar || ''} alt={emp.name} fill className="object-cover" referrerPolicy="no-referrer" />
                    </div>
                    <span className="font-medium text-sm">{emp.name}</span>
                  </div>
                  <div className="text-sm font-bold text-pwc-orange">
                    {emp.completedTasks.length} <span className="text-xs font-normal text-gray-500 dark:text-gray-400">Tasks</span>
                  </div>
                </div>
              ))}
            </div>
            <Dialog.Close asChild>
              <button className="absolute top-[10px] right-[10px] inline-flex h-[25px] w-[25px] appearance-none items-center justify-center rounded-full focus:shadow-[0_0_0_2px] focus:outline-none" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <SavedTasksPanel 
        isOpen={showBookmarks}
        onClose={() => setShowBookmarks(false)}
        savedTasks={tasks.filter(t => bookmarks.includes(t.id))}
        onToggleBookmark={handleToggleBookmark}
      />

      <HelpCenter 
        isOpen={showHelp}
        onOpenChange={setShowHelp}
      />

      <Chatbot />
    </div>
  );
}

export default function EmployeeDashboard() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <EmployeeDashboardContent />
    </Suspense>
  );
}

function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M7 17l9.2-9.2M17 17V7H7" />
    </svg>
  )
}
