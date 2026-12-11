// Liquid glass (like Apple's / Figma's Glass effect): the background bends at the rim of each
// shape (refraction), splits slightly into colours at the edge (dispersion) and gets frosted.
// It uses an SVG displacement filter as backdrop-filter, which only Chromium browsers support.
// Safari / Firefox keep the plain frosted glass from demo.css, so nothing breaks there.

const NS = 'http://www.w3.org/2000/svg';
const isChromium = !!window.chrome && /Chrome|Chromium|Edg\//.test(navigator.userAgent) && !/Firefox/.test(navigator.userAgent);
export const GLASS_ON = isChromium && CSS.supports('backdrop-filter', 'url(#a)');

// Per kind, from Maria's Figma Glass settings (depth = rim width, refraction, frost, dispersion)
const KINDS = {
  button: { depth: 10, refraction: 1, frost: 6, dispersion: 1, sat: 1.5 },
  pill: { depth: 9, refraction: 0.8, frost: 5, dispersion: 0.5, sat: 1.4 },
  bar: { depth: 16, refraction: 0.8, frost: 7, dispersion: 0.5, sat: 1.45 },
  card: { depth: 14, refraction: 0.8, frost: 9, dispersion: 0.5, sat: 1.5 },
};

let defs, n = 0;
const cache = new Map();

function ensureDefs() {
  if (defs) return defs;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  defs = document.createElementNS(NS, 'defs');
  svg.appendChild(defs);
  document.body.appendChild(svg);
  return defs;
}

// Displacement map: inside a band along the rounded edge, pixels point inwards (red = x, green = y)
function makeMap(w, h, r, depth) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const hw = w / 2, hh = h / 2;
  const band = Math.max(2, Math.min(depth, hh, hw));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - hw, py = y + 0.5 - hh;
      const qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
      const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      const sdf = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r; // < 0 inside
      const inside = -sdf;
      let nx = 0, ny = 0, m = 0;
      if (inside < band) {
        if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy) || 1; nx = qx / l; ny = qy / l; }
        else if (qx > qy) nx = 1; else ny = 1;
        nx *= Math.sign(px) || 1; ny *= Math.sign(py) || 1;
        const t = 1 - Math.max(0, inside) / band;
        m = t * t * (3 - 2 * t); // smooth falloff towards the centre
      }
      const i = (y * w + x) * 4;
      // sample from further inside → the rim magnifies and bends what is behind it
      d[i] = 128 - nx * m * 127;
      d[i + 1] = 128 - ny * m * 127;
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

function filterFor(w, h, r, kind) {
  const k = KINDS[kind] || KINDS.pill;
  const key = `${w}x${h}x${r}x${kind}`;
  if (cache.has(key)) return cache.get(key);
  const id = `nf-lg-${++n}`;
  const scale = Math.min(k.depth, h / 2) * 1.6 * k.refraction;
  const disp = k.dispersion * 0.12;
  const f = document.createElementNS(NS, 'filter');
  f.id = id;
  f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', w); f.setAttribute('height', h);
  f.setAttribute('filterUnits', 'userSpaceOnUse');
  f.setAttribute('color-interpolation-filters', 'sRGB');
  const ch = (c, s) => `
    <feDisplacementMap in="frost" in2="map" scale="${s.toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="d${c}"/>
    <feColorMatrix in="d${c}" type="matrix" values="${c === 'r' ? '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' : c === 'g' ? '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' : '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'}" result="c${c}"/>`;
  f.innerHTML = `
    <feGaussianBlur in="SourceGraphic" stdDeviation="${k.frost}" edgeMode="duplicate" result="blur"/>
    <feColorMatrix in="blur" type="saturate" values="${k.sat}" result="frost"/>
    <feImage href="${makeMap(w, h, r, k.depth)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
    ${ch('r', scale * (1 + disp))}${ch('g', scale)}${ch('b', scale * (1 - disp))}
    <feBlend in="cr" in2="cg" mode="screen" result="rg"/>
    <feBlend in="rg" in2="cb" mode="screen"/>`;
  ensureDefs().appendChild(f);
  const url = `url(#${id})`;
  cache.set(key, url);
  return url;
}

function paint(el) {
  const kind = el.dataset.glass;
  const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
  if (w < 4 || h < 4) return;
  const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
  const f = filterFor(w, h, Math.round(r), kind);
  el.style.backdropFilter = f;
  el.style.webkitBackdropFilter = f;
}

const ro = GLASS_ON ? new ResizeObserver((entries) => entries.forEach((e) => paint(e.target))) : null;
const SEL = {
  '.nf-ch-avatar': 'button',
  '.nf-pill': 'pill',
  '.nf-ch-input': 'bar',
  '.nf-card, .nf-photo, .nf-tile': 'card',
};

function scan(root) {
  for (const [sel, kind] of Object.entries(SEL)) {
    root.querySelectorAll(sel).forEach((el) => {
      if (el.dataset.glass) return;
      el.dataset.glass = kind;
      ro.observe(el);
    });
  }
}

export function initGlass(root) {
  document.documentElement.classList.toggle('lg-on', GLASS_ON);
  if (!GLASS_ON) return;
  scan(root);
  new MutationObserver(() => scan(root)).observe(root, { childList: true, subtree: true });
}
