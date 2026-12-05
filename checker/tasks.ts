/**
 * Kabocha tasks: the board from github.com/Birdbrain-wtf/kabocha-tasks, plus the checks Birdbrain's
 * box runs against each operator. Read-only: no keys, no tokens, nothing written but the check log.
 *
 *   GET /networks/kabocha/tasks          the page
 *   GET /networks/kabocha/tasks/og.png   sharing card
 *   GET /api/kabocha-tasks               the board, offers and check records as JSON (CORS open)
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { connect } from "node:net";

const REPO = process.env.TASKS_REPO || "Birdbrain-wtf/kabocha-tasks";
const STATE = process.env.STATE_DIRECTORY || "/var/lib/kabocha-tasks";
const LOG = `${STATE}/checks.jsonl`;
const GENESIS = "0xfeb426ca713f0f46c96465b8f039890370cf6bfd687c9076ea2843f58a6ae8a7";
const OURS = "wss://kabocha-rpc.birdbrain.wtf";
const EVERY = 10 * 60_000;
const HERE = import.meta.dir;

type Check = { t: string; who: string; kind: "p2p" | "rpc"; target: string; ok: boolean; head?: number; why?: string };

let board: any = null, boardAt = 0, boardErr: string | null = null;
let offers: any[] = [], jobIssues: any[] = [], issuesAt = 0, issuesErr: string | null = null;

async function getJSON(url: string) {
  const r = await fetch(url, { headers: { Accept: "application/vnd.github+json", "User-Agent": "birdbrain-kabocha-tasks" }, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  return r.json();
}

async function refreshBoard() {
  if (board && Date.now() - boardAt < 5 * 60_000) return;
  try {
    board = await getJSON(`https://raw.githubusercontent.com/${REPO}/main/board.json?t=${Date.now()}`);
    boardAt = Date.now(); boardErr = null;
  } catch (e) { boardErr = String((e as Error).message); }
}

async function refreshIssues() {
  if (issuesAt && Date.now() - issuesAt < 5 * 60_000) return;
  try {
    const all: any[] = await getJSON(`https://api.github.com/repos/${REPO}/issues?state=all&per_page=100`);
    const slim = (i: any) => ({
      number: i.number, title: i.title, state: i.state, url: i.html_url, by: i.user?.login ?? null,
      opened: i.created_at, updated: i.updated_at, comments: i.comments,
      labels: (i.labels || []).map((l: any) => l.name),
      job: jobOf(i),
    });
    const real = all.filter((i) => !i.pull_request);
    offers = real.filter((i) => (i.labels || []).some((l: any) => l.name === "offer")).map(slim);
    jobIssues = real.filter((i) => (i.labels || []).some((l: any) => l.name === "job" || l.name === "task")).map(slim);
    issuesAt = Date.now(); issuesErr = null;
  } catch (e) { issuesErr = String((e as Error).message); }
}

function jobOf(i: any): string | null {
  const body = String(i.body || "");
  const m = body.match(/### Which job\s+([^\n]+)/);
  const s = (m?.[1] || i.title || "").toLowerCase();
  if (s.includes("review the spec")) return "review";
  if (s.includes("early blocks")) return "history";
  if (s.includes("missing checks")) return "checks";
  if (s.includes("test network")) return "testnet";
  if (s.includes("collator")) return "collator";
  if (s.includes("rpc")) return "rpc";
  if (s.includes("archive")) return "archive";
  if (s.includes("plain node") || s.includes("rung 1")) return "node";
  return null;
}

function tcp(target: string): Promise<{ ok: boolean; why?: string }> {
  const [host, port] = [target.slice(0, target.lastIndexOf(":")), Number(target.slice(target.lastIndexOf(":") + 1))];
  return new Promise((res) => {
    const s = connect({ host, port, timeout: 8000 });
    const done = (r: { ok: boolean; why?: string }) => { s.destroy(); res(r); };
    s.once("connect", () => done({ ok: true }));
    s.once("timeout", () => done({ ok: false, why: "timeout" }));
    s.once("error", (e) => done({ ok: false, why: (e as any).code || "error" }));
  });
}

function rpc(url: string): Promise<{ ok: boolean; head?: number; genesis?: string; why?: string }> {
  return new Promise((res) => {
    let ws: WebSocket;
    const out: any = {};
    const timer = setTimeout(() => { try { ws.close(); } catch {} res({ ok: false, why: "timeout" }); }, 15_000);
    try { ws = new WebSocket(url); } catch (e) { clearTimeout(timer); return res({ ok: false, why: "bad address" }); }
    ws.onopen = () => {
      ws.send(JSON.stringify({ id: 1, jsonrpc: "2.0", method: "chain_getBlockHash", params: [0] }));
      ws.send(JSON.stringify({ id: 2, jsonrpc: "2.0", method: "chain_getHeader", params: [] }));
    };
    ws.onmessage = (m) => {
      const d = JSON.parse(String(m.data));
      if (d.id === 1) out.genesis = d.result;
      if (d.id === 2) out.head = d.result ? parseInt(d.result.number, 16) : undefined;
      if ("genesis" in out && "head" in out) { clearTimeout(timer); ws.close(); res({ ok: true, ...out }); }
    };
    ws.onerror = () => { clearTimeout(timer); res({ ok: false, why: "connection failed" }); };
  });
}

async function runChecks() {
  await refreshBoard();
  if (!board) return;
  mkdirSync(STATE, { recursive: true });
  const t = new Date().toISOString();
  const ours = await rpc(OURS);
  const rows: Check[] = [];
  for (const op of board.operators || []) {
    const c = op.check || {};
    if (c.p2p) { const r = await tcp(c.p2p); rows.push({ t, who: op.who, kind: "p2p", target: c.p2p, ok: r.ok, why: r.why }); }
    if (c.rpc) {
      const r = await rpc(c.rpc);
      let ok = r.ok, why = r.why;
      if (ok && r.genesis !== GENESIS) { ok = false; why = "not Kabocha's genesis"; }
      if (ok && ours.ok && ours.head !== undefined && r.head !== undefined && ours.head - r.head > 10) { ok = false; why = `${ours.head - r.head} blocks behind`; }
      rows.push({ t, who: op.who, kind: "rpc", target: c.rpc, ok, head: r.head, why });
    }
  }
  for (const r of rows) appendFileSync(LOG, JSON.stringify(r) + "\n");
}

function records() {
  if (!existsSync(LOG)) return {};
  const since = Date.now() - 30 * 86400_000;
  const by: Record<string, { kind: string; target: string; checks: number; passed: number; first: string; last: string; lastOk: boolean; why?: string }> = {};
  for (const line of readFileSync(LOG, "utf8").split("\n")) {
    if (!line) continue;
    const c: Check = JSON.parse(line);
    if (Date.parse(c.t) < since) continue;
    const k = `${c.who}|${c.kind}`;
    const r = (by[k] ||= { kind: c.kind, target: c.target, checks: 0, passed: 0, first: c.t, last: c.t, lastOk: c.ok });
    r.checks++; if (c.ok) r.passed++;
    r.last = c.t; r.lastOk = c.ok; r.why = c.ok ? undefined : c.why;
  }
  return by;
}

/**
 * One-off work, as proposed: a reward that opens at a floor and rises in equal weekly steps to a
 * ceiling, then stops the moment someone takes the work. Nothing is worked out until the board
 * carries a start date and both figures, which it will not until holders vote a budget.
 */
