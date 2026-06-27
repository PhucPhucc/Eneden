import Image from "next/image";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");
  return (
    <footer className="w-full py-16 bg-background border-t border-border/20 relative z-10">
      <div className="flex justify-center mb-16">
        <Image
          src={"/eneden_logo_for_darkBG.avif"}
          alt="Eneden"
          width={300}
          height={64}
          quality={75}
        />
      </div>
      <div className="flex flex-col justify-between items-center px-[32px] gap-[16px] max-w-[1280px] mx-auto">
        <div className="text-center md:text-left">
          <p className="font-body text-[16px] leading-[1.6] font-[300] text-muted-foreground/50">
            {t("copyright")}
          </p>
        </div>

        <div className="flex gap-[16px] mt-4 md:mt-0">
          {(t.raw("links") as string[]).map((link) => (
            <a
              key={link}
              href="#"
              className="font-body text-[12px] leading-[1.2] font-[500] tracking-[0.1em] text-muted-foreground/50 hover:text-accent transition-colors duration-300"
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
