import * as C from './ciphers.js';

// ---- small helpers for building the page ----
const h = (tag, props = {}, ...kids) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...kids.flat().filter(k => k != null));
  return el;
};
let fieldId = 0;
const labelled = (label, input) => {
  input.id = `f${++fieldId}`;
  return h('div', { className: 'field' }, h('label', { htmlFor: input.id, textContent: label }), input);
};
const text = (value, max = 80) => h('input', { type: 'text', value, maxLength: max, spellcheck: false, autocomplete: 'off' });
const area = value => h('textarea', { value, rows: 4, spellcheck: false });
const range = (min, max, value) => h('input', { type: 'range', min, max, value });
const select = options => h('select', {}, options.map(o => h('option', { value: o, textContent: o })));
const button = (label, onclick) => h('button', { type: 'button', textContent: label, onclick });
const result = () => h('div', { className: 'result' });
const line = (label, value, kind = '') => h('p', { className: `line ${kind}` }, h('span', { textContent: label }), h('code', { textContent: value }));
const note = (message, kind = '') => h('p', { className: `note ${kind}`, textContent: message });
const row = (...kids) => h('div', { className: 'row' }, kids);

// Message on top, locked message below, one column per letter.
const strip = (top, bottom, marks = []) => h('div', { className: 'strip' },
  [...top].map((c, i) => h('span', { className: marks[i] ? 'cell mark' : 'cell' }, h('i', { textContent: c }), h('b', { textContent: bottom[i] ?? '' }))));

const live = (inputs, update) => { inputs.forEach(i => i.addEventListener('input', update)); update(); };
const random = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const randomBytes = n => crypto.getRandomValues(new Uint8Array(n));
const differentBits = (a, b) => a.reduce((sum, x, i) => sum + C.toBits(x ^ b[i]).split('1').length - 1, 0);
// Runs an async update and drops the answer if a newer one has started.
const latest = fn => { let turn = 0; return async () => { const mine = ++turn; const done = await fn(); if (mine === turn) done(); }; };

const sha256 = async data => new Uint8Array(await crypto.subtle.digest('SHA-256', data));
const pbkdf2 = async (password, salt, rounds) => new Uint8Array(await crypto.subtle.deriveBits(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds },
  await crypto.subtle.importKey('raw', C.toBytes(password), 'PBKDF2', false, ['deriveBits']), 256));

