# Animal Detail 3D Model Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Show the supplied Cò Ốc and Sếu Đầu Đỏ GLB models inline on their live animal detail pages with drag, rotate, and zoom controls.

**Architecture:** Serve the GLB files from `public/model3d`, resolve bundled model URLs while normalizing both seed and Firestore animals, and conditionally render the existing `ModelViewer3D` from `AnimalStaticDetail`. Keep model loading/error state inside `ModelViewer3D` so the page component only owns placement and visibility.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4, next-intl, `@google/model-viewer`, Node test runner with `tsx`.

---

## File map

- Create `src/data/animal-models.ts`: bundled slug-to-model URL lookup shared by seed and Firestore normalization.
- Create `src/data/animal-models.test.ts`: behavior and GLB asset integrity tests.
- Move `model3d/cooc.glb` to `public/model3d/cooc.glb`: statically served Cò Ốc model.
- Move `model3d/saudaudo.glb` to `public/model3d/saudaudo.glb`: statically served Sếu Đầu Đỏ model.
- Modify `src/data/seed-data.ts`: populate `Animal.model3dUrl` from bundled models when seed JSON has no explicit URL.
- Modify `src/lib/firestore.ts`: preserve a configured Firestore URL and otherwise fall back to the bundled model for the same slug.
- Create `src/components/features/details/animal-3d-wiring.test.ts`: wiring, viewer configuration, and localization regression tests.
- Modify `src/components/features/details/AnimalStaticDetail.tsx`: conditionally place the inline 3D section after the description.
- Modify `src/components/animal/ModelViewer3D.tsx`: responsive Tailwind sizing, loading state, error state, and interactive model attributes.
- Modify `src/types/model-viewer.d.ts`: type the custom-element attributes used by the viewer.
- Modify `src/messages/vi/details.ts`: Vietnamese 3D hint, alt text, and error copy.
- Modify `src/messages/en/details.ts`: English 3D hint, alt text, and error copy.
- Modify `package.json`: include both new regression test files in the standard test command.

### Task 1: Bundle and resolve the two local GLB models

**Files:**

- Create: `src/data/animal-models.test.ts`
- Create: `src/data/animal-models.ts`
- Modify: `src/data/seed-data.ts`
- Move: `model3d/cooc.glb` → `public/model3d/cooc.glb`
- Move: `model3d/saudaudo.glb` → `public/model3d/saudaudo.glb`

- [ ] **Step 1: Write the failing seed and asset test**

Create `src/data/animal-models.test.ts`:

```ts
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

import { getSeedAnimals } from "./seed-data";

const repoRoot = join(dirname(import.meta.filename), "..", "..");

test("assigns the bundled model URL to Cò Ốc and Sếu Đầu Đỏ only", () => {
  const modelUrls = getSeedAnimals()
    .flatMap((animal): [string, string][] =>
      animal.model3dUrl ? [[animal.slug, animal.model3dUrl]] : [],
    )
    .sort(([left], [right]) => left.localeCompare(right));

  assert.deepEqual(modelUrls, [
    ["co-oc", "/model3d/cooc.glb"],
    ["seu-dau-do", "/model3d/saudaudo.glb"],
  ]);
});

for (const filename of ["cooc.glb", "saudaudo.glb"] as const) {
  test(`${filename} is a non-empty binary glTF asset in public/model3d`, () => {
    const modelPath = join(repoRoot, "public", "model3d", filename);
    const header = readFileSync(modelPath).subarray(0, 4).toString("ascii");

    assert.equal(header, "glTF");
    assert.ok(statSync(modelPath).size > 1_000_000);
  });
}
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
node --import tsx --test src/data/animal-models.test.ts
```

Expected: FAIL because both seed animals have `model3dUrl === undefined` and `public/model3d/*.glb` do not exist.

- [ ] **Step 3: Move the GLB files into Next.js public assets**

Run:

```powershell
New-Item -ItemType Directory -Path public\model3d -Force
Move-Item -LiteralPath model3d\cooc.glb -Destination public\model3d\cooc.glb
Move-Item -LiteralPath model3d\saudaudo.glb -Destination public\model3d\saudaudo.glb
```

