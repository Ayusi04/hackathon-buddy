import { FileLanguage } from './types';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const JS_KEYWORDS = new Set([
  'import', 'export', 'from', 'default', 'const', 'let', 'var', 'function', 'return',
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'try',
  'catch', 'finally', 'throw', 'new', 'class', 'extends', 'interface', 'type', 'enum',
  'async', 'await', 'true', 'false', 'null', 'undefined', 'typeof', 'instanceof', 'in', 'of',
]);

const PY_KEYWORDS = new Set([
  'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'break', 'continue', 'pass',
  'import', 'from', 'as', 'class', 'try', 'except', 'finally', 'raise', 'with',
  'lambda', 'yield', 'in', 'is', 'not', 'and', 'or', 'True', 'False', 'None', 'print',
]);

const C_KEYWORDS = new Set([
  'int', 'float', 'double', 'char', 'void', 'bool', 'long', 'short', 'unsigned',
  'signed', 'const', 'static', 'struct', 'typedef', 'enum', 'return', 'if', 'else',
  'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'using', 'namespace',
  'std', 'true', 'false', 'nullptr', 'include', 'define', 'class', 'public', 'private',
]);

export function highlightLine(line: string, language: FileLanguage): string {
  if (!line) return '&nbsp;';

  if (language === 'html') {
    const escaped = escapeHtml(line);
    return escaped
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="text-[#DCD2FF]/55 italic">$1</span>')
      .replace(/(&lt;\/?)([\w-]+)/g, '$1<span class="text-[#F6C5E8]">$2</span>')
      .replace(/\s([\w-]+)=(".*?"|'.*?')/g, ' <span class="text-[#FFF0A8]">$1</span>=<span class="text-[#B8DFFF]">$2</span>');
  }

  if (language === 'css') {
    const escaped = escapeHtml(line);
    return escaped
      .replace(/(\/\*.*?\*\/)/g, '<span class="text-[#DCD2FF]/55 italic">$1</span>')
      .replace(/^(\s*[\w.#*>:\-[\](),\s]+)(?=\{)/, '<span class="text-[#FFF0A8]">$1</span>')
      .replace(/([\w-]+)(\s*:)/g, '<span class="text-[#B8DFFF]">$1</span>$2')
      .replace(/(#[0-9a-fA-F]{3,8}|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|s|ms)?\b)/g, '<span class="text-[#F6C5E8]">$1</span>');
  }

  const keywords =
    language === 'python'
      ? PY_KEYWORDS
      : language === 'c' || language === 'cpp'
        ? C_KEYWORDS
        : JS_KEYWORDS;

  // Tokenize safely per line so HTML spans never corrupt code content
  const tokens: string[] = [];
  let i = 0;

  while (i < line.length) {
    // Comments
    if (
      (language === 'python' && line[i] === '#') ||
      (language !== 'python' && line[i] === '/' && line[i + 1] === '/')
    ) {
      tokens.push(`<span class="text-[#DCD2FF]/55 italic">${escapeHtml(line.slice(i))}</span>`);
      break;
    }

    // C/C++ preprocessor directives
    if ((language === 'c' || language === 'cpp') && i === 0 && /^\s*#/.test(line)) {
      tokens.push(`<span class="text-[#F6C5E8]">${escapeHtml(line)}</span>`);
      break;
    }

    // Strings
    if (line[i] === '"' || line[i] === "'" || line[i] === '`') {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push(`<span class="text-[#B8DFFF]">${escapeHtml(line.slice(i, j))}</span>`);
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[a-zA-Z0-9_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[0-9._xXa-fA-F]/.test(line[j])) j++;
      tokens.push(`<span class="text-[#FFF0A8]">${escapeHtml(line.slice(i, j))}</span>`);
      i = j;
      continue;
    }

    // Identifiers / keywords
    if (/[a-zA-Z_$]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[a-zA-Z0-9_$]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (keywords.has(word)) {
        tokens.push(`<span class="text-[#DCD2FF] font-semibold">${escapeHtml(word)}</span>`);
      } else if (line[j] === '(') {
        tokens.push(`<span class="text-[#B8DFFF]">${escapeHtml(word)}</span>`);
      } else {
        tokens.push(escapeHtml(word));
      }
      i = j;
      continue;
    }

    tokens.push(escapeHtml(line[i]));
    i++;
  }

  return tokens.join('');
}

export function formatCodeBasic(code: string, language: FileLanguage): string {
  const normalized = code.replace(/\r\n/g, '\n');
  const rawLines = normalized.split('\n').map((l) => l.replace(/[ \t]+$/g, ''));

  if (language === 'python') {
    // Convert leading tabs to 4 spaces without altering semantic Python indentation
    return rawLines
      .map((line) => line.replace(/^\t+/, (tabs) => '    '.repeat(tabs.length)))
      .join('\n')
      .trimEnd() + '\n';
  }

  if (language === 'html') {
    const voidTags = new Set(['meta', 'link', 'img', 'br', 'hr', 'input', '!doctype']);
    let indent = 0;
    const out: string[] = [];
    for (const raw of rawLines) {
      const trimmed = raw.trim();
      if (!trimmed) {
        out.push('');
        continue;
      }
      if (/^<\//.test(trimmed)) {
        indent = Math.max(0, indent - 1);
      }
      out.push('  '.repeat(indent) + trimmed);
      const openMatch = trimmed.match(/^<([a-zA-Z0-9!-]+)/);
      if (
        openMatch &&
        !trimmed.startsWith('</') &&
        !trimmed.startsWith('<!--') &&
        !trimmed.endsWith('/>') &&
        !voidTags.has(openMatch[1].toLowerCase()) &&
        !trimmed.includes(`</${openMatch[1]}>`)
      ) {
        indent += 1;
      }
    }
    return out.join('\n').trimEnd() + '\n';
  }

  // Brace-based languages: JS, TS, CSS, C, C++
  let indent = 0;
  const out: string[] = [];
  for (const raw of rawLines) {
    const trimmed = raw.trim();
    if (!trimmed) {
      out.push('');
      continue;
    }
    if (/^[}\])]/.test(trimmed)) {
      indent = Math.max(0, indent - 1);
    }
    out.push('  '.repeat(indent) + trimmed);
    const opens = (trimmed.match(/\{/g) || []).length;
    const closes = (trimmed.match(/\}/g) || []).length;
    if (/^[}\])]/.test(trimmed)) {
      indent = Math.max(0, indent + opens - Math.max(0, closes - 1));
    } else {
      indent = Math.max(0, indent + opens - closes);
    }
  }
  return out.join('\n').trimEnd() + '\n';
}
