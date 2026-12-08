const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const SRC = "C:\\Users\\XENOTIC\\Desktop\\BARBORA.LT";
const PUB = path.join(process.cwd(), "public");

const jobs = [
  // form sayfasi arka planlari
  ["desktop-background.png", "form-assets/bg-desktop.webp"],
  ["mobile-background.png", "form-assets/bg-mobile.webp"],
  // ikonlar + hediye kutusu + logo
  ["gift-box.png", "form-assets/iki-gift-box.webp"],
  ["logo.png", "form-assets/iki-mini-logo.webp"],
  ["person.png", "form-assets/icon-person.webp"],
  ["phone.png", "form-assets/icon-phone.webp"],
  ["security.png", "form-assets/icon-security.webp"],
  // popup arka planlari
  ["popup-destkop.png", "popup-assets/popup-desktop.webp"],
  ["popup-mobile.png", "popup-assets/popup-mobile.webp"],
  // cark sahnesi desktop
  ["wheel-assest/destkop/background.png", "wheel-assets/desktop/background.webp"],
  ["wheel-assest/destkop/wheel.png", "wheel-assets/desktop/wheel.webp"],
  ["wheel-assest/destkop/pointer.png", "wheel-assets/desktop/pointer.webp"],
  ["wheel-assest/destkop/button.png", "wheel-assets/desktop/button.webp"],
  ["wheel-assest/destkop/center-hub.png", "wheel-assets/desktop/center-hub.webp"],
  ["wheel-assest/destkop/rim.png", "wheel-assets/desktop/rim.webp"],
  // cark sahnesi mobile
  ["wheel-assest/mobile/background.png", "wheel-assets/mobile/background.webp"],
  ["wheel-assest/mobile/wheel.png", "wheel-assets/mobile/wheel.webp"],
  ["wheel-assest/mobile/pointer.png", "wheel-assets/mobile/pointer.webp"],
  ["wheel-assest/mobile/button.png", "wheel-assets/mobile/button.webp"],
  ["wheel-assest/mobile/center-hub.png", "wheel-assets/mobile/center-hub.webp"],
  ["wheel-assest/mobile/rim.png", "wheel-assets/mobile/rim.webp"],
];

(async () => {
  for (const [src, dst] of jobs) {
    const input = path.join(SRC, src);
    const output = path.join(PUB, dst);
    if (!fs.existsSync(input)) { console.log("YOK: " + src); continue; }
    fs.mkdirSync(path.dirname(output), { recursive: true });
    await sharp(input).webp({ quality: 82, alphaQuality: 95 }).toFile(output);
    const inKB = Math.round(fs.statSync(input).size / 1024);
    const outKB = Math.round(fs.statSync(output).size / 1024);
    console.log(`${dst}  ${inKB}KB -> ${outKB}KB`);
  }
})();
