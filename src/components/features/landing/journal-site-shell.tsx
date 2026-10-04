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
 * A field-journal page inside the site chrome. The nav keeps the site's dark
 * glass look in its own `.dark` scope; the page and its footer stay on light
 * kraft paper.
 */
export function JournalSiteShell({
  children,
  className,
  navProps,
}: JournalSiteShellProps) {
  return (
    <JournalPage>
      <div className="dark">
        <Nav {...navProps} />
      </div>
      <main className={cn("pt-28 md:pt-32", className)}>{children}</main>
      <JournalFooter />
    </JournalPage>
  );
}
