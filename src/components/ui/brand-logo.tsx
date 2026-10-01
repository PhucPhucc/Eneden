import Image, { type ImageProps } from "next/image";

import { cn } from "@/lib/utils";

export function BrandLogo({
  alt,
  className,
  ...props
}: Omit<ImageProps, "src">) {
  return (
    <>
      <Image
        {...props}
        alt={alt}
        src="/eneden_logo_for_lightBG.avif"
        className={cn(className, "dark:hidden")}
      />
      <Image
        {...props}
        alt={alt}
        src="/eneden_logo_for_darkBG.avif"
        className={cn(className, "hidden dark:block")}
      />
    </>
  );
}
