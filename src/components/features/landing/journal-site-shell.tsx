"use client";

import type { ComponentProps, ReactNode } from "react";

import { JournalPage } from "@/components/ui/journal";
import { cn } from "@/lib/utils";

import { JournalFooter } from "./journal-footer";
import { Nav } from "./nav";

interface JournalSiteShellProps {
  children: ReactNode;
  className?: string;
  navProps?: ComponentProps<typeof Nav>;
}

/**
 * A field-journal page inside the site chrome: the nav is an inked paper
 * strip, and the page and its footer sit on light kraft paper.
 */
export function JournalSiteShell({
  children,
  className,
  navProps,
}: JournalSiteShellProps) {
  return (
    <JournalPage>
      <Nav tone="paper" {...navProps} />
      <main className={cn("pt-28 md:pt-32", className)}>{children}</main>
      <JournalFooter />
    </JournalPage>
  );
}
