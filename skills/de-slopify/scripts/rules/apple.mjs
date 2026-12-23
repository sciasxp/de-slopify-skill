// SwiftUI. `lines` test one line, `literals` collect values per file, `blocks` match across lines.
export default {
  extensions: ['.swift'],
  comments: /"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|(\/\*[\s\S]*?\*\/|\/\/[^\n]*)/g,
  token: /\b(?:theme|tokens?)\./i,
  hex: /(?:#|\b0x)([0-9a-f]{6})\b/gi,
  card: /\b[A-Z]\w*Card\s*[({]/,
  loop: /\bForEach\b/,
  lines: [
    { tell: 'emoji', match: /"[^"\n]*[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}\u{2B55}][^"\n]*"/u, unless: /\b(?:print|debugPrint|NSLog)\(|logger|\blog\./i },
    { tell: 'gradient', match: /\b(?:Linear|Radial|Angular|Elliptical|Mesh)Gradient\b|\.gradient\b/ },
    { tell: 'shadow', match: /\.shadow\(/ },
    { tell: 'neon', match: /\.shadow\(color:[^)]*(?:accent|cyan|neon|glow|green|pink|purple|blue|mint|teal)|\bglow\b/i },
    { tell: 'orb', match: /\.blur\(/, near: /\b(?:Circle|Ellipse)\(\)/ },
    { tell: 'blur', match: /\.blur\(/, unlessNear: /\b(?:Circle|Ellipse)\(\)/ },
    { tell: 'blur', match: /\.(?:ultraThin|thin|regular|thick|ultraThick)Material\b/ },
    { tell: 'loop', match: /\brepeatForever\b/ },
    { tell: 'palette', match: /\.(?:purple|indigo)\b/, unless: /^\s*case\b/ },
    { tell: 'accent-bar', match: /\.overlay\(alignment:\s*\.(?:leading|trailing)\)/ },
  ],
  literals: [
    { tell: 'palette', match: /\bColor\(\s*(hex\b[^)]*|(?:\.sRGB\b[^)]*?)?red\b[^)]*)\)/g },
    { tell: 'font', match: /(?<!\w)\.font\(\s*(\.(?:system|custom)\([^)]*\)|\.[a-z]\w*)/g },
    { tell: 'radius', match: /cornerRadius(?::\s*|\()\s*([1-9][\d.]*)/g },
    { tell: 'spacing', match: /\.padding\((?:\.\w+,\s*|\[[^\]]*\],\s*)?([1-9][\d.]*)\)|\b[sS]pacing:\s*([1-9][\d.]*)/g },
  ],
  blocks: [
    { tell: 'accent-bar', match: /\b(?:Rectangle|Capsule|RoundedRectangle)\([^)]*\)[^\n]*\n?[^\n]*\.frame\(width:\s*[2-6](?:\.0)?\s*\)/g },
    { tell: 'chart', match: /\bChart\s*[{(]/g, unlessFile: /chartForegroundStyleScale|foregroundStyle\(\s*theme/, once: true },
  ],
};
