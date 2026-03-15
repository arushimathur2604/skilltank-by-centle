'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { HelpCircle, X, Mail, Phone, User, Info, MessageSquare, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface HelpCenterProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const faqs = [
  {
    question: "How does the onboarding process work?",
    answer: "Your onboarding is structured day-by-day. Complete all tasks assigned for the current day to move forward. You can see your progress on the left sidebar."
  },
  {
    question: "How do I mark a task as complete?",
    answer: "Click the 'Mark Complete' button on each task card once you've finished the activity. Some tasks may be locked until you reach that specific day in your journey."
  },
  {
    question: "Where can I find tasks I saved for later?",
    answer: "You can access your bookmarked tasks by clicking the 'Saved Tasks' button in the dashboard header. This allows you to quickly revisit important documents."
  },
  {
    question: "What if I can't access a link or video?",
    answer: "Ensure you are connected to the company VPN if required. If the issue persists, try clearing your browser cache or contact technical support."
  }
];

export function HelpCenter({ isOpen, onOpenChange }: HelpCenterProps) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] max-h-[90vh] w-[95vw] max-w-[700px] translate-x-[-50%] translate-y-[-50%] rounded-2xl bg-white dark:bg-gray-900 p-0 shadow-2xl focus:outline-none z-50 flex flex-col overflow-hidden data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95">
          
          <div className="p-6 bg-pwc-orange text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
                <HelpCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <Dialog.Title className="text-xl font-bold">Help & Support Center</Dialog.Title>
                <p className="text-white/80 text-sm">We're here to help you with your onboarding journey.</p>
              </div>
            </div>
            <Dialog.Close asChild>
              <button className="p-2 hover:bg-white/10 rounded-full transition-colors text-white" aria-label="Close">
                <X className="w-6 h-6" />
              </button>
            </Dialog.Close>
          </div>

          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
            {/* FAQ Section */}
            <section>
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2 mb-4">
                <MessageSquare className="w-5 h-5 text-pwc-orange" />
                Frequently Asked Questions
              </h3>
              <div className="grid gap-4">
                {faqs.map((faq, index) => (
                  <div key={index} className="bg-gray-50 dark:bg-gray-950 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                    <h4 className="font-bold text-gray-900 dark:text-gray-50 text-sm mb-2 flex items-center gap-2">
                      <ChevronRight className="w-4 h-4 text-pwc-orange" />
                      {faq.question}
                    </h4>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed ml-6">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Contact Support */}
            <section className="grid md:grid-cols-2 gap-6">
              <Card className="border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/50">
                <CardContent className="p-6">
                  <h3 className="text-md font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2 mb-4">
                    <User className="w-5 h-5 text-pwc-orange" />
                    HR Support
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>hr-support@skilltank.com</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span>+1 (555) 123-4567</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-950/50">
                <CardContent className="p-6">
                  <h3 className="text-md font-bold text-gray-900 dark:text-gray-50 flex items-center gap-2 mb-4">
                    <Info className="w-5 h-5 text-blue-500" />
                    Technical Support
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>tech-support@skilltank.com</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2 italic">
                      For issues with login, software setup, or hardware.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Quick Tips */}
            <div className="bg-orange-50 dark:bg-orange-900/10 p-5 rounded-xl border border-orange-100 dark:border-orange-900/20">
              <h4 className="font-bold text-orange-800 dark:text-orange-400 text-sm mb-2 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Pro-tip for New Joiners
              </h4>
              <p className="text-orange-700/80 dark:text-orange-300/80 text-xs leading-relaxed">
                Stay consistent! Completing tasks daily helps you build momentum and ensures you don't miss any critical information during your first week.
              </p>
            </div>
          </div>

          <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 text-center">
            <p className="text-xs text-gray-400">Skilltank Onboarding Platform &copy; 2026</p>
          </div>

        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
