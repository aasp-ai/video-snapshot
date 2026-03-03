export type FontEntry = {
  label: string;
  family: string;
  stack: string;
  category: string;
  installation: string;
  slug?: string;
};

const sansFallback = '"Helvetica Neue", Arial, sans-serif';
const condensedFallback = '"Arial Narrow", Impact, sans-serif';
const serifFallback = 'Georgia, "Times New Roman", serif';
const scriptFallback = '"Brush Script MT", cursive';
const monoFallback = '"Courier New", monospace';

const licensed = (
  label: string,
  family: string,
  slug: string,
  category: string,
  fallback: string
): FontEntry => ({
  label,
  family,
  stack: `"${family}", ${fallback}`,
  category,
  installation: 'licensed drop-in (/public/fonts)',
  slug,
});

const preinstalled = (
  label: string,
  family: string,
  category: string,
  fallback: string,
  installation = 'preinstalled'
): FontEntry => ({
  label,
  family,
  stack: `"${family}", ${fallback}`,
  category,
  installation,
});

export const FONT_CATALOG: FontEntry[] = [
  licensed('Helvetica Now', 'Helvetica Now', 'helvetica-now', 'Modern Sans', sansFallback),
  licensed('Neue Haas Grotesk', 'Neue Haas Grotesk', 'neue-haas-grotesk', 'Modern Sans', sansFallback),
  preinstalled('Helvetica (Linotype)', 'Helvetica', 'Modern Sans', sansFallback, 'system-dependent'),
  licensed('Avenir Next', 'Avenir Next', 'avenir-next', 'Modern Sans', sansFallback),
  licensed('Frutiger', 'Frutiger', 'frutiger', 'Modern Sans', sansFallback),
  licensed('Univers Next', 'Univers Next', 'univers-next', 'Modern Sans', sansFallback),
  licensed('DIN Next', 'DIN Next', 'din-next', 'Modern Sans', sansFallback),
  licensed('FF DIN', 'FF DIN', 'ff-din', 'Modern Sans', sansFallback),
  licensed('Akzidenz-Grotesk', 'Akzidenz-Grotesk', 'akzidenz-grotesk', 'Modern Sans', sansFallback),
  licensed('Franklin Gothic (ITC/URW)', 'Franklin Gothic', 'franklin-gothic', 'Modern Sans', sansFallback),
  licensed('Gotham', 'Gotham', 'gotham', 'Modern Sans', sansFallback),
  licensed('Proxima Nova', 'Proxima Nova', 'proxima-nova', 'Modern Sans', sansFallback),
  licensed('Graphik', 'Graphik', 'graphik', 'Modern Sans', sansFallback),
  licensed('Circular', 'Circular', 'circular', 'Modern Sans', sansFallback),
  licensed('GT America', 'GT America', 'gt-america', 'Modern Sans', sansFallback),
  licensed('Suisse Intl', 'Suisse Intl', 'suisse-intl', 'Modern Sans', sansFallback),
  licensed('Aktiv Grotesk', 'Aktiv Grotesk', 'aktiv-grotesk', 'Modern Sans', sansFallback),
  licensed('Maison Neue', 'Maison Neue', 'maison-neue', 'Modern Sans', sansFallback),
  licensed('Brown (Lineto)', 'Brown', 'brown-lineto', 'Modern Sans', sansFallback),
  licensed('Fakt', 'Fakt', 'fakt', 'Modern Sans', sansFallback),
  licensed('Founders Grotesk', 'Founders Grotesk', 'founders-grotesk', 'Modern Sans', sansFallback),
  licensed('Futura PT', 'Futura PT', 'futura-pt', 'Geometric Sans', sansFallback),
  licensed('Sofia Pro', 'Sofia Pro', 'sofia-pro', 'Geometric Sans', sansFallback),
  licensed('Brandon Grotesque', 'Brandon Grotesque', 'brandon-grotesque', 'Geometric Sans', sansFallback),
  licensed('Gilroy', 'Gilroy', 'gilroy', 'Geometric Sans', sansFallback),
  licensed('TT Norms Pro', 'TT Norms Pro', 'tt-norms-pro', 'Geometric Sans', sansFallback),
  preinstalled('Poppins', 'Poppins', 'Geometric Sans', sansFallback),
  licensed('Avenir (classic)', 'Avenir', 'avenir-classic', 'Geometric Sans', sansFallback),
  licensed('Druk', 'Druk', 'druk', 'Condensed Display', condensedFallback),
  licensed('Tungsten', 'Tungsten', 'tungsten', 'Condensed Display', condensedFallback),
  licensed('Trade Gothic Condensed', 'Trade Gothic Condensed', 'trade-gothic-condensed', 'Condensed Display', condensedFallback),
  licensed('DIN Condensed', 'DIN Condensed', 'din-condensed', 'Condensed Display', condensedFallback),
  licensed('Compacta', 'Compacta', 'compacta', 'Condensed Display', condensedFallback),
  preinstalled(
    'Bebas Neue Pro',
    'Bebas Neue',
    'Condensed Display',
    condensedFallback,
    'preinstalled (Bebas Neue fallback)'
  ),
  licensed('Knockout', 'Knockout', 'knockout', 'Condensed Display', condensedFallback),
  preinstalled('Impact', 'Impact', 'Condensed Display', condensedFallback, 'system-dependent'),
  preinstalled('SF Pro', 'SF Pro Text', 'Tech / UI', sansFallback, 'system-dependent'),
  preinstalled('Inter', 'Inter', 'Tech / UI', sansFallback),
  licensed('Neue Plak', 'Neue Plak', 'neue-plak', 'Tech / UI', sansFallback),
  preinstalled('IBM Plex Sans', 'IBM Plex Sans', 'Tech / UI', sansFallback),
  preinstalled('JetBrains Mono', 'JetBrains Mono', 'Tech / UI', monoFallback),
  licensed('Canela', 'Canela', 'canela', 'Premium Serif', serifFallback),
  licensed('Domaine Display / Text', 'Domaine Display', 'domaine-display', 'Premium Serif', serifFallback),
  licensed('Freight Text / Display', 'Freight Text', 'freight-text', 'Premium Serif', serifFallback),
  licensed('Tiempos Text / Headline', 'Tiempos Text', 'tiempos-text', 'Premium Serif', serifFallback),
  licensed('GT Super', 'GT Super', 'gt-super', 'Premium Serif', serifFallback),
  preinstalled('Baskerville', 'Baskerville', 'Premium Serif', serifFallback, 'system-dependent'),
  licensed('Garamond Premier Pro', 'Garamond Premier Pro', 'garamond-premier-pro', 'Premium Serif', serifFallback),
  licensed('Caslon', 'Caslon', 'caslon', 'Premium Serif', serifFallback),
  licensed('GT Sectra', 'GT Sectra', 'gt-sectra', 'Display / Editorial', serifFallback),
  licensed('Noe Display', 'Noe Display', 'noe-display', 'Display / Editorial', serifFallback),
  licensed('Recoleta', 'Recoleta', 'recoleta', 'Display / Editorial', serifFallback),
  licensed('Editorial New', 'Editorial New', 'editorial-new', 'Display / Editorial', serifFallback),
  licensed('Saol Display', 'Saol Display', 'saol-display', 'Display / Editorial', serifFallback),
  licensed('IvyPresto', 'IvyPresto', 'ivypresto', 'Display / Editorial', serifFallback),
  licensed('IvyMode', 'IvyMode', 'ivymode', 'Display / Editorial', serifFallback),
  licensed('Sign Painter', 'Sign Painter', 'sign-painter', 'Script', scriptFallback),
  licensed('Bickham Script Pro', 'Bickham Script Pro', 'bickham-script-pro', 'Script', scriptFallback),
  licensed('Shelly Script', 'Shelly Script', 'shelly-script', 'Script', scriptFallback),
  licensed('Zapfino', 'Zapfino', 'zapfino', 'Script', scriptFallback),
];
