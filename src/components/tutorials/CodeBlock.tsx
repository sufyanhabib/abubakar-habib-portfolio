import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Terminal, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript';
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css';
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup';

SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('sh', bash);
SyntaxHighlighter.registerLanguage('shell', bash);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('js', javascript);
SyntaxHighlighter.registerLanguage('typescript', typescript);
SyntaxHighlighter.registerLanguage('ts', typescript);
SyntaxHighlighter.registerLanguage('tsx', tsx);
SyntaxHighlighter.registerLanguage('json', json);
SyntaxHighlighter.registerLanguage('css', css);
SyntaxHighlighter.registerLanguage('markup', markup);
SyntaxHighlighter.registerLanguage('html', markup);

interface CodeBlockProps {
  code: string;
  language?: string;
  isTerminal?: boolean;
  filename?: string;
}

const BASE_CUSTOM_STYLE = {
  margin: 0,
  background: 'transparent',
  fontFamily: 'var(--font-mono)',
};

export function CodeBlock({ code, language = 'javascript', isTerminal = false, filename }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const copyToClipboard = async () => {
    const textToCopy = isTerminal ? code.replace(/^\$ /gm, '') : code;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => {
        setCopied(false);
        timeoutRef.current = null;
      }, 2000);
    } catch {
      // Clipboard API unavailable or permission denied
    }
  };

  return (
    <div className="group relative my-10 rounded-2xl overflow-hidden border border-zinc-200/90 dark:border-zinc-800/90 bg-[#0d1117] shadow-lg shadow-black/10 dark:shadow-black/35 transition-all duration-300 hover:border-zinc-300 dark:hover:border-zinc-700">
      {/* Header / Chrome */}
      <div className="flex items-center justify-between px-5 sm:px-7 py-3.5 sm:py-4 bg-[#161b22] border-b border-white/[0.08]">
        <div className="flex items-center gap-6">
          {isTerminal ? (
            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-[#ff5f56] opacity-80" />
                <div className="w-3 h-3 rounded-full bg-[#ffbd2e] opacity-80" />
                <div className="w-3 h-3 rounded-full bg-[#27c93f] opacity-80" />
              </div>
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-[0.3em] flex items-center gap-2">
                <Terminal className="w-3.5 h-3.5" /> zsh
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-mono text-emerald-400 font-medium uppercase tracking-[0.3em]">
                {language}
              </span>
              {filename && (
                <>
                  <div className="h-4 w-[1px] bg-white/10" />
                  <span className="text-[10px] font-mono text-zinc-400 tracking-wider flex items-center gap-2">
                    <Hash className="w-3.5 h-3.5" /> {filename}
                  </span>
                </>
              )}
            </div>
          )}
        </div>
        
        <button
          type="button"
          onClick={copyToClipboard}
          className="cursor-pointer flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-zinc-300 hover:text-white transition-all duration-200 text-[10px] font-medium uppercase tracking-widest"
          title="Copy code"
        >
          <AnimatePresence mode="wait">
            {copied ? (
              <motion.div
                key="check"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </motion.div>
            ) : (
              <motion.div
                key="copy"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="flex items-center gap-2"
              >
                <Copy className="w-4 h-4" />
                <span>Copy</span>
              </motion.div>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* Code Area */}
      <div className="relative overflow-x-auto font-mono [&_pre]:!p-5 sm:[&_pre]:!p-7 [&_pre]:!text-[0.8125rem] sm:[&_pre]:!text-[0.875rem] [&_pre]:!leading-[1.6]">
        <SyntaxHighlighter
          language={isTerminal ? 'bash' : language.toLowerCase()}
          style={vscDarkPlus}
          customStyle={BASE_CUSTOM_STYLE}
          codeTagProps={{
            className: 'font-mono',
            style: {
              fontFamily: 'var(--font-mono)',
            },
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
