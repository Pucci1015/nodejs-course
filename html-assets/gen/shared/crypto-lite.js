// ページで動かすための、Buffer と node:crypto の一部の写し（第52章の jwt.ts・第54章の pkce.ts などが使うものだけ）。
// 「▶ 動かす」の prelude に入れる（hand/<key>/conf.json の embed で "../../shared/crypto-lite.js"）。
// SHA-256・HMAC は FIPS 180-4・RFC 2104 のとおりに書いたもの。出力は Node.js と同じことを確かめた
const __K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
  0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
function __sha256(bytes) {
  const len = bytes.length, total = Math.ceil((len + 9) / 64) * 64;
  const m = new Uint8Array(total); m.set(bytes); m[len] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(total - 4, len * 8); dv.setUint32(total - 8, Math.floor(len / 0x20000000));
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const W = new Uint32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = r(W[i - 15], 7) ^ r(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = r(W[i - 2], 17) ^ r(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + __K256[i] + W[i]) >>> 0;
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => { H[i] = (H[i] + v) >>> 0; });
  }
  const out = new Uint8Array(32); const od = new DataView(out.buffer); H.forEach((v, i) => od.setUint32(i * 4, v)); return out;
}
class Buffer extends Uint8Array {
  static from(data, enc = 'utf8') {
    if (typeof data !== 'string') return new Buffer(data);
    if (enc === 'base64url' || enc === 'base64') {
      const bin = atob(data.replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '').padEnd(Math.ceil(data.length / 4) * 4, '='));
      return new Buffer([...bin].map((ch) => ch.charCodeAt(0)));
    }
    return new Buffer(new TextEncoder().encode(data));
  }
  toString(enc = 'utf8') {
    if (enc === 'base64url' || enc === 'base64') {
      const b = btoa(String.fromCharCode(...this));
      return enc === 'base64' ? b : b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    if (enc === 'hex') return [...this].map((x) => x.toString(16).padStart(2, '0')).join('');
    return new TextDecoder().decode(this);
  }
}
function createHmac(alg, key) {
  if (alg !== 'sha256') throw new Error('このページの写しは sha256 だけです');
  let k = typeof key === 'string' ? Buffer.from(key) : key;
  if (k.length > 64) k = __sha256(k);
  const pad = (x) => { const p = new Uint8Array(64).fill(x); k.forEach((v, i) => { p[i] ^= v; }); return p; };
  const parts = [];
  return {
    update(d) { parts.push(typeof d === 'string' ? Buffer.from(d) : d); return this; },
    digest(enc) {
      const msg = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { msg.set(p, o); o += p.length; }
      const inner = __sha256(new Uint8Array([...pad(0x36), ...msg]));
      const out = new Buffer(__sha256(new Uint8Array([...pad(0x5c), ...inner])));
      return enc ? out.toString(enc) : out;
    },
  };
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) throw new RangeError('Input buffers must have the same byte length');
  let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0;
}
function createHash(alg) {
  if (alg !== 'sha256') throw new Error('このページの写しは sha256 だけです');
  const parts = [];
  return {
    update(d) { parts.push(typeof d === 'string' ? Buffer.from(d) : d); return this; },
    digest(enc) {
      const msg = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { msg.set(p, o); o += p.length; }
      const out = new Buffer(__sha256(msg));
      return enc ? out.toString(enc) : out;
    },
  };
}
// 乱数は、ブラウザの crypto.getRandomValues（Node.js の randomBytes と同じく、暗号に使える乱数）
const randomBytes = (n) => new Buffer(crypto.getRandomValues(new Uint8Array(n)));
const randomUUID = () => crypto.randomUUID();