// ---- one demo per method ----
export const demos = {
  'base64'(box) {
    const message = text('Hi!'), out = result();
    box.append(labelled('Message', message), out);
    live([message], () => {
      const bytes = C.toBytes(message.value), bits = [...bytes].map(C.toBits).join('');
      out.replaceChildren(line('Base64', C.toBase64(bytes)), line('Groups of 6 bits', (bits.match(/.{1,6}/g) || []).join(' ')),
        note('No key is needed to turn it back, so this hides nothing.'));
    });
  },

  'caesar'(box) {
    const message = text('Meet me at the old bridge'), key = range(1, 25, 3), out = result(), broken = result();
    const label = labelled('Key', key);
    box.append(row(labelled('Message', message), label), out, button('Break it', () => {
      const { tries, best } = C.breakCaesar(C.caesar(message.value, +key.value));
      broken.replaceChildren(note(`Tried all 25 keys. Best guess: key ${best.key}. Short messages can fool the guess, so read the list too.`),
        h('ol', { className: 'tries' }, tries.map(t => h('li', { className: t === best ? 'mark' : '', textContent: t.text }))));
    }), broken);
    live([message, key], () => {
      label.firstChild.textContent = `Key: ${key.value}`;
      out.replaceChildren(strip(message.value.toUpperCase(), C.caesar(message.value, +key.value)));
      broken.replaceChildren();
    });
  },

  'atbash'(box) {
    const message = text('Hello from the past'), out = result();
    box.append(labelled('Message', message), out);
    live([message], () => {
      const locked = C.atbash(message.value);
      out.replaceChildren(strip(message.value.toUpperCase(), locked), line('Do it again', C.atbash(locked)));
    });
  },

  'substitution'(box) {
    const message = area('The secret meeting is at seven. Tell everyone except the new teacher, then leave the letter under the green tree.');
    const key = text('ZEBRA', 26), out = result();
    box.append(labelled('Key word', key), labelled('Message', message), out);
    live([message, key], () => {
      const locked = C.substitute(message.value, key.value), counts = C.letterCounts(locked), most = Math.max(...counts, 1);
      const top = counts.indexOf(Math.max(...counts));
      out.replaceChildren(strip(C.ALPHABET, C.keyedAlphabet(key.value)), line('Locked', locked),
        h('div', { className: 'bars' }, counts.map((c, i) => h('div', { className: i === top && c ? 'bar mark' : 'bar', title: `${C.ALPHABET[i]}: ${c}` },
          h('u', { style: `height:${c / most * 64}px` }), h('b', { textContent: C.ALPHABET[i] })))),
        note(counts[top] ? `${C.ALPHABET[top]} is the most common letter in the locked text, so an attacker would first guess that it means E.` : 'Type a message to count its letters.'));
    });
  },

  'vigenere'(box) {
    const message = area('When the storm arrived the people of the village closed their windows and waited for the morning. Nobody had seen the lighthouse keeper since sunday, and the light at the end of the harbour had gone dark. At first they thought that the lamp was broken, but then a small boat came back without anyone inside.');
    const key = text('LEMON', 20), out = result(), broken = result();
    box.append(labelled('Key word', key), labelled('Message', message), out, button('Break it', () => {
      const found = C.breakVigenere(C.vigenere(message.value, key.value));
      broken.replaceChildren(line('Key found', found.key), line('Message', found.text), note('This only counts letters. It needs a long message, and gets worse as the key gets longer.'));
    }), broken);
    live([message, key], () => {
      out.replaceChildren(line('Locked', C.vigenere(message.value, key.value)));
      broken.replaceChildren();
    });
  },

  'rail-fence'(box) {
    const message = text('WE ARE DISCOVERED', 40), key = range(2, 6, 3), out = result(), broken = result();
    const label = labelled('Rails', key), letters = () => message.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    box.append(row(labelled('Message', message), label), out, button('Break it', () => {
      const locked = C.railEncrypt(letters(), +key.value);
      broken.replaceChildren(note('Tried 2 to 6 rails. Read them and find the real one.'),
        h('ol', { className: 'tries', start: 2 }, [2, 3, 4, 5, 6].map(n => h('li', { textContent: C.railDecrypt(locked, n) }))));
    }), broken);
    live([message, key], () => {
      const count = +key.value, period = 2 * (count - 1), word = letters();
      label.firstChild.textContent = `Rails: ${count}`;
      out.replaceChildren(h('div', { className: 'fence', style: `grid-template-columns:repeat(${word.length || 1},1.5rem)` },
        [...word].map((c, i) => h('b', { textContent: c, style: `grid-column:${i + 1};grid-row:${Math.min(i % period, period - i % period) + 1}` }))),
        line('Locked', C.railEncrypt(word, count)));
      broken.replaceChildren();
    });
  },

  'xor'(box) {
    const message = text('Hello', 16), key = text('K', 8), out = result();
    box.append(row(labelled('Message', message), labelled('Key', key)), out);
    live([message, key], () => {
      const data = C.toBytes(message.value), k = C.toBytes(key.value), locked = C.xor(data, k);
      const cell = value => h('td', { textContent: value });
      out.replaceChildren(h('div', { className: 'scroll' }, h('table', {},
        h('tr', {}, ['Message', 'Key', 'Result'].map(t => h('th', { textContent: t }))),
        [...data].map((b, i) => h('tr', {}, cell(C.toBits(b)), cell(k.length ? C.toBits(k[i % k.length]) : 'no key'), cell(C.toBits(locked[i])))))),
        line('Locked, as hex', C.toHex(locked)), line('XOR again', C.fromBytes(C.xor(locked, k))));
    });
  },

  'one-time-pad'(box) {
    const message = text('HELLO', 24), fake = text('LATER', 24), out = result(), fakeOut = result();
    let pad = 'XMCKL';
    const clean = input => input.value.toUpperCase().replace(/[^A-Z]/g, '');
    const update = () => {
      const m = clean(message);
      while (pad.length < m.length) pad += C.ALPHABET[random(26)];
      const locked = C.vigenere(m, pad.slice(0, m.length)), other = clean(fake);
      out.replaceChildren(line('Random key', pad.slice(0, m.length)), line('Locked', locked));
      fakeOut.replaceChildren(other.length === m.length && m.length
        ? line('Key that gives this', C.vigenere(locked, other, -1), 'good')
        : note(`Use exactly ${m.length} letters.`),
        note('Both keys are equally possible, so the attacker learns nothing.'));
    };
    box.append(labelled('Real message', message), button('New random key', () => { pad = ''; update(); }), out, labelled('Now pretend it said something else', fake), fakeOut);
    live([message, fake], update);
  },

  'hashing'(box) {
    const one = text('hello'), two = text('hallo'), out = result();
    box.append(row(labelled('First text', one), labelled('Second text', two)), out);
    live([one, two], latest(async () => {
      const [a, b] = await Promise.all([one, two].map(i => sha256(C.toBytes(i.value))));
      return () => out.replaceChildren(line('First hash', C.toHex(a)), line('Second hash', C.toHex(b)),
        note(`${differentBits(a, b)} of 256 bits are different. Around half is normal, even for one changed letter.`));
    }));
  },

  'password-hashing'(box) {
    const password = text('123456', 40), out = result();
    const common = ['password', '123456', 'qwerty', 'iloveyou', 'letmein', 'admin', 'welcome', 'monkey', 'dragon', 'sunshine'];
    const salts = [randomBytes(8), randomBytes(8)];
    box.append(labelled('Kamal and Nila both use this password', password), out);
    live([password], latest(async () => {
      const plain = C.toHex(await sha256(C.toBytes(password.value))).slice(0, 32);
      const hashes = await Promise.all(salts.map(s => pbkdf2(password.value, s, 100000)));
      return () => out.replaceChildren(
        line('Kamal, no salt', plain, 'bad'), line('Nila, no salt', plain, 'bad'),
        line('Kamal, with salt', C.toHex(hashes[0]).slice(0, 32), 'good'), line('Nila, with salt', C.toHex(hashes[1]).slice(0, 32), 'good'),
        note(common.includes(password.value.toLowerCase()) ? 'This is on every attacker\'s list. Salt will not save it.' : 'Not on our tiny list of 10 common passwords. Real lists have millions.'),
        note('Hashes are cut short to fit. Do not type a real password here, or on any demo page.'));
    }));
  },

  'hmac'(box) {
    const sent = text('Pay Nila 100'), key = text('shared secret'), got = text('Pay Nila 900'), out = result();
    const tag = async message => C.toHex(await crypto.subtle.sign('HMAC',
      await crypto.subtle.importKey('raw', C.toBytes(key.value), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), C.toBytes(message)));
    box.append(row(labelled('Message sent', sent), labelled('Key', key)), labelled('Message that arrived', got), out);
    live([sent, key, got], latest(async () => {
      if (!key.value) return () => out.replaceChildren(note('Type a key.'));
      const [a, b] = [await tag(sent.value), await tag(got.value)];
      return () => out.replaceChildren(line('Tag sent', a), line('Tag worked out', b),
        note(a === b ? 'Tags match. The message is unchanged.' : 'Tags do not match. Someone changed the message.', a === b ? 'good' : 'bad'));
    }));
  },

  'aes'(box) {
    const message = text('My secret note'), password = text('blue-river-lamp'), attempt = text('blue-river-lamp'), out = result();
    const change = h('input', { type: 'checkbox' });
    const salt = randomBytes(16);
    const key = async p => crypto.subtle.importKey('raw', await pbkdf2(p, salt, 100000), 'AES-GCM', false, ['encrypt', 'decrypt']);
    box.append(labelled('Message', message), row(labelled('Password to lock', password), labelled('Password to unlock', attempt)),
      h('label', { className: 'check' }, change, ' Change one bit on the way'), out);
    live([message, password, attempt, change], latest(async () => {
      const iv = randomBytes(12);
      const locked = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(password.value), C.toBytes(message.value)));
      const arrived = locked.slice();
      if (change.checked) arrived[0] ^= 1;
      let opened = null;
      try { opened = C.fromBytes(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await key(attempt.value), arrived)); } catch { /* wrong key or changed data */ }
      return () => out.replaceChildren(line('Locked', C.toHex(locked)),
        opened === null ? note('AES refuses to open it. The password is wrong or the data was changed.', 'bad') : line('Opened', opened, 'good'),
        note('The locked text is new every time because each message gets a new nonce.'));
    }));
  },

  async 'block-modes'(box) {
    const W = 32, H = 24, out = h('div', { className: 'pictures' });
    // A simple fish: every small square is one 16-byte block.
    const inside = (x, y) => ((x - 13) / 9) ** 2 + ((y - 12) / 6) ** 2 < 1 || (x > 20 && x < 28 && Math.abs(y - 12) < x - 19);
    const colour = (x, y) => (x === 8 || x === 9) && (y === 9 || y === 10) ? [20, 30, 50] : inside(x, y) ? [235, 170, 40] : [150, 205, 225];
    const data = new Uint8Array(W * H * 16);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) data.set(colour(x, y), (y * W + x) * 16);
    const draw = (bytes, title) => {
      const canvas = h('canvas', { width: W, height: H, role: 'img', ariaLabel: title }), ctx = canvas.getContext('2d');
      for (let i = 0; i < W * H; i++) { ctx.fillStyle = `rgb(${bytes.slice(i * 16, i * 16 + 3).join()})`; ctx.fillRect(i % W, Math.floor(i / W), 1, 1); }
      return h('figure', {}, canvas, h('figcaption', { textContent: title }));
    };
    const lock = async () => {
      const key = await crypto.subtle.importKey('raw', randomBytes(16), 'AES-CBC', false, ['encrypt']);
      const cbc = async (bytes, iv) => new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv }, key, bytes));
      // One block with an all-zero start value is the same as ECB.
      const ecb = new Uint8Array(data.length), seen = new Map();
      for (let i = 0; i < data.length; i += 16) {
        const block = data.slice(i, i + 16), id = block.join();
        if (!seen.has(id)) seen.set(id, (await cbc(block, new Uint8Array(16))).slice(0, 16));
        ecb.set(seen.get(id), i);
      }
      out.replaceChildren(draw(data, 'Original'), draw(ecb, 'Locked with ECB'), draw(await cbc(data, randomBytes(16)), 'Locked with CBC'));
    };
    box.append(out, button('Use a new key', lock), note('The key changes the ECB colours, but never hides the fish.'));
    await lock();
  },

  'chacha20'(box) {
    const one = text('Dinner is at eight', 40), two = text('The code is 4471', 40), out = result();
    const reuse = h('input', { type: 'checkbox', checked: true });
    const key = randomBytes(32), nonces = [randomBytes(12), randomBytes(12)];
    box.append(row(labelled('Message 1 (the attacker knows this one)', one), labelled('Message 2 (secret)', two)), h('label', { className: 'check' }, reuse, ' Use the same nonce for both'), out);
    live([one, two, reuse], () => {
      const a = C.toBytes(one.value), b = C.toBytes(two.value);
      const lockedA = C.chacha20(key, nonces[0], a), lockedB = C.chacha20(key, nonces[reuse.checked ? 0 : 1], b);
      const n = Math.min(a.length, b.length), stolen = lockedB.slice(0, n).map((x, i) => x ^ lockedA[i] ^ a[i]);
      const readable = [...stolen].map(x => x > 31 && x < 127 ? String.fromCharCode(x) : '·').join('');
      out.replaceChildren(line('Locked 1', C.toHex(lockedA)), line('Locked 2', C.toHex(lockedB)),
        line('Attacker works out', readable, reuse.checked ? 'bad' : 'good'),
        note(reuse.checked ? 'Same nonce: the secret is readable without the key.' : 'Different nonces: the attacker gets rubbish.'));
    });
  },

  'diffie-hellman'(box) {
    const p = 23, g = 5, a = range(1, 21, 6), b = range(1, 21, 15), out = result();
    const la = labelled('', a), lb = labelled('', b);
    box.append(note('Everyone knows p = 23 and g = 5.'), row(la, lb), out);
    live([a, b], () => {
      const A = C.powMod(g, a.value, p), B = C.powMod(g, b.value, p);
      la.firstChild.textContent = `Alice's secret a: ${a.value}`; lb.firstChild.textContent = `Bob's secret b: ${b.value}`;
      out.replaceChildren(line('Alice sends', `A = 5^${a.value} mod 23 = ${A}`), line('Bob sends', `B = 5^${b.value} mod 23 = ${B}`),
        line('Alice gets', `${B}^${a.value} mod 23 = ${C.powMod(B, a.value, p)}`, 'good'), line('Bob gets', `${A}^${b.value} mod 23 = ${C.powMod(A, b.value, p)}`, 'good'),
        note(`A listener sees only 23, 5, ${A} and ${B}.`));
    });
  },

  'rsa'(box) {
    const primes = ['61', '53', '47', '59', '67', '71'], p = select(primes), q = select(primes), m = h('input', { type: 'number', min: 0, max: 2000, value: 65 }), out = result(), broken = result();
    q.value = '53';
    let n = 0;
    box.append(row(labelled('Secret prime p', p), labelled('Secret prime q', q), labelled('Number to lock (0 to 2000)', m)), out, button('Break it', () => {
      if (!n) return;
      let f = 2; while (n % f) f++;
      broken.replaceChildren(note(`Tried dividing ${n} by 2, 3, 4... and found ${f} × ${n / f} after ${f - 1} tries. Now the private key is easy to work out.`, 'bad'));
    }), broken);
    live([p, q, m], () => {
      broken.replaceChildren(); n = 0;
      const [P, Q, M] = [+p.value, +q.value, +m.value];
      if (P === Q) return out.replaceChildren(note('Pick two different primes.'));
      if (!Number.isInteger(M) || M < 0 || M > 2000) return out.replaceChildren(note('Use a whole number from 0 to 2000.'));
      n = P * Q;
      const phi = (P - 1) * (Q - 1), e = [17, 19, 23].find(x => C.inverse(x, phi)), d = C.inverse(e, phi), c = C.powMod(M, e, n);
      out.replaceChildren(line('Public key', `n = ${n}, e = ${e}`), line('Private key', `d = ${d}`),
        line('Locked', `${M}^${e} mod ${n} = ${c}`), line('Unlocked', `${c}^${d} mod ${n} = ${C.powMod(c, d, n)}`, 'good'));
    });
  },

  'elliptic-curves'(box) {
    const k = range(1, 18, 2), label = labelled('', k), out = result(), dots = [];
    for (let x = 0; x < 17; x++) for (let y = 0; y < 17; y++) if ((y * y - x ** 3 - 2 * x - 2) % 17 === 0) dots.push([x, y]);
    box.append(label, out);
    live([k], () => {
      const point = C.multiplyPoint(+k.value);
      label.firstChild.textContent = `Private key k: ${k.value}`;
      const is = (a, b) => a[0] === b[0] && a[1] === b[1];
      out.innerHTML = `<svg class="curve" viewBox="-1.5 -1.5 20 20" role="img" aria-label="All points on the curve, with the public key marked">${
        Array.from({ length: 17 }, (_, i) => `<path d="M${i} 0V16M0 ${i}H16"/>`).join('')}${
        dots.map(d => `<circle cx="${d[0]}" cy="${16 - d[1]}" r="${is(d, point) ? 0.6 : 0.28}" class="${is(d, point) ? 'on' : ''}"/>`).join('')}</svg>`;
      out.append(line('Public key', `${k.value} × G = (${point.join(', ')})`), note('Move the key by one and the point jumps somewhere else.'));
    });
  },

  async 'digital-signatures'(box) {
    const signed = text('I, Nila, agree to pay 100'), got = text('I, Nila, agree to pay 100'), out = result();
    const how = { name: 'ECDSA', hash: 'SHA-256' };
    const keys = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign', 'verify']);
    box.append(labelled('Nila signs this', signed), labelled('You receive this (try changing it)', got), out);
    live([signed, got], latest(async () => {
      const signature = await crypto.subtle.sign(how, keys.privateKey, C.toBytes(signed.value));
      const ok = await crypto.subtle.verify(how, keys.publicKey, signature, C.toBytes(got.value));
      return () => out.replaceChildren(line('Signature', C.toHex(signature)),
        note(ok ? 'Valid. Nila signed exactly this.' : 'Not valid. This is not what Nila signed.', ok ? 'good' : 'bad'));
    }));
  },

  'tls'(box) {
    const steps = [['Browser', 'Hello. Here is my half of the key exchange.', 'Open'], ['Website', 'Hello. Here is my half.', 'Open'],
      ['Both', 'We now have the same secret, and never sent it.', 'Secret made'], ['Website', 'Here is my certificate, and my signature to prove it is mine.', 'Locked'],
      ['Both', 'We checked that nobody changed the hello messages.', 'Locked'], ['Browser', 'GET /my-messages', 'Locked']];
    let shown = 1;
    const list = h('ol', { className: 'talk' }), next = button('Next step', () => { shown = shown === steps.length ? 1 : shown + 1; draw(); });
    const draw = () => {
      list.replaceChildren(...steps.slice(0, shown).map(([who, says, state]) => h('li', {}, h('b', { textContent: who }), h('span', { textContent: says }), h('em', { className: state === 'Open' ? 'bad' : 'good', textContent: state }))));
      next.textContent = shown === steps.length ? 'Start again' : 'Next step';
    };
    box.append(list, next);
    draw();
  },

  'post-quantum'(box) {
    const out = result();
    let keys = C.lweKeys(random);
    const send = bit => {
      const locked = C.lweEncrypt(keys.rows, bit, random), { left, bit: opened } = C.lweDecrypt(keys.secret, locked);
      out.replaceChildren(line('Secret', keys.secret.join(', ')),
        line('One public equation', `${keys.rows[0].a.map((n, i) => `${n}·s${i + 1}`).join(' + ')} ≈ ${keys.rows[0].b} (mod 97)`),
        line('Locked bit', `(${locked.u.join(', ')}), ${locked.v}`), line('After removing the secret', String(left)),
        note(`${left} is close to ${opened ? '48, so the bit is 1' : '0 (or 97, which is the same place), so the bit is 0'}. The small mistakes did not matter.`, 'good'));
    };
    box.append(row(button('Lock a 0', () => send(0)), button('Lock a 1', () => send(1)), button('New keys', () => { keys = C.lweKeys(random); send(1); })), out);
    send(1);
  },
};
