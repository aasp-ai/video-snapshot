export type SoundEffectItem = {
  id: string;
  name: string;
  category: string;
  order: number;
};

const CATEGORY_HEADERS = new Set([
  'Whooshes & Swishes',
  'Impacts & Hits',
  'Pops, Clicks & UI',
  'Risers, Builds & Tension',
  'Glitch & Digital',
  'Sweeps & Transitions (musical-ish)',
  'Drops & Stingers',
  'Movement & Foley',
  'Social & Reaction',
  'Cartoon / Fun',
  'Tech / App / HUD',
  'Utility / Cleaners (mix helpers)',
]);

const toId = (name: string, index: number) =>
  `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}-${index + 1}`;

const RAW_SOUND_EFFECTS = `
Whooshes & Swishes
Short whoosh
Long whoosh
Soft whoosh
Hard whoosh
Reverse whoosh
Riser whoosh
Swish by (left)
Swish by (right)
Swish up
Swish down
Whip whoosh
Air swoosh
Transition whoosh
Pass-by whoosh
Impacts & Hits
Soft impact
Hard impact
Bass hit
Sub hit
Cinematic hit
Punch hit
Slam hit
Thud hit
Boom hit
Whoosh + hit combo
Hit + tail
Stomp hit
Metal hit
Glass hit
Wooden hit
Door slam
Drop impact
Pops, Clicks & UI
Pop (soft)
Pop (hard)
Click (mouse)
Click (button)
Tap
Double tap
Toggle switch
UI confirm
UI error
Notification ping
Notification pop
Camera shutter
Camera click
Keyboard type
Keypress single
Scroll tick
Swipe tick
Bubble pop
Risers, Builds & Tension
Short riser
Long riser
Reverse cymbal
Whoosh riser
Noise riser
Pitch riser
Glitch riser
Tension drone (short)
Heartbeat pulse
Tick build
Snare build
Downlifter
Drop sweep
Glitch & Digital
Glitch tick
Glitch burst
Data beep
Digital chirp
Static burst
Static loop
Signal drop
Error buzz
CRT hum
Scanline sweep
Robot blip
Modem/connection beep
Bitcrush burst
Sweeps & Transitions (musical-ish)
Cymbal swell
Cymbal hit
Reverse cymbal hit
Sparkle sweep
Shimmer sweep
Noise sweep
Filter sweep up
Filter sweep down
Whoosh sweep
Reverse sweep
Drops & Stingers
Comedy sting
Dramatic sting
Suspense sting
Horror sting
Reveal sting
Success sting
Fail sting
Logo sting
Button/CTA sting
Movement & Foley
Footstep (single)
Footstep (run)
Cloth rustle
Hand slap
Finger snap
Head turn swoosh
Object pick up
Object drop
Paper rustle
Paper tear
Page flip
Pen scribble
Marker squeak
Knock
Door open
Door close
Chair scoot
Social & Reaction
Crowd gasp
Crowd cheer
Small cheer
Laugh (short)
Laugh track hit
Bruh hit (style)
Oh! reaction hit
Clap (single)
Clap (short burst)
Boo (short)
Cartoon / Fun
Boing
Spring
Squeak
Slide whistle
Rimshot
Bonk
Pop sparkle
Magic twinkle
Zap
Whistle hit
Tech / App / HUD
HUD beep
Confirm beep
Deny beep
Level up
Coin pickup
Achievement unlock
Power up
Power down
Teleport zap
Scanner ping
Utility / Cleaners (mix helpers)
Room tone (quiet)
Room tone (light ambience)
Vinyl crackle (subtle)
Tape hiss (subtle)
White noise (subtle)
Sub bass tail
Reverb tail (short)
Delay tick
`;

const parseCatalog = () => {
  const lines = RAW_SOUND_EFFECTS.split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const list: SoundEffectItem[] = [];
  let currentCategory = 'General';

  for (const rawLine of lines) {
    const line = rawLine.startsWith('- ') ? rawLine.slice(2).trim() : rawLine;
    if (CATEGORY_HEADERS.has(line)) {
      currentCategory = line;
      continue;
    }

    list.push({
      id: toId(line, list.length),
      name: line,
      category: currentCategory,
      order: list.length,
    });
  }

  return list;
};

export const SOUND_EFFECT_CATALOG = parseCatalog();
