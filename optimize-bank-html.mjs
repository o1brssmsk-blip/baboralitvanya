// optimize-bank-html.mjs
// SingleFile banka HTML'lerini hafifletir:
//  1) data:image/*;base64 -> public/.../assets/img/{hash}.webp (magick ile) veya .svg
//  2) data:font/*;base64 -> assets/fonts/{hash}.woff2 (aynı font tüm sayfalarda TEK dosya)
//  3) HTML comment'leri + fazla bosluklar temizlenir
// Kullanim: node optimize-bank-html.mjs [public/lithuanian-banks]

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const ROOT = process.argv[2] || "public/lithuanian-banks";
const MAGICK = "magick";

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith(".html")) files.push(p);
  }
})(ROOT);

const uriRe = /data:((?:image|font|application)\/[\w.+-]+);base64,([A-Za-z0-9+/=\r\n]+)/g;
let totalBefore = 0, totalAfter = 0, extracted = new Set();

for (const file of files) {
  const dir = path.dirname(file);
  let html = fs.readFileSync(file, "utf8");
  const before = html.length;
  totalBefore += before;

  html = html.replace(uriRe, (match, mime, b64) => {
    const raw = Buffer.from(b64.replace(/\s/g, ""), "base64");
    if (raw.length < 512) return match; // minik ikonlar inline kalsin
    const hash = crypto.createHash("sha1").update(raw).digest("hex").slice(0, 16);

    if (mime.startsWith("font/") || mime.includes("font")) {
      const rel = `assets/fonts/${hash}.woff2`;
      const out = path.join(dir, rel);
      if (!fs.existsSync(out)) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, raw);
      }
      extracted.add(out);
      return rel;
    }

    if (mime === "image/svg+xml") {
      const rel = `assets/img/${hash}.svg`;
      const out = path.join(dir, rel);
      if (!fs.existsSync(out)) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, raw);
      }
      extracted.add(out);
      return rel;
    }

    if (mime.startsWith("image/")) {
      const rel = `assets/img/${hash}.webp`;
      const out = path.join(dir, rel);
      if (!fs.existsSync(out)) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        const tmp = out + ".tmp";
        try {
          fs.writeFileSync(tmp, raw);
          execFileSync(MAGICK, [tmp, "-quality", "82", out], { stdio: "pipe" });
          fs.unlinkSync(tmp);
        } catch (e) {
          try { fs.unlinkSync(tmp); } catch {}
          // webp cevrilemezse orijinal binary'yi dosyaya yaz
          const ext = mime.split("/")[1].replace("jpeg", "jpg");
          const relRaw = `assets/img/${hash}.${ext}`;
          const outRaw = path.join(dir, relRaw);
          if (!fs.existsSync(outRaw)) fs.writeFileSync(outRaw, raw);
          extracted.add(outRaw);
          return relRaw;
        }
      }
      extracted.add(out);
      return rel;
    }

    return match;
  });

  // HTML comment temizligi (conditional comment'ler haric)
  html = html.replace(/<!--(?!\[if|<!|>)[\s\S]*?-->/g, "");
  // Satir sonu fazla bosluklari kirp
  html = html.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n");

  fs.writeFileSync(file, html);
  const after = html.length;
  totalAfter += after;
  const name = path.relative(ROOT, file);
  console.log(
    `${name}: ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB  (-${(((before - after) / before) * 100).toFixed(0)}%)`
  );
}

let assetsKb = 0;
for (const f of extracted) assetsKb += fs.statSync(f).size;

console.log("\n=== OZET ===");
console.log(`HTML toplam: ${(totalBefore / 1024 / 1024).toFixed(1)}MB -> ${(totalAfter / 1024 / 1024).toFixed(1)}MB`);
console.log(`Cikarilan asset'ler (tek sefer indirilir, cache'lenir): ${extracted.size} dosya, ${(assetsKb / 1024 / 1024).toFixed(1)}MB`);
