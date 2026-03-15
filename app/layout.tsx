import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { GoogleAuthProvider } from '@/components/google-auth-provider';
import { ThemeProvider } from '@/components/theme-provider';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
});

export const metadata = {
  title: 'Skilltank by Centle',
  description: 'Employee Onboarding Journey',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-gray-50 dark:bg-gray-950 dark:text-gray-50 transition-colors duration-200">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <GoogleAuthProvider>
            {children}
          </GoogleAuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
