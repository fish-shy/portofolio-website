/*
 * Screens for the 3D phone, drawn with the 2D canvas API onto a 480 x 1000 canvas.
 * Each function paints one full frame; t is seconds since the scene started.
 */

const W = 480;
const H = 1000;
const font = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
const mono = "ui-monospace, Menlo, Consolas, monospace";

function statusBar(ctx: CanvasRenderingContext2D, dark: boolean) {
  ctx.fillStyle = dark ? "#ffffff" : "#1d1d1f";
  ctx.font = `600 26px ${font}`;
  ctx.fillText("9:41", 40, 64);
  ctx.fillRect(W - 92, 46, 44, 20);
}

function header(ctx: CanvasRenderingContext2D, title: string, sub: string, dark = false) {
  ctx.fillStyle = dark ? "#ffffff" : "#1d1d1f";
  ctx.font = `700 40px ${font}`;
  ctx.fillText(title, 32, 150);
  ctx.fillStyle = dark ? "#9aa4b2" : "#6e6e73";
  ctx.font = `24px ${font}`;
  ctx.fillText(sub, 32, 186);
}

const projects = [
  { name: "CreativeChain", tag: "Web3 marketplace", color: "#24d1ff", bg: "#050812" },
  { name: "Village Budget", tag: "Next.js · Prisma", color: "#2f7d4f", bg: "#f3efe4" },
  { name: "CLINICALgo", tag: "Clinic system", color: "#0a7fa3", bg: "#e6f3f8" },
  { name: "SmartCal", tag: "Computer vision", color: "#ff8a3d", bg: "#1c1209" },
  { name: "E-learning app", tag: "Flutter", color: "#0066cc", bg: "#eef4ff" },
];

/** An app listing Hafiz's projects; the list drifts slowly as if being scrolled. */
export function drawApp(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = "#f5f5f7";
  ctx.fillRect(0, 0, W, H);
  statusBar(ctx, false);
  header(ctx, "My work", "7 projects · web, mobile, data");
  const offset = (Math.sin(t * 0.5) * 0.5 + 0.5) * 120;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 210, W, H - 330);
  ctx.clip();
  projects.forEach((p, i) => {
    const y = 226 + i * 150 - offset;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(24, y, W - 48, 132, 28);
    ctx.fill();
    ctx.fillStyle = p.bg;
    ctx.beginPath();
    ctx.roundRect(44, y + 20, 92, 92, 20);
    ctx.fill();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(90, y + 66, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1d1d1f";
    ctx.font = `600 28px ${font}`;
    ctx.fillText(p.name, 158, y + 60);
    ctx.fillStyle = "#6e6e73";
    ctx.font = `22px ${font}`;
    ctx.fillText(p.tag, 158, y + 94);
  });
  ctx.restore();
  tabBar(ctx, 0);
}

