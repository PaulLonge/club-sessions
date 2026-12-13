// Simple generated session posters, so the demo needs no photos.

function esc(t: string) {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function poster(opts: {
  big: string;
  small: string;
  day: string;
  time: string;
  place: string;
  bg: string;
  fg: string;
  ball: string;
}): string {
  const { big, small, day, time, place, bg, fg, ball } = opts;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">
  <rect width="640" height="400" fill="${bg}"/>
  <circle cx="150" cy="250" r="210" fill="${fg}" opacity="0.12"/>
  <circle cx="150" cy="250" r="150" fill="${ball}"/>
  <path d="M30 210 Q150 170 270 210" stroke="${bg}" stroke-width="10" fill="none" opacity="0.55"/>
  <path d="M30 290 Q150 330 270 290" stroke="${bg}" stroke-width="10" fill="none" opacity="0.55"/>
  <path d="M150 100 Q110 250 150 400" stroke="${bg}" stroke-width="10" fill="none" opacity="0.55"/>
  <text x="610" y="92" text-anchor="end" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="64" fill="${fg}">${esc(big)}</text>
  <text x="610" y="134" text-anchor="end" font-family="Arial, sans-serif" font-weight="700" font-size="30" fill="${fg}" opacity="0.9">${esc(small)}</text>
  <rect x="380" y="150" width="230" height="6" fill="${ball}"/>
  <text x="610" y="280" text-anchor="end" font-family="Arial, sans-serif" font-weight="700" font-size="30" fill="${fg}">${esc(day)}</text>
  <text x="610" y="320" text-anchor="end" font-family="Arial, sans-serif" font-weight="900" font-size="36" fill="${fg}">${esc(time)}</text>
  <text x="610" y="360" text-anchor="end" font-family="Arial, sans-serif" font-size="22" fill="${fg}" opacity="0.9">${esc(place)}</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Shrink an uploaded photo so it fits comfortably in browser storage. */
export function shrinkImage(file: File, maxWidth = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Not an image"));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
