import { portfolioData } from "@/data/portfolio";
import { Github, Linkedin, Mail, Codepen } from "lucide-react";
import { motion } from "motion/react";
import { TonalWaveDivider } from "@/components/ui/TonalWaveDivider";

export function Footer() {
  const { identity } = portfolioData;

  return (
    <footer className="relative bg-background">
      <TonalWaveDivider variant="footer" className="-mb-px" />

      <div className="bg-slate-100/80 dark:bg-[#0f131b] py-12 transition-colors duration-500">
        <div className="container-responsive flex flex-col lg:flex-row justify-between items-center gap-10 lg:gap-8 text-center lg:text-left">
          <div className="flex flex-col items-center lg:items-start order-1">
            <p className="text-xl font-display font-semibold tracking-tighter">
              {portfolioData.identity.name}<span className="text-primary">.</span>
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              © {new Date().getFullYear()} Abubakar Habib. All rights reserved.
            </p>
          </div>
          
          <div className="flex items-center gap-4 order-3 lg:order-2">
            {[
              { icon: Github, href: identity.github, label: "GitHub" },
              { icon: Linkedin, href: identity.linkedin, label: "LinkedIn" },
              { icon: Codepen, href: identity.codepen, label: "CodePen" },
              { icon: Mail, href: `mailto:${identity.email}`, label: "Email" }
            ].map((social) => {
              const isPlaceholder = !social.href || social.href === "#";
              return (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target={isPlaceholder ? undefined : "_blank"}
                  rel={isPlaceholder ? undefined : "noopener noreferrer"}
                  aria-disabled={isPlaceholder ? true : undefined}
                  onClick={isPlaceholder ? (e) => e.preventDefault() : undefined}
                  whileHover={{ y: -3 }}
                  className="group relative flex items-center justify-center w-10 h-10 rounded-full bg-foreground/[0.03] border border-foreground/10 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors duration-300" />
                </motion.a>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8 text-xs sm:text-sm font-medium text-muted-foreground order-2 lg:order-3">
            <a href="#about" className="hover:text-foreground transition-colors">About</a>
            <a href="#projects" className="hover:text-foreground transition-colors">Projects</a>
            <a href="#articles" className="hover:text-foreground transition-colors">Articles</a>
            <a href="#contact" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
