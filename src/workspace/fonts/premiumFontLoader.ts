import { staticFile } from 'remotion';

type ManifestFont = {
  family: string;
  path: string;
  weight?: string;
  style?: 'normal' | 'italic';
};

let loadPromise: Promise<void> | null = null;

export const preloadLicensedFonts = () => {
  if (typeof document === 'undefined' || typeof FontFace === 'undefined') {
    return;
  }

  if (!loadPromise) {
    loadPromise = loadFromManifest();
  }
};

const loadFromManifest = async () => {
  try {
    const manifestPath = staticFile('fonts/manifest.json');
    const response = await fetch(manifestPath, {
      cache: 'no-store',
    });
    if (!response.ok) {
      return;
    }

    const fonts = (await response.json()) as ManifestFont[];
    await loadFonts(fonts);
  } catch {
    // Manifest not present or malformed: keep fallback stacks.
  }
};

const loadFonts = async (fonts: ManifestFont[]) => {
  const attempts: Promise<void>[] = [];

  for (const font of fonts) {
    const face = new FontFace(font.family, `url(${font.path}) format("woff2")`, {
      style: font.style ?? 'normal',
      weight: font.weight ?? '400',
    });

    attempts.push(
      face
        .load()
        .then((loadedFace) => {
          document.fonts.add(loadedFace);
        })
        .catch(() => undefined)
    );
  }

  await Promise.all(attempts);
};
