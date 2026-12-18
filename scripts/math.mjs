import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import 'mathjax-full/js/input/tex/ams/AmsConfiguration.js';

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document('', {
  InputJax: new TeX({ packages: ['base', 'ams'], maxBuffer: 2048 }),
  OutputJax: new SVG({ fontCache: 'none' }),
});

function parseTransform(tStr, mat) {
  let [a, b, c, d, e, f] = mat;
  if (!tStr) return mat;
  const ops = tStr.match(/[a-z]+\([^)]+\)/gi) ?? [];
  for (const op of ops) {
    const m = op.match(/^([a-z]+)\(([^)]+)\)$/i);
    if (!m) continue;
    const fn = m[1].toLowerCase();
    const nums = m[2].split(/[\s,]+/).filter(Boolean).map(Number);
    let ma = 1, mb = 0, mc = 0, md = 1, me = 0, mf = 0;
    if (fn === 'translate') {
      me = nums[0] ?? 0;
      mf = nums[1] ?? 0;
    } else if (fn === 'scale') {
      ma = nums[0] ?? 1;
      md = nums[1] ?? ma;
    } else if (fn === 'matrix' && nums.length >= 6) {
      [ma, mb, mc, md, me, mf] = nums;
    }
    [a, b, c, d, e, f] = [
      a * ma + c * mb,
      b * ma + d * mb,
      a * mc + c * md,
      b * mc + d * md,
      a * me + c * mf + e,
      b * me + d * mf + f,
    ];
  }
  return [a, b, c, d, e, f];
}

function applyMat(mat, x, y) {
  return [mat[0] * x + mat[2] * y + mat[4], mat[1] * x + mat[3] * y + mat[5]];
}

function leafCenter(el, mat) {
  const kind = adaptor.kind(el);
  if (kind === 'rect') {
    const x = Number(adaptor.getAttribute(el, 'x') ?? 0);
    const y = Number(adaptor.getAttribute(el, 'y') ?? 0);
    const w = Number(adaptor.getAttribute(el, 'width') ?? 0);
    const h = Number(adaptor.getAttribute(el, 'height') ?? 0);
    return applyMat(mat, x + w / 2, y + h / 2);
  }
  return applyMat(mat, 260, 260);
}

function collectGlyphs(el, mat, out) {
  const kind = adaptor.kind(el);
  if (!kind || kind === '#text' || kind === '#comment') return;
  const nextMat = parseTransform(adaptor.getAttribute(el, 'transform'), mat);
  if (kind === 'path' || kind === 'rect' || kind === 'line' || kind === 'polygon') {
    const [cx, cy] = leafCenter(el, nextMat);
    // the leaf's own transform is already folded into `matrix`; leaving it in the markup applied it twice (\text{...} spread apart)
    const rawHtml = adaptor.outerHTML(el).replace(/^(<[a-z]+[^>]*?)\stransform="[^"]*"/i, '$1');
    out.push({
      cx: Math.round(cx),
      cy: Math.round(cy),
      matrix: nextMat.map((n) => Number(n.toFixed(4))),
      html: rawHtml,
    });
    return;
  }
  for (const child of adaptor.childNodes(el)) {
    collectGlyphs(child, nextMat, out);
  }
}

export function mathSvg(tex) {
  const node = doc.convert(tex, { display: true });
  const svg = adaptor.innerHTML(node);
  if (!svg.startsWith('<svg') || svg.includes('data-mjx-error')) {
    throw Error(`Invalid TeX: ${tex}`);
  }
  const view = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  const svgEl = adaptor.firstChild(node);
  const glyphs = [];
  if (svgEl) {
    collectGlyphs(svgEl, [1, 0, 0, 1, 0, 0], glyphs);
  }
  // Preserve natural TeX reading order (left-to-right, numerator then denominator)
  return {
    body: svg.slice(svg.indexOf('>') + 1, -6),
    view,
    glyphs,
  };
}