export function rewardNow(reward: any, rule: any, now = Date.now()): number | null {
  if (!reward || reward.floor == null || reward.ceiling == null) return null;
  if (reward.taken?.amount != null) return reward.taken.amount;
  const opens = Date.parse(reward.opens || rule?.opens || "");
  if (!Number.isFinite(opens) || now < opens) return null;
  const weeks = rule?.weeks || 8;
  const steps = Math.min(weeks, Math.floor((now - opens) / (7 * 86_400_000)));
  return Math.round(reward.floor + ((reward.ceiling - reward.floor) * steps) / weeks);
}

export async function payload() {
  await Promise.all([refreshBoard(), refreshIssues()]);
  const rec = records();
  const operators = (board?.operators || []).map((op: any) => ({
    ...op,
    record: Object.entries(rec).filter(([k]) => k.startsWith(`${op.who}|`)).map(([, v]) => v),
  }));
  return {
    repo: `https://github.com/${REPO}`,
    read: new Date().toISOString(),
    board: board ? {
      ...board, operators,
      tasks: (board.tasks || []).map((t: any) => (t.reward ? { ...t, reward: { ...t.reward, now: rewardNow(t.reward, board.pay?.one_off) } } : t)),
    } : null,
    offers, jobIssues,
    errors: { board: boardErr, issues: issuesErr },
    checks: { every_minutes: EVERY / 60_000, window_days: 30, note: "p2p: the operator's p2p port answers. rpc: genesis is Kabocha's and head within ten blocks of Birdbrain's endpoint." },
  };
}

export function isTasksPath(p: string) {
  return p === "/networks/kabocha/tasks" || p === "/networks/kabocha/tasks/og.png" || p === "/api/kabocha-tasks";
}

export async function handleTasks(req: Request, url: URL): Promise<Response> {
  if (url.pathname === "/networks/kabocha/tasks") return new Response(Bun.file(`${HERE}/page.html`), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
  if (url.pathname.endsWith("/og.png")) return new Response(Bun.file(`${HERE}/og/tasks.png`), { headers: { "content-type": "image/png", "cache-control": "public, max-age=3600" } });
  const body = await payload();
  return new Response(JSON.stringify(body), { status: body.board ? 200 : 502, headers: { "content-type": "application/json", "access-control-allow-origin": "*", "cache-control": "public, max-age=60" } });
}

export function startChecks() {
  runChecks().catch((e) => console.error("checks", e));
  setInterval(() => runChecks().catch((e) => console.error("checks", e)), EVERY);
}