Before each move, verify the resolved destination begins with `C:\Code\EXE\Eneden\public\model3d\`. Leave the now-empty untracked source directory alone.

- [ ] **Step 4: Implement the bundled model lookup**

Create `src/data/animal-models.ts`:

```ts
const BUNDLED_ANIMAL_MODELS: Readonly<Record<string, string>> = {
  "co-oc": "/model3d/cooc.glb",
  "seu-dau-do": "/model3d/saudaudo.glb",
};

export function getBundledAnimalModel3dUrl(slug: string): string | undefined {
  return BUNDLED_ANIMAL_MODELS[slug];
}
```

Modify `src/data/seed-data.ts` to import the lookup:

```ts
import { getBundledAnimalModel3dUrl } from "./animal-models";
```

Change the `toAnimalDoc` field assignment to:

```ts
model3dUrl: raw.model3dUrl || getBundledAnimalModel3dUrl(raw.slug),
```

This preserves a future explicit seed/Cloudinary URL while filling the two bundled local models today.

- [ ] **Step 5: Run the asset test and verify GREEN**

Run:

```powershell
node --import tsx --test src/data/animal-models.test.ts
```

Expected: PASS, 3 tests and 0 failures.

- [ ] **Step 6: Commit the asset and seed slice**

Run:

```powershell
git add src/data/animal-models.ts src/data/animal-models.test.ts src/data/seed-data.ts public/model3d/cooc.glb public/model3d/saudaudo.glb
git commit -m "Make supplied wildlife models available to detail data" -m "Constraint: Serve the user-provided GLB files locally without adding a media dependency." -m "Rejected: Hardcode model URLs in the page | Data normalization must remain the visibility source." -m "Confidence: high" -m "Scope-risk: narrow" -m "Directive: Keep explicit CMS model3dUrl values higher priority than bundled fallbacks." -m "Tested: node --import tsx --test src/data/animal-models.test.ts"
```

### Task 2: Fall back to bundled models for existing Firestore documents

**Files:**

- Modify: `src/data/animal-models.test.ts`
- Modify: `src/lib/firestore.ts`

- [ ] **Step 1: Add a failing Firestore normalization regression test**

Append to `src/data/animal-models.test.ts`:

```ts
test("Firestore animal normalization preserves remote URLs and falls back to bundled URLs", () => {
  const firestoreSource = readFileSync(
    join(repoRoot, "src", "lib", "firestore.ts"),
    "utf8",
  );

  assert.match(
    firestoreSource,
    /import \{ getBundledAnimalModel3dUrl \} from "@\/data\/animal-models";/,
  );
  assert.match(
    firestoreSource,
    /model3dUrl:\s*\(data\.model3dUrl as string \| undefined\) \|\|\s*getBundledAnimalModel3dUrl\(data\.slug as string\)/,
  );
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
node --import tsx --test src/data/animal-models.test.ts
```

Expected: FAIL because `src/lib/firestore.ts` does not import or call `getBundledAnimalModel3dUrl`.

- [ ] **Step 3: Implement the Firestore fallback**

Add this import to `src/lib/firestore.ts`:

```ts
import { getBundledAnimalModel3dUrl } from "@/data/animal-models";
```

Replace the `model3dUrl` field inside `mapAnimalDoc` with:

```ts
model3dUrl:
  (data.model3dUrl as string | undefined) ||
  getBundledAnimalModel3dUrl(data.slug as string),
```

This makes already-seeded Firestore animals display the new local models without requiring an immediate database reseed, while keeping a non-empty CMS URL authoritative.

- [ ] **Step 4: Run the test and verify GREEN**

Run:

```powershell
node --import tsx --test src/data/animal-models.test.ts
```

Expected: PASS, 4 tests and 0 failures.

- [ ] **Step 5: Commit the Firestore fallback slice**

Run:

```powershell
git add src/data/animal-models.test.ts src/lib/firestore.ts
git commit -m "Keep bundled models visible with existing catalog records" -m "Constraint: Production Firestore documents may not yet contain model3dUrl." -m "Rejected: Require a Firestore reseed | The live detail page must work with current records." -m "Confidence: high" -m "Scope-risk: narrow" -m "Directive: A non-empty Firestore model3dUrl must continue to override the bundled fallback." -m "Tested: node --import tsx --test src/data/animal-models.test.ts"
```

### Task 3: Render and harden the inline interactive 3D section

**Files:**

- Create: `src/components/features/details/animal-3d-wiring.test.ts`
- Modify: `src/components/features/details/AnimalStaticDetail.tsx`
- Modify: `src/components/animal/ModelViewer3D.tsx`
- Modify: `src/types/model-viewer.d.ts`
- Modify: `src/messages/vi/details.ts`
- Modify: `src/messages/en/details.ts`

- [ ] **Step 1: Write the failing detail-page wiring tests**

Create `src/components/features/details/animal-3d-wiring.test.ts`:

```ts
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";

const currentDir = dirname(import.meta.filename);
const detailSource = readFileSync(
  join(currentDir, "AnimalStaticDetail.tsx"),
  "utf8",
);
const viewerSource = readFileSync(
  join(currentDir, "../../animal/ModelViewer3D.tsx"),
  "utf8",
);
const viDetails = readFileSync(
  join(currentDir, "../../../messages/vi/details.ts"),
  "utf8",
);
const enDetails = readFileSync(
  join(currentDir, "../../../messages/en/details.ts"),
  "utf8",
);

test("renders the 3D section inline only when the animal has a model URL", () => {
  assert.match(
    detailSource,
    /import \{ ModelViewer3D \} from "@\/components\/animal\/ModelViewer3D";/,
  );
  assert.match(
    detailSource,
    /<DescriptionSection[\s\S]*\{animal\.model3dUrl && \([\s\S]*<section[\s\S]*<ModelViewer3D[\s\S]*src=\{animal\.model3dUrl\}[\s\S]*<FactsSection/,
  );
  assert.match(detailSource, /t\("model3dHint"\)/);
  assert.match(detailSource, /t\("model3dAlt", \{ name \}\)/);
});

test("configures a responsive lazy interactive viewer with load and error state", () => {
  assert.match(viewerSource, /"camera-controls": true/);
  assert.match(viewerSource, /"auto-rotate": true/);
  assert.match(viewerSource, /loading: "lazy"/);
  assert.match(
    viewerSource,
    /className: "block h-\[360px\] w-full md:h-\[520px\]"/,
  );
  assert.match(viewerSource, /onLoad/);
  assert.match(viewerSource, /onError/);
  assert.match(viewerSource, /status === "loading"/);
  assert.match(viewerSource, /status === "error"/);
  assert.doesNotMatch(viewerSource, /style:\s*\{/);
});

test("localizes the interaction hint, alt text, and model error", () => {
  for (const messages of [viDetails, enDetails]) {
    assert.match(messages, /model3dHint:/);
    assert.match(messages, /model3dAlt:/);
    assert.match(messages, /model3dError:/);
  }
});
```

- [ ] **Step 2: Run the detail wiring tests and verify RED**

Run:

```powershell
node --import tsx --test src/components/features/details/animal-3d-wiring.test.ts
```

Expected: FAIL because `AnimalStaticDetail` does not import/render `ModelViewer3D`, the viewer uses inline styles and lacks runtime model load/error state, and translation keys are missing.

- [ ] **Step 3: Add localized 3D section copy**

Add to `src/messages/vi/details.ts` beside the existing `model3d` keys:

```ts
model3dHint: "Kéo để xoay, cuộn hoặc chụm hai ngón để phóng to và thu nhỏ.",
model3dAlt: "Mô hình 3D của {name}",
model3dError: "Không thể tải mô hình 3D. Vui lòng thử lại sau.",
```

Add to `src/messages/en/details.ts`:

```ts
model3dHint: "Drag to rotate, then scroll or pinch to zoom in and out.",
model3dAlt: "3D model of {name}",
model3dError: "The 3D model could not be loaded. Please try again later.",
```

- [ ] **Step 4: Replace `ModelViewer3D` with a responsive loading/error implementation**

Replace `src/components/animal/ModelViewer3D.tsx` with:

```tsx
"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { createElement, useState } from "react";

interface ViewerProps {
  src: string;
  alt: string;
  onLoad: () => void;
  onError: () => void;
}

const ModelViewer = dynamic(
  () =>
    import("@google/model-viewer").then(() => {
      function Viewer({ src, alt, onLoad, onError }: ViewerProps) {
        return createElement("model-viewer", {
          src,
          alt,
          className: "block h-[360px] w-full md:h-[520px]",
          "camera-controls": true,
          "auto-rotate": true,
          "auto-rotate-delay": "1000",
          "rotation-per-second": "18deg",
          "interaction-prompt": "auto",
          "shadow-intensity": "1",
          exposure: "1",
          loading: "lazy",
          ar: true,
          "ar-modes": "webxr scene-viewer quick-look",
          onLoad,
          onError,
        });
      }

      return { default: Viewer };
    }),
  {
    ssr: false,
    loading: function Loading() {
      const t = useTranslations("common");
      return (
        <div className="flex h-[360px] w-full animate-pulse items-center justify-center bg-muted md:h-[520px]">
          <span className="text-sm text-muted-foreground">
            {t("loading3d")}
          </span>
        </div>
      );
    },
  },
);

interface ModelViewer3DProps {
  src: string;
  alt: string;
}

type ModelStatus = "loading" | "ready" | "error";

export function ModelViewer3D({ src, alt }: ModelViewer3DProps) {
  const t = useTranslations("details");
  const commonT = useTranslations("common");
  const [status, setStatus] = useState<ModelStatus>("loading");

  if (!src) {
    return (
      <div className="flex h-[360px] w-full items-center justify-center rounded-2xl border border-dashed border-border bg-muted/50 md:h-[520px]">
        <p className="text-sm text-muted-foreground">
          {t("model3dUnavailable")}
        </p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div
        className="flex h-[360px] w-full items-center justify-center rounded-2xl border border-destructive/30 bg-destructive/5 px-6 text-center md:h-[520px]"
        role="alert"
      >
        <p className="text-sm text-destructive">{t("model3dError")}</p>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-card">
      <ModelViewer
        src={src}
        alt={alt}
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("error")}
      />
      {status === "loading" && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center bg-muted"
          aria-live="polite"
        >
          <span className="text-sm text-muted-foreground">
            {commonT("loading3d")}
          </span>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 5: Type the new custom-element attributes**

Add these properties inside the `model-viewer` attribute type in `src/types/model-viewer.d.ts`:

```ts
"auto-rotate-delay"?: string;
"rotation-per-second"?: string;
"interaction-prompt"?: string;
```

`DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>` already supplies `className`, `onLoad`, and `onError`.

- [ ] **Step 6: Insert the conditional section into the live detail page**

Add imports to `src/components/features/details/AnimalStaticDetail.tsx`:

```tsx
import { useTranslations } from "next-intl";

import { ModelViewer3D } from "@/components/animal/ModelViewer3D";
```

Inside `AnimalStaticDetail`, add:

```tsx
const t = useTranslations("details");
```

Immediately after `<DescriptionSection description={description} />`, add:

```tsx
{
  animal.model3dUrl && (
    <section
      className="border-y border-border bg-muted/30 px-5 py-16 sm:px-8 md:py-24"
      aria-labelledby="animal-model-3d-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-start gap-4 md:mb-10">
          <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold tracking-[0.18em] text-muted-foreground">
            360°
          </span>
          <div>
            <h2
              id="animal-model-3d-heading"
              className="font-display text-3xl font-semibold tracking-tight text-foreground md:text-5xl"
            >
              {t("model3d")}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
              {t("model3dHint")}
            </p>
          </div>
        </div>

        <ModelViewer3D
          key={animal.model3dUrl}
          src={animal.model3dUrl}
          alt={t("model3dAlt", { name })}
        />
      </div>
    </section>
  );
}
```

- [ ] **Step 7: Run the detail wiring tests and verify GREEN**

Run:

```powershell
node --import tsx --test src/components/features/details/animal-3d-wiring.test.ts
```

Expected: PASS, 3 tests and 0 failures.

- [ ] **Step 8: Run focused typecheck and lint validation**

Run:

```powershell
npm run typecheck
npx eslint src/components/animal/ModelViewer3D.tsx src/components/features/details/AnimalStaticDetail.tsx src/components/features/details/animal-3d-wiring.test.ts src/data/animal-models.ts src/data/animal-models.test.ts src/data/seed-data.ts src/lib/firestore.ts
```

Expected: both commands exit 0 with no errors.

- [ ] **Step 9: Commit the interactive UI slice**

Run:

```powershell
git add src/components/features/details/animal-3d-wiring.test.ts src/components/features/details/AnimalStaticDetail.tsx src/components/animal/ModelViewer3D.tsx src/types/model-viewer.d.ts src/messages/vi/details.ts src/messages/en/details.ts
git commit -m "Let visitors inspect featured wildlife from every angle" -m "Constraint: Keep 3D inline in the existing static detail flow and use Tailwind-only styling." -m "Rejected: Hero replacement or modal | The approved experience keeps the viewer in the page content." -m "Confidence: high" -m "Scope-risk: narrow" -m "Directive: Render the section only when Animal.model3dUrl is present." -m "Tested: targeted 3D wiring tests, TypeScript typecheck, and focused ESLint."
```

### Task 4: Add the tests to the standard suite and verify the full application

**Files:**

- Modify: `package.json`

- [ ] **Step 1: Add the new tests to the standard test script**

Insert these paths into the existing `test` script in `package.json`:

```text
src/components/features/details/animal-3d-wiring.test.ts
src/data/animal-models.test.ts
```

Keep the script as one `node --import tsx --test ...` invocation and preserve alphabetical grouping with the existing paths.

- [ ] **Step 2: Run the complete automated test suite**

Run:

```powershell
npm test
```

Expected: exit 0, all tests pass, 0 failures.

- [ ] **Step 3: Run static verification**

Run:

```powershell
npm run typecheck
npm run lint
```

Expected: both commands exit 0 with no TypeScript or ESLint errors.

- [ ] **Step 4: Run a production build**

Run:

```powershell
npm run build
```

Expected: Next.js production build exits 0 and emits both localized animal detail routes without compilation errors.

- [ ] **Step 5: Inspect the final diff and asset paths**

Run:

```powershell
git status --short
git diff --check
Get-Item public\model3d\cooc.glb,public\model3d\saudaudo.glb | Select-Object Name,Length
```

Expected: no whitespace errors; both GLB assets exist with non-zero lengths; only planned files remain modified/untracked.

- [ ] **Step 6: Commit the test-suite integration**

Run:

```powershell
git add package.json docs/superpowers/plans/2026-07-16-animal-detail-3d-model.md
git commit -m "Keep interactive wildlife models covered by the project gate" -m "Constraint: The repository test script enumerates test files explicitly." -m "Rejected: Rely on targeted tests only | Future changes must run these regressions through npm test." -m "Confidence: high" -m "Scope-risk: narrow" -m "Directive: Keep model data, viewer wiring, typecheck, lint, and build verification green." -m "Tested: npm test; npm run typecheck; npm run lint; npm run build"
```

## Final acceptance checklist

- [ ] `/vi/animal/co-oc` and `/en/animal/co-oc` resolve `/model3d/cooc.glb`.
- [ ] `/vi/animal/seu-dau-do` and `/en/animal/seu-dau-do` resolve `/model3d/saudaudo.glb`.
- [ ] Mouse drag and touch drag rotate the model; wheel and pinch zoom it.
- [ ] A loading message appears until the GLB fires `load`.
- [ ] A localized error replaces the viewer if the GLB fires `error`.
- [ ] An animal without `model3dUrl` does not render a 3D section or fetch `@google/model-viewer`.
- [ ] `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` all exit 0 on fresh runs.
