export type EmojiCatalogItem = {
  id: string;
  emoji: string;
  category: string;
  order: number;
};

const EMOJI_GROUPS: Array<{ category: string; emojis: string[] }> = [
  {
    category: 'Attention / CTA',
    emojis: ['👉', '👇', '👆', '👉🏻', '👉🏼', '👉🏽', '👉🏾', '👉🏿', '✅', '☑️', '✔️', '❌', '⛔', '🚫', '🔥', '⚡', '💥', '🚨', '❗', '❓', '‼️', '📌', '🧷'],
  },
  {
    category: 'Growth / Money / Results',
    emojis: ['📈', '📉', '💹', '💰', '🤑', '💸', '💳', '🏦', '🧾', '💵', '🏆', '🥇', '🥈', '🥉', '⭐', '🌟'],
  },
  {
    category: 'Time / Urgency',
    emojis: ['⏳', '⌛', '⏰', '🕒', '🕘', '📅', '🔁', '🔄'],
  },
  {
    category: 'Proof / Tech / Tools',
    emojis: ['🧠', '🔍', '🧾', '🧪', '🛠️', '💻', '📱', '🖥️', '🧩', '🔗'],
  },
  {
    category: 'Social / Reaction',
    emojis: ['😂', '😳', '😱', '🤯', '😮', '😬', '😅', '🙃', '🤔', '🫠', '😤', '😡', '💀', '👀', '🙌', '👏', '🤝'],
  },
  {
    category: 'Do / Don’t / Warning',
    emojis: ['👍', '👎', '⚠️', '🚧', '🧯', '🧨'],
  },
];

const toId = (emoji: string, index: number) =>
  `emoji-${Array.from(emoji)
    .map((char) => char.codePointAt(0)?.toString(16) ?? 'x')
    .join('-')}-${index + 1}`;

const parseEmojiCatalog = () => {
  const list: EmojiCatalogItem[] = [];
  for (const group of EMOJI_GROUPS) {
    for (const emoji of group.emojis) {
      list.push({
        id: toId(emoji, list.length),
        emoji,
        category: group.category,
        order: list.length,
      });
    }
  }
  return list;
};

export const EMOJI_CATALOG = parseEmojiCatalog();
