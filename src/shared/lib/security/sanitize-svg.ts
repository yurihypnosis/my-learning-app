// 問題の図解（explanation_data.viz）は DB に入った SVG 文字列を dangerouslySetInnerHTML で描画する。
// 作問は AI エージェントが行うため、外部ページ由来の文章に紛れた指示で SVG にスクリプトが入る恐れがある
// （OWASP LLM05 Improper Output Handling / A03 Injection）。表示の直前に、許可リスト方式で作り直す。
//
// 方針: 「危険なものを消す」ではなく「許可したものだけで組み立て直す」。
//  - 厳密な文法に合うタグだけを読み、タグ名と属性名が許可リストにあるものだけ出力する
//  - 属性値は二重引用符で出し直し、url(#id) 以外の参照・javascript:・data: を持つ値は捨てる
//  - 閉じタグは開いたタグとだけ対応させ、足りない分は最後に閉じる
// 実在の図（supabase/ 配下の seed）が欠けないことは sanitize-svg.test.ts が確かめる。
// 新しい要素・属性を図に使うときは、ここの許可リストに足す。

const ALLOWED_TAGS = new Set([
  "svg", "g", "defs", "title", "desc", "text", "tspan",
  "rect", "circle", "ellipse", "line", "polyline", "polygon", "path",
  "marker", "lineargradient", "radialgradient", "stop",
]);

const ALLOWED_ATTRS = new Set([
  "viewbox", "xmlns", "preserveaspectratio", "id", "transform",
  "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "dx", "dy", "fx", "fy",
  "width", "height", "points", "d",
  "fill", "fill-opacity", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap",
  "stroke-linejoin", "stroke-opacity", "opacity",
  "font-family", "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline",
  "letter-spacing", "text-decoration",
  "marker-start", "marker-mid", "marker-end", "markerwidth", "markerheight", "refx", "refy",
  "orient", "markerunits",
  "offset", "stop-color", "stop-opacity", "gradientunits", "gradienttransform",
]);

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_ATTR_LENGTH = 8000;

// <tag a="v" b='v' c> / </tag> / <tag/> を厳密に読む。この文法に合わない '<' は文字として扱う。
const TAG_RE =
  /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>/y;
const ATTR_RE = /\s+([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/y;

export interface SanitizedSvg {
  html: string;
  /** 捨てた要素・属性（"<script>"、"onload" など）。実在の図で空であることをテストで保証する */
  removed: string[];
}

function escapeText(text: string): string {
  return text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(value: string): string {
  return value.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function isSafeValue(name: string, value: string): boolean {
  if (value.length > MAX_ATTR_LENGTH) return false;
  if (name === "xmlns") return value === SVG_NS;
  if (name === "id") return /^[\w-]+$/.test(value);
  // 参照は同じ図の中（url(#id)）だけ許す
  if (/url\s*\(/i.test(value)) return /^url\(#[\w-]+\)$/.test(value);
  if (/javascript\s*:|data\s*:|vbscript\s*:|expression\s*\(|@import|&#|&colon;|&tab;|&newline;/i.test(value)) {
    return false;
  }
  return true;
}

export function sanitizeSvg(input: string): SanitizedSvg {
  const removed: string[] = [];
  const open: string[] = [];
  let out = "";
  let i = 0;

  while (i < input.length) {
    const lt = input.indexOf("<", i);
    if (lt === -1) {
      out += escapeText(input.slice(i));
      break;
    }
    out += escapeText(input.slice(i, lt));

    // コメント・処理命令・DOCTYPE・CDATA は丸ごと捨てる
    if (input.startsWith("<!--", lt)) {
      const end = input.indexOf("-->", lt + 4);
      removed.push("<!-- -->");
      i = end === -1 ? input.length : end + 3;
      continue;
    }
    if (input.startsWith("<!", lt) || input.startsWith("<?", lt)) {
      const end = input.indexOf(">", lt + 2);
      removed.push("<!...>");
      i = end === -1 ? input.length : end + 1;
      continue;
    }

    TAG_RE.lastIndex = lt;
    const m = TAG_RE.exec(input);
    if (!m) {
      out += "&lt;"; // タグとして読めない '<' は文字
      i = lt + 1;
      continue;
    }
    i = lt + m[0].length;

    const closing = m[1] === "/";
    const rawName = m[2];
    const name = rawName.toLowerCase();

    if (!ALLOWED_TAGS.has(name)) {
      removed.push(`<${name}>`);
      continue;
    }

    if (closing) {
      // 開いた順と合う閉じタグだけ出す
      if (open[open.length - 1] === name) {
        open.pop();
        out += `</${rawName}>`;
      } else {
        removed.push(`</${name}>`);
      }
      continue;
    }

    let attrs = "";
    let pos = 0;
    const body = m[3];
    while (pos < body.length) {
      ATTR_RE.lastIndex = pos;
      const a = ATTR_RE.exec(body);
      if (!a) break;
      pos += a[0].length;
      const attrName = a[1].toLowerCase();
      const value = a[2] ?? a[3];
      if (value === undefined || !ALLOWED_ATTRS.has(attrName) || !isSafeValue(attrName, value)) {
        removed.push(attrName);
        continue;
      }
      attrs += ` ${a[1]}="${escapeAttr(value)}"`;
    }

    if (m[4] === "/") {
      out += `<${rawName}${attrs}/>`;
    } else {
      open.push(name);
      out += `<${rawName}${attrs}>`;
    }
  }

  // 閉じ忘れを閉じて、出力を必ず釣り合った形にする
  while (open.length > 0) out += `</${open.pop()}>`;

  return { html: out, removed };
}
