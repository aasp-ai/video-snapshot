export type UiCatalogItem = {
  id: string;
  label: string;
  category: string;
  order: number;
};

const CATEGORY_HEADERS = new Set([
  'Layout & Frames',
  'Shapes & Callouts',
  'Buttons & CTAs',
  'Social UI Overlays',
  'Text Systems',
  'Indicators & Progress',
  'Charts & Proof Graphics',
  'Maps & Location',
  'Media Controls',
  'Badges & Stickers',
  'Masks, Mattes & Backgrounds',
  'Product UI Blocks',
]);

const toId = (value: string, index: number) =>
  `${value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')}-${index + 1}`;

const RAW_UI_COMPONENTS = `
Layout & Frames
Safe-area guides (9:16, 1:1, 16:9)
Grid overlay (rule-of-thirds)
Margin/padding guides
Phone frame (generic)
iPhone frame
Android frame
Browser window frame
App window frame
Picture-in-picture frame
Split-screen divider
Multi-panel grid (2/3/4/6)
Caption container bar
Lower-third banner
Title card frame
End card frame
Border frame (thin)
Rounded card frame
Polaroid frame
Tape frame
Sticker frame
Paper card frame
Highlight box frame
Shapes & Callouts
Rounded rectangle label
Pill label
Circle highlight
Ring highlight
Arrow pointer (straight)
Arrow pointer (curved)
Double arrow
Chevron arrows
Bracket callout
Speech bubble
Thought bubble
Tooltip bubble
Price tag label
Pin marker callout
Underline stroke
Highlighter swipe
Scribble underline
Strike-through marker
Circle scribble
Rectangle scribble
Marker doodle set
Starburst burst shape
Badge shape
Stamp shape
Ribbon label
Corner tag
Buttons & CTAs
Primary CTA button
Secondary button
Ghost button
Follow button
Subscribe button
Like button
Save button
Share button
Comment button
Link in bio button
Download button
Get template button
Watch full video button
Part 2 button
Wait for it button
Social UI Overlays
Comment card
Reply card
Pinned comment card
Like/heart burst
Repost badge
Share sheet overlay
Notification banner
DM chat bubble (incoming)
DM chat bubble (outgoing)
Typing indicator
Poll overlay
Quiz overlay
Q&A sticker
Add yours sticker
Profile header strip
Username tag
Verified badge
Hashtag pill
Location tag
Timestamp label
View count label
Text Systems
Hook headline template
Big word full-screen template
Bullet list template
1-2-3 steps template
Do/Don't template
Myth vs Truth template
Before/After labels
Quote card
Statistic card
Disclaimer microtext line
Caption styles (word-by-word)
Caption styles (karaoke highlight)
Caption styles (keyword-only)
Bleep censor bar text
Redaction bar text
Watermark tag
Subtitle background strip
Speaker label tag
Indicators & Progress
Progress bar (top)
Progress bar (bottom)
Section divider line
Chapter marker
Countdown timer
Stopwatch timer
Loading spinner
Buffering spinner
Recording indicator
REC dot indicator
Battery indicator
Signal bars
Wi-Fi indicator
Slider control
Toggle switch
Checkbox
Radio button
Volume indicator
Charts & Proof Graphics
Bar chart
Line chart
Pie/donut chart
Area chart
Sparkline strip
Number counter
Percentage badge
Comparison table (2-column)
Pros/cons card
Score meter
Gauge meter
Heatmap mini-grid
Growth arrow (up/down)
+ / - delta label
Maps & Location
Map pin
Route line
Dotted route line
Compass icon
Near me badge
City label tag
Country flag chip
Media Controls
Play button
Pause button
Skip forward
Skip back
Volume icon
Mute icon
Captions CC icon
Fullscreen icon
Speed (1x/2x) chip
Seek bar
Audio waveform bar
Equalizer bars
Badges & Stickers
NEW badge
HOT badge
TRENDING badge
PROOF badge
WARNING badge
IMPORTANT badge
UPDATE badge
SECRET badge
LIMITED badge
FREE badge
BEST badge
TOP 3 badge
HACK badge
MYTH badge
TRUTH badge
FAIL badge
WIN badge
Star rating badge
Verified badge (alt styles)
Masks, Mattes & Backgrounds
Gradient background (soft)
Solid color background
Noise/grain background
Paper texture background
Blur glass (frosted) panel
Glow blob background
Halftone background
Grid background
Pattern background
Spotlight vignette matte
Split light matte
Shape masks (circle/rect/pill)
Liquid blob mask
Torn paper mask
Ink reveal mask
Product UI Blocks
Dashboard summary card
Analytics KPI card
Pricing card
Feature comparison card
Testimonial card
Timeline / roadmap card
Chat conversation panel
Support inbox panel
Journal entry card
Journal timeline panel
Notification center panel
Task board panel
Settings panel
Profile details panel
Checkout summary panel
`;

const parseCatalog = () => {
  const lines = RAW_UI_COMPONENTS.split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const list: UiCatalogItem[] = [];
  let category = 'General';

  for (const rawLine of lines) {
    const line = rawLine.startsWith('- ') ? rawLine.slice(2).trim() : rawLine;
    if (CATEGORY_HEADERS.has(line)) {
      category = line;
      continue;
    }

    list.push({
      id: toId(line, list.length),
      label: line,
      category,
      order: list.length,
    });
  }

  return list;
};

export const UI_COMPONENT_CATALOG = parseCatalog();
