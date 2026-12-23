/**
 * Pure Offline JavaScript QR Code Generator (Byte Mode, Error Correction Level M)
 * Supports Versions 1–10 (up to 213 UTF-8 bytes) — zero external dependencies.
 * Generates ISO/IEC 18004 compliant QR matrices and renders crisp Canvas / PNG.
 */
(function (global) {
  'use strict';

  // GF(256) exp/log tables with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(ecLen) {
    let poly = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const root = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], root);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeEC(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const factor = res[i];
      if (factor !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], factor);
        }
      }
    }
    return res.slice(data.length);
  }

  // Version table for EC Level M (ISO/IEC 18004 Table 9)
  // [version, totalDataCodewords, ecPerBlock, blocksGroup1, dataPerBlockG1, blocksGroup2, dataPerBlockG2, alignCoords]
  const VERSIONS_M = [
    null,
    { v: 1, dataBytes: 16, ecPer: 10, g1: 1, d1: 16, g2: 0, d2: 0, align: [] },
    { v: 2, dataBytes: 28, ecPer: 16, g1: 1, d1: 28, g2: 0, d2: 0, align: [6, 18] },
    { v: 3, dataBytes: 44, ecPer: 26, g1: 1, d1: 44, g2: 0, d2: 0, align: [6, 22] },
    { v: 4, dataBytes: 64, ecPer: 18, g1: 2, d1: 32, g2: 0, d2: 0, align: [6, 26] },
    { v: 5, dataBytes: 86, ecPer: 24, g1: 2, d1: 43, g2: 0, d2: 0, align: [6, 30] },
    { v: 6, dataBytes: 108, ecPer: 16, g1: 4, d1: 27, g2: 0, d2: 0, align: [6, 34] },
    { v: 7, dataBytes: 124, ecPer: 18, g1: 4, d1: 31, g2: 0, d2: 0, align: [6, 22, 38] },
    { v: 8, dataBytes: 154, ecPer: 22, g1: 2, d1: 38, g2: 2, d2: 39, align: [6, 24, 42] },
    { v: 9, dataBytes: 182, ecPer: 22, g1: 3, d1: 36, g2: 2, d2: 37, align: [6, 26, 46] },
    { v: 10, dataBytes: 216, ecPer: 26, g1: 4, d1: 43, g2: 1, d2: 44, align: [6, 28, 50] }
  ];

  // BCH(15, 5) format info with mask 0x5412 (EC level M = 00)
  function getFormatBits(mask) {
    const ecBits = 0b00; // M
    let data = (ecBits << 3) | mask;
    let rem = data << 10;
    const poly = 0b10100110111;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= poly << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  // BCH(18, 6) version info for version >= 7
  function getVersionBits(version) {
    let rem = version << 12;
    const poly = 0b1111100100101;
    for (let i = 17; i >= 12; i--) {
      if ((rem >> i) & 1) rem ^= poly << (i - 12);
    }
    return (version << 12) | rem;
  }

  function utf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return Array.from(new TextEncoder().encode(str));
    }
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function chooseVersion(byteLen) {
    for (let v = 1; v < VERSIONS_M.length; v++) {
      const countBits = v <= 9 ? 8 : 16;
      const capBits = VERSIONS_M[v].dataBytes * 8;
      if (4 + countBits + byteLen * 8 <= capBits) return VERSIONS_M[v];
    }
    throw new Error('QR payload too long for offline encoder (max ~213 bytes).');
  }

  function encodeData(bytes, info) {
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    const countLen = info.v <= 9 ? 8 : 16;
    pushBits(0b0100, 4); // Byte mode
    pushBits(bytes.length, countLen);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = info.dataBytes * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const padBytes = [0xec, 0x11];
    let p = 0;
    while (bits.length < maxBits) {
      pushBits(padBytes[p % 2], 8);
      p++;
    }

    const data = new Uint8Array(info.dataBytes);
    for (let i = 0; i < info.dataBytes; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      data[i] = b;
    }

    // Split into RS blocks & interleave
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let i = 0; i < info.g1; i++) {
      const blk = data.slice(offset, offset + info.d1);
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEC(blk, info.ecPer));
      offset += info.d1;
    }
    for (let i = 0; i < info.g2; i++) {
      const blk = data.slice(offset, offset + info.d2);
      dataBlocks.push(blk);
      ecBlocks.push(rsComputeEC(blk, info.ecPer));
      offset += info.d2;
    }

    const out = [];
    const maxDataLen = Math.max(info.d1, info.d2 || 0);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) if (i < blk.length) out.push(blk[i]);
    }
    for (let i = 0; i < info.ecPer; i++) {
      for (const blk of ecBlocks) out.push(blk[i]);
    }
    return out;
  }

  function createMatrix(info) {
    const size = 17 + info.v * 4;
    const mod = Array.from({ length: size }, () => new Int8Array(size).fill(0));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mod[r][c] = val ? 1 : 0;
        isFunc[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const border = inOuter && (dr === 0 || dr === 6 || dc === 0 || dc === 6);
          const center = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setFunc(r0 + dr, c0 + dc, border || center);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    const coords = info.align;
    for (const r of coords) {
      for (const c of coords) {
        if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(r + dr, c + dc, dark);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      const dark = i % 2 === 0;
      if (!isFunc[6][i]) setFunc(6, i, dark);
      if (!isFunc[i][6]) setFunc(i, 6, dark);
    }

    // Dark module
    setFunc(size - 8, 8, true);

    // Reserve format info cells
    for (let i = 0; i <= 8; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      setFunc(8, size - 1 - i, false);
      if (i < 7) setFunc(size - 1 - i, 8, false);
    }

    // Reserve version info for v >= 7
    if (info.v >= 7) {
      const vBits = getVersionBits(info.v);
      for (let i = 0; i < 18; i++) {
        const bit = (vBits >> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setFunc(r, c, bit === 1);
        setFunc(c, r, bit === 1);
      }
    }

    return { size, mod, isFunc };
  }

  function placeData(mat, codewords) {
    const { size, mod, isFunc } = mat;
    const totalBits = codewords.length * 8;
    let bitIdx = 0;
    let up = true;

    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) {
        const r = up ? size - 1 - step : step;
        for (let lr = 0; lr < 2; lr++) {
          const c = right - lr;
          if (!isFunc[r][c]) {
            let dark = 0;
            if (bitIdx < totalBits) {
              dark = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            mod[r][c] = dark;
          }
        }
      }
      up = !up;
    }
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function applyFormat(mod, size, mask) {
    const bits = getFormatBits(mask);
    // ISO/IEC 18004 Figure 19: k = 14 (MSB) -> 0 (LSB)
    for (let i = 0; i < 15; i++) {
      const bit = (bits >> (14 - i)) & 1;
      // Copy 1: around top-left finder
      if (i < 6) mod[8][i] = bit;            // (8,0)..(8,5) = bits 14..9
      else if (i === 6) mod[8][7] = bit;     // (8,7)        = bit 8
      else if (i === 7) mod[8][8] = bit;     // (8,8)        = bit 7
      else if (i === 8) mod[7][8] = bit;     // (7,8)        = bit 6
      else mod[14 - i][8] = bit;             // (5,8)..(0,8) = bits 5..0
      // Copy 2: bottom-left (upward) & top-right (rightward)
      if (i < 7) mod[size - 1 - i][8] = bit; // (size-1,8)..(size-7,8) = bits 14..8
      else mod[8][size - 15 + i] = bit;      // (8,size-8)..(8,size-1) = bits 7..0
    }
    mod[size - 8][8] = 1;
  }

  function cloneAndMask(base, mask) {
    const { size, mod, isFunc } = base;
    const out = mod.map((row) => Int8Array.from(row));
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && maskFn(mask, r, c)) {
          out[r][c] ^= 1;
        }
      }
    }
    applyFormat(out, size, mask);
    return out;
  }

  function penaltyScore(mod, size) {
    let score = 0;
    // Rule 1: consecutive runs
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (mod[r][c] === mod[r][c - 1]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (mod[r][c] === mod[r - 1][c]) {
          run++;
        } else {
          if (run >= 5) score += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) score += 3 + (run - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = mod[r][c];
        if (v === mod[r][c + 1] && v === mod[r + 1][c] && v === mod[r + 1][c + 1]) score += 3;
      }
    }
    // Rule 4: dark ratio balance
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) dark += mod[r][c];
    }
    const pct = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function encodeMatrix(text) {
    const bytes = utf8Bytes(String(text || 'https://fsdaup.gov.in'));
    const info = chooseVersion(bytes.length);
    const codewords = encodeData(bytes, info);
    const base = createMatrix(info);
    placeData(base, codewords);

    let bestMask = 0;
    let bestMod = null;
    let bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const candidate = cloneAndMask(base, m);
      const s = penaltyScore(candidate, base.size);
      if (s < bestScore) {
        bestScore = s;
        bestMask = m;
        bestMod = candidate;
      }
    }
    return { size: base.size, version: info.v, mask: bestMask, modules: bestMod };
  }

  function renderToCanvas(canvas, text, opts) {
    const options = Object.assign({ size: 280, quiet: 4, fg: '#0f2422', bg: '#ffffff' }, opts);
    const qr = encodeMatrix(text);
    const total = qr.size + options.quiet * 2;
    const scale = Math.max(2, Math.floor(options.size / total));
    const px = total * scale;

    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = options.bg;
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = options.fg;

    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          ctx.fillRect((c + options.quiet) * scale, (r + options.quiet) * scale, scale, scale);
        }
      }
    }
    return qr;
  }

  global.OfflineQR = { encodeMatrix, renderToCanvas };
})(window);
