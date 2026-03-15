'use client';

import { Task } from '@/lib/data';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bookmark, X, PlayCircle, FileText, Link as LinkIcon, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

interface SavedTasksPanelProps {
  isOpen: boolean;
  onClose: () => void;
  savedTasks: Task[];
  onToggleBookmark: (taskId: string) => void;
}

export function SavedTasksPanel({ isOpen, onClose, savedTasks, onToggleBookmark }: SavedTasksPanelProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />
          
          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-screen w-full md:w-[450px] bg-white dark:bg-gray-900 shadow-2xl z-[101] flex flex-col border-l border-gray-200 dark:border-gray-800"
          >
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-pwc-orange/10 rounded-lg">
                  <Bookmark className="w-5 h-5 text-pwc-orange fill-pwc-orange" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">Saved Tasks</h2>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full">
                <X className="w-5 h-5 text-gray-500" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {savedTasks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-4 opacity-60">
                  <Bookmark className="w-16 h-16 text-gray-300" />
                  <div>
                    <p className="text-lg font-medium">No saved tasks yet</p>
                    <p className="text-sm text-gray-500">Bookmark tasks you want to revisit later</p>
                  </div>
                </div>
              ) : (
                savedTasks.map((task) => (
                  <Card key={task.id} className="border-gray-100 dark:border-gray-800 hover:border-pwc-orange/30 transition-all group">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            {task.type === 'video' && <PlayCircle className="w-4 h-4 text-blue-600" />}
                            {task.type === 'pdf' && <FileText className="w-4 h-4 text-red-600" />}
                            {task.type === 'link' && <LinkIcon className="w-4 h-4 text-indigo-600" />}
                            {task.type === 'text' && <FileText className="w-4 h-4 text-emerald-600" />}
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Day {task.day}</span>
                            <h3 className="font-bold text-sm text-gray-900 dark:text-gray-50 line-clamp-1 group-hover:text-pwc-orange transition-colors">
                              {task.title}
                            </h3>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => onToggleBookmark(task.id)}
                          className="h-8 w-8 text-pwc-orange hover:bg-pwc-orange/10"
                        >
                          <Bookmark className="w-4 h-4 fill-pwc-orange" />
                        </Button>
                      </div>
                      
                      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {task.description}
                      </p>

                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-[10px] text-gray-400 font-medium">Est: {task.estimatedTime}</span>
                        {task.type !== 'text' && (
                          <a 
                            href={task.content} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[11px] font-bold text-pwc-orange flex items-center gap-1 hover:underline"
                          >
                            View Content <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
            
            <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
              <p className="text-[11px] text-gray-400 text-center">
                Your bookmarked tasks are private and only visible to you.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
