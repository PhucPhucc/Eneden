# Journal game scaffolds

Two draft game types, `path-home` and `habitat-builder`, share the same journal
components as TypingGame. The first supports tile rotation; the second supports
selecting, placing and removing items. Both support reset and returning to their
instructions, Vietnamese/English, keyboard buttons and touch.

Development preview: `/vi/game-frameworks` (also `/en/game-frameworks`). The route
returns not found in production. It contains no animal catalog fixtures.

CMS: add either type in an animal's Games array, using a stable ID, version 1,
localized titles/descriptions and an empty config map. Keep enabled false until
the full game is ready. GameRouter recognizes both draft types. There are no
completion callbacks or Passport rewards in these scaffolds.

Next implementation stage:

- Path: CMS level schema, connected-path validation, solvability check, fixed
  tiles, required stops, companion movement and win conditions.
- Habitat: CMS item costs, budget, required needs, placement rules, reachability
  checks and win conditions.
- Both: reviewed species content, Cloudinary art, completion via GameRouter,
  regression tests for rules, mobile and reduced-motion checks.

The current 3×3 boards and placeholder icons demonstrate interaction only.
They do not yet simulate paths, ecological requirements or budgets.
