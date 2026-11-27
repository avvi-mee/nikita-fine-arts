// Generates the 8 placeholder "drawings" shown until real artwork is uploaded.
// Run once: node scripts/make-placeholders.mjs  (writes public/placeholders + src/lib/placeholder-art.json)
import sharp from "sharp";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "public/placeholders";
mkdirSync(OUT, { recursive: true });

let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const lattice = Array.from({ length: 512 }, rand);
const smooth = (t) => t * t * (3 - 2 * t);
const noise1 = (x) => {
  const i = Math.floor(x), f = x - i;
  const a = lattice[((i % 512) + 512) % 512], b = lattice[(((i + 1) % 512) + 512) % 512];
  return a + (b - a) * smooth(f);
};
const noise2 = (x, y) => noise1(x + noise1(y * 1.7) * 9.3);

const graphite = (o = 0.8) => `stroke="#2a2a2c" stroke-opacity="${o.toFixed(2)}" fill="none" stroke-linecap="round"`;
const path = (pts) => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");

function frame(w, h, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/>
  <feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0 0.2  0 0 0 0.06 0"/></filter></defs>
  <rect width="100%" height="100%" fill="#f3f2ef"/>${body}
  <rect width="100%" height="100%" filter="url(#grain)"/></svg>`;
}

const pieces = [
  {
    slug: "quiet-ridge", title: "Quiet Ridge", w: 1600, h: 1200, category: "landscapes",
    medium: "Graphite on paper", size: "40 × 30 cm", price: 18000,
    draw(w, h) {
      let s = "";
      for (let r = 0; r < 34; r++) {
        const base = h * 0.25 + r * 22;
        const pts = [];
        for (let x = 80; x <= w - 80; x += 8) {
          const peak = Math.exp(-((x - w * 0.55) ** 2) / (2 * (w * 0.18) ** 2));
          pts.push([x, base - peak * 260 * (1 - r / 40) - noise2(x / 140, r) * 60]);
        }
        s += `<path d="${path(pts)}" ${graphite(0.25 + r / 60)} stroke-width="1.6"/>`;
      }
      return s;
    },
  },
  {
    slug: "tide-lines", title: "Tide Lines", w: 1280, h: 1600, category: "studies",
    medium: "Ink on paper", size: "32 × 40 cm", price: 15000,
    draw(w, h) {
      let s = "";
      for (let i = 0; i < 260; i++) {
        let x = rand() * w, y = rand() * h;
        const pts = [[x, y]];
        for (let k = 0; k < 90; k++) {
          const a = noise2(x / 380, y / 380) * Math.PI * 4;
          x += Math.cos(a) * 6; y += Math.sin(a) * 6;
          if (x < 70 || x > w - 70 || y < 70 || y > h - 70) break;
          pts.push([x, y]);
        }
        if (pts.length > 8) s += `<path d="${path(pts)}" ${graphite(0.55)} stroke-width="1.3"/>`;
      }
      return s;
    },
  },
  {
    slug: "still-life-with-pears", title: "Still Life with Pears", w: 1400, h: 1400, category: "still-life",
    medium: "Graphite on paper", size: "35 × 35 cm", price: 22000,
    draw(w, h) {
      const forms = [[w * 0.38, h * 0.56, 230], [w * 0.64, h * 0.6, 180], [w * 0.52, h * 0.38, 120]];
      let s = `<line x1="120" y1="${h * 0.76}" x2="${w - 120}" y2="${h * 0.76}" ${graphite(0.6)} stroke-width="2"/>`;
      forms.forEach(([cx, cy, r], n) => {
        s += `<clipPath id="c${n}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#c${n})">`;
        for (let d = -r * 2; d < r * 2; d += 9) {
          // hatching gets denser away from the light (top-left)
          const shade = (d + r) / (3 * r);
          if (rand() < shade) s += `<line x1="${cx + d - r}" y1="${cy - r}" x2="${cx + d + r}" y2="${cy + r}" ${graphite(0.5)} stroke-width="1.4"/>`;
        }
        s += `</g><circle cx="${cx}" cy="${cy}" r="${r}" ${graphite(0.85)} stroke-width="2.2"/>`;
        s += `<ellipse cx="${cx + r * 0.3}" cy="${h * 0.765}" rx="${r * 1.1}" ry="${r * 0.12}" fill="#2a2a2c" fill-opacity="0.08"/>`;
      });
      return s;
    },
  },
  {
    slug: "contour-study", title: "Contour Study", w: 1200, h: 1600, category: "studies",
    medium: "Fineliner on paper", size: "30 × 40 cm", price: 12000,
    draw(w, h) {
      let s = "";
      for (const [cx, cy, rings] of [[w * 0.45, h * 0.4, 26], [w * 0.6, h * 0.72, 16]]) {
        for (let r = 1; r <= rings; r++) {
          const pts = [];
          for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.04) {
            const rad = r * 17 * (1 + 0.35 * (noise2(Math.cos(a) * 1.5 + 5, Math.sin(a) * 1.5 + r * 0.05) - 0.5));
            pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
          }
          s += `<path d="${path(pts)}Z" ${graphite(r % 5 === 0 ? 0.9 : 0.45)} stroke-width="${r % 5 === 0 ? 2 : 1.2}"/>`;
        }
      }
      return s;
    },
  },
  {
    slug: "fern", title: "Fern", w: 1100, h: 1600, category: "botanical",
    medium: "Graphite on paper", size: "28 × 40 cm", price: 16000,
    draw(w, h) {
      let s = "";
      const stem = [];
      for (let t = 0; t <= 1; t += 0.01) stem.push([w * 0.5 + Math.sin(t * 2.4) * 90, h * 0.9 - t * h * 0.78]);
      s += `<path d="${path(stem)}" ${graphite(0.9)} stroke-width="3"/>`;
      for (let i = 4; i < stem.length - 2; i += 3) {
        const [x, y] = stem[i];
        const len = 260 * Math.sin((i / stem.length) * Math.PI) + 20;
        for (const side of [-1, 1]) {
          const pts = [];
          for (let t = 0; t <= 1; t += 0.05) pts.push([x + side * t * len, y - t * len * 0.45 - Math.sin(t * Math.PI) * 18]);
          s += `<path d="${path(pts)}" ${graphite(0.7)} stroke-width="1.6"/>`;
          for (let t = 0.12; t < 0.95; t += 0.1) {
            const px = x + side * t * len, py = y - t * len * 0.45 - Math.sin(t * Math.PI) * 18;
            const l = 30 * (1 - t);
            s += `<path d="M${px} ${py} q${side * l * 0.5} ${-l} ${side * l * 0.2} ${-l * 1.6}" ${graphite(0.5)} stroke-width="1.2"/>`;
          }
        }
      }
      return s;
    },
  },
  {
    slug: "rain-over-the-harbour", title: "Rain over the Harbour", w: 1600, h: 1066, category: "landscapes",
    medium: "Charcoal on paper", size: "45 × 30 cm", price: 24000,
    draw(w, h) {
      let s = "";
      const horizon = h * 0.62;
      for (let x = 70; x < w - 70; x += 5) {
        const top = 90 + noise1(x / 120) * 120;
        s += `<line x1="${x}" y1="${top}" x2="${x - 14}" y2="${horizon - rand() * 30}" ${graphite(0.12 + noise1(x / 60 + 40) * 0.35)} stroke-width="1.4"/>`;
      }
      s += `<line x1="70" y1="${horizon}" x2="${w - 70}" y2="${horizon}" ${graphite(0.9)} stroke-width="2.4"/>`;
      for (let y = horizon + 14; y < h - 80; y += 12) {
        const pts = [];
        for (let x = 70; x < w - 70; x += 10) pts.push([x, y + Math.sin(x / 40 + y) * 2.5]);
        s += `<path d="${path(pts)}" ${graphite(0.3)} stroke-width="1.2"/>`;
      }
      // two masts
      for (const mx of [w * 0.3, w * 0.36]) s += `<line x1="${mx}" y1="${horizon - 200}" x2="${mx}" y2="${horizon + 4}" ${graphite(0.9)} stroke-width="2.2"/>`;
      return s;
    },
  },
  {
    slug: "moon-study", title: "Moon Study", w: 1400, h: 1400, category: "studies",
    medium: "Stippled ink on paper", size: "35 × 35 cm", price: 14000,
    draw(w, h) {
      let s = "";
      const cx = w / 2, cy = h / 2, R = 420;
      for (let i = 0; i < 14000; i++) {
        const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * R;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        const dark = (x - cx + R) / (2 * R) * 0.8 + noise2(x / 90, y / 90) * 0.5;
        if (rand() < dark * 0.75) s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.6" fill="#2a2a2c" fill-opacity="0.75"/>`;
      }
      return s + `<circle cx="${cx}" cy="${cy}" r="${R}" ${graphite(0.35)} stroke-width="1.2"/>`;
    },
  },
  {
    slug: "sparrow-path", title: "Sparrow Path", w: 1280, h: 1600, category: "botanical",
    medium: "Single-line ink drawing", size: "32 × 40 cm", price: 11000,
    draw(w, h) {
      let x = w * 0.2, y = h * 0.8, a = -1.2;
      const pts = [[x, y]];
      for (let i = 0; i < 1500; i++) {
        a += (noise1(i / 25) - 0.5) * 0.5;
        x += Math.cos(a) * 5; y += Math.sin(a) * 5;
        // steer back towards the centre when drifting to the edge
        const toC = Math.atan2(h / 2 - y, w / 2 - x);
        if (Math.hypot(x - w / 2, y - h / 2) > 480) a += (toC - a) * 0.08;
        pts.push([x, y]);
      }
      return `<path d="${path(pts)}" ${graphite(0.85)} stroke-width="1.8" stroke-linejoin="round"/>`;
    },
  },
];

const meta = [];
for (const [i, p] of pieces.entries()) {
  const svg = Buffer.from(frame(p.w, p.h, p.draw(p.w, p.h)));
  const img = sharp(svg, { density: 72 });
  await img.clone().webp({ quality: 80 }).toFile(`${OUT}/${p.slug}.webp`);
  const tiny = await img.clone().resize(16).webp({ quality: 40 }).toBuffer();
  const { dominant } = await img.clone().stats();
  meta.push({
    slug: p.slug, title: p.title, category: p.category, medium: p.medium, size: p.size, price: p.price,
    image_url: `/placeholders/${p.slug}.webp`, image_width: p.w, image_height: p.h,
    blur_placeholder: `data:image/webp;base64,${tiny.toString("base64")}`,
    dominant_color: "#" + [dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, "0")).join(""),
    is_featured: i < 4,
  });
  console.log("made", p.slug);
}
writeFileSync("src/lib/placeholder-art.json", JSON.stringify(meta, null, 2));
