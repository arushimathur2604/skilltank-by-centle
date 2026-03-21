'use client';

import { useEffect, useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { useRouter } from 'next/navigation';
import { Employee, Task, Course, getAllEmployees, getTasks, addTask, addEmployee, deleteTask, deleteEmployee, updateTask, getCourses, addCourse, deleteCourse, updateCourse } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Circle, Edit, Save, Search, Trash2, User, Users, FileText, CheckCircle, MessageSquare, Plus, Lock, ArrowUpRight, Link as LinkIcon, PlayCircle, Trophy, Bell, Settings, X, LogOut, Megaphone, BarChart3, LayoutList, CalendarDays, BookOpen, UserPlus, FileUp, Download, History, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import * as Dialog from '@radix-ui/react-dialog';
import { TaskComments } from '@/components/task-comments';
import { formatDistanceToNow, format } from 'date-fns';
import { ThemeToggle } from '@/components/theme-toggle';

export default function AdminDashboard() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'employees' | 'tasks' | 'courses' | 'announcements'>('overview');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddEmployee, setShowAddEmployee] = useState(false);
  const [currentAdminId, setCurrentAdminId] = useState<string>('');

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setCurrentAdminId(data.user.id);
        }
      } catch (e) {
        console.error('Failed to fetch session', e);
      }
    };
    fetchSession();
    refreshData();
  }, []);

  const refreshData = async () => {
    try {
      const [emps, tsks, crss] = await Promise.all([
        getAllEmployees(), 
        getTasks(),
        getCourses()
      ]);
      setEmployees(Array.isArray(emps) ? emps : []);
      setTasks(Array.isArray(tsks) ? tsks : []);
      setCourses(Array.isArray(crss) ? crss : []);
    } catch (error) {
      console.error('Failed to refresh data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex-shrink-0 hidden md:flex flex-col">
        <div className="p-6 border-b border-gray-800">
          <h1 className="text-xl font-bold font-display tracking-tight">Skilltank <span className="text-pwc-orange">Admin</span></h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <SidebarItem 
            icon={<BarChart3 className="w-5 h-5" />} 
            label="Overview" 
            active={activeTab === 'overview'} 
            onClick={() => setActiveTab('overview')} 
          />
          <SidebarItem 
            icon={<Users className="w-5 h-5" />} 
            label="Employees" 
            active={activeTab === 'employees'} 
            onClick={() => setActiveTab('employees')} 
          />
          <SidebarItem 
            icon={<LayoutList className="w-5 h-5" />} 
            label="Journey Plan" 
            active={activeTab === 'tasks'} 
            onClick={() => setActiveTab('tasks')} 
          />
          <SidebarItem 
            icon={<Megaphone className="w-5 h-5" />} 
            label="Announcements" 
            active={activeTab === 'announcements'} 
            onClick={() => setActiveTab('announcements')} 
          />
          <SidebarItem 
            icon={<BookOpen className="w-5 h-5" />} 
            label="Courses" 
            active={activeTab === 'courses'} 
            onClick={() => setActiveTab('courses')} 
          />
        </nav>
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-pwc-orange flex items-center justify-center font-bold">A</div>
              <div>
                <p className="text-sm font-medium">Admin User</p>
                <p className="text-xs text-gray-400">HR Manager</p>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout} className="text-gray-400 hover:text-white hover:bg-gray-800">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950 transition-colors">
        <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-8 py-5 flex justify-between items-center sticky top-0 z-10 transition-colors">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50 capitalize">{activeTab}</h2>
          <div className="flex items-center gap-4">
             <ThemeToggle />
             <Button variant="outline" onClick={refreshData} className="dark:border-gray-700 dark:hover:bg-gray-800 dark:text-gray-200">Refresh Data</Button>
             {activeTab === 'employees' && (
               <Button className="bg-pwc-orange hover:bg-pwc-orange/90" onClick={() => setShowAddEmployee(true)}>
                 <Plus className="w-4 h-4 mr-2" /> Add Employee
               </Button>
             )}
          </div>
        </header>

        <div className="p-8">
          {loading ? (
            <div>Loading...</div>
          ) : (
            <>
              {activeTab === 'overview' && <OverviewTab employees={employees} tasks={tasks} />}
              {activeTab === 'employees' && <EmployeesTab employees={employees} tasks={tasks} onUpdate={refreshData} currentAdminId={currentAdminId} courses={courses} />}
              {activeTab === 'tasks' && <TasksTab tasks={tasks} onUpdate={refreshData} courses={courses} />}
              {activeTab === 'courses' && <CoursesTab courses={courses} onUpdate={refreshData} />}
              {activeTab === 'announcements' && (
                <div className="max-w-4xl mx-auto">
                  <AnnouncementsWidget />
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Add Employee Modal */}
      <Dialog.Root open={showAddEmployee} onOpenChange={setShowAddEmployee}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[500px] translate-x-[-50%] translate-y-[-50%] rounded-[6px] bg-white dark:bg-gray-900 p-[25px] shadow-[hsl(206_22%_7%_/_35%)_0px_10px_38px_-10px,_hsl(206_22%_7%_/_20%)_0px_10px_20px_-15px] focus:outline-none z-50">
            <Dialog.Title className="text-xl font-bold mb-4">Add New Employee</Dialog.Title>
            <AddEmployeeForm onSuccess={() => { setShowAddEmployee(false); refreshData(); }} />
            <Dialog.Close asChild>
              <button className="absolute top-[10px] right-[10px] inline-flex h-[25px] w-[25px] appearance-none items-center justify-center rounded-full focus:shadow-[0_0_0_2px] focus:outline-none" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function AnnouncementsWidget() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAnnouncements = () => {
    fetch('/api/announcements')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAnnouncements(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch announcements', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMessage.trim()) return;
    
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, message: newMessage }),
      });
      if (res.ok) {
        setNewTitle('');
        setNewMessage('');
        setIsCreating(false);
        fetchAnnouncements();
      } else {
        alert('Failed to create announcement');
      }
    } catch (error) {
      console.error(error);
      alert('Failed to post announcement');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="border-l-4 border-l-pwc-orange">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-pwc-orange" />
              Announcements
            </CardTitle>
            <CardDescription className="mt-1">Broadcast messages to all employees</CardDescription>
          </div>
          <Button size="sm" variant={isCreating ? "outline" : "default"} className={cn(!isCreating && "bg-pwc-orange hover:bg-pwc-orange/90")} onClick={() => setIsCreating(!isCreating)}>
            {isCreating ? 'Cancel' : 'New Broadcast'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isCreating && (
          <div className="mb-6 p-4 bg-orange-50/50 rounded-xl border border-orange-100">
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-bold text-gray-700 dark:text-gray-200">Headline</Label>
                <Input 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Townhall Meeting Tomorrow"
                  required
                  className="bg-white dark:bg-gray-900"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-bold text-gray-700 dark:text-gray-200">Message</Label>
                <textarea 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Details of the announcement..."
                  className="flex w-full rounded-md border border-input bg-white dark:bg-gray-900 px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-[100px] resize-y"
                  required
                />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full bg-pwc-orange hover:bg-pwc-orange/90">
                {isSubmitting ? 'Publishing...' : 'Publish Announcement'}
              </Button>
            </form>
          </div>
        )}

        {loading ? (
          <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">Loading broadcasts...</div>
        ) : announcements.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-950 rounded-lg border border-dashed border-gray-200 dark:border-gray-800">
            No announcements broadcasted yet.
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <div key={announcement.id} className="p-4 rounded-xl items-start bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:border-pwc-orange/30 transition-colors">
                <div className="flex flex-col gap-1">
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="font-bold text-gray-900 dark:text-gray-50">{announcement.title}</h4>
                    <span className="text-xs text-gray-400 whitespace-nowrap bg-gray-50 dark:bg-gray-950 px-2 py-1 rounded">
                      {formatDistanceToNow(new Date(announcement.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 whitespace-pre-wrap">{announcement.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AddEmployeeForm({ onSuccess }: { onSuccess: () => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('EMPLOYEE');
  const [startDate, setStartDate] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addEmployee({ name, email, role, startDate });
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Full Name</Label>
        <Input value={name} onChange={e => setName(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label>Email</Label>
        <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label>Role</Label>
        <Input value={role} onChange={e => setRole(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label>Start Date</Label>
        <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
      </div>
      <Button type="submit" className="w-full bg-pwc-orange hover:bg-pwc-orange/90">Create Employee</Button>
    </form>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium",
        active ? "bg-pwc-orange text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function OverviewTab({ employees, tasks }: { employees: Employee[], tasks: Task[] }) {
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.completedTasks.length > 0 && e.completedTasks.length < tasks.length).length;
  const completedEmployees = employees.filter(e => e.completedTasks.length === tasks.length).length;
  
  // Calculate average progress
  const totalPossible = employees.length * tasks.length;
  const totalCompleted = employees.reduce((acc, e) => acc + e.completedTasks.length, 0);
  const avgProgress = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Employees" value={totalEmployees} icon={<Users className="text-blue-500" />} />
        <StatCard title="Active Onboarding" value={activeEmployees} icon={<LayoutList className="text-pwc-orange" />} />
        <StatCard title="Completed Journey" value={completedEmployees} icon={<Trophy className="text-pwc-yellow" />} />
        <StatCard title="Avg. Completion" value={`${avgProgress}%`} icon={<BarChart3 className="text-green-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest progress from onboarding employees</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {employees.slice(0, 5).map(emp => (
                <div key={emp.id} className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden">
                      <Image 
                        src={emp.avatar || ''} 
                        alt={emp.name} 
                        fill
                        className="object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{emp.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{emp.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-pwc-orange">{emp.completedTasks.length} / {tasks.length}</p>
                    <p className="text-xs text-gray-400">Tasks Completed</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Task Distribution</CardTitle>
            <CardDescription>Number of tasks per onboarding day</CardDescription>
          </CardHeader>
          <CardContent>
             <div className="h-64 flex items-end justify-between gap-2 px-4">
                {Array.from(new Set(tasks.map(t => t.day))).sort((a,b) => a-b).map(day => {
                  const count = tasks.filter(t => t.day === day).length;
                  const height = Math.max((count / 5) * 100, 10); // Scale for visual
                  return (
                    <div key={day} className="flex flex-col items-center gap-2 w-full">
                      <div 
                        className="w-full bg-pwc-rose/80 rounded-t-lg transition-all hover:bg-pwc-rose"
                        style={{ height: `${height}%` }}
                      />
                      <span className="text-xs font-medium text-gray-600 dark:text-gray-300">Day {day}</span>
                    </div>
                  )
                })}
             </div>
          </CardContent>
        </Card>
      </div>
      <div className="flex flex-col gap-8 w-full mt-6">
        <RecentFeedbackWidget />
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }: { title: string, value: string | number, icon: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
          <h3 className="text-3xl font-bold mt-1">{value}</h3>
        </div>
        <div className="p-3 bg-gray-50 dark:bg-gray-950 rounded-xl">
          {icon}
        </div>
      </CardContent>
    </Card>
  )
}

function EmployeesTab({ employees, tasks, onUpdate, currentAdminId, courses }: { employees: Employee[], tasks: Task[], onUpdate: () => void, currentAdminId: string, courses: Course[] }) {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedProfileEmployee, setSelectedProfileEmployee] = useState<Employee | null>(null);
  const [selectedLogEmployee, setSelectedLogEmployee] = useState<Employee | null>(null);
  
  const totalTasks = tasks.length;
  
  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this employee?')) {
      await deleteEmployee(id);
      onUpdate();
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Employee Directory</CardTitle>
          <div className="relative w-64">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
            <Input placeholder="Search employees..." className="pl-8" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-gray-950 text-gray-500 dark:text-gray-400 font-medium">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Start Date</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {employees.map((emp) => {
                const progress = totalTasks > 0 ? Math.round((emp.completedTasks.length / totalTasks) * 100) : 0;
                return (
                  <tr key={emp.id} className="hover:bg-gray-50 dark:bg-gray-950/50">
                    <td className="px-4 py-3">
                      <button 
                        onClick={() => setSelectedProfileEmployee(emp)}
                        className="flex items-center gap-3 hover:text-pwc-orange transition-colors text-left"
                      >
                        <div className="relative w-8 h-8 rounded-full overflow-hidden shrink-0">
                          <Image 
                            src={emp.avatar || ''} 
                            alt={emp.name} 
                            fill
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <span className="font-medium">{emp.name}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{emp.role}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{new Date(emp.startDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 w-48">
                      <div className="flex items-center gap-2">
                        <Progress value={progress} className="h-2" />
                        <span className="text-xs text-gray-500 dark:text-gray-400 w-8">{progress}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "px-2 py-1 rounded-full text-xs font-medium",
                        progress === 100 ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                      )}>
                        {progress === 100 ? "Completed" : "In Progress"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setSelectedEmployee(emp)} title="View Journey">
                          Journey
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setSelectedLogEmployee(emp)} className="border-blue-200 text-blue-700 hover:bg-blue-50" title="View Detailed Logs">
                          <History className="w-4 h-4 mr-1" /> Logs
                        </Button>
                        <AssignCourseButton employee={emp} courses={courses} onAssigned={onUpdate} />
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(emp.id)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </CardContent>

      <EmployeeJourneyModal 
        employee={selectedEmployee} 
        onClose={() => setSelectedEmployee(null)} 
        currentUserId={currentAdminId}
        courses={courses}
      />

      <EmployeeProfileModal 
        employee={selectedProfileEmployee}
        onClose={() => setSelectedProfileEmployee(null)}
      />

      <EmployeeLogsModal 
        employee={selectedLogEmployee}
        onClose={() => setSelectedLogEmployee(null)}
        tasks={tasks}
      />
    </Card>
  );
}

function ExcelUploadButton({ onUploaded, tasks, selectedCourseId }: { onUploaded: () => void, tasks: Task[], selectedCourseId: string }) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('courseId', selectedCourseId);

    try {
      const res = await fetch('/api/admin/upload-tasks', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        alert(`Successfully uploaded! ${data.createdCount} tasks created, ${data.skippedCount} skipped.`);
        onUploaded();
      } else {
        alert(data.error || 'Failed to upload tasks');
      }
    } catch (error) {
      console.error(error);
      alert('An error occurred during upload');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDownloadTemplate = () => {
    const data = [
      {
        "Day Number": "1-3",
        "Course Assignment": "Main Journey",
        "Title": "Centle Intro Video",
        "Type": "Video",
        "Description": "Watch the welcome message",
        "Content/URL": "https://www.youtube.com/watch?v=sample-video-id",
        "Est. Time": "5 min"
      },
      {
        "Day Number": 5,
        "Course Assignment": "Main Journey",
        "Title": "Employee Handbook",
        "Type": "PDF",
        "Description": "Read the company policies",
        "Content/URL": "https://pwc.com/handbook-sample.pdf",
        "Est. Time": "15 min"
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template");
    XLSX.writeFile(workbook, "task_upload_template.xlsx");
  };

  const handleExportTasks = () => {
    if (tasks.length === 0) {
      alert("No tasks to export for the selected course.");
      return;
    }

    const exportData = tasks.map(task => ({
      "Day Number": task.day,
      "Title": task.title,
      "Type": task.type,
      "Description": task.description,
      "Content/URL": task.content,
      "Est. Time": task.estimatedTime
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Tasks");
    XLSX.writeFile(workbook, `course_tasks_export_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="flex items-center gap-2">
      <input 
        type="file" 
        accept=".xlsx, .xls" 
        className="hidden" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
      />
      <Button 
        variant="outline" 
        size="sm" 
        className="gap-2 border-green-200 text-green-700 hover:bg-green-50"
        onClick={() => fileInputRef.current?.click()}
        disabled={isUploading}
      >
        <FileUp className="w-4 h-4" />
        {isUploading ? 'Uploading...' : 'Upload Excel'}
      </Button>
      <Button 
        variant="outline" 
        size="sm" 
        className="gap-2 border-blue-200 text-blue-700 hover:bg-blue-50"
        onClick={handleExportTasks}
      >
        <Download className="w-4 h-4" />
        Export Tasks
      </Button>
      <Button 
        variant="ghost" 
        size="sm" 
        className="gap-2 text-gray-500 hover:text-pwc-orange"
        onClick={handleDownloadTemplate}
      >
        <FileText className="w-4 h-4" />
        Template
      </Button>
    </div>
  );
}

function TasksTab({ tasks, onUpdate, courses }: { tasks: Task[], onUpdate: () => void, courses: Course[] }) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '');
  const quizFileInputRef = useRef<HTMLInputElement>(null);

  const [newTask, setNewTask] = useState<Partial<Task>>({
    day: 1,
    type: 'text',
    title: '',
    description: '',
    content: '',
    estimatedTime: '',
    courseId: selectedCourseId
  });

  const [quizQuestions, setQuizQuestions] = useState<{ question: string, type: 'mcq' | 'short_answer', options: string[], correctIndex: number, correctAnswer?: string }[]>([
    { question: '', type: 'mcq', options: ['', '', '', ''], correctIndex: 0 }
  ]);

  // Update newTask courseId when selectedCourseId changes
  useEffect(() => {
    if (!editingId) {
      setNewTask(prev => ({ ...prev, courseId: selectedCourseId }));
    }
  }, [selectedCourseId, editingId]);

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.title && newTask.courseId && (newTask.type === 'quiz' || newTask.description)) {
      let finalContent = newTask.content;
      if (newTask.type === 'quiz') {
        finalContent = JSON.stringify(quizQuestions);
      }

      const taskToSave = { ...newTask, content: finalContent };

      if (editingId) {
        await updateTask({ ...taskToSave, id: editingId } as Task);
        setEditingId(null);
      } else {
        await addTask(taskToSave as any);
      }
      setNewTask({ day: 1, type: 'text', title: '', description: '', content: '', estimatedTime: '', courseId: selectedCourseId });
      setQuizQuestions([{ question: '', type: 'mcq', options: ['', '', '', ''], correctIndex: 0 }]);
      onUpdate();
    }
  };

  const handleEditClick = (task: Task) => {
    setEditingId(task.id);
    setNewTask({ ...task });
    if (task.type === 'quiz') {
      try {
        setQuizQuestions(JSON.parse(task.content));
      } catch (e) {
        setQuizQuestions([{ question: '', type: 'mcq', options: ['', '', '', ''], correctIndex: 0 }]);
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNewTask({ day: 1, type: 'text', title: '', description: '', content: '', estimatedTime: '', courseId: selectedCourseId });
    setQuizQuestions([{ question: '', type: 'mcq', options: ['', '', '', ''], correctIndex: 0 }]);
  };

  const handleDeleteTask = async (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask(id);
      onUpdate();
    }
  };

  const handleDownloadQuizTemplate = () => {
    const templateData = [
      {
        'Type': 'MCQ',
        'Question': 'Example MCQ: What is the capital of France?',
        'Option 1': 'Paris',
        'Option 2': 'London',
        'Option 3': 'Berlin',
        'Option 4': 'Madrid',
        'Correct Answer (1-4)': 1,
        'Correct Answer (Text)': ''
      },
      {
        'Type': 'Short Answer',
        'Question': 'Example Short Answer: What is 5 + 5?',
        'Option 1': '',
        'Option 2': '',
        'Option 3': '',
        'Option 4': '',
        'Correct Answer (1-4)': '',
        'Correct Answer (Text)': '10'
      }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Quiz Template');
    XLSX.writeFile(wb, 'quiz_questions_template.xlsx');
  };

  const handleQuizExcelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const importedQuestions = data.map((row: any) => {
          const type = (row['Type']?.toLowerCase() === 'short answer' || !row['Option 1']) ? 'short_answer' : 'mcq';
          return {
            question: row['Question'] || '',
            type: type as 'mcq' | 'short_answer',
            options: [
              row['Option 1'] || '',
              row['Option 2'] || '',
              row['Option 3'] || '',
              row['Option 4'] || ''
            ],
            correctIndex: (parseInt(String(row['Correct Answer (1-4)'])) || 1) - 1,
            correctAnswer: row['Correct Answer (Text)'] || ''
          };
        });

        if (importedQuestions.length > 0) {
          setQuizQuestions(importedQuestions);
        }
      };
      reader.readAsBinaryString(file);
    }
  };

  const filteredTasks = tasks.filter(task => task.courseId === selectedCourseId);

  const tasksByDay = filteredTasks.reduce((acc, task) => {
    if (!acc[task.day]) acc[task.day] = [];
    acc[task.day].push(task);
    return acc;
  }, {} as Record<number, Task[]>);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-4">
            <Label className="text-gray-500 font-bold uppercase tracking-wider text-[10px]">Select Course:</Label>
            <select 
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="bg-gray-50 dark:bg-gray-800 border-none rounded-lg px-4 py-2 text-sm font-bold text-pwc-orange focus:ring-2 focus:ring-pwc-orange/20"
            >
              {courses.map(course => (
                <option key={course.id} value={course.id}>{course.title}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <p className="text-xs text-gray-400 font-medium">{filteredTasks.length} total tasks</p>
            <ExcelUploadButton onUploaded={onUpdate} tasks={filteredTasks} selectedCourseId={selectedCourseId} />
          </div>
        </div>
        {Object.keys(tasksByDay).map(Number).sort((a,b) => a-b).map(day => (
          <Card key={day}>
            <CardHeader className="bg-gray-50 dark:bg-gray-950/50 border-b border-gray-100 dark:border-gray-800 py-4">
              <CardTitle className="text-lg text-pwc-orange">Day {day}</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-100">
                {tasksByDay[day].map(task => (
                  <div key={task.id} className={cn("p-4 flex items-start gap-4 hover:bg-gray-50 dark:bg-gray-950 transition-colors group", editingId === task.id && "bg-blue-50")}>
                    <div className="p-2 bg-white dark:bg-gray-900 border rounded shadow-sm text-xs font-bold uppercase text-gray-500 dark:text-gray-400 w-16 text-center">
                      {task.type}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-gray-50">{task.title}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{task.description}</p>
                    </div>
                    <div className="text-xs text-gray-400 whitespace-nowrap flex items-center gap-2">
                      {task.estimatedTime}
                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleEditClick(task)}>
                        <Edit className="w-4 h-4 text-blue-500" />
                      </Button>
                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDeleteTask(task.id)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <Card className="sticky top-24">
          <CardHeader>
            <CardTitle>{editingId ? 'Edit Task' : 'Add New Task'}</CardTitle>
            <CardDescription>{editingId ? 'Update the learning item details' : 'Create a learning item for the journey'}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveTask} className="space-y-4">
              <div className="space-y-2">
                <Label>Day Number</Label>
                <div className="flex items-center gap-4">
                  <Input 
                    type="number" 
                    min="1" 
                    className="w-24"
                    value={isNaN(newTask.day as number) ? '' : newTask.day} 
                    onChange={e => {
                      const val = parseInt(e.target.value);
                      setNewTask({...newTask, day: isNaN(val) ? undefined : val});
                    }} 
                    required
                  />
                  <span className="text-xs text-gray-400">Task will appear on this day of the course journey</span>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Course Assignment</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={newTask.courseId}
                  onChange={e => setNewTask({...newTask, courseId: e.target.value})}
                  required
                >
                  <option value="">Select a Course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Title</Label>
                <Input 
                  value={newTask.title} 
                  onChange={e => setNewTask({...newTask, title: e.target.value})} 
                  placeholder="e.g. Security Training"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <textarea 
                  value={newTask.description} 
                  onChange={e => setNewTask({...newTask, description: e.target.value})} 
                  placeholder="Short summary of the task..."
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-[80px]"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  value={newTask.type}
                  onChange={e => setNewTask({...newTask, type: e.target.value as any})}
                >
                  <option value="text">Text / Reading</option>
                  <option value="video">Video</option>
                  <option value="link">External Link</option>
                  <option value="pdf">PDF Document</option>
                  <option value="quiz">Quiz / Assessment</option>
                </select>
              </div>
              
              {newTask.type === 'quiz' ? (
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <Label className="text-pwc-orange font-bold uppercase tracking-wider text-[10px]">Quiz Questions</Label>
                      <div className="flex gap-2">
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          onClick={handleDownloadQuizTemplate}
                          className="h-7 text-[9px] text-gray-400 hover:text-pwc-orange"
                        >
                          <Download className="w-3 h-3 mr-1" /> Template
                        </Button>
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="sm" 
                          onClick={() => quizFileInputRef.current?.click()}
                          className="h-7 text-[9px] text-gray-400 hover:text-pwc-orange"
                        >
                          <FileUp className="w-3 h-3 mr-1" /> Import Excel
                        </Button>
                        <input 
                          type="file" 
                          ref={quizFileInputRef} 
                          className="hidden" 
                          accept=".xlsx, .xls"
                          onChange={handleQuizExcelUpload}
                        />
                        <Button 
                          type="button" 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setQuizQuestions([...quizQuestions, { question: '', type: 'mcq', options: ['', '', '', ''], correctIndex: 0 }])}
                          className="h-7 text-[10px]"
                        >
                          <Plus className="w-3 h-3 mr-1" /> Add Question
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                    {quizQuestions.map((q, qIdx) => (
                      <div key={qIdx} className="p-3 bg-gray-50 dark:bg-gray-950 rounded-lg border border-gray-100 dark:border-gray-800 space-y-3 relative group/q">
                         <div className="flex justify-between gap-2">
                           <div className="flex items-center gap-2 flex-1">
                             <span className="text-[10px] font-bold text-gray-400 bg-white dark:bg-gray-900 px-1.5 py-0.5 rounded border shrink-0">Q{qIdx + 1}</span>
                             <select 
                               value={q.type}
                               onChange={e => {
                                 const newQ = [...quizQuestions];
                                 newQ[qIdx].type = e.target.value as any;
                                 setQuizQuestions(newQ);
                               }}
                               className="text-[10px] font-bold uppercase bg-pwc-orange/10 text-pwc-orange border-none rounded px-2 py-0.5 focus:ring-0 cursor-pointer"
                             >
                               <option value="mcq">MCQ</option>
                               <option value="short_answer">Short Answer</option>
                             </select>
                             <Input 
                               value={q.question} 
                               onChange={e => {
                                 const newQ = [...quizQuestions];
                                 newQ[qIdx].question = e.target.value;
                                 setQuizQuestions(newQ);
                               }}
                               placeholder="Enter question here..."
                               className="h-8 text-sm font-medium border-transparent hover:border-gray-200 focus:border-pwc-orange bg-transparent transition-all"
                             />
                           </div>
                           <Button 
                             type="button" 
                             variant="ghost" 
                             size="icon" 
                             className="h-6 w-6 text-red-500 opacity-0 group-hover/q:opacity-100 transition-opacity"
                             onClick={() => setQuizQuestions(quizQuestions.filter((_, i) => i !== qIdx))}
                             disabled={quizQuestions.length === 1}
                           >
                             <Trash2 className="w-3 h-3" />
                           </Button>
                         </div>
                         
                         {q.type === 'mcq' ? (
                           <div className="grid grid-cols-1 gap-2 pl-6">
                             {q.options.map((opt, oIdx) => (
                               <div key={oIdx} className="flex items-center gap-2">
                                 <input 
                                   type="radio" 
                                   name={`correct-${qIdx}`} 
                                   checked={q.correctIndex === oIdx}
                                   onChange={() => {
                                     const newQ = [...quizQuestions];
                                     newQ[qIdx].correctIndex = oIdx;
                                     setQuizQuestions(newQ);
                                   }}
                                   className="cursor-pointer accent-pwc-orange"
                                 />
                                 <Input 
                                   value={opt}
                                   onChange={e => {
                                     const newQ = [...quizQuestions];
                                     newQ[qIdx].options[oIdx] = e.target.value;
                                     setQuizQuestions(newQ);
                                   }}
                                   placeholder={`Option ${oIdx + 1}`}
                                   className="h-7 text-xs bg-white dark:bg-gray-900"
                                 />
                               </div>
                             ))}
                           </div>
                         ) : (
                           <div className="pl-6 bg-blue-50/30 dark:bg-blue-900/10 p-2 rounded-lg border border-blue-100/50 dark:border-blue-800/50 space-y-2">
                             <Label className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">Correct Answer (Case-insensitive)</Label>
                             <Input 
                               value={q.correctAnswer || ''}
                               onChange={e => {
                                 const newQ = [...quizQuestions];
                                 newQ[qIdx].correctAnswer = e.target.value;
                                 setQuizQuestions(newQ);
                               }}
                               placeholder="Type the exact answer here..."
                               className="h-8 text-sm bg-white dark:bg-gray-900 border-blue-200 dark:border-blue-800"
                             />
                           </div>
                         )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <Label>{newTask.type === 'text' ? 'Content' : 'Content / URL'}</Label>
                  {newTask.type === 'text' ? (
                    <textarea 
                      value={newTask.content} 
                      onChange={e => setNewTask({...newTask, content: e.target.value})} 
                      placeholder="Write or paste your article, instructions, or reading content here...&#10;&#10;Use Enter to create new paragraphs."
                      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 min-h-[200px]"
                      required
                    />
                  ) : (
                    <Input 
                      value={newTask.content} 
                      onChange={e => setNewTask({...newTask, content: e.target.value})} 
                      placeholder="https://..."
                      required
                    />
                  )}
                </div>
              )}
              <div className="space-y-2">
                <Label>Est. Time</Label>
                <Input 
                  value={newTask.estimatedTime} 
                  onChange={e => setNewTask({...newTask, estimatedTime: e.target.value})} 
                  placeholder="e.g. 30 mins"
                  required
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1 bg-pwc-orange hover:bg-pwc-orange/90">
                  {editingId ? <><Save className="w-4 h-4 mr-2" /> Update Task</> : 'Add Task'}
                </Button>
                {editingId && (
                  <Button type="button" variant="outline" onClick={handleCancelEdit}>
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <div className="flex flex-col gap-8 w-full mt-6">
        <RecentFeedbackWidget />
      </div>
    </div>
  );
}

function EmployeeJourneyModal({ employee, onClose, currentUserId, courses }: { employee: Employee | null, onClose: () => void, currentUserId: string, courses: any[] }) {
  const [modalTasks, setModalTasks] = useState<Task[]>([]);
  const [modalSelectedCourseId, setModalSelectedCourseId] = useState<string>('');
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    if (employee && courses.length > 0 && modalSelectedCourseId === '') {
      const firstAssigned = courses.find(c => (employee as any).assignedCourseIds?.includes(c.id));
      setModalSelectedCourseId(firstAssigned?.id || courses[0]?.id || '');
    }
  }, [employee, courses, modalSelectedCourseId]);

  useEffect(() => {
    if (employee) {
      setModalLoading(true);
      getTasks().then(allTasks => {
        setModalTasks(allTasks);
        setModalLoading(false);
      });
    }
  }, [employee]);

  if (!employee) return null;

  const journeyTasks = modalTasks.filter(t => t.courseId === modalSelectedCourseId);

  const tasksByDay = journeyTasks.reduce((acc: any, task: any) => {
    if (!acc[task.day]) acc[task.day] = [];
    acc[task.day].push(task);
    return acc;
  }, {} as Record<number, Task[]>);

  return (
    <Dialog.Root open={!!employee} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[90vh] w-[90vw] max-w-[800px] translate-x-[-50%] translate-y-[-50%] rounded-[12px] bg-white dark:bg-gray-900 shadow-[hsl(206_22%_7%_/_35%)_0px_10px_38px_-10px,_hsl(206_22%_7%_/_20%)_0px_10px_20px_-15px] focus:outline-none z-50 flex flex-col">
          
          <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-800 flex-shrink-0">
            <div className="flex items-center gap-4">
              <div className="relative w-12 h-12 rounded-full border-2 border-pwc-orange overflow-hidden">
                <Image 
                  src={employee.avatar || ''} 
                  alt={employee.name} 
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <Dialog.Title className="text-xl font-bold">{employee.name}&apos;s Journey</Dialog.Title>
                <Dialog.Description className="text-sm text-gray-500 dark:text-gray-400">
                  <select 
                    value={modalSelectedCourseId} 
                    onChange={(e) => setModalSelectedCourseId(e.target.value)}
                    className="mt-1 bg-transparent border-none p-0 text-pwc-orange font-bold focus:ring-0 cursor-pointer"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.id} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50">
                        {c.title} {(employee as any).assignedCourseIds?.includes(c.id) ? '(Assigned)' : ''}
                      </option>
                    ))}
                  </select>
                </Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button className="inline-flex h-8 w-8 appearance-none items-center justify-center rounded-full hover:bg-gray-100 focus:shadow-[0_0_0_2px] focus:outline-none" aria-label="Close">
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-950">
            {modalLoading ? (
              <div className="flex justify-center py-10">Loading tasks...</div>
            ) : (
              <div className="space-y-6">
                {Object.keys(tasksByDay).map(Number).sort((a,b) => a-b).map(day => (
                  <div key={day} className="space-y-4">
                    <h3 className="font-bold text-gray-900 dark:text-gray-50 border-b pb-2">Day {day}</h3>
                    {tasksByDay[day].map((task: any) => {
                      const isCompleted = employee.completedTasks.includes(task.id);
                      return (
                        <Card key={task.id} className={cn("overflow-hidden border-l-4", isCompleted ? "border-l-green-500" : "border-l-gray-300")}>
                          <div className="p-4 flex gap-4">
                             <div className="flex-1">
                               <div className="flex items-center gap-2 mb-1">
                                 <h4 className="font-semibold">{task.title}</h4>
                                 {isCompleted && <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-green-100 text-green-700">Completed</span>}
                               </div>
                               <p className="text-sm text-gray-500 dark:text-gray-400">{task.description}</p>
                             </div>
                             <div className="text-xs font-bold text-gray-400 uppercase bg-gray-100 px-2 py-1 rounded self-start">
                               {task.type}
                             </div>
                          </div>
                          <div className="px-4 pb-4">
                            <TaskComments 
                              taskId={task.id} 
                              employeeId={employee.id} 
                              currentUserId={currentUserId} 
                            />
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}
          </div>
          
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function RecentFeedbackWidget() {
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/task-comments/recent')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setFeedback(data);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch recent feedback', err);
        setLoading(false);
      });
  }, []);

  return (
    <Card className="mt-6 border-l-4 border-l-blue-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-500" />
          Recent Employee Feedback
        </CardTitle>
        <CardDescription>Latest notes and questions from onboarding employees</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">Loading feedback...</div>
        ) : feedback.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-950 rounded-lg border border-dashed border-gray-200 dark:border-gray-800">
            No recent feedback found.
          </div>
        ) : (
          <div className="space-y-4">
            {feedback.map((comment) => (
              <div key={comment.id} className="flex gap-4 p-4 rounded-xl items-start group transition-colors hover:bg-gray-50 dark:bg-gray-950 border border-transparent hover:border-gray-100 dark:border-gray-800">
                <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-200 dark:border-gray-800">
                  {comment.author.avatar ? (
                    <Image 
                      src={comment.author.avatar} 
                      alt={comment.author.name} 
                      fill
                      className="object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-bold text-gray-500 dark:text-gray-400 bg-gray-200">
                      {comment.author.name.charAt(0)}
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-50 truncate">{comment.author.name}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">on <span className="font-medium text-gray-700 dark:text-gray-200">{comment.task.title}</span></span>
                    </div>
                    <span className="text-xs text-gray-400 whitespace-nowrap flex-shrink-0">
                      {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  
                  <div className="text-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-3 rounded-lg rounded-tl-none shadow-sm relative">
                    <span className="absolute -left-2 top-0 w-4 h-4 bg-white dark:bg-gray-900 border-l border-b border-gray-100 dark:border-gray-800 transform rotate-45" />
                    <span className="relative z-10">{comment.text}</span>
                  </div>

                  {comment.adminReply && (
                    <div className="mt-3 flex gap-3 items-start bg-blue-50/50 p-3 rounded-lg border border-blue-100 relative">
                       <div className="absolute -top-2 left-6 w-4 h-4 bg-blue-50/50 border-l border-t border-blue-100 transform rotate-45" />
                       <div className="relative w-6 h-6 rounded-full overflow-hidden flex-shrink-0 bg-blue-200 border border-blue-300 z-10">
                        {comment.adminReply.author.avatar ? (
                          <Image 
                            src={comment.adminReply.author.avatar} 
                            alt={comment.adminReply.author.name} 
                            fill
                            className="object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] font-bold text-blue-700">
                            {comment.adminReply.author.name.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 z-10">
                        <div className="flex items-center gap-2 mb-1">
                           <span className="text-xs font-bold text-blue-900">{comment.adminReply.author.name}</span>
                           <span className="text-[10px] uppercase font-bold text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">Admin Reply</span>
                           <span className="text-[10px] text-blue-400 ml-auto">{formatDistanceToNow(new Date(comment.adminReply.createdAt), { addSuffix: true })}</span>
                        </div>
                        <p className="text-sm text-blue-800 line-clamp-2">{comment.adminReply.text}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Employee profile view modal for admin
function EmployeeProfileModal({ employee, onClose }: { employee: Employee | null, onClose: () => void }) {
  if (!employee) return null;

  return (
    <Dialog.Root open={!!employee} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[600px] translate-x-[-50%] translate-y-[-50%] rounded-[12px] bg-white dark:bg-gray-900 p-0 shadow-xl focus:outline-none z-50 overflow-hidden flex flex-col data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%]">
          <Dialog.Title className="sr-only">Employee Profile</Dialog.Title>
          <Dialog.Description className="sr-only">Profile details of {employee.name}</Dialog.Description>
          <div className="bg-gray-50 dark:bg-gray-950/50 p-6 border-b border-gray-100 dark:border-gray-800 flex items-start gap-6">
            <div className="relative w-24 h-24 rounded-full border-4 border-white bg-white dark:bg-gray-900 overflow-hidden shadow-sm shrink-0">
              {employee.avatar ? (
                <Image 
                  src={employee.avatar} 
                  alt={employee.name} 
                  fill
                  className="object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center text-3xl font-bold text-gray-400">
                  {employee.name.charAt(0)}
                </div>
              )}
            </div>
            <div className="flex-1 pt-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-50 font-display">{employee.name}</h1>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">{employee.role}</p>
            </div>
            <Dialog.Close asChild>
              <button className="text-gray-400 hover:text-gray-600 dark:text-gray-300 transition-colors" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="p-6 overflow-y-auto">
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-50 uppercase tracking-wider mb-4">Profile Details</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</p>
                <div className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-50">
                  <User className="w-4 h-4 text-gray-400" />
                  {employee.department || 'Not Provided'}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Joining Date</p>
                <div className="flex items-center gap-2 text-sm font-medium text-gray-900 dark:text-gray-50">
                  <CalendarDays className="w-4 h-4 text-gray-400" />
                  {new Date(employee.startDate).toLocaleDateString()}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Mobile Number</p>
                <div className="text-sm font-medium text-gray-900 dark:text-gray-50">
                  {employee.mobileNumber || 'Not Provided'}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Location / Address</p>
                <div className="text-sm font-medium text-gray-900 dark:text-gray-50">
                  {employee.address || 'Not Provided'}
                </div>
              </div>

            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
              <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">About Me</p>
              {employee.bio ? (
                <p className="text-sm text-gray-700 dark:text-gray-200 italic border-l-2 border-gray-200 dark:border-gray-800 pl-3 py-1 bg-gray-50 dark:bg-gray-950 rounded-r-lg">"{employee.bio}"</p>
              ) : (
                <p className="text-sm text-gray-400 italic">No bio provided.</p>
              )}
            </div>

          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function EmployeeLogsModal({ employee, onClose, tasks }: { employee: Employee | null, onClose: () => void, tasks: Task[] }) {
  if (!employee) return null;

  const completedTasksInfo = (employee.completions || []).map(c => {
    const task = tasks.find(t => t.id === c.taskId);
    return {
      ...c,
      title: task?.title || 'Unknown Task',
      description: task?.description || '',
      day: task?.day
    };
  }).sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());

  const totalTasks = tasks.length;
  const completedCount = employee.completedTasks.length;
  const progress = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;

  return (
    <Dialog.Root open={!!employee} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm" />
        <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[90vh] w-[90vw] max-w-[700px] translate-x-[-50%] translate-y-[-50%] rounded-[12px] bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-2xl focus:outline-none z-50 flex flex-col overflow-hidden">
          
          <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-full">
                <History className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <Dialog.Title className="text-xl font-bold">Activity Logs: {employee.name}</Dialog.Title>
                <Dialog.Description className="text-sm text-gray-500 dark:text-gray-400">Detailed historical view of task completions</Dialog.Description>
              </div>
            </div>
            <Dialog.Close asChild>
              <button className="h-8 w-8 inline-flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto p-6 bg-gray-50 dark:bg-gray-950">
            {/* Stats Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <Card className="bg-white dark:bg-gray-900 border-none shadow-sm">
                <CardContent className="p-4 flex flex-col items-center justify-center">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Total Progress</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-pwc-orange">{progress}%</span>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-gray-900 border-none shadow-sm">
                <CardContent className="p-4 flex flex-col items-center justify-center">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Tasks Completed</p>
                  <span className="text-2xl font-bold text-green-600">{completedCount} / {totalTasks}</span>
                </CardContent>
              </Card>
              <Card className="bg-white dark:bg-gray-900 border-none shadow-sm">
                <CardContent className="p-4 flex flex-col items-center justify-center">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Latest Activity</p>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {completedTasksInfo.length > 0 
                      ? formatDistanceToNow(new Date(completedTasksInfo[0].completedAt), { addSuffix: true })
                      : 'No activity yet'}
                  </span>
                </CardContent>
              </Card>
            </div>

            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <Clock className="w-3 h-3" /> Completion Timeline
            </h3>

            {completedTasksInfo.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-gray-900 rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
                <p className="text-sm text-gray-500">No tasks completed yet.</p>
              </div>
            ) : (
              <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-4 before:w-0.5 before:bg-gray-200 dark:before:bg-gray-800 ml-2">
                {completedTasksInfo.map((log, idx) => (
                  <div key={idx} className="relative pl-10 group">
                    <div className="absolute left-0 top-1.5 w-8 h-8 rounded-full bg-white dark:bg-gray-900 border-2 border-green-500 z-10 flex items-center justify-center shadow-sm">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                    <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-100 dark:border-gray-800 shadow-sm transition-all group-hover:border-green-200 group-hover:shadow-md">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 overflow-hidden">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Day {log.day}</p>
                          <h4 className="font-semibold text-gray-900 dark:text-gray-50 truncate">{log.title}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{log.description}</p>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            {format(new Date(log.completedAt), 'MMM dd, yyyy')}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {format(new Date(log.completedAt), 'hh:mm a')}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-center">
            <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">Close Logs</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
function CoursesTab({ courses, onUpdate }: { courses: any[], onUpdate: () => void }) {
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setIsSubmitting(true);
    try {
      await addCourse({ title: newTitle.trim(), description: newDesc.trim() });
      setNewTitle('');
      setNewDesc('');
      onUpdate();
      alert('Course created successfully!');
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Failed to create course');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this course? This will also delete all associated tasks.')) {
      try {
        await deleteCourse(id);
        onUpdate();
        alert('Course deleted successfully');
      } catch (error: any) {
        console.error(error);
        alert(error.message || 'Failed to delete course');
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Available Courses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courses.map(course => (
                <div key={course.id} className="p-4 border rounded-lg flex items-center justify-between group hover:border-pwc-orange/50 transition-colors">
                  <div>
                    <h4 className="font-bold">{course.title}</h4>
                    <p className="text-sm text-gray-500">{course.description}</p>
                    <div className="flex gap-4 mt-2 text-xs text-gray-400">
                      <span>{course._count?.tasks || 0} Tasks</span>
                      <span>{course._count?.userCourses || 0} Enrollments</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => setEditingCourse(course)}>
                      <Edit className="w-4 h-4 text-blue-500" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(course.id)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <div>
        <Card>
          <CardHeader>
            <CardTitle>Create New Course</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label>Course Title</Label>
                <Input value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="e.g. AI Mastery" required />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <textarea 
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  placeholder="What will students learn?"
                  className="w-full p-2 border rounded-md text-sm min-h-[100px] border-input bg-background focus:ring-2 focus:ring-pwc-orange/20"
                />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full bg-pwc-orange hover:bg-pwc-orange/90">
                {isSubmitting ? 'Creating...' : 'Create Course'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Dialog.Root open={!!editingCourse} onOpenChange={(open) => !open && setEditingCourse(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[500px] translate-x-[-50%] translate-y-[-50%] rounded-[6px] bg-white dark:bg-gray-900 p-[25px] shadow-xl z-50">
            <Dialog.Title className="text-xl font-bold mb-4">Edit Course</Dialog.Title>
            <EditCourseForm 
              course={editingCourse} 
              onSuccess={() => { setEditingCourse(null); onUpdate(); }} 
              onCancel={() => setEditingCourse(null)}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

function EditCourseForm({ course, onSuccess, onCancel }: { course: any, onSuccess: () => void, onCancel: () => void }) {
  const [title, setTitle] = useState(course?.title || '');
  const [desc, setDesc] = useState(course?.description || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (course) {
      setTitle(course.title);
      setDesc(course.description || '');
    }
  }, [course]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateCourse(course.id, { title: title.trim(), description: desc.trim() });
      onSuccess();
      alert('Course updated successfully');
    } catch (error: any) {
      console.error(error);
      alert(error.message || 'Failed to update course');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Course Title</Label>
        <Input value={title} onChange={e => setTitle(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label>Description</Label>
        <textarea 
          value={desc}
          onChange={e => setDesc(e.target.value)}
          className="w-full p-2 border rounded-md text-sm min-h-[100px] border-input bg-background"
        />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting} className="flex-1 bg-pwc-orange hover:bg-pwc-orange/90">
          {isSubmitting ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

function AssignCourseButton({ employee, courses, onAssigned }: { employee: any, courses: any[], onAssigned: () => void }) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAssign = async (courseId: string) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/assign-course', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: employee.id, courseId }),
      });
      if (res.ok) {
        onAssigned();
        // Don't close immediately if they want to assign more, 
        // but the current data won't update until parent refreshes.
        // So we'll keep it open for now or close it. 
        // Usually closing is better for single assignments.
        setOpen(false);
      } else {
        alert('Failed to assign course');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnassign = async (courseId: string) => {
    if (!confirm('Are you sure you want to unassign this course? Progress will be preserved but the course will no longer be visible to the employee.')) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/assign-course', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: employee.id, courseId }),
      });
      if (res.ok) {
        onAssigned();
      } else {
        alert('Failed to unassign course');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const assignedIds = employee.assignedCourseIds || [];

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="outline" size="sm" className="relative">
          <UserPlus className="w-4 h-4 mr-2" /> Assign
          {assignedIds.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-pwc-orange text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
              {assignedIds.length}
            </span>
          )}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
        <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[85vh] w-[90vw] max-w-[400px] translate-x-[-50%] translate-y-[-50%] rounded-[6px] bg-white dark:bg-gray-900 p-[25px] shadow-xl z-50">
          <Dialog.Title className="text-xl font-bold mb-4">Manage Courses for {employee.name}</Dialog.Title>
          <div className="space-y-2 mt-4 max-h-[50vh] overflow-y-auto">
            {courses.length === 0 ? (
              <p className="text-sm text-center py-4 text-gray-500">No courses available.</p>
            ) : (
              courses.map(course => {
                const isAssigned = assignedIds.includes(course.id);
                return (
                  <div key={course.id} className="flex gap-2">
                    <Button 
                      variant={isAssigned ? "secondary" : "outline"} 
                      className={cn(
                        "flex-1 justify-start text-left gap-2",
                        isAssigned && "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400"
                      )}
                      onClick={() => !isAssigned && handleAssign(course.id)}
                      disabled={isSubmitting || isAssigned}
                    >
                      <BookOpen className="w-4 h-4 shrink-0" />
                      <span className="truncate">{course.title}</span>
                      {isAssigned && <CheckCircle className="w-3.5 h-3.5 ml-auto" />}
                    </Button>
                    {isAssigned && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleUnassign(course.id)}
                        disabled={isSubmitting}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                );
              })
            )}
          </div>
          <Dialog.Close asChild>
            <Button variant="ghost" className="mt-4 w-full">Close</Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
