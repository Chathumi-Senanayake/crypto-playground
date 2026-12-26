// The cipher functions used by the demos. Written to be read, not for real security.

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const mod = (n, m) => ((n % m) + m) % m;

// Change only the letters A-Z, keep everything else as it is.
const mapLetters = (text, fn) => {
  let i = 0;
  return text.toUpperCase().replace(/[A-Z]/g, c => ALPHABET[mod(fn(ALPHABET.indexOf(c), i++), 26)]);
};
const letterNumbers = text => [...text.toUpperCase()].map(c => ALPHABET.indexOf(c)).filter(n => n >= 0);

export const caesar = (text, shift) => mapLetters(text, n => n + shift);
export const atbash = text => mapLetters(text, n => 25 - n);

export function keyedAlphabet(word) {
  return [...new Set([...word.toUpperCase(), ...ALPHABET])].filter(c => ALPHABET.includes(c)).join('');
}
export const substitute = (text, word) => {
  const key = keyedAlphabet(word);
  return mapLetters(text, n => ALPHABET.indexOf(key[n]));
};

export function vigenere(text, key, direction = 1) {
  const shifts = letterNumbers(key);
  if (!shifts.length) return text.toUpperCase();
  return mapLetters(text, (n, i) => n + direction * shifts[i % shifts.length]);
}

// Which rail each letter sits on, going down and up.
function rails(length, count) {
  const period = Math.max(1, 2 * (count - 1));
  return Array.from({ length }, (_, i) => Math.min(i % period, period - (i % period)));
}
export function railOrder(length, count) {
  if (count < 2) return Array.from({ length }, (_, i) => i);
  const rail = rails(length, count);
  return [...rail.keys()].sort((a, b) => rail[a] - rail[b] || a - b);
}
export const railEncrypt = (text, count) => railOrder(text.length, count).map(i => text[i]).join('');
export function railDecrypt(text, count) {
  const out = [];
  railOrder(text.length, count).forEach((from, to) => { out[from] = text[to]; });
  return out.join('');
}

// How far a text is from normal English. Lower is better.
const ENGLISH = [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2, 6.1, 7, 0.15, 0.77, 4, 2.4, 6.7, 7.5, 1.9, 0.095, 6, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2, 0.074];
export function letterCounts(text) {
  const counts = Array(26).fill(0);
  letterNumbers(text).forEach(n => counts[n]++);
  return counts;
}
export function englishDistance(text) {
  const counts = letterCounts(text);
  const total = counts.reduce((a, b) => a + b, 0) || 1;
  return counts.reduce((sum, c, i) => {
    const expected = ENGLISH[i] / 100 * total;
    return sum + (c - expected) ** 2 / expected;
  }, 0);
}
export function breakCaesar(text) {
  const tries = ALPHABET.split('').map((_, k) => ({ key: k, text: caesar(text, -k) })).slice(1);
  const best = tries.reduce((a, b) => englishDistance(b.text) < englishDistance(a.text) ? b : a);
  return { tries, best };
}
export function breakVigenere(text) {
  const letters = letterNumbers(text).map(n => ALPHABET[n]).join('');
  const pile = (len, i) => [...letters].filter((_, j) => j % len === i).join('');
  // In English, two random letters match about 6.6% of the time. In random text, 3.8%.
  const matchRate = s => letterCounts(s).reduce((a, c) => a + c * (c - 1), 0) / (s.length * (s.length - 1) || 1);
  let length = 1, bestRate = 0;
  for (let len = 1; len <= 10; len++) {
    const rate = Array.from({ length: len }, (_, i) => matchRate(pile(len, i))).reduce((a, b) => a + b) / len;
    if (rate > bestRate) { bestRate = rate; length = len; }
    if (rate > 0.058) { length = len; break; }
  }
  const key = Array.from({ length }, (_, i) => {
    const column = pile(length, i);
    let best = 0;
    for (let k = 1; k < 26; k++) if (englishDistance(caesar(column, -k)) < englishDistance(caesar(column, -best))) best = k;
    return ALPHABET[best];
  }).join('');
  return { key, text: vigenere(text, key, -1) };
}

export const toBytes = text => new TextEncoder().encode(text);
export const fromBytes = bytes => new TextDecoder().decode(bytes);
export const toHex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
export const toBits = byte => byte.toString(2).padStart(8, '0');
export const xor = (data, key) => data.map((b, i) => key.length ? b ^ key[i % key.length] : b);
export const toBase64 = bytes => btoa(String.fromCharCode(...bytes));

