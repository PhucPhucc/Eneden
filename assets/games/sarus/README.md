# Sarus safari artwork

Generated with the built-in imagegen tool, September 22, 2026. Original generated PNGs are preserved here; gameplay loads their Cloudinary copies through Firestore.

- `wetland-map.png`: 1536 × 1024, painted habitat background, no animals baked into the map.
- `sarus-atlas.png`: 1254 × 1254, genuine alpha, four poses. Frame crops are specified in the game config so the source image does not need destructive editing.
- [Map on Cloudinary](https://res.cloudinary.com/qs1ntmt1/image/upload/v1790079030/eneden/games/sarus/wetland-map-1790079024878.png)
- [Atlas on Cloudinary](https://res.cloudinary.com/qs1ntmt1/image/upload/v1790079031/eneden/games/sarus/sarus-atlas-1790079030741.png)

## Map prompt

Use case: illustration-story. Asset type: production 2D game background, landscape 1536x1024. Create a beautiful detailed hand-painted ecological wetland map for a Vietnamese Mekong Delta sarus crane photography game. Strict orthographic overhead top-down view, no horizon, no perspective. Continuous natural map filling all edges. Layout required for gameplay coordinates: upper left quadrant is open golden olive sedge meadow with scattered small clumps (Eleocharis feeding ground); upper right quadrant is shallow turquoise wetland with scattered grasses and muddy little islands; lower left quadrant is pale green seasonally flooded grassland with sparse tufts; lower right quadrant has dense bamboo and wetland trees. Broad unobstructed open spaces in each of first three quadrants for moving birds. Gentle winding channels connect habitats, organic transitions no grid lines. Natural sage green, straw gold, deep emerald foliage and muted aquamarine water, subtle paper-like painted texture, rich but calm editorial nature illustration. NO birds, animals, people, buildings, text, labels, UI, borders, symbols or watermark. Ground-only background; every animal will be rendered separately by game engine.

## Sprite prompt

Use case: illustration-story. Asset type: production transparent sprite sheet for a top-down 2D nature game. Create a 1024x1024 PNG with genuine transparent background, a precise 2 by 2 grid of four equal 512x512 cells, no grid lines. In EACH cell one complete adult Eastern Sarus Crane seen strictly from directly overhead, head pointing toward the TOP of image. Identical scale and centered body in every cell, generous transparent padding, whole bird including beak and feet within each cell. Gray plumage, vivid red bare head and upper neck, dark slender beak, pale gray wings, long slender pink legs. Hand-painted naturalist storybook style, sage gray tones, delicate detail, clean silhouette readable at 50 pixels high, matching an illustrated Mekong wetland map. Top left: standing calmly, neck extended forward. Top right: walking with left foot forward. Bottom left: feeding, slightly bent neck, beak downward. Bottom right: alert, neck elongated, wings still folded, one foot moving back. Exactly four birds, no shadows detached from birds, no scenery, no letters, no labels, no border, NO checkerboard baked in. All birds face north, not side view.

The generator returned a 1254px atlas instead of the requested 1024px. Runtime uses the inspected output's actual pixel coordinates, not the requested dimensions.
