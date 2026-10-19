"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { featureFromPath } from "@/lib/analytics";
import { trackFeature } from "@/lib/analytics-client";

/** Records one `view` per client navigation for the admin analytics page. */
export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const feature = featureFromPath(pathname);
    if (feature) trackFeature(feature);
  }, [pathname]);

  return null;
}
