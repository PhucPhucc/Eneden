"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import type { User } from "firebase/auth";
import {
  BarChart3,
  LoaderCircle,
  LogOut,
  RefreshCw,
  Sparkles,
  TriangleAlert,
} from "lucide-react";
import { motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";

import { TypewriterText } from "@/components/features/chat/ChatMessageText";
import { AuthProvider, useAuth } from "@/components/providers/auth-provider";
import {
  DASHED_RULE,
  Eyebrow,
  IconBadge,
  JournalHeading,
  JournalPage,
  PaperCard,
  StickerButton,
} from "@/components/ui/journal";
import {
  ANALYTICS_RANGES,
  type AnalyticsSummary,
  DEFAULT_ANALYTICS_RANGE,
  DEVICE_TYPES,
  isAnalyticsAction,
  isDeviceType,
} from "@/lib/analytics";
import { cn } from "@/lib/utils";

const NOOP = () => undefined;

class AdminApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

async function adminFetch<T>(
  user: User,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const token = await user.getIdToken();
  const response = await fetch(path, {
    ...init,
    headers: {
      ...init?.headers,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
  });
  const body = (await response.json().catch(() => null)) as
    (T & { error?: { code?: string } }) | null;
  if (!response.ok || !body) {
    throw new AdminApiError(response.status, body?.error?.code ?? "UNKNOWN");
  }
  return body;
}

export function AdminAnalyticsPage() {
  return (
    <AuthProvider>
      <JournalPage>
        <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 md:px-8">
          <AuthGate />
        </main>
      </JournalPage>
    </AuthProvider>
  );
}

function Notice({
  children,
  tone = "muted",
}: {
  children: React.ReactNode;
  tone?: "muted" | "alert";
}) {
  return (
    <PaperCard
      variant="dashed"
      radius="2xl"
      role={tone === "alert" ? "alert" : "status"}
      className="flex items-start gap-3 p-5 text-sm"
    >
      {tone === "alert" && (
        <TriangleAlert
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-stamp"
        />
      )}
      <div className="flex flex-col gap-3">{children}</div>
    </PaperCard>
  );
}

function AuthGate() {
  const t = useTranslations("adminAnalytics");
  const { user, isLoading, isConfigured, signInWithGoogle } = useAuth();

  if (!isConfigured) {
    return <Notice tone="alert">{t("auth.notConfigured")}</Notice>;
  }
  if (isLoading) return <Notice>{t("auth.loading")}</Notice>;
  if (!user) {
    return (
      <PaperCard className="mx-auto mt-16 flex max-w-md flex-col items-start gap-4 p-8">
        <IconBadge icon={BarChart3} tilt />
        <JournalHeading level={1} size="section">
          {t("auth.signInTitle")}
        </JournalHeading>
        <p className="text-sm text-ink/80">{t("auth.signInHint")}</p>
        <StickerButton tone="primary" onClick={() => void signInWithGoogle()}>
          {t("auth.signIn")}
        </StickerButton>
      </PaperCard>
    );
  }
  return <Dashboard user={user} />;
}

function Dashboard({ user }: { user: User }) {
  const t = useTranslations("adminAnalytics");
  const { signOut } = useAuth();
  const [days, setDays] = useState<number>(DEFAULT_ANALYTICS_RANGE);

  const query = useQuery({
    queryKey: ["adminAnalytics", user.uid, days],
    queryFn: () =>
      adminFetch<{ summary: AnalyticsSummary }>(
        user,
        `/api/admin/analytics?days=${days}`,
      ).then((body) => body.summary),
    retry: (count, error) =>
      !(error instanceof AdminApiError && error.status < 500) && count < 2,
    staleTime: 60_000,
  });
  const forbidden =
    query.error instanceof AdminApiError && query.error.status === 403;

  return (
    <>
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <JournalHeading level={1} size="chapter">
            {t("title")}
          </JournalHeading>
          <p className="max-w-2xl text-ink/80">{t("subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={t("range.label")}
            className="flex rounded-full border-2 border-ink bg-paper-card p-0.5"
          >
            {ANALYTICS_RANGES.map((range) => (
              <button
                key={range}
                type="button"
                aria-pressed={days === range}
                onClick={() => setDays(range)}
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  days === range
                    ? "bg-ink text-paper-card"
                    : "text-ink hover:bg-ink/10",
                )}
              >
                {t("range.days", { days: range })}
              </button>
            ))}
          </div>
          <StickerButton
            size="sm"
            raised={false}
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
            aria-label={t("refresh")}
          >
            <RefreshCw
              aria-hidden
              className={cn("size-4", query.isFetching && "animate-spin")}
            />
            <span className="hidden sm:inline">{t("refresh")}</span>
          </StickerButton>
          <StickerButton
            size="sm"
            raised={false}
            onClick={() => void signOut()}
            aria-label={t("auth.signOut")}
          >
            <LogOut aria-hidden className="size-4" />
          </StickerButton>
        </div>
      </header>

      {forbidden ? (
        <Notice tone="alert">
          {t("auth.forbidden", { email: user.email ?? user.uid })}
        </Notice>
      ) : query.isPending ? (
        <Notice>{t("loading")}</Notice>
      ) : query.isError ? (
        <Notice tone="alert">{t("error")}</Notice>
      ) : query.data.totals.events === 0 ? (
        <Notice>{t("empty")}</Notice>
      ) : (
        <SummaryView summary={query.data} user={user} />
      )}
    </>
  );
}

function SummaryView({
  summary,
  user,
}: {
  summary: AnalyticsSummary;
  user: User;
}) {
  const t = useTranslations("adminAnalytics");
  const locale = useLocale();
  const number = new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US");

  const tiles = [
    { label: t("totals.users"), value: summary.totals.users },
    { label: t("totals.signedIn"), value: summary.totals.signedInUsers },
    { label: t("totals.sessions"), value: summary.totals.sessions },
    { label: t("totals.events"), value: summary.totals.events },
  ];

  return (
    <>
      {summary.truncated && <Notice>{t("truncated")}</Notice>}

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map((tile) => (
          <PaperCard key={tile.label} radius="2xl" shadow="md" className="p-4">
            <dt className="text-sm text-ink/70">{tile.label}</dt>
            <dd className="mt-1 font-display text-3xl font-bold tabular-nums">
              {number.format(tile.value)}
            </dd>
          </PaperCard>
        ))}
      </dl>

      <InsightsPanel days={summary.rangeDays} user={user} />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title={t("features.title")} hint={t("features.hint")}>
          <BarList
            rows={summary.features.map((row) => ({
              key: row.feature,
              label: t(`featureNames.${row.feature}`),
              value: row.users,
              valueLabel: t("features.usersCount", {
                count: number.format(row.users),
              }),
              sub: t("features.eventsCount", {
                count: number.format(row.events),
              }),
            }))}
          />
        </Panel>

        <Panel title={t("devices.title")} hint={t("devices.hint")}>
          <div className="flex flex-col gap-6">
            {(
              [
                ["type", summary.devices, true],
                ["os", summary.os, false],
                ["browser", summary.browsers, false],
              ] as const
            ).map(([kind, rows, isDevice]) => (
              <div key={kind} className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold text-ink/80">
                  {t(`devices.${kind}`)}
                </h3>
                <BarList
                  rows={rows.slice(0, 6).map((row) => ({
                    key: row.key,
                    label:
                      isDevice && isDeviceType(row.key)
                        ? t(`deviceNames.${row.key}`)
                        : row.key,
                    value: row.count,
                    valueLabel: number.format(row.count),
                  }))}
                />
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <Panel title={t("daily.title")} hint={t("daily.hint")}>
        <DailyChart summary={summary} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Panel title={t("matrix.title")} hint={t("matrix.hint")}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-md text-sm">
              <thead>
                <tr className="text-left text-ink/70">
                  <th className="py-2 pr-3 font-semibold">
                    {t("matrix.feature")}
                  </th>
                  {DEVICE_TYPES.map((device) => (
                    <th
                      key={device}
                      className="px-3 py-2 text-right font-semibold"
                    >
                      {t(`deviceNames.${device}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {summary.features.map((row) => (
                  <tr key={row.feature} className="border-t border-ink/15">
                    <th scope="row" className="py-2 pr-3 text-left font-medium">
                      {t(`featureNames.${row.feature}`)}
                    </th>
                    {DEVICE_TYPES.map((device) => (
                      <td
                        key={device}
                        className="px-3 py-2 text-right tabular-nums"
                      >
                        {number.format(row.byDevice[device])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title={t("actions.title")}>
          <BarList
            rows={summary.actions.map((row) => ({
              key: row.key,
              label: isAnalyticsAction(row.key)
                ? t(`actionNames.${row.key}`)
                : row.key,
              value: row.count,
              valueLabel: number.format(row.count),
            }))}
          />
        </Panel>
      </div>

      <Panel title={t("users.title")} hint={t("users.hint")}>
        <UsersTable summary={summary} />
      </Panel>
    </>
  );
}

function Panel({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <PaperCard
      radius="2xl"
      shadow="md"
      className="flex flex-col gap-4 p-5 md:p-6"
    >
      <div className="flex flex-col gap-1">
        <JournalHeading level={2} size="small">
          {title}
        </JournalHeading>
        {hint && <p className="text-sm text-ink/70">{hint}</p>}
      </div>
      {children}
    </PaperCard>
  );
}

interface BarRow {
  key: string;
  label: string;
  value: number;
  valueLabel: string;
  sub?: string;
}

/** Ranked single-hue bars; every value is printed, so no legend is needed. */
function BarList({ rows }: { rows: BarRow[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((row) => (
        <li
          key={row.key}
          title={
            row.sub
              ? `${row.label}: ${row.valueLabel} · ${row.sub}`
              : `${row.label}: ${row.valueLabel}`
          }
          className="grid grid-cols-[minmax(6rem,9rem)_1fr_auto] items-center gap-3 text-sm"
        >
          <span className="truncate font-medium">{row.label}</span>
          <span className="h-3 rounded-r-sm bg-ink/8">
            <motion.span
              className="block h-full rounded-r-sm bg-primary"
              initial={false}
              animate={{ width: `${Math.max(2, (row.value / max) * 100)}%` }}
            />
          </span>
          <span className="text-right tabular-nums">
            {row.valueLabel}
            {row.sub && (
              <span className="block text-xs text-ink/60">{row.sub}</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

function DailyChart({ summary }: { summary: AnalyticsSummary }) {
  const t = useTranslations("adminAnalytics");
  const locale = useLocale();
  const dateFormat = new Intl.DateTimeFormat(
    locale === "vi" ? "vi-VN" : "en-GB",
    {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    },
  );
  const label = (date: string) =>
    dateFormat.format(new Date(`${date}T00:00:00Z`));
  const max = Math.max(1, ...summary.daily.map((day) => day.users));
  const first = summary.daily[0];
  const last = summary.daily.at(-1);

  return (
    <figure className="flex flex-col gap-2">
      <div
        className={cn(
          "flex h-40 items-end border-b-2 border-ink/40",
          summary.daily.length > 31 ? "gap-px" : "gap-0.5",
        )}
      >
        {summary.daily.map((day) => {
          const tooltip = t("daily.tooltip", {
            date: label(day.date),
            users: day.users,
            events: day.events,
          });
          return (
            <div
              key={day.date}
              title={tooltip}
              aria-label={tooltip}
              role="img"
              className="group flex h-full flex-1 items-end"
            >
              <motion.span
                className="block w-full rounded-t-sm bg-primary transition-opacity group-hover:opacity-70"
                initial={false}
                animate={{
                  height: day.users
                    ? `${Math.max(3, (day.users / max) * 100)}%`
                    : "0%",
                }}
              />
            </div>
          );
        })}
      </div>
      <figcaption className="flex justify-between text-xs text-ink/60 tabular-nums">
        <span>{first && label(first.date)}</span>
        <span>{last && label(last.date)}</span>
      </figcaption>
    </figure>
  );
}

function UsersTable({ summary }: { summary: AnalyticsSummary }) {
  const t = useTranslations("adminAnalytics");
  const locale = useLocale();
  const timeFormat = new Intl.DateTimeFormat(
    locale === "vi" ? "vi-VN" : "en-GB",
    {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Ho_Chi_Minh",
    },
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-2xl text-sm">
        <thead>
          <tr className="text-left text-ink/70">
            <th className="py-2 pr-3 font-semibold">{t("users.label")}</th>
            <th className="py-2 pr-3 font-semibold">{t("users.user")}</th>
            <th className="px-3 py-2 text-right font-semibold">
              {t("users.events")}
            </th>
            <th className="px-3 py-2 text-right font-semibold">
              {t("users.sessions")}
            </th>
            <th className="px-3 py-2 font-semibold">
              {t("users.topFeatures")}
            </th>
            <th className="px-3 py-2 font-semibold">{t("users.device")}</th>
            <th className="py-2 pl-3 font-semibold">{t("users.lastSeen")}</th>
          </tr>
        </thead>
        <tbody>
          {summary.topUsers.map((row) => (
            <tr key={row.label} className="border-t border-ink/15 align-top">
              <td className="py-2 pr-3 font-mono text-xs">{row.label}</td>
              <td className="py-2 pr-3">
                {row.signedIn ? (
                  <>
                    <span className="block font-medium">
                      {row.displayName ?? row.email}
                    </span>
                    {row.displayName && row.email && (
                      <span className="block text-xs text-ink/60">
                        {row.email}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-ink/60">{t("users.anonymous")}</span>
                )}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">
                {row.events}
              </td>
              <td className="px-3 py-2 text-right tabular-nums">
                {row.sessions}
              </td>
              <td className="px-3 py-2">
                {row.topFeatures
                  .map((item) => t(`featureNames.${item.feature}`))
                  .join(", ")}
              </td>
              <td className="px-3 py-2">{t(`deviceNames.${row.device}`)}</td>
              <td className="py-2 pl-3 whitespace-nowrap tabular-nums">
                {timeFormat.format(new Date(row.lastSeen))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const AI_ERROR_CODES = ["AI_UNAVAILABLE", "RATE_LIMITED", "NO_DATA"] as const;

function InsightsPanel({ days, user }: { days: number; user: User }) {
  const t = useTranslations("adminAnalytics");
  const locale = useLocale();
  const mutation = useMutation({
    mutationFn: () =>
      adminFetch<{ text: string; generatedAt: number }>(
        user,
        "/api/admin/analytics/insights",
        { method: "POST", body: JSON.stringify({ days, locale }) },
      ),
  });
  const errorCode =
    mutation.error instanceof AdminApiError ? mutation.error.code : "";
  const errorKey = (AI_ERROR_CODES as readonly string[]).includes(errorCode)
    ? (errorCode as (typeof AI_ERROR_CODES)[number])
    : "generic";
  const timeFormat = new Intl.DateTimeFormat(
    locale === "vi" ? "vi-VN" : "en-GB",
    {
      hour: "2-digit",
      minute: "2-digit",
    },
  );

  return (
    <PaperCard
      radius="2xl"
      shadow="md"
      className="flex flex-col gap-4 p-5 md:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <IconBadge icon={Sparkles} size="sm" />
          <div className="flex flex-col gap-1">
            <JournalHeading level={2} size="small">
              {t("ai.title")}
            </JournalHeading>
            <p className="text-sm text-ink/70">{t("ai.hint")}</p>
          </div>
        </div>
        <StickerButton
          tone="primary"
          size="sm"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate()}
          className="shrink-0"
        >
          {mutation.isPending ? (
            <LoaderCircle aria-hidden className="size-4 animate-spin" />
          ) : (
            <Sparkles aria-hidden className="size-4" />
          )}
          {mutation.isPending
            ? t("ai.running")
            : mutation.data
              ? t("ai.rerun")
              : t("ai.run")}
        </StickerButton>
      </div>

      {mutation.isError && (
        <p role="alert" className="text-sm text-stamp">
          {t(`ai.errors.${errorKey}`)}
        </p>
      )}
      {mutation.data && !mutation.isPending && (
        <div className={cn("flex flex-col gap-2 border-t-2 pt-4", DASHED_RULE)}>
          <div className="flex flex-col gap-3 leading-relaxed [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
            <TypewriterText
              animate={false}
              renderMarkdown
              text={mutation.data.text}
              textKey={String(mutation.data.generatedAt)}
              onTextReveal={NOOP}
            />
          </div>
          <p className="text-xs text-ink/60">
            {t("ai.generatedAt", {
              time: timeFormat.format(new Date(mutation.data.generatedAt)),
            })}
          </p>
        </div>
      )}
    </PaperCard>
  );
}
