import { ArticleSection, Language } from '@/types/tutorial';
import { BlockRenderer } from './BlockRenderer';
import { motion } from 'motion/react';

export type TutorialViewFilter = "all" | "interactive" | "scenarios" | "sandbox";

interface TutorialArticleProps {
  sections: ArticleSection[];
  language?: Language;
  viewFilter?: TutorialViewFilter;
}

export function TutorialArticle({
  sections,
  language = "hinglish",
  viewFilter = "all"
}: TutorialArticleProps) {

  return (
    <div className="space-y-10">
      {sections.map((section, idx) => {
        const sectionId = section.heading.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
        const rawBlocks = section.blocks || [
          ...((section as { text?: string }).text ? [{ type: "paragraph" as const, value: (section as { text?: string }).text }] : []),
          ...((section as { code?: string }).code ? [{ type: "code" as const, value: (section as { code?: string }).code }] : [])
        ];

        const filteredBlocks =
          viewFilter === "interactive"
            ? rawBlocks.filter((b) => b.type === "interactive" || b.type === "simulation")
            : viewFilter === "scenarios"
            ? rawBlocks.filter((b) => b.type === "scenario" || b.type === "callout")
            : rawBlocks;

        if (filteredBlocks.length === 0) return null;

        return (
          <motion.section 
            key={idx} 
            id={sectionId} 
            className="scroll-mt-28"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.45, delay: 0.05 }}
          >
            <h2
              className={`text-[22px] sm:text-[26px] font-display font-semibold tracking-tight leading-snug mb-4 text-zinc-900 dark:text-white ${
                idx === 0 ? "mt-0" : "mt-12"
              }`}
            >
              {section.heading}
            </h2>
            
            <div className="space-y-1">
              {filteredBlocks.map((block, bIdx) => (
                <div key={bIdx}>
                  <BlockRenderer block={block} language={language} />
                </div>
              ))}
            </div>
          </motion.section>
        );
      })}
    </div>
  );
}
