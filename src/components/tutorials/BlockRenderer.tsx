import { Fragment } from 'react';
import { ContentBlock, Language } from '@/types/tutorial';
import { CodeBlock } from './CodeBlock';
import { Info, AlertTriangle, AlertCircle, CheckCircle } from 'lucide-react';

interface BlockRendererProps {
  block: ContentBlock;
  language?: Language;
}

function renderInlineText(text: string) {
  if (!text || !text.includes('`')) return text;

  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          className="text-[0.875em] font-mono px-1.5 py-0.5 rounded bg-zinc-200/75 dark:bg-zinc-800/90 text-emerald-700 dark:text-emerald-300 border border-zinc-300/60 dark:border-zinc-700/60 align-baseline leading-none"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function BlockRenderer({ block }: BlockRendererProps) {
  switch (block.type) {
    case "heading":
      return (
        <h3 className="text-[18px] sm:text-[20px] font-display font-semibold tracking-tight mt-8 mb-3 text-zinc-900 dark:text-zinc-100">
          {block.value as string}
        </h3>
      );
    case "paragraph":
      return (
        <p className="text-[17px] sm:text-[18px] leading-[1.75] text-zinc-700 dark:text-zinc-300 mb-4 selection:bg-primary/10">
          {renderInlineText(block.value as string)}
        </p>
      );
    case "blockquote":
      return (
        <blockquote className="my-6 pl-4 sm:pl-6 border-l-2 border-primary/40 italic">
          <p className="text-[17px] sm:text-[18px] text-zinc-800 dark:text-zinc-200 font-light leading-[1.75]">
            {renderInlineText(block.value as string)}
          </p>
          {block.author && (
            <cite className="block mt-3 text-xs font-mono text-muted-foreground uppercase tracking-widest not-italic">
              — {block.author}
            </cite>
          )}
        </blockquote>
      );
    case "image":
      return (
        <figure className="my-8 rounded-2xl overflow-hidden border border-border/50 bg-muted/20 group shadow-xl shadow-primary/5">
          <img
            src={block.src}
            alt={block.alt}
            className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-[1.02]"
            referrerPolicy="no-referrer"
          />
          {block.alt && (
            <figcaption className="p-4 text-center text-[10px] text-muted-foreground font-mono uppercase tracking-[0.25em] border-t border-border/50 bg-card/50">
              {block.alt}
            </figcaption>
          )}
        </figure>
      );
    case "bullets":
      return (
        <ul className="space-y-2.5 my-4 ml-1">
          {(block.value as string[]).map((item, iIdx) => (
            <li
              key={iIdx}
              className="flex items-start gap-3 text-[17px] sm:text-[18px] leading-[1.75] text-zinc-700 dark:text-zinc-300"
            >
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-primary/55 mt-[12px] shrink-0"
              />
              <span className="min-w-0 flex-1">{renderInlineText(item)}</span>
            </li>
          ))}
        </ul>
      );
    case "code":
    case "terminal":
      return (
        <div className="my-5">
          <CodeBlock
            code={block.value as string}
            language={block.language}
            filename={block.filename}
            isTerminal={block.type === "terminal" || (block.value as string).startsWith('$')}
          />
        </div>
      );
    case "table":
      return (
        <div className="my-6 overflow-x-auto rounded-xl border border-border/40 bg-muted/5 shadow-sm">
          <table className="w-full text-left border-collapse min-w-[480px]">
            <tbody className="divide-y divide-border/30">
              {(block.value as string[][]).map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-muted/10 transition-colors">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`p-3.5 sm:p-4 text-[14px] sm:text-[15px] leading-relaxed ${
                        cIdx === 0
                          ? 'font-mono text-primary/80 font-semibold w-1/3'
                          : 'text-zinc-700 dark:text-zinc-300'
                      }`}
                    >
                      {renderInlineText(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "callout": {
      const icons = {
        info: Info,
        warning: AlertTriangle,
        error: AlertCircle,
        success: CheckCircle
      };
      const Icon = icons[block.variant || "info"];
      const colors = {
        info: "bg-blue-500/5 border-blue-500/20 text-blue-500",
        warning: "bg-amber-500/5 border-amber-500/20 text-amber-500",
        error: "bg-red-500/5 border-red-500/20 text-red-500",
        success: "bg-emerald-500/5 border-emerald-500/20 text-emerald-500"
      };

      return (
        <div
          className={`my-5 p-4 sm:p-5 rounded-2xl border flex items-start gap-3.5 ${colors[block.variant || "info"]}`}
        >
          <Icon className="w-5 h-5 shrink-0 mt-1" aria-hidden="true" />
          <div className="text-[16px] sm:text-[17px] leading-[1.7] text-zinc-800 dark:text-zinc-200 min-w-0 flex-1">
            {renderInlineText(block.value as string)}
          </div>
        </div>
      );
    }
    default:
      return null;
  }
}
