# Unlock Notification Layer Queue Design

## Goal

Change achievement and stamp feedback so that the newest notification appears immediately, while older notifications remain queued behind it as partially visible visual layers. Only one notification is fully presented and interactive at a time.

## Current Behavior

`UnlockFeedback` renders up to five queue entries as separate toast cards. The Zustand store keeps unlocks in chronological order, so older notifications appear before newer ones. Multiple cards can therefore appear fully at once.

## Chosen Approach

Keep `unlockQueue` chronological in `userStore` and derive the presentation stack in the feedback layer. This preserves the existing gamification data flow and limits the change to notification presentation.

A pure helper will select a bounded stack from the end of the queue:

- The last queue entry is the active, newest notification.
- Up to two preceding entries become background layers.
- The returned order is newest to oldest.

This is preferred over changing the store to LIFO because queue storage order is an existing domain behavior. A separate notification state machine is unnecessary for this bounded interaction.

## Visual and Interaction Contract

- Render at most three cards: one active card and two background layers.
- The active card is fully visible and has the highest stacking level.
- Each older card is offset upward and scaled down slightly so only a small upper edge remains visible.
- Background layers are non-interactive and hidden from assistive technology.
- Only the active notification is announced through the polite live region.
- Share, Passport navigation, hover/focus expansion, and close actions remain available only on the active card.
- The existing separate share modal remains unchanged.

All visual states use static Tailwind classes. No inline styles, CSS modules, or new dependencies are introduced.

## Queue and Timer Lifecycle

1. An unlock is appended to the chronological Zustand queue.
2. The feedback component immediately selects that newest entry as active.
3. Any timer belonging to the previously active notification is cleared by the effect cleanup.
4. The new active notification receives a fresh eight-second timer unless hover or focus has paused it.
5. When the active notification is dismissed manually or automatically, the next newest queued entry becomes active.
6. A fresh eight-second timer starts for the restored notification. Its previous elapsed time is not resumed.

The queue itself is not truncated when layers are hidden; every queued notification will eventually become active unless explicitly dismissed.

## Accessibility

- The active card is the only interactive and announced notification.
- Background layers receive `aria-hidden` and cannot receive pointer or keyboard events.
- The active card retains its existing close label, Passport link, and focus-visible states.
- Visual layering does not imply simultaneous announcements.

## Testing

Use test-driven development:

1. Add a failing unit test for the stack selector proving newest-first order and the three-card cap.
2. Update the existing feedback wiring regression test so it rejects the old multi-toast rendering and requires one active card plus inert background layers.
3. Verify the timer effect is keyed by the active notification identity, which causes cleanup and a fresh timeout whenever the top card changes.
4. Run the targeted unlock feedback test, then the complete unit suite, TypeScript typecheck, and ESLint.

## Scope

This change affects only unlock feedback presentation and its focused tests. It does not change achievement derivation, stamp creation, persistence, Firestore synchronization, share-card rendering, or Passport contents.