export function powMod(base, exponent, modulus) {
  let result = 1n, b = BigInt(base), e = BigInt(exponent);
  const m = BigInt(modulus);
  for (b %= m; e > 0n; e >>= 1n) {
    if (e & 1n) result = result * b % m;
    b = b * b % m;
  }
  return Number(result);
}
export function inverse(a, m) {
  let [r0, r1, s0, s1] = [mod(a, m), m, 1, 0];
  while (r1) {
    const q = Math.floor(r0 / r1);
    [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
  }
  return r0 === 1 ? mod(s0, m) : null;
}

// Points on y^2 = x^3 + 2x + 2 (mod 17). null means "the point at infinity", the zero of the curve.
export const CURVE = { a: 2, b: 2, p: 17, G: [5, 1], order: 19 };
export function addPoints(P, Q) {
  const { a, p } = CURVE;
  if (!P) return Q;
  if (!Q) return P;
  if (P[0] === Q[0] && mod(P[1] + Q[1], p) === 0) return null;
  const slope = P[0] === Q[0]
    ? (3 * P[0] ** 2 + a) * inverse(2 * P[1], p)
    : (Q[1] - P[1]) * inverse(Q[0] - P[0], p);
  const x = mod(slope ** 2 - P[0] - Q[0], p);
  return [x, mod(slope * (P[0] - x) - P[1], p)];
}
export function multiplyPoint(k) {
  let point = null;
  for (let i = 0; i < k; i++) point = addPoints(point, CURVE.G);
  return point;
}

// ChaCha20 (RFC 8439)
export function chacha20(key, nonce, data, counter = 1) {
  const words = bytes => { const v = new DataView(bytes.buffer, bytes.byteOffset); return Array.from({ length: bytes.length / 4 }, (_, i) => v.getUint32(i * 4, true)); };
  const rotate = (v, n) => (v << n) | (v >>> (32 - n));
  const out = new Uint8Array(data.length);
  for (let start = 0; start < data.length; start += 64, counter++) {
    const state = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574, ...words(key), counter, ...words(nonce)];
    const s = state.map(n => n | 0);
    const quarter = (a, b, c, d) => {
      s[a] = (s[a] + s[b]) | 0; s[d] = rotate(s[d] ^ s[a], 16);
      s[c] = (s[c] + s[d]) | 0; s[b] = rotate(s[b] ^ s[c], 12);
      s[a] = (s[a] + s[b]) | 0; s[d] = rotate(s[d] ^ s[a], 8);
      s[c] = (s[c] + s[d]) | 0; s[b] = rotate(s[b] ^ s[c], 7);
    };
    for (let i = 0; i < 10; i++) {
      quarter(0, 4, 8, 12); quarter(1, 5, 9, 13); quarter(2, 6, 10, 14); quarter(3, 7, 11, 15);
      quarter(0, 5, 10, 15); quarter(1, 6, 11, 12); quarter(2, 7, 8, 13); quarter(3, 4, 9, 14);
    }
    const block = new DataView(new ArrayBuffer(64));
    s.forEach((v, i) => block.setUint32(i * 4, v + state[i], true));
    for (let i = 0; i < 64 && start + i < data.length; i++) out[start + i] = data[start + i] ^ block.getUint8(i);
  }
  return out;
}

// A tiny "learning with errors" lock for one bit. q is 97 and the secret has 4 numbers.
export const LWE_Q = 97;
export function lweKeys(random) {
  const secret = Array.from({ length: 4 }, () => random(LWE_Q));
  const rows = Array.from({ length: 12 }, () => {
    const a = Array.from({ length: 4 }, () => random(LWE_Q));
    return { a, b: mod(a.reduce((s, x, i) => s + x * secret[i], 0) + random(3) - 1, LWE_Q) };
  });
  return { secret, rows };
}
export function lweEncrypt(rows, bit, random) {
  const chosen = rows.filter(() => random(2));
  const use = chosen.length ? chosen : [rows[0]];
  return {
    u: [0, 1, 2, 3].map(i => use.reduce((s, r) => s + r.a[i], 0) % LWE_Q),
    v: (use.reduce((s, r) => s + r.b, 0) + bit * 48) % LWE_Q,
  };
}
export function lweDecrypt(secret, { u, v }) {
  const left = mod(v - u.reduce((s, x, i) => s + x * secret[i], 0), LWE_Q);
  return { left, bit: left > 24 && left < 73 ? 1 : 0 };
}
