'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, ShieldCheck, Users, Zap } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950 transition-colors">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-6 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-pwc-orange rounded-lg flex items-center justify-center">
            <Zap className="text-white w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight font-display text-gray-900 dark:text-gray-50">
            Skilltank
          </span>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <Link href="/login?role=employee">
            <Button variant="ghost" className="dark:text-gray-200 dark:hover:text-white dark:hover:bg-gray-800">Employee Login</Button>
          </Link>
          <Link href="/login?role=admin">
            <Button className="bg-pwc-orange hover:bg-pwc-orange/90">
              Admin Portal
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 relative overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-pwc-orange rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-pwc-yellow rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-gray-900 dark:text-gray-50 mb-6 font-display">
            Onboarding reimagined for <span className="text-pwc-orange">Centle</span>.
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto">
            A gamified, day-by-day journey to help new hires ramp up faster, connect better, and succeed sooner.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
             <Link href="/login?role=employee">
              <Button size="lg" className="text-lg px-8 h-14 bg-pwc-rose hover:bg-pwc-rose/90">
                Start Your Journey <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mt-24 px-4">
          <FeatureCard 
            icon={<ShieldCheck className="w-8 h-8 text-pwc-orange" />}
            title="Structured Paths"
            description="Clear day-by-day tasks ensuring no step is missed during the critical first weeks."
          />
          <FeatureCard 
            icon={<Zap className="w-8 h-8 text-pwc-yellow" />}
            title="Gamified Progress"
            description="Track completion, earn badges, and visualize your growth as you learn."
          />
          <FeatureCard 
            icon={<Users className="w-8 h-8 text-pwc-rose" />}
            title="Admin Insights"
            description="Managers can track progress, identify blockers, and customize learning plans."
          />
        </div>
      </main>

      <footer className="py-8 text-center text-gray-500 dark:text-gray-400 text-sm border-t border-gray-100 dark:border-gray-800">
        © {new Date().getFullYear()} Centle. All rights reserved.
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="p-8 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-all text-left"
    >
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-gray-50">{title}</h3>
      <p className="text-gray-600 dark:text-gray-300 leading-relaxed">{description}</p>
    </motion.div>
  )
}
