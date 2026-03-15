'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface CommentAuthor {
  id: string;
  name: string;
  role: string;
  avatar: string | null;
}

interface TaskComment {
  id: string;
  text: string;
  createdAt: string;
  author: CommentAuthor;
}

interface TaskCommentsProps {
  taskId: string;
  employeeId: string;
  currentUserId: string;
}

export function TaskComments({ taskId, employeeId, currentUserId }: TaskCommentsProps) {
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isExpanded && comments.length === 0) {
      fetchComments();
    }
  }, [isExpanded, taskId, employeeId]);

  const fetchComments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/task-comments?taskId=${taskId}&employeeId=${employeeId}`);
      if (res.ok) {
        const data = await res.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Failed to fetch comments', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/task-comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          employeeId,
          text: newComment
        })
      });

      if (res.ok) {
        const data = await res.json();
        setComments([...comments, data]);
        setNewComment('');
      } else {
        alert("Failed to post comment");
      }
    } catch (error) {
      console.error('Failed to post comment', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mt-4 border-t border-gray-100 dark:border-gray-800 pt-4">
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-gray-50 transition-colors"
      >
        <MessageSquare className="w-4 h-4" />
        Notes & Discussion {comments.length > 0 && `(${comments.length})`}
        {isExpanded ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-4 space-y-4">
              {isLoading ? (
                <div className="text-sm text-gray-400 text-center py-4">Loading comments...</div>
              ) : comments.length === 0 ? (
                <div className="text-sm text-gray-400 text-center py-4 bg-gray-50 dark:bg-gray-950 rounded-lg border border-dashed border-gray-200 dark:border-gray-800">
                  No notes yet. Start a discussion!
                </div>
              ) : (
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  {comments.map((comment) => {
                     const isOwnComment = comment.author.id === currentUserId;
                     const isAdmin = comment.author.role === 'ADMIN';
                     
                     return (
                      <div key={comment.id} className={cn("flex gap-3", isOwnComment ? "flex-row-reverse" : "flex-row")}>
                        <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-gray-100 border border-gray-200 dark:border-gray-800">
                          {comment.author.avatar ? (
                            <Image 
                              src={comment.author.avatar} 
                              alt={comment.author.name} 
                              fill
                              className="object-cover"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-bold text-gray-500 dark:text-gray-400">
                              {comment.author.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        
                        <div className={cn("flex flex-col max-w-[80%]", isOwnComment ? "items-end" : "items-start")}>
                          <div className={cn("flex items-baseline gap-2 mb-1", isOwnComment ? "flex-row-reverse" : "flex-row")}>
                            <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">{comment.author.name}</span>
                            {isAdmin && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-pwc-orange/10 text-pwc-orange">
                                ADMIN
                              </span>
                            )}
                            <span className="text-[10px] text-gray-400">
                              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                          
                          <div className={cn(
                            "px-3 py-2 text-sm rounded-2xl",
                            isOwnComment 
                              ? "bg-pwc-orange text-white rounded-tr-none" 
                              : isAdmin 
                                ? "bg-gray-800 text-white rounded-tl-none" 
                                : "bg-gray-100 text-gray-800 rounded-tl-none"
                          )}>
                            {comment.text}
                          </div>
                        </div>
                      </div>
                     );
                  })}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex gap-2 relative mt-4">
                <Input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Type a note or ask a question..."
                  className="pr-10 bg-gray-50 dark:bg-gray-950 focus-visible:ring-pwc-orange"
                  disabled={isSubmitting}
                />
                <Button 
                  type="submit" 
                  size="icon"
                  className="absolute right-1 top-1 h-8 w-8 bg-pwc-orange hover:bg-pwc-orange/90"
                  disabled={!newComment.trim() || isSubmitting}
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
