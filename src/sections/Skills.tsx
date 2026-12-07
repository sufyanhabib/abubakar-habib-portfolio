import { useRef } from "react";
import { Section } from "@/components/Section";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { NetworkRoutingStage } from "@/components/skills/NetworkRoutingStage";
import { FrontendCraftStage } from "@/components/skills/FrontendCraftStage";
import { ServerCliLabStage } from "@/components/skills/ServerCliLabStage";
import { AiUiWorkflowStage } from "@/components/skills/AiUiWorkflowStage";

const CRAFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Skills() {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const gridRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(gridRef, { amount: 0.1 });

  const cards = [
    {
      id: "network-infrastructure",
      span: "lg:col-span-7",
      title: "Network Infrastructure",
      description:
        "Designing and troubleshooting robust network architectures with a focus on security, scalability, and performance.",
      tags: [
        "IP Addressing & Subnetting",
        "VLAN Segmentation",
        "Switching & Routing",
        "OSPF & Static Routing",
        "Cisco CLI",
        "Troubleshooting (Ping/Traceroute)",
      ],
      stage: <NetworkRoutingStage reducedMotion={shouldReduceMotion} isInView={isInView} />,
    },
    {
      id: "frontend-engineering",
      span: "lg:col-span-5",
      title: "Frontend Engineering",
      description:
        "Crafting high-performance, accessible user interfaces with modern React architectures and fluid motion design.",
      tags: [
        "React",
        "JavaScript (ES6+)",
        "TypeScript",
        "Tailwind CSS",
        "Framer Motion",
        "Responsive Design",
        "HTML5/CSS3",
      ],
      stage: <FrontendCraftStage reducedMotion={shouldReduceMotion} isInView={isInView} />,
    },
    {
      id: "systems-tools",
      span: "lg:col-span-5",
      title: "Systems & Tools",
      description:
        "Leveraging industry-standard tools and server environments to streamline development and infrastructure management.",
      tags: [
        "Git & GitHub",
        "Windows Server 2022",
        "Cisco Packet Tracer",
        "VS Code",
        "DNS & DHCP Basics",
        "Network Security Fundamentals",
      ],
      stage: <ServerCliLabStage reducedMotion={shouldReduceMotion} isInView={isInView} />,
    },
    {
      id: "future-direction",
      span: "lg:col-span-7",
      title: "Future Direction",
      description:
        "Exploring the frontier of intelligent systems and advanced UI patterns to build the next generation of web products.",
      tags: [
        "Advanced React Patterns",
        "UI Engineering",
        "Intelligent Systems",
        "AI Integration",
      ],
      stage: <AiUiWorkflowStage reducedMotion={shouldReduceMotion} isInView={isInView} />,
    },
  ];

  return (
    <Section id="skills" className="relative overflow-hidden">
      <div className="mb-14 sm:mb-16">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: CRAFT_EASE }}
          className="flex items-center gap-3 mb-4"
        >
          <div className="h-px w-10 bg-foreground/30 dark:bg-white/30" />
          <span className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.28em]">
            Technical Arsenal
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.05, ease: CRAFT_EASE }}
          className="text-fluid-h2 font-display font-semibold tracking-tight"
        >
          A multi-disciplinary{" "}
          <br className="hidden sm:block" />
          <span className="text-muted-foreground">
            toolkit for modern engineering.
          </span>
        </motion.h2>
      </div>

      {/* 12-Column Asymmetric Bento Grid: 7+5 on Row 1, 5+7 on Row 2 */}
      <div ref={gridRef} className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {cards.map((card, i) => (
          <motion.article
            key={card.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.5,
              delay: i * 0.07,
              ease: CRAFT_EASE,
            }}
            className={cn(
              "group relative rounded-3xl p-5 sm:p-6 flex flex-col justify-between overflow-hidden",
              "bg-foreground/[0.02] dark:bg-white/[0.02] hover:bg-foreground/[0.03] dark:hover:bg-white/[0.035]",
              "border border-foreground/[0.08] dark:border-white/[0.08] transition-colors duration-300",
              card.span
            )}
          >
            {/* Subtle Top-Edge Radial Gradient Highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.06),transparent_65%)] opacity-75 group-hover:opacity-100 transition-opacity duration-500"
            />

            {/* Interactive Faux UI Visual Stage */}
            <div className="relative z-10 mb-5">{card.stage}</div>

            {/* Tight Left-Aligned Copy + Ultra-Minimal Skill Pills */}
            <div className="relative z-10 text-left flex-1 flex flex-col justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-display font-semibold tracking-tight text-foreground mb-1.5">
                  {card.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-[1.6] max-w-xl">
                  {card.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {card.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] bg-foreground/[0.04] dark:bg-white/[0.04] border border-foreground/[0.08] dark:border-white/[0.08] text-muted-foreground dark:text-zinc-400 rounded-full px-2.5 py-0.5"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </Section>
  );
}
