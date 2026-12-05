import { cn } from "../../lib/utils";

export const BackgroundSnippet = ({ className }: { className?: string }) => (
  <div aria-hidden className={cn("pointer-events-none fixed inset-0 -z-10", className)}>
    <div className="absolute inset-0 h-full w-full [background:radial-gradient(125%_125%_at_50%_10%,#000_40%,#63e_100%)]" />
  </div>
);

export const Hero = () => (
  <div className="relative h-screen w-full">
    <BackgroundSnippet className="absolute" />
  </div>
);
