'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { Employee, Task, getEmployee, getTasks } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ArrowLeft, User, CalendarDays, CheckCircle2, Trophy, Flame, Pencil } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import { format, differenceInCalendarDays } from 'date-fns';
import * as Dialog from '@radix-ui/react-dialog';
import { updateEmployeeProfile } from '@/lib/data';
import { ThemeToggle } from '@/components/theme-toggle';

function ProfilePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const employeeId = searchParams.get('id');
  
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editMobileNumber, setEditMobileNumber] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editBio, setEditBio] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!employeeId) {
        setLoading(false);
        return;
      }
      const [emp, allTasks] = await Promise.all([
        getEmployee(employeeId),
        getTasks()
      ]);
      if (emp) {
        setEmployee(emp);
        setEditName(emp.name);
        setEditAvatar(emp.avatar || '');
        setEditMobileNumber(emp.mobileNumber || '');
        setEditDepartment(emp.department || '');
        setEditAddress(emp.address || '');
        setEditBio(emp.bio || '');
        setNewPassword('');
        setConfirmPassword('');
      }
      setTasks(allTasks);
      setLoading(false);
    }
    fetchData();
  }, [employeeId]);

  if (loading) {
    return <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">Loading profile...</div>;
  }

  if (!employee) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center p-4">
        <h1 className="text-2xl font-bold mb-4">Profile Not Found</h1>
        <Button onClick={() => router.push('/')}>Return Home</Button>
      </div>
    );
  }

  // Calculate onboarding metrics
  const totalTasks = tasks.length;
  const completedCount = employee.completedTasks.length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0;
  
  const start = new Date(employee.startDate);
  const today = new Date();
  
  // Use calendar days directly to prevent "Day 1 only" math bugs 
  // (e.g. less than 24 hours between signup at 11pm and checking day two at 9am)
  const diffDays = differenceInCalendarDays(today, start);
  // Employee starts on day 1
  const currentDayNumber = Math.max(1, diffDays + 1);

  const handleSaveProfile = async () => {
    if (!employee || !editName.trim()) return;
    setIsSaving(true);
    try {
      const { user: updated } = await updateEmployeeProfile(
        employee.id, 
        editName, 
        editAvatar, 
        editMobileNumber, 
        editDepartment, 
        editAddress, 
        editBio
      );
      if (newPassword) {
        if (newPassword !== confirmPassword) {
          alert("Passwords do not match");
          setIsSaving(false);
          return;
        }
        if (newPassword.length < 6) {
          alert("Password must be at least 6 characters");
          setIsSaving(false);
          return;
        }
        const pwRes = await fetch('/api/user/password', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: newPassword })
        });
        if (!pwRes.ok) {
           alert("Failed to update password");
        }
      }

      setEmployee({ 
        ...employee, 
        name: updated.name, 
        avatar: updated.avatar,
        mobileNumber: updated.mobileNumber,
        department: updated.department,
        address: updated.address,
        bio: updated.bio
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to update profile", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File size cannot exceed 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950/50 pb-20">
      {/* Top Navigation */}
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 sticky top-0 z-10 transition-colors">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Button 
            variant="ghost" 
            onClick={() => router.push(`/employee?id=${employee.id}`)}
            className="gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:text-gray-50 dark:hover:text-white dark:hover:bg-gray-800"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Button>
          <div className="font-medium text-gray-900 dark:text-gray-50">My Profile</div>
          <div className="flex items-center justify-end w-auto sm:w-24">
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 pt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-8"
        >
          {/* Header Card */}
          <Card className="overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
            <CardContent className="p-8">
              <div className="flex flex-col sm:flex-row gap-6 items-center sm:items-start">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-gray-50 bg-white dark:bg-gray-900 overflow-hidden shadow-sm flex-shrink-0">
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
                <div className="text-center sm:text-left flex-1 mt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-50 font-display">{employee.name}</h1>
                      <p className="text-lg text-gray-500 dark:text-gray-400 font-medium">{employee.role}</p>
                    </div>
                    <Button variant="outline" onClick={() => setIsEditing(true)} className="gap-2">
                      <Pencil className="w-4 h-4" /> Edit Profile
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300">
                      <div className="p-2 bg-gray-50 dark:bg-gray-950 rounded-lg shrink-0">
                        <User className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Department</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{employee.department || 'Not Provided'}</p>
                      </div>
                    </div>
                    
                    {employee.mobileNumber && (
                      <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300 border-l border-gray-100 dark:border-gray-800 pl-4">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Mobile Number</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{employee.mobileNumber}</p>
                        </div>
                      </div>
                    )}
                    
                    {employee.address && (
                      <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300 lg:border-l border-gray-100 dark:border-gray-800 lg:pl-4">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Address</p>
                          <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{employee.address}</p>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300 sm:border-l border-gray-100 dark:border-gray-800 sm:pl-4">
                      <div className="p-2 bg-gray-50 dark:bg-gray-950 rounded-lg shrink-0">
                        <CalendarDays className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Joining Date</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-50 truncate">{format(start, 'MMMM d, yyyy')}</p>
                      </div>
                    </div>
                  </div>
                  
                  {employee.bio && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">About Me</p>
                      <p className="text-sm text-gray-700 dark:text-gray-200 italic border-l-2 border-gray-200 dark:border-gray-800 pl-3 py-1">"{employee.bio}"</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-green-50 rounded-xl">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Tasks Completed</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{completedCount} <span className="text-base font-normal text-gray-400">/ {totalTasks}</span></p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-blue-50 rounded-xl">
                  <Trophy className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Current Day</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">Day {currentDayNumber}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6 flex items-center gap-4">
                <div className="p-3 bg-orange-50 rounded-xl">
                  <Flame className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Streak</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-50">{currentDayNumber} Days</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Progress Summary */}
          <Card className="border-2 border-pwc-orange/10 overflow-hidden">
            <CardHeader className="bg-gray-50 dark:bg-gray-950/50 border-b border-gray-100 dark:border-gray-800 pb-6">
              <CardTitle>Journey Progress</CardTitle>
              <CardDescription>Your overall onboarding completion status</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Circular Progress (CSS driven) */}
                <div className="relative w-40 h-40 flex items-center justify-center flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      className="text-gray-100 stroke-current"
                      strokeWidth="10"
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                    ></circle>
                    <circle
                      className={cn(
                        "stroke-current transition-all duration-1000 ease-out",
                        progressPercentage === 100 ? "text-green-500" : "text-pwc-orange"
                      )}
                      strokeWidth="10"
                      strokeLinecap="round"
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      strokeDasharray="251.2"
                      strokeDashoffset={251.2 - (251.2 * progressPercentage) / 100}
                    ></circle>
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center text-center">
                    <span className="text-3xl font-bold font-display text-gray-900 dark:text-gray-50">{progressPercentage}%</span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-6">
                  <div>
                    <div className="flex justify-between items-end mb-2">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50">Overall Completion</h3>
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{completedCount} of {totalTasks} tasks</span>
                    </div>
                    <Progress value={progressPercentage} className="h-3" />
                  </div>
                  
                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                    <h4 className="font-semibold text-blue-900 mb-1 flex items-center gap-2">
                      {progressPercentage === 100 ? (
                        <>🎉 Journey Complete!</>
                      ) : progressPercentage > 50 ? (
                        <>🚀 Over halfway there!</>
                      ) : (
                        <>🌱 Off to a great start!</>
                      )}
                    </h4>
                    <p className="text-sm text-blue-800">
                      {progressPercentage === 100 
                        ? "Congratulations! You've successfully completed all onboarding tasks." 
                        : "Keep up the great work! Complete your daily tasks to unlock the next skills."}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

        </motion.div>

        {/* Edit Profile Dialog */}
        <Dialog.Root open={isEditing} onOpenChange={setIsEditing}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
            <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-lg translate-x-[-50%] translate-y-[-50%] bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 p-6 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] max-h-[90vh] overflow-y-auto">
              <Dialog.Title className="text-xl font-bold text-gray-900 dark:text-gray-50 mb-4">Edit Profile</Dialog.Title>
              <div className="space-y-4 mb-6">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Display Name</label>
                    <input 
                      type="text" 
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pwc-orange focus-visible:border-pwc-orange"
                      placeholder="Enter full name"
                    />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Mobile Number</label>
                    <input 
                      type="tel" 
                      value={editMobileNumber}
                      onChange={(e) => setEditMobileNumber(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pwc-orange focus-visible:border-pwc-orange"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Department</label>
                    <input 
                      type="text" 
                      value={editDepartment}
                      onChange={(e) => setEditDepartment(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pwc-orange focus-visible:border-pwc-orange"
                      placeholder="Engineering, Marketing, etc."
                    />
                  </div>
                  <div className="space-y-2 col-span-2 sm:col-span-1">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Location / Address</label>
                    <input 
                      type="text" 
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pwc-orange focus-visible:border-pwc-orange"
                      placeholder="City, Country"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Short Bio</label>
                  <textarea 
                    value={editBio}
                    onChange={(e) => setEditBio(e.target.value)}
                    className="flex w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pwc-orange focus-visible:border-pwc-orange min-h-[80px] resize-y"
                    placeholder="Tell us a bit about yourself..."
                  />
                </div>

                <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
                   <h4 className="text-sm font-bold text-gray-900 dark:text-gray-50 mb-3 block">Account Security</h4>
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2 col-span-2 sm:col-span-1">
                       <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Set New Password</label>
                       <input 
                         type="password" 
                         value={newPassword}
                         onChange={(e) => setNewPassword(e.target.value)}
                         className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pwc-orange focus-visible:border-pwc-orange"
                         placeholder="••••••"
                       />
                     </div>
                     <div className="space-y-2 col-span-2 sm:col-span-1">
                       <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Confirm Password</label>
                       <input 
                         type="password" 
                         value={confirmPassword}
                         onChange={(e) => setConfirmPassword(e.target.value)}
                         className="flex h-10 w-full rounded-md border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pwc-orange focus-visible:border-pwc-orange"
                         placeholder="••••••"
                       />
                     </div>
                   </div>
                   <p className="text-[10px] text-gray-400 mt-2">Leave blank if you do not want to change your password.</p>
                </div>

                <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-200">Profile Picture</label>
                  <div className="flex items-center gap-4">
                    {editAvatar && (
                      <div className="relative w-12 h-12 rounded-full overflow-hidden border border-gray-200 dark:border-gray-800 shrink-0">
                        <Image src={editAvatar} alt="Preview" fill className="object-cover" />
                      </div>
                    )}
                    <div className="flex-1">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleFileChange}
                        className="block w-full text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-orange-50 file:text-pwc-orange hover:file:bg-orange-100 transition-colors"
                      />
                      <p className="text-[10px] text-gray-400 mt-1">Recommended square image, max 2MB.</p>
                      {editAvatar && (
                        <Button variant="link" size="sm" className="h-auto p-0 text-red-500 text-[10px] mt-1" onClick={() => setEditAvatar('')}>
                          Clear image
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800 mt-2">
                <Button variant="outline" onClick={() => setIsEditing(false)} disabled={isSaving}>Cancel</Button>
                <Button className="bg-pwc-orange hover:bg-pwc-orange/90 text-white" onClick={handleSaveProfile} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>

      </main>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <ProfilePageContent />
    </Suspense>
  );
}
