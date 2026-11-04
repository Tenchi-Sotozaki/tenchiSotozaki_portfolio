#!/usr/bin/env node
// ============================================================
// scripts/add-work.mjs — 作品リンクから works に1件追加する
//
//   node scripts/add-work.mjs <URL> [--category Movie|Live]
//        [--title "表示タイトル"] [--credit "Director & Editor: ..."]
//        [--image "/works/xxx.jpg"] [--dry-run]
//
//   対応: YouTube（watch / youtu.be / shorts / live）, Vimeo（限定公開の ?h= も可）,
//         Instagram（投稿 / リール）
//   結果は最後の1行に JSON で出力します（Claude Code の /add-work が読みます）。
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const VIEW = path.join(ROOT, 'src/views/MainView.vue');
const WORKS_DIR = path.join(ROOT, 'public/works');
const DEFAULT_CREDIT = 'Director & Editor: Tenchi Sotozaki';
const VIMEO_PARAMS = 'title=0&byline=0&portrait=0&badge=0&autopause=0&player_id=0&app_id=58479';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

// ---------- 引数 ----------
const args = process.argv.slice(2);
const opt = { category: 'Movie' };
let url = null;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--dry-run') opt.dryRun = true;
  else if (a.startsWith('--')) opt[a.slice(2)] = args[++i];
  else if (!url) url = a;
}
const done = (result, code = 0) => {
  console.log(JSON.stringify(result));
  process.exit(code);
};
if (!url) done({ ok: false, error: 'URLを指定してください' }, 1);
if (!['Movie', 'Live'].includes(opt.category)) done({ ok: false, error: `カテゴリは Movie か Live です（指定: ${opt.category}）` }, 1);

// ---------- URL判定 ----------
function parse(raw) {
  let u;
  try { u = new URL(raw.trim()); } catch { return null; }
  const host = u.hostname.replace(/^(www\.|m\.)/, '');
  const parts = u.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') return { provider: 'youtube', id: parts[0] };
  if (host === 'youtube.com' || host === 'music.youtube.com') {
    if (u.searchParams.get('v')) return { provider: 'youtube', id: u.searchParams.get('v') };
    if (['shorts', 'live', 'embed'].includes(parts[0]) && parts[1]) return { provider: 'youtube', id: parts[1], shorts: parts[0] === 'shorts' };
  }
  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const nums = parts.filter((p) => /^\d+$/.test(p));
    if (nums.length) {
      const id = nums[nums.length - 1];
      const after = parts[parts.indexOf(id) + 1];
      const hash = u.searchParams.get('h') || (after && /^[0-9a-f]{6,}$/i.test(after) ? after : null);
      return { provider: 'vimeo', id, hash };
    }
  }
  if (host === 'instagram.com') {
    const i = parts.findIndex((p) => ['p', 'reel', 'reels', 'tv'].includes(p));
    if (i >= 0 && parts[i + 1]) return { provider: 'instagram', id: parts[i + 1], kind: parts[i] === 'p' ? 'p' : 'reel' };
  }
  return null;
}

const info = parse(url);
if (!info) done({ ok: false, error: '対応していないURLです（YouTube / Vimeo / Instagram の作品ページのURLを貼ってください）' }, 1);

// ---------- 通信 ----------
async function getJson(u) {
  const r = await fetch(u, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${r.status} ${u}`);
  return r.json();
}
async function getText(u, ua = UA) {
  const r = await fetch(u, { headers: { 'User-Agent': ua, 'Accept-Language': 'ja,en;q=0.8' }, signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${r.status} ${u}`);
  return r.text();
}
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#039;|&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const meta = (html, prop) => {
  const m = html.match(new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']*)["']`, 'i'))
    || html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${prop}["']`, 'i'));
  return m ? decode(m[1]) : null;
};

