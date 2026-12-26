// Checks the ciphers, and the examples written in docs/.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createCipheriv, randomBytes, randomInt } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import * as C from './src/ciphers.js';

const eq = assert.deepEqual;
const demos = readFileSync(new URL('src/demos.js', import.meta.url), 'utf8');

test('examples in the documents', () => {
  eq(C.toBase64(C.toBytes('Hi!')), 'SGkh');
  eq(C.toBase64(C.toBytes('cat')), 'Y2F0');
  eq(C.caesar('HELLO', 3), 'KHOOR');
  eq(C.atbash('HELLO'), 'SVOOL');
  eq(C.keyedAlphabet('ZEBRA'), 'ZEBRACDFGHIJKLMNOPQSTUVWXY');
  eq(C.substitute('HELLO', 'ZEBRA'), 'FAJJM');
  eq(C.vigenere('ATTACKATDAWN', 'LEMON'), 'LXFOPVEFRNHR');
  eq(C.railEncrypt('WEAREDISCOVERED', 3), 'WECRERDSOEEAIVD');
  eq([...C.xor(C.toBytes('H'), C.toBytes('K'))].map(C.toBits), ['00000011']);
  eq(C.vigenere('HELLO', 'XMCKL'), 'EQNVZ');
  const hash = s => createHash('sha256').update(s).digest('hex').slice(0, 8);
  eq([hash('hello'), hash('hallo')], ['2cf24dba', 'd3751d33']);
  eq([C.powMod(5, 6, 23), C.powMod(5, 15, 23), C.powMod(19, 6, 23), C.powMod(8, 15, 23)], [8, 19, 2, 2]);
  eq([C.inverse(17, 3120), C.powMod(65, 17, 3233), C.powMod(2790, 2753, 3233)], [2753, 2790, 65]);
  eq([C.multiplyPoint(2), C.multiplyPoint(3), C.multiplyPoint(19)], [[6, 3], [10, 6], null]);
});

test('ciphers can be undone', () => {
  const text = 'MEETMEATTHEOLDBRIDGE';
  for (let k = 1; k < 26; k++) eq(C.caesar(C.caesar(text, k), -k), text);
  for (let r = 2; r < 7; r++) eq(C.railDecrypt(C.railEncrypt(text, r), r), text);
  eq(C.vigenere(C.vigenere(text, 'KEY'), 'KEY', -1), text);
});

test('the break buttons find the demo keys', () => {
  for (let k = 1; k < 26; k++) eq(C.breakCaesar(C.caesar('Meet me at the old bridge', k)).best.key, k);
  const long = demos.match(/When the storm[^']+/)[0];
  eq(C.breakVigenere(C.vigenere(long, 'LEMON')).key, 'LEMON');
});

test('ChaCha20 matches Node', () => {
  for (const size of [1, 64, 200]) {
    const key = randomBytes(32), nonce = randomBytes(12), data = randomBytes(size);
    const node = createCipheriv('chacha20', key, Buffer.concat([Buffer.from([1, 0, 0, 0]), nonce])).update(data);
    eq(C.toHex(C.chacha20(key, nonce, data)), node.toString('hex'));
  }
});

test('post-quantum demo always opens to the right bit', () => {
  for (let i = 0; i < 5000; i++) {
    const { secret, rows } = C.lweKeys(n => randomInt(n));
    eq(C.lweDecrypt(secret, C.lweEncrypt(rows, i % 2, n => randomInt(n))).bit, i % 2);
  }
});

test('every document has a demo', () => {
  for (const file of readdirSync(new URL('docs/', import.meta.url))) assert.match(demos, new RegExp(`'${file.slice(3, -3)}'\\(box\\)`));
});
