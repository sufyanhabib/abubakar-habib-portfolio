import { ReactNode } from 'react';
import { motion } from 'motion/react';
import { ReadingProgress } from './ReadingProgress';

interface TutorialShellProps {
  children: ReactNode;
  toc: ReactNode;
}

export function TutorialShell({ children, toc }: TutorialShellProps) {
  return (
    <div className="relative min-h-screen bg-background selection:bg-primary/20 selection:text-primary">
      <div className="sticky top-0 z-[150] w-full">
        <ReadingProgress />
      </div>
      
      <div className="w-full max-w-[1640px] mx-auto px-6 md:px-10 lg:pl-16 xl:pl-24 lg:pr-6 xl:pr-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_340px] gap-10 lg:gap-16 xl:gap-24 items-start">
          {/* Main Content Column */}
          <main className="w-full order-2 lg:order-1">
            <article id="tutorial-article-content" className="relative max-w-[72ch] mx-auto lg:mx-0 transition-all duration-200">
              {children}
            </article>
          </main>

          {/* Right Sidebar - Interactive & Accessible TOC Rail */}
          <aside
            aria-label="On this page navigation"
            className="w-full order-1 lg:order-2 lg:sticky lg:top-6 lg:ml-auto z-30"
          >
            {toc}
          </aside>
        </div>
      </div>
    </div>
  );
}
