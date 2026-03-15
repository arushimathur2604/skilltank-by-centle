import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, Lock } from 'lucide-react';
import { motion } from 'motion/react';

interface StreakCalendarProps {
  days: number[];
  tasksByDay: Record<number, any[]>;
  completedTasks: string[];
  currentDayNumber: number;
  selectedDay: number;
  onSelectDay: (day: number) => void;
}

export function StreakCalendar({
  days,
  tasksByDay,
  completedTasks,
  currentDayNumber,
  selectedDay,
  onSelectDay
}: StreakCalendarProps) {
  return (
    <div className="grid grid-cols-7 gap-2 p-2">
      {days.map((day) => {
        const dayTasks = tasksByDay[day] || [];
        const completedInDay = dayTasks.filter(t => completedTasks.includes(t.id)).length;
        const totalInDay = dayTasks.length;
        const isCompleted = totalInDay > 0 && completedInDay === totalInDay;
        const isLocked = day > currentDayNumber;
        const isCurrent = day === selectedDay;

        return (
          <div key={day} className="relative group">
            <motion.button
              whileHover={!isLocked ? { scale: 1.1 } : {}}
              whileTap={!isLocked ? { scale: 0.95 } : {}}
              onClick={() => !isLocked && onSelectDay(day)}
              disabled={isLocked}
              className={cn(
                "w-full aspect-square rounded-md flex items-center justify-center transition-all relative overflow-hidden",
                isCompleted 
                  ? "bg-pwc-orange text-white" 
                  : isLocked 
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-300 dark:text-gray-600 cursor-not-allowed"
                    : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600",
                isCurrent && !isLocked && "ring-2 ring-pwc-orange ring-offset-2 dark:ring-offset-gray-900"
              )}
            >
              {isCompleted ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : isLocked ? (
                <Lock className="w-3 h-3" />
              ) : (
                <span className="text-xs font-bold">{day}</span>
              )}

              {/* Status Indicator */}
              {!isLocked && !isCompleted && totalInDay > 0 && (
                <div className="absolute bottom-1 flex gap-0.5">
                  {Array.from({ length: totalInDay }).map((_, i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "w-1 h-1 rounded-full",
                        i < completedInDay ? "bg-pwc-orange" : "bg-gray-400"
                      )} 
                    />
                  ))}
                </div>
              )}
            </motion.button>

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-50">
              <div className="bg-slate-900 text-white p-3 rounded-xl shadow-2xl border border-white/10 min-w-[120px] backdrop-blur-md">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-black tracking-wider uppercase text-pwc-orange border-b border-white/10 pb-1 mb-1">
                    Day {day}
                  </span>
                  <div className="flex justify-between items-center gap-4">
                    <span className="text-[10px] text-gray-400 font-medium">Tasks</span>
                    <span className="text-[10px] font-bold">{completedInDay}/{totalInDay}</span>
                  </div>
                  <div className="flex justify-between items-center gap-4">
                    <span className="text-[10px] text-gray-400 font-medium">Status</span>
                    <span className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded",
                      isCompleted ? "bg-green-500/20 text-green-400" : 
                      isLocked ? "bg-gray-500/20 text-gray-400" : 
                      day === currentDayNumber ? "bg-pwc-orange/20 text-pwc-orange" : "bg-blue-500/20 text-blue-400"
                    )}>
                      {isCompleted ? "Completed" : isLocked ? "Locked" : day === currentDayNumber ? "Current" : "Upcoming"}
                    </span>
                  </div>
                </div>
                {/* Carrot */}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
