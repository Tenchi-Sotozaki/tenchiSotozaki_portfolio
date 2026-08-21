// ============================================================
// src/i18n.js — 依存ライブラリ不要の軽量 i18n
//   - locale は reactive なので、値を変えると全ビューが即座に再描画されます
//   - 選択した言語は localStorage に保存され、次回訪問時に復元されます
//   - 初回訪問時はブラウザの言語設定から ja / en を判定します
// ============================================================
import { ref, watch } from 'vue';
import { messages } from './locales';

const STORAGE_KEY = 'tsPortfolio.lang';
export const SUPPORTED = ['ja', 'en'];
const FALLBACK = 'ja';

// --- 初期言語の決定：保存値 > ブラウザ設定 > en ---
const detectLocale = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch (e) {
    // プライベートブラウジング等で localStorage が使えない場合は無視
  }
  const list = (typeof navigator !== 'undefined' && navigator.languages && navigator.languages.length)
    ? navigator.languages
    : [(typeof navigator !== 'undefined' && navigator.language) || 'en'];
  return list.some((l) => String(l).toLowerCase().startsWith('ja')) ? 'ja' : 'en';
};

export const locale = ref(detectLocale());

// --- ドット区切りキーで辞書を引く: resolve(dict, 'profile.heading') ---
const resolve = (dict, key) =>
  String(key).split('.').reduce(
    (acc, k) => (acc !== null && acc !== undefined && acc[k] !== undefined ? acc[k] : undefined),
    dict
  );

// --- 翻訳キーを引く。未定義なら ja にフォールバックし、それも無ければキーをそのまま返す ---
export const t = (key) => {
  const hit = resolve(messages[locale.value], key);
  if (hit !== undefined) return hit;
  const fb = resolve(messages[FALLBACK], key);
  return fb !== undefined ? fb : key;
};

// --- 文字列 / { ja, en } のどちらでも受け取れるヘルパー（作品データ用） ---
//   description: 'Single (2025)'                    -> そのまま
//   description: { ja: '...', en: '...' }           -> 現在の言語を返す
export const tv = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  return value[locale.value] || value[FALLBACK] || value.en || '';
};

export const setLocale = (val) => {
  if (SUPPORTED.includes(val) && locale.value !== val) locale.value = val;
};

export const toggleLocale = () => setLocale(locale.value === 'ja' ? 'en' : 'ja');

// --- <html lang> / <title> / meta description / localStorage を同期 ---
watch(locale, (val) => {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('lang', val);
  const title = t('meta.title');
  if (title) document.title = title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('meta.description'));
  try {
    localStorage.setItem(STORAGE_KEY, val);
  } catch (e) {
    // 保存できない環境では、そのセッション内でのみ切り替えが有効になります
  }
}, { immediate: true });

// コンポーネントからはこれ1つを呼べば済むようにまとめておく
export const useI18n = () => ({ locale, t, tv, setLocale, toggleLocale, SUPPORTED });
