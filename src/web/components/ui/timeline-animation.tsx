import type { ReactNode, RefObject } from "react";
import type { Variants } from "motion/react";

type SupportedTag = "div" | "section" | "article" | "header" | "h1" | "h2" | "h3" | "p" | "span" | "ul" | "li";

interface TimelineContentProps {
  as?: SupportedTag;
  animationNum?: number;
  timelineRef?: RefObject<HTMLElement | null>;
  customVariants?: Variants;
  className?: string;
  children: ReactNode;
}

export function TimelineContent({
  as = "div",
  className,
  children,
}: TimelineContentProps) {
  const Tag = as;
  return <Tag className={className}>{children}</Tag>;
}
