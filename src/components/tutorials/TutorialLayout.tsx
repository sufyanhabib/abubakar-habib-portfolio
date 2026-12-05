import { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ReadingProgress } from './ReadingProgress';

interface TutorialShellProps {
  children: ReactNode;
  toc: ReactNode;
}

export function TutorialShell({ children, toc }: TutorialShellProps) {
  return (
    <div className="relative min-h-screen bg-white dark:bg-[#0a0a0a] selection:bg-primary/20 selection:text-primary">
      <div className="sticky top-[4.25rem] z-20 w-full">
        <ReadingProgress />
      </div>
      
      <div className="w-full max-w-[1640px] mx-auto px-2 sm:px-4 md:px-6 lg:pl-12 xl:pl-20 lg:pr-4 xl:pr-6 py-4 lg:py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px] gap-10 lg:gap-14 xl:gap-20 items-start">
          {/* Main Content Column */}
          <main className="w-full order-2 lg:order-1">
            <article id="tutorial-article-content" className="relative max-w-[72ch] mx-auto lg:mx-0 transition-all duration-200">
              {children}
            </article>
          </main>

          {/* Right Sidebar - Interactive & Accessible TOC Rail */}
          <aside
            aria-label="On this page navigation"
            className="w-full order-1 lg:order-2 relative lg:sticky lg:top-24 z-20 lg:ml-auto"
          >
            {toc}
          </aside>
        </div>
      </div>
    </div>
  );
}
