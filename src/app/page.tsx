import fs from "node:fs";
import path from "node:path";
import { PortfolioShell } from "@/components/PortfolioShell";

function detectHeroAvatar(): string | null {
  const candidates = ["portrait-hero.png", "portrait.png", "portrait.webp"];
  const publicDir = path.join(process.cwd(), "public");
  for (const filename of candidates) {
    if (fs.existsSync(path.join(publicDir, filename))) {
      return `/${filename}`;
    }
  }
  return null;
}

export default function HomePage() {
  const heroAvatarSrc = detectHeroAvatar();
  return <PortfolioShell heroAvatarSrc={heroAvatarSrc} />;
}
