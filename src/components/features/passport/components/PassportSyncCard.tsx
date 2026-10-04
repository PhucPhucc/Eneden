import { BadgeCheckIcon, LogOutIcon, SparklesIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
import {
  Eyebrow,
  IconBadge,
  JournalHeading,
  PaperCard,
  StickerButton,
} from "@/components/ui/journal";
import { useUserStore } from "@/store/userStore";

export function PassportSyncCard() {
  const t = useTranslations("passport");
  const { user, isLoading, isConfigured, signInWithGoogle, signOut } =
    useAuth();
  const syncStatus = useUserStore((state) => state.syncStatus);
  const syncError = useUserStore((state) => state.syncError);
  const [authError, setAuthError] = useState<string | null>(null);

  const visibleError = authError ?? syncError;
  const syncStatusKey = isLoading ? "syncing" : syncStatus;
  const syncTitle = !isConfigured
    ? t("sync.unavailable")
    : user
      ? t("sync.signedIn")
      : t("sync.signedOut");
  const syncDescription = !isConfigured
    ? t("sync.unavailableDescription")
    : user
      ? t("sync.savedAs", {
          email: user.email ?? user.displayName ?? t("sync.accountFallback"),
        })
      : t("sync.prompt");
  const isAuthDisabled = isLoading || (!isConfigured && !user);

  const handleAuthAction = async () => {
    setAuthError(null);

    try {
      if (user) {
        await signOut();
      } else {
        await signInWithGoogle();
      }
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : t("sync.authError"),
      );
    }
  };

  return (
    <PaperCard variant="dashed" className="flex h-full flex-col p-6">
      <div className="flex items-start gap-4">
        <IconBadge icon={BadgeCheckIcon} shape="circle" size="sm" />
        <div className="min-w-0">
          <JournalHeading level={2} size="card">
            {syncTitle}
          </JournalHeading>
          <p className="mt-2 text-sm leading-relaxed text-ink/70">
            {syncDescription}
          </p>
        </div>
      </div>

      {visibleError ? (
        <p
          role="alert"
          className="mt-4 rounded-xl border-2 border-dashed border-(--badge-cr-text) bg-(--badge-cr-bg) p-3 text-sm text-(--badge-cr-text)"
        >
          {visibleError}
        </p>
      ) : null}

      <div className="mt-auto pt-6">
        <StickerButton
          type="button"
          tone={user ? "paper" : "primary"}
          disabled={isAuthDisabled}
          onClick={() => void handleAuthAction()}
          className="w-full"
        >
          {user ? (
            <LogOutIcon className="size-4" aria-hidden />
          ) : (
            <SparklesIcon className="size-4" aria-hidden />
          )}
          {user ? t("sync.signOut") : t("sync.signIn")}
        </StickerButton>
        <Eyebrow tone="muted" className="mt-4 text-xs">
          {isConfigured
            ? t(`sync.status.${syncStatusKey}`)
            : t("sync.status.localOnly")}
        </Eyebrow>
      </div>
    </PaperCard>
  );
}