// YouTube等のタイトルに付きがちな飾りを外す（既存作品の「Artist - Title」表記に寄せる）
function cleanTitle(t) {
  if (!t) return t;
  return t
    .replace(/\s*[\(\[【（](official\s*)?(music\s*video|video|mv|m\/v|audio|lyric\s*video|visualizer)[\)\]】）]/gi, '')
    .replace(/\s*[\(\[【（]公式[^\)\]】）]*[\)\]】）]/g, '')
    .replace(/\s*[|｜]\s*.*$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// ---------- 作品データを組み立て ----------
const warnings = [];
const work = { title: opt.title || null, category: opt.category, image: opt.image || null, vimeoSrc: null };

if (info.provider === 'youtube') {
  work.image ||= `https://i.ytimg.com/vi/${info.id}/maxresdefault.jpg`;
  work.youtubeSrc = `https://www.youtube.com/embed/${info.id}?rel=0&modestbranding=1&playsinline=1`;
  work.linkUrl = `https://youtu.be/${info.id}`;
  if (info.shorts) warnings.push('YouTubeショート（縦動画）です。モーダルは横長表示なので左右に黒帯が出ます');
  if (!work.title) {
    try {
      const o = await getJson(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent('https://www.youtube.com/watch?v=' + info.id)}`);
      work.title = cleanTitle(o.title);
    } catch (e) { warnings.push('YouTubeからタイトルを取得できませんでした: ' + e.message); }
  }
}

if (info.provider === 'vimeo') {
  work.vimeoSrc = `https://player.vimeo.com/video/${info.id}?${info.hash ? 'h=' + info.hash + '&' : ''}${VIMEO_PARAMS}`;
  let o = null;
  try {
    const page = info.hash ? `https://vimeo.com/${info.id}/${info.hash}` : `https://vimeo.com/${info.id}`;
    o = await getJson(`https://vimeo.com/api/oembed.json?width=1280&url=${encodeURIComponent(page)}`);
  } catch (e) { warnings.push('Vimeoから情報を取得できませんでした: ' + e.message); }
  if (!work.title && o) work.title = cleanTitle(o.title);
  // 公開動画は既存作品と同じ vumbnail、限定公開は vumbnail が使えないので Vimeo のサムネイル
  if (!work.image) work.image = info.hash && o?.thumbnail_url ? o.thumbnail_url : `https://vumbnail.com/${info.id}.jpg`;
}

if (info.provider === 'instagram') {
  // Instagram はサイト内で再生できないので、クリックで新しいタブに開く（↗バッジ）
  work.linkUrl = `https://www.instagram.com/${info.kind}/${info.id}/`;
  let html = null;
  for (const ua of ['facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)', UA]) {
    try { html = await getText(work.linkUrl, ua); if (meta(html, 'og:image')) break; } catch { /* 次のUAで再試行 */ }
  }
  if (!work.title && html) {
    // og:title は「名前 on Instagram: "キャプション"」形式。キャプション1行目を仮タイトルに
    const t = meta(html, 'og:title');
    const cap = t && t.match(/[:：]\s*["“](.+?)["”]?\s*$/s);
    if (cap) work.title = cap[1].split('\n')[0].slice(0, 60).trim();
  }
  // Instagram の画像URLは期限切れになるので、public/works/ に保存してサイトから配信する
  if (!work.image) {
    const img = html && meta(html, 'og:image');
    if (img) {
      try {
        const r = await fetch(img, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error(String(r.status));
        const file = `ig-${info.id}.jpg`;
        if (!opt.dryRun) {
          fs.mkdirSync(WORKS_DIR, { recursive: true });
          fs.writeFileSync(path.join(WORKS_DIR, file), Buffer.from(await r.arrayBuffer()));
        }
        work.image = `/works/${file}`;
      } catch (e) { warnings.push('Instagramのサムネイルを保存できませんでした: ' + e.message); }
    } else {
      warnings.push('Instagramのページから情報を取得できませんでした（ログインが必要な投稿の可能性）');
    }
  }
}

work.description = opt.credit || DEFAULT_CREDIT;

// 取れなかった必須項目は、Claude が外崎さんに聞く
const missing = [];
if (!work.title) missing.push('title');
if (!work.image) missing.push('image');
if (missing.length) done({ ok: false, needs: missing, provider: info.provider, id: info.id, warnings }, 2);

// ---------- MainView.vue に書き込み ----------
let src = fs.readFileSync(VIEW, 'utf8');
const anchor = 'const works = ref([';
const at = src.indexOf(anchor);
if (at < 0) done({ ok: false, error: 'MainView.vue に works の配列が見つかりません' }, 1);

// 同じ動画がすでに載っていたら追加しない（コメントアウト中の作品も含めて確認）
const key = info.provider === 'instagram' ? `/${info.id}/` : info.provider === 'vimeo' ? `/video/${info.id}` : `/embed/${info.id}`;
if (src.includes(key)) done({ ok: false, error: 'この作品はすでに MainView.vue に載っています', duplicate: true }, 3);

const ids = [...src.matchAll(/^\s*(?:\/\/\s*)?id:\s*(\d+)/gm)].map((m) => Number(m[1]));
work.id = Math.max(0, ...ids) + 1;

const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
const lines = [
  `    id: ${work.id},`,
  `    title: ${q(work.title)},`,
  `    category: ${q(work.category)},`,
  `    image: ${q(work.image)},`,
  `    videoSrc: null,`,
  `    vimeoSrc: ${work.vimeoSrc ? q(work.vimeoSrc) : 'null'},`,
  ...(work.youtubeSrc ? [`    youtubeSrc: ${q(work.youtubeSrc)},`] : []),
  ...(work.linkUrl ? [`    linkUrl: ${q(work.linkUrl)},`] : []),
  `    description: ${q(work.description)}`,
];
const block = `\n  {\n${lines.join('\n')}\n  },`;

// 新しい作品ほど上に表示されるよう、配列の先頭に入れる
const insertAt = at + anchor.length;
src = src.slice(0, insertAt) + block + src.slice(insertAt);
if (!opt.dryRun) fs.writeFileSync(VIEW, src);

done({ ok: true, dryRun: !!opt.dryRun, provider: info.provider, work, warnings });
