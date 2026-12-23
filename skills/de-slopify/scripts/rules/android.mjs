// Jetpack Compose. Same shape as apple.mjs.
export default {
  extensions: ['.kt'],
  comments: /"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|(\/\*[\s\S]*?\*\/|\/\/[^\n]*)/g,
  token: /\b(?:MaterialTheme|\w*Theme|\w*Spacing|\w*Dimens?|\w*Tokens?)\./,
  hex: /\b0x(?:[0-9a-f]{2})?([0-9a-f]{6})\b/gi,
  card: /\b(?:[A-Z]\w*)?Card\s*[({]/,
  loop: /\bitems(?:Indexed)?\s*\(|\bforEach(?:Indexed)?\b/,
  lines: [
    { tell: 'emoji', match: /"[^"\n]*[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B55}][^"\n]*"/u, unless: /\bprint(?:ln)?\(|\bLog\.\w+\(|\bTimber\.|logger/i },
    { tell: 'gradient', match: /\bBrush\.\w*[gG]radient\b/ },
    { tell: 'shadow', match: /\.(?:shadow|dropShadow)\(|\bdefaultElevation\s*=\s*(?:[6-9]|\d{2,})\.dp/ },
    { tell: 'neon', match: /\b(?:ambientColor|spotColor)\s*=|\bglow\b/i },
    { tell: 'orb', match: /\.blur\(/, near: /\bCircleShape\b|\bdrawCircle\b/ },
    { tell: 'blur', match: /\.blur\(|\bBlurEffect\(|\bhazeEffect\b/, unlessNear: /\bCircleShape\b|\bdrawCircle\b/ },
    { tell: 'loop', match: /\binfiniteRepeatable\b|\brememberInfiniteTransition\b/ },
    { tell: 'palette', match: /\bPurple(?:40|80|Grey40|Grey80|\d{3})\b/ },
    { tell: 'chart', match: /\bColorTemplate\.\w+/ },
    { tell: 'font', match: /GoogleFont\(\s*"(?:Inter|Roboto|Poppins)"/ },
  ],
  literals: [
    { tell: 'palette', match: /\bColor\(\s*(0x[0-9a-f]+)/gi },
    { tell: 'palette', match: /\b(Color\.(?:Red|Green|Blue|Black|White|Gray|LightGray|DarkGray|Yellow|Cyan|Magenta))\b/g },
    { tell: 'font', match: /\bfontSize\s*=\s*([\d.]+\.sp)\b/g },
    { tell: 'radius', match: /\bRoundedCornerShape\(([^()]*)\)/g, inner: /\b([1-9][\d.]*)(?=\.dp\b)/g },
    { tell: 'spacing', match: /\b(?:padding|spacedBy|PaddingValues)\(([^()]*)\)/g, inner: /\b(\d*[1-9][\d.]*)(?=\.dp\b)/g },
  ],
  blocks: [
    { tell: 'accent-bar', match: /\.width\(\s*[2-6](?:\.0)?\.dp\s*\)(?=[^\n]*(?:\n[^\n]*){0,2}?\.background\()|\bVerticalDivider\([^)\n]*\bthickness\s*=\s*[2-6](?:\.0)?\.dp/g },
  ],
};
