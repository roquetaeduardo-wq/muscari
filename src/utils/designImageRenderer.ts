import { DesignVisualSpec } from "./atelier";

function drawPetal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  angleRad: number,
  color: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.beginPath();
  ctx.ellipse(0, -ry * 0.58, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawBloom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string
) {
  for (let i = 0; i < 6; i++) {
    drawPetal(ctx, x, y, radius * 0.44, radius * 0.66, (i * Math.PI) / 3, color);
  }
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x - radius * 0.08, y - radius * 0.08, radius * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fill();
}

export function renderDesignPreviewDataUrl(spec: DesignVisualSpec): string {
  const width = 800;
  const height = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // Background paper
  ctx.fillStyle = "#f7f4ef";
  ctx.fillRect(0, 0, width, height);

  // Outer architectural double hairline frame
  ctx.strokeStyle = "#ddd6ca";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  ctx.strokeStyle = "#141312";
  ctx.lineWidth = 1;
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Header masthead
  ctx.fillStyle = "#625c54";
  ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("MUSCARI DECOR  ·  MUSCARIDECOR.COM", 70, 84, 380);

  ctx.textAlign = "right";
  ctx.fillText("PROPUESTA DE DISEÑO", width - 70, 84, 260);

  ctx.beginPath();
  ctx.moveTo(70, 102);
  ctx.lineTo(width - 70, 102);
  ctx.strokeStyle = "#141312";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Studio halo behind arrangement
  const centerX = width / 2;
  const centerY = 390;
  ctx.beginPath();
  ctx.arc(centerX, centerY, 210, 0, Math.PI * 2);
  ctx.fillStyle = "#ede6de";
  ctx.fill();

  // Table horizon line
  ctx.beginPath();
  ctx.moveTo(140, 610);
  ctx.lineTo(width - 140, 610);
  ctx.strokeStyle = "#141312";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Soft ground shadow
  ctx.beginPath();
  ctx.ellipse(centerX, 612, 130, 12, 0, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(0,0,0,0.10)";
  ctx.fill();

  // Arrangement coordinate scaling
  const scale = 1.9;
  const originX = centerX - 100 * scale;
  const originY = 175;
  const top = spec.tall ? 150 : 165;
  const pts: [number, number][] = spec.tall
    ? [
        [100, 40],
        [72, 62],
        [128, 62],
        [90, 88],
        [114, 92],
        [60, 98],
        [140, 100],
        [100, 112],
      ]
    : [
        [100, 92],
        [70, 104],
        [130, 104],
        [86, 78],
        [116, 80],
        [52, 122],
        [148, 122],
        [100, 124],
      ];

  const toCanvas = (x: number, y: number): [number, number] => [
    originX + x * scale,
    originY + y * scale,
  ];

  // Stems
  pts.forEach(([px, py]) => {
    const [sx, sy] = toCanvas(100, top + 4);
    const [cx, cy] = toCanvas((px + 100) / 2, (py + top) / 2 + 10);
    const [ex, ey] = toCanvas(px, py);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.strokeStyle = spec.veiled ? "#8d8a84" : "#4f7a55";
    ctx.lineWidth = 4.2;
    ctx.stroke();
  });

  // Foliage leaves
  pts.slice(0, 6).forEach(([px, py], i) => {
    const [lx, ly] = toCanvas((px + 100) / 2 + (px < 100 ? -8 : 8), (py + top) / 2 + 12);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(((px < 100 ? -35 : 35) * Math.PI) / 180);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * scale, 16 * scale, 0, 0, Math.PI * 2);
    ctx.fillStyle = spec.veiled ? "#a39e96" : i % 2 ? "#4f7a55" : "#6f9a6b";
    ctx.fill();
    ctx.restore();
  });

  // Blooms
  const pal = spec.palette.length > 0 ? spec.palette : ["#f28aa8", "#ffffff", "#f7c6a3"];
  pts.forEach(([px, py], i) => {
    const [bx, by] = toCanvas(px, py);
    const radius = (i === 0 ? 20 : 15 + (i % 3) * 2) * scale;
    drawBloom(ctx, bx, by, radius, pal[i % pal.length]);
  });

  // Vase
  const [vxLeft, vyTop] = toCanvas(spec.tall ? 80 : 58, top);
  const [vxRight] = toCanvas(spec.tall ? 120 : 142, top);
  ctx.fillStyle = spec.vaseColor;
  if (spec.tall) {
    ctx.beginPath();
    ctx.moveTo(vxLeft, vyTop);
    ctx.lineTo(vxRight, vyTop);
    ctx.lineTo(vxRight - 4 * scale, vyTop + 70 * scale);
    ctx.quadraticCurveTo(centerX, vyTop + 78 * scale, vxLeft + 4 * scale, vyTop + 70 * scale);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(vxLeft, vyTop);
    ctx.lineTo(vxRight, vyTop);
    ctx.quadraticCurveTo(vxRight - 4 * scale, vyTop + 52 * scale, centerX, vyTop + 56 * scale);
    ctx.quadraticCurveTo(vxLeft + 4 * scale, vyTop + 52 * scale, vxLeft, vyTop);
    ctx.closePath();
    ctx.fill();
  }

  // Vase subtle light sheen
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.fillRect(vxLeft + 6 * scale, vyTop + 4 * scale, 7 * scale, 34 * scale);

  if (spec.veiled) {
    ctx.fillStyle = "rgba(122, 30, 46, 0.85)";
    ctx.font = 'italic 400 132px "Bodoni Moda", Georgia, serif';
    ctx.textAlign = "center";
    ctx.fillText("?", centerX, centerY + 35);
  }

  const clipText = (txt: string, maxLen: number) =>
    txt.length > maxLen ? `${txt.slice(0, maxLen - 1).trimEnd()}…` : txt;

  // Editorial footer captions
  ctx.textAlign = "center";
  ctx.fillStyle = "#7a1e2e";
  ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(clipText(spec.subtitle.toUpperCase(), 54), centerX, 668, 620);

  ctx.fillStyle = "#141312";
  ctx.font = 'italic 400 42px "Bodoni Moda", Georgia, serif';
  ctx.fillText(clipText(spec.title, 34), centerX, 720, 620);

  // Palette swatches row
  const swatchSize = 22;
  const gap = 12;
  const totalSwatchW = pal.length * swatchSize + (pal.length - 1) * gap;
  let sx = centerX - totalSwatchW / 2;
  pal.forEach((col) => {
    ctx.fillStyle = col;
    ctx.fillRect(sx, 748, swatchSize, swatchSize);
    ctx.strokeStyle = "rgba(0,0,0,0.18)";
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, 748, swatchSize, swatchSize);
    sx += swatchSize + gap;
  });

  // Details lines
  ctx.fillStyle = "#625c54";
  ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
  spec.details.forEach((line, idx) => {
    ctx.fillText(clipText(line, 56), centerX, 810 + idx * 28, 620);
  });

  // Price line
  ctx.fillStyle = "#141312";
  ctx.font = 'italic 400 28px "Bodoni Moda", Georgia, serif';
  ctx.fillText(clipText(spec.priceLabel, 44), centerX, 922, 620);

  return canvas.toDataURL("image/png");
}
