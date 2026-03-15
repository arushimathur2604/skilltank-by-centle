'use client';

import { motion } from 'motion/react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, ArrowRight, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Day1WelcomeProps {
  employeeName: string;
  taskCount: number;
}

export function Day1Welcome({ employeeName, taskCount }: Day1WelcomeProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.5, 
        ease: "easeOut",
        delay: 0.2
      }}
      className="mb-8"
    >
      <Card className="overflow-hidden border-none bg-gradient-to-br from-pwc-orange via-[#E0301E] to-[#B22222] text-white shadow-xl shadow-pwc-orange/20">
        <CardContent className="p-0 relative">
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl animate-pulse" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full -ml-24 -mb-24 blur-2xl" />
          
          <div className="p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="space-y-4 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                <Calendar className="w-3 h-3" />
                Day 1: Your Journey Begins
              </div>
              
              <div className="space-y-2">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                  Welcome to Skilltank, <span className="text-pwc-yellow underline decoration-pwc-yellow/30 underline-offset-4">{employeeName}</span>! 🎉
                </h1>
                <p className="text-white/90 text-lg max-w-xl">
                  We're thrilled to have you here. Your onboarding journey starts today with a few essential tasks to help you settle in.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
                <div className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl px-5 py-3 flex items-center gap-3">
                  <div className="bg-pwc-yellow text-pwc-orange p-2 rounded-xl">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] font-bold uppercase text-white/60">Tasks for today</p>
                    <p className="text-xl font-bold leading-tight">{taskCount} Items</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0">
              <Button 
                size="lg"
                className="bg-white text-pwc-orange hover:bg-gray-100 hover:scale-105 transition-all duration-300 font-bold px-8 h-14 rounded-2xl shadow-lg group"
                onClick={() => {
                  const tasksSection = document.getElementById('tasks-section');
                  if (tasksSection) {
                    tasksSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                Start Onboarding
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
