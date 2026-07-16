const BUNDLED_ANIMAL_MODELS: Readonly<Record<string, string>> = {
  "co-oc": "/model3d/cooc.glb",
  "seu-dau-do": "/model3d/saudaudo.glb",
};

export function getBundledAnimalModel3dUrl(slug: string): string | undefined {
  return BUNDLED_ANIMAL_MODELS[slug];
}