function tabBar(ctx: CanvasRenderingContext2D, active: number) {
  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.fillRect(0, H - 120, W, 120);
  ["Work", "Stack", "Contact"].forEach((label, i) => {
    const x = 80 + i * 160;
    ctx.fillStyle = i === active ? "#0066cc" : "#8e8e93";
    ctx.beginPath();
    ctx.arc(x, H - 80, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `20px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(label, x, H - 40);
    ctx.textAlign = "left";
  });
}

/** Step 1: the data model, as linked tables. */
export function drawSchema(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = "#0f1115";
  ctx.fillRect(0, 0, W, H);
  statusBar(ctx, true);
  header(ctx, "schema.prisma", "Data model", true);
  const tables = [
    { x: 32, y: 240, name: "User", rows: ["id  Int  @id", "name  String", "email  String"] },
    { x: 32, y: 520, name: "Project", rows: ["id  Int  @id", "title  String", "ownerId  Int", "shipped  Boolean"] },
  ];
  tables.forEach((tb, i) => {
    const h = 74 + tb.rows.length * 46;
    ctx.fillStyle = "#1b1e25";
    ctx.beginPath();
    ctx.roundRect(tb.x, tb.y, W - 64, h, 22);
    ctx.fill();
    ctx.fillStyle = i ? "#d0a8ff" : "#6bdfff";
    ctx.font = `700 28px ${mono}`;
    ctx.fillText(tb.name, tb.x + 24, tb.y + 46);
    tb.rows.forEach((r, j) => {
      ctx.fillStyle = "#c9d1d9";
      ctx.font = `22px ${mono}`;
      ctx.fillText(r, tb.x + 24, tb.y + 96 + j * 46);
    });
  });
  // The relation line pulses between the two tables.
  const pulse = (Math.sin(t * 3) + 1) / 2;
  ctx.strokeStyle = `rgba(107,223,255,${0.4 + pulse * 0.6})`;
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(W - 70, 420);
  ctx.lineTo(W - 70, 520);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#6bdfff";
  ctx.font = `20px ${mono}`;
  ctx.fillText("1 → many", W - 180, 480);
}

/** Step 2: an API call and its JSON answer, with a live response time. */
export function drawApi(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = "#0f1115";
  ctx.fillRect(0, 0, W, H);
  statusBar(ctx, true);
  header(ctx, "GET /api/projects", "REST endpoint", true);
  ctx.fillStyle = "#28c840";
  ctx.beginPath();
  ctx.roundRect(32, 220, 150, 48, 24);
  ctx.fill();
  ctx.fillStyle = "#0f1115";
  ctx.font = `700 24px ${mono}`;
  ctx.fillText("200 OK", 56, 252);
  ctx.fillStyle = "#9aa4b2";
  ctx.font = `22px ${mono}`;
  ctx.fillText("application/json", 200, 252);
  const lines: [string, string][] = [
    ["[", "#c9d1d9"],
    ['  {', "#c9d1d9"],
    ['    "id": 1,', "#d9c97c"],
    ['    "title": "CreativeChain",', "#fc6a5d"],
    ['    "stack": ["Solana"],', "#fc6a5d"],
    ['    "shipped": true', "#ff7ab2"],
    ["  },", "#c9d1d9"],
    ["  {", "#c9d1d9"],
    ['    "id": 2,', "#d9c97c"],
    ['    "title": "SmartCal",', "#fc6a5d"],
    ['    "shipped": true', "#ff7ab2"],
    ["  }", "#c9d1d9"],
    ["]", "#c9d1d9"],
  ];
  const shown = Math.floor((t * 6) % (lines.length + 8));
  lines.slice(0, Math.min(shown, lines.length)).forEach(([l, c], i) => {
    ctx.fillStyle = c;
    ctx.font = `24px ${mono}`;
    ctx.fillText(l, 32, 330 + i * 40);
  });
}

/** The client chat shown on the Contact phone. step counts how many messages are in. */
export function drawChat(ctx: CanvasRenderingContext2D, step: number) {
  const bubbles: { me: boolean; text: string[] }[] = [
    { me: false, text: ["Hi Hafiz! We need a web", "app and a mobile app."] },
    { me: true, text: ["Sounds great. What's", "the timeline?"] },
    { me: false, text: ["Launch in 8 weeks.", "Can you build both?"] },
    { me: true, text: ["Yes. Schema to screen.", "Let's talk this week."] },
  ];
  const shown = Math.min(step, bubbles.length);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#f5f7fb");
  g.addColorStop(1, "#e9eef7");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  statusBar(ctx, false);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 96, W, 96);
  ctx.fillStyle = "#0066cc";
  ctx.beginPath();
  ctx.arc(70, 144, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = `700 26px ${font}`;
  ctx.fillText("h", 61, 153);
  ctx.fillStyle = "#1d1d1f";
  ctx.font = `600 26px ${font}`;
  ctx.fillText("Hafiz", 112, 140);
  ctx.fillStyle = "#28a745";
  ctx.font = `20px ${font}`;
  ctx.fillText("● online", 112, 168);
  let y = 240;
  bubbles.slice(0, shown).forEach((b) => {
    const h = 40 + b.text.length * 34;
    const w = 330;
    const x = b.me ? W - w - 28 : 28;
    ctx.fillStyle = b.me ? "#0066cc" : "#ffffff";
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 26);
    ctx.fill();
    ctx.fillStyle = b.me ? "#ffffff" : "#1d1d1f";
    ctx.font = `26px ${font}`;
    b.text.forEach((line, i) => ctx.fillText(line, x + 24, y + 44 + i * 34));
    y += h + 22;
  });
  if (shown < bubbles.length) {
    const me = bubbles[shown].me;
    const x = me ? W - 120 : 28;
    ctx.fillStyle = me ? "#0066cc" : "#ffffff";
    ctx.beginPath();
    ctx.roundRect(x, y, 92, 56, 28);
    ctx.fill();
    ctx.fillStyle = me ? "#ffffff" : "#8e8e93";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + 26 + i * 20, y + 28, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, H - 110, W, 110);
  ctx.strokeStyle = "#d2d2d7";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(28, H - 88, W - 56, 60, 30);
  ctx.stroke();
  ctx.fillStyle = "#8e8e93";
  ctx.font = `24px ${font}`;
  ctx.fillText("Message", 56, H - 49);
}

export const PHONE_W = W;
export const PHONE_H = H;
