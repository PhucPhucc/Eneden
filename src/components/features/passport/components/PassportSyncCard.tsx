import { BadgeCheckIcon, LogOutIcon, SparklesIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { useAuth } from "@/components/providers/auth-provider";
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
    <aside className="h-full rounded-3xl border border-border bg-card/85 p-6 ring-1 ring-white/5 backdrop-blur-xl">
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <BadgeCheckIcon size={20} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-2xl leading-tight text-foreground">
            {syncTitle}
          </h2>
          <p className="mt-2 font-body text-sm font-light leading-relaxed text-muted-foreground">
            {syncDescription}
          </p>
        </div>
      </div>

      {visibleError ? (
        <p className="mt-4 rounded-xl border border-destructive/25 bg-destructive/10 p-3 font-body text-sm text-destructive">
          {visibleError}
        </p>
      ) : null}

      <button
        type="button"
        disabled={isAuthDisabled}
        onClick={() => void handleAuthAction()}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 font-body text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        {user ? (
          <LogOutIcon size={16} strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <SparklesIcon size={16} strokeWidth={1.8} aria-hidden="true" />
        )}
        {user ? t("sync.signOut") : t("sync.signIn")}
      </button>

      <p className="mt-4 font-body text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
        {isConfigured
          ? t(`sync.status.${syncStatusKey}`)
          : t("sync.status.localOnly")}
      </p>
    </aside>
  );
}
