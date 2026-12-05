import type { ReactNode, RefObject } from "react";
import { motion, useInView, type Variants } from "motion/react";

type SupportedTag = "div" | "section" | "article" | "header" | "h1" | "h2" | "h3" | "p" | "span" | "ul" | "li";

interface TimelineContentProps {
  as?: SupportedTag;
  animationNum: number;
  timelineRef: RefObject<HTMLElement | null>;
  customVariants?: Variants;
  className?: string;
  children: ReactNode;
}

const DEFAULT_VARIANTS: Variants = {
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    filter: "blur(0px)",
    transition: {
      delay: i * 0.15,
      duration: 0.45,
    },
  }),
  hidden: {
    filter: "blur(8px)",
    y: -16,
    opacity: 0,
  },
};

export function TimelineContent({
  as = "div",
  animationNum,
  timelineRef,
  customVariants = DEFAULT_VARIANTS,
  className,
  children,
}: TimelineContentProps) {
  const isInView = useInView(timelineRef, { once: true, amount: 0.15 });
  const MotionComponent = motion[as];

  return (
    <MotionComponent
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      custom={animationNum}
      variants={customVariants}
      className={className}
    >
      {children}
    </MotionComponent>
  );
}
