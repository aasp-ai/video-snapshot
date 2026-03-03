export type EffectItem = {
  id: string;
  name: string;
  category: string;
  order: number;
};

const CATEGORY_HEADERS = new Set([
  'Transitions',
  'Camera & Motion Effects',
  'Glitch / Digital Effects',
  'Light, Exposure & Lens',
  'Film / Retro Looks',
  'Stylized Color & Grading Effects',
  'Blur, Distortion & Warps',
  'Particles, Overlays & Elements',
  'Text & Typography Effects (short-form)',
  'UI / Social Effects',
  'Compositing / Cutout Effects',
  'Impact & "Trend" Hits',
  'Fun / Gimmick Effects',
]);

const toId = (name: string, index: number) =>
  `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}-${index + 1}`;

const RAW_EFFECTS = `
Transitions
Cut
Hard cut
Smash cut
Match cut
J-cut
L-cut
Jump cut
Whip pan
Swish pan
Push transition
Pull transition
Slide left / right / up / down
Zoom transition (in/out)
Spin transition
Roll transition
Flip transition
Parallax transition
3D camera move transition
Motion blur transition
Blur dissolve
Cross dissolve
Dip to white
Dip to black
Fade through color
Light leak transition
Film burn transition
Lens flare wipe
Glitch transition
Datamosh transition
RGB split transition
Stutter cut transition
Flash frame transition
Luma fade / luma wipe
Matte wipe
Shape wipe (circle/square/triangle)
Mask wipe
Ink bleed transition
Paint stroke wipe
Liquid wipe
Smoke wipe
Fire wipe
Water splash wipe
Paper tear transition
Paper rip transition
Paper fold transition
Paper curl transition
Page turn transition
Book flip transition
Photo slide transition
Polaroid flip transition
Frame-in-frame transition
Split reveal transition
Curtain reveal transition
Swipe reveal transition
Curtain drop transition
Stretch / squeeze transition
Warp transition
Ripple transition
Wave distortion transition
Glitch smear transition
Pixel wipe transition
Mosaic wipe transition
Shatter transition
Zoom blur whip transition
Camera & Motion Effects
Zoom in
Zoom out
Punch zoom
Snap zoom
Smooth zoom
Dolly in
Dolly out
Push-in
Pull-out
Pan left / right
Tilt up / down
Truck left / right
Crane up / down
Handheld shake
Micro shake
Impact shake
Earthquake shake
Motion tracking
Stabilization
Reframe / auto reframe
Parallax (2.5D)
3D depth map push
Orbit camera
Camera roll (Dutch tilt)
Spin camera
Freeze frame
Freeze + zoom
Hold frame
Frame stepping
Time remap
Speed ramp
Hyperlapse
Timelapse
Slow motion
Super slow motion
Fast forward
Reverse
Boomerang loop
Ping-pong loop
Seamless loop
Match-on-action
Stop motion
Posterize time
Echo trail
Motion trails
Ghosting
Clone trail
Glitch / Digital Effects
Glitch
VHS glitch
Digital glitch lines
Signal interference
Static noise burst
Scanlines
RGB split
Chromatic aberration
Datamosh
Pixel sorting
Pixelate
Mosaic
Compression artifacts effect
Frame tearing
Stutter / jitter
Frame drop simulation
Freeze glitch
Flicker glitch
Tracking error
Time displacement glitch
"Corrupt file" effect
CRT monitor look
LED screen moire effect
Screen shake + glitch hit
Light, Exposure & Lens
Lens flare
Anamorphic flare
Bloom / glow
Soft glow
Light leaks
Prism flare
Exposure flash
Flash bang
Flicker light
Spotlight sweep
Vignette
Film halation
Lens distortion
Barrel distortion
Pincushion distortion
Lens warp
Fish-eye
Tilt-shift
Rack focus simulation
Depth of field blur
Bokeh overlay
Starburst filter look
Film / Retro Looks
Film grain
Heavy grain
Dust & scratches
Film burn
Gate weave
8mm film look
16mm film look
Super 8 look
VHS look
Retro camcorder
CRT look
Old TV bleed
Sepia
Black & white
Noir high contrast
Duotone
Monotone
Posterize
Vintage fade
Light haze
Polaroid look
Disposable camera look
Date/time stamp overlay
Stylized Color & Grading Effects
Teal & orange grade
High-contrast punch grade
Matte / faded blacks
Bleach bypass look
HDR pop
Low saturation mood
Pastel grade
Neon grade
Cyberpunk grade
Warm cinematic grade
Cool modern grade
Split toning
Selective color (color pop)
Invert colors
Gradient map
LUT switch hit
Exposure pulsing
Color temperature shift
Day-for-night look
Blur, Distortion & Warps
Gaussian blur
Directional blur
Radial blur
Zoom blur
Motion blur
Lens blur
Bokeh blur
Spin blur
Tilt blur
Background blur
Face blur
Pixel blur
Wobble
Wave warp
Liquify warp
Turbulent displacement
Heat haze distortion
Ripple distortion
Water refraction
Glass distortion
Refraction warp
Mirror effect
Kaleidoscope
Twirl
Bulge / pinch
Stretch warp
Smear
Jelly effect
Vortex warp
Particles, Overlays & Elements
Dust particles
Floating specks
Snow
Rain
Fog
Smoke
Mist
Sparks
Ember particles
Fire overlay
Water droplets on lens
Confetti
Glitter
Light rays / god rays
Bokeh particles
Film matte overlay
Paper texture overlay
Grunge texture overlay
Halftone texture
Noise texture / dither
Gradient overlay
Vignette overlay
Shadow overlay
Spotlight mask overlay
Text & Typography Effects (short-form)
Kinetic typography
Pop text
Bounce text
Typewriter text
Word-by-word captions
Karaoke highlight captions
Stroke + shadow captions
Glitch text
Shake text
Wipe-on text
Mask reveal text
3D extrude text
Neon glow text
Liquid text reveal
Text smear
Text morph
Counter / odometer numbers
Rolling numbers
Count-up animation
Highlighter underline sweep
Marker scribble underline
Text callout bubble
Caption "impact" hit
UI / Social Effects
Comment pop-up
Like / heart burst
Share / repost animation
Follow button animation
Notification ping
Chat bubble overlay
DM typing indicator
Screenshot frame overlay
Browser window frame
Phone frame overlay
Screen recording HUD
Cursor highlight
Pointer click ripple
Sticker / emoji pop
Poll / quiz overlay
Compositing / Cutout Effects
Green screen key
Background replacement
Rotoscope cutout
Outline stroke around subject
Glow outline
Neon edge outline
Shadow drop on cutout
Paper cutout look
Sticker cutout look
Collage cutout style
Double exposure
Silhouette reveal
Clone / duplicate subject
Split-screen
Multi-screen grid
Picture-in-picture
Impact & "Trend" Hits
Bass hit shake
Impact flash + shake
Freeze + impact text
Flash frame + whoosh
Zoom punch + pop
Strobe cut (quick flashes)
Micro-stutter (2-6 frames)
Beat marker hit
"CapCut-style" template hit
Snap zoom + blur slam
Ripple hit
Glitch hit
Whip hit
Fun / Gimmick Effects
Face zoom meme
Big head / caricature warp
Face stretch
Cartoonify
Posterize comic look
Outline sketch look
Pixel art look
Neon edge detect
Hologram look
Thermal vision look
X-ray look
Night vision look
`;

const parseCatalog = () => {
  const lines = RAW_EFFECTS.split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const list: EffectItem[] = [];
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

export const EFFECT_CATALOG = parseCatalog();
