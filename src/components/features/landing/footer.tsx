import Image from "next/image";
import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");

  return (
    <footer className="w-full py-16 bg-background border-t border-border relative z-10">
      <div className="flex justify-center mb-16">
        <Image
          src="/eneden_logo_for_darkBG.avif"
          alt="Eneden"
          width={300}
          height={64}
          quality={75}
        />
      </div>
      <div className="flex flex-col justify-between items-center px-8 gap-4 max-w-7xl mx-auto">
        <div className="text-center md:text-left">
          <p className="font-body text-base font-light text-muted-foreground leading-relaxed">
            {t("copyright")}
          </p>
        </div>

        <div className="flex gap-4 mt-4 md:mt-0">
          {(t.raw("links") as string[]).map((link) => (
            <a
              key={link}
              href="#"
              className="font-body text-xs font-medium tracking-widest text-muted-foreground hover:text-accent transition-colors duration-300"
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
