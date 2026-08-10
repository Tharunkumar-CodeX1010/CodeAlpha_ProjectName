import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const coversDir = path.join(__dirname, "../public/covers");
const avatarsDir = path.join(__dirname, "../public/avatars");

const covers = [
  { key: "midnight-drive", bg: "#1a1a2e", fg: "#e9c46a", accent: "#4a4a7a" },
  { key: "sunset-loops", bg: "#f4a261", fg: "#264653", accent: "#e76f51" },
  { key: "neon-alley", bg: "#2a0a4a", fg: "#00f5d4", accent: "#f72585" },
  { key: "crimson-skies", bg: "#9b2226", fg: "#e9c46a", accent: "#370617" },
  { key: "palm-court", bg: "#0b3d2e", fg: "#f4a261", accent: "#d4a373" },
  { key: "monsoon-rain", bg: "#1d3557", fg: "#a8dadc", accent: "#457b9d" },
  { key: "concrete-poetry", bg: "#3a3a3a", fg: "#ffd166", accent: "#8d99ae" },
  { key: "paper-planes", bg: "#fefae0", fg: "#bc6c25", accent: "#606c38" },
];

function coverSvg({ bg, fg, accent }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
  <rect width="400" height="400" fill="${bg}"/>
  <circle cx="200" cy="190" r="120" fill="none" stroke="${fg}" stroke-width="3" opacity="0.85"/>
  <circle cx="200" cy="190" r="82" fill="none" stroke="${fg}" stroke-width="2" opacity="0.6"/>
  <circle cx="200" cy="190" r="46" fill="${accent}" opacity="0.9"/>
  <rect x="30" y="320" width="340" height="3" fill="${fg}" opacity="0.7"/>
</svg>`;
}

const avatarPalettes = [
  { bg: "#e76f51", fg: "#fefae0" },
  { bg: "#2a9d8f", fg: "#ffffff" },
  { bg: "#e9c46a", fg: "#1a1a2e" },
  { bg: "#457b9d", fg: "#ffffff" },
  { bg: "#9b2226", fg: "#fefae0" },
  { bg: "#6d597a", fg: "#ffffff" },
];

function avatarSvg({ bg, fg }, letter) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <rect width="200" height="200" fill="${bg}"/>
  <text x="100" y="128" font-family="Georgia, serif" font-size="88" font-weight="bold"
        fill="${fg}" text-anchor="middle" dominant-baseline="middle">${letter}</text>
</svg>`;
}

export function generateAllAssets({ force = false } = {}) {
  for (const dir of [coversDir, avatarsDir]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }

  for (const c of covers) {
    const filePath = path.join(coversDir, `${c.key}.svg`);
    if (!force && fs.existsSync(filePath)) continue;
    fs.writeFileSync(filePath, coverSvg(c));
  }

  const letters = ["A", "M", "P", "R", "K", "S", "L", "J", "N", "T"];
  for (let i = 0; i < 10; i++) {
    const filePath = path.join(avatarsDir, `avatar-${i}.svg`);
    if (!force && fs.existsSync(filePath)) continue;
    const palette = avatarPalettes[i % avatarPalettes.length];
    fs.writeFileSync(filePath, avatarSvg(palette, letters[i]));
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generateAllAssets({ force: true });
  console.log("Generated covers + avatars");
}
