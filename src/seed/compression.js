const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

const MAX_DECOMPRESSED_BYTES = 4 * 1024 * 1024;
const WINDOW_SIZE = 4095;
const MIN_MATCH = 3;
const MAX_MATCH = 18;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes) {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Deterministic byte-level LZ77 compressor (window 4095, match 3..18).
 * Stream format: [controlByte, ...up to 8 tokens] where bit i === 0 is a literal byte
 * and bit i === 1 is a 2-byte backreference [((len - 3) << 4) | (dist >> 8), dist & 0xff].
 */
export function lzCompress(input) {
  const n = input.length;
  const out = [];
  const head = new Map();
  let pos = 0;

  while (pos < n) {
    const ctrlIndex = out.length;
    out.push(0);
    let ctrl = 0;

    for (let bit = 0; bit < 8 && pos < n; bit++) {
      let bestLen = 0;
      let bestDist = 0;

      if (pos + MIN_MATCH <= n) {
        const key = (input[pos] << 16) | (input[pos + 1] << 8) | input[pos + 2];
        const candidates = head.get(key);
        if (candidates) {
          const minPos = Math.max(0, pos - WINDOW_SIZE);
          for (let c = candidates.length - 1; c >= 0; c--) {
            const ref = candidates[c];
            if (ref < minPos) break;
            let len = 0;
            const maxLen = Math.min(MAX_MATCH, n - pos);
            while (len < maxLen && input[ref + len] === input[pos + len]) {
              len++;
            }
            if (len >= MIN_MATCH && len > bestLen) {
              bestLen = len;
              bestDist = pos - ref;
              if (bestLen === MAX_MATCH) break;
            }
          }
        }
      }

      if (bestLen >= MIN_MATCH) {
        ctrl |= 1 << bit;
        out.push(((bestLen - MIN_MATCH) << 4) | ((bestDist >> 8) & 0x0f));
        out.push(bestDist & 0xff);

        for (let k = 0; k < bestLen; k++) {
          indexPosition(input, pos + k, head);
        }
        pos += bestLen;
      } else {
        out.push(input[pos]);
        indexPosition(input, pos, head);
        pos++;
      }
    }

    out[ctrlIndex] = ctrl;
  }

  return new Uint8Array(out);
}

function indexPosition(input, pos, head) {
  if (pos + MIN_MATCH > input.length) return;
  const key = (input[pos] << 16) | (input[pos + 1] << 8) | input[pos + 2];
  let list = head.get(key);
  if (!list) {
    list = [pos];
    head.set(key, list);
  } else {
    list.push(pos);
    if (list.length > 24) {
      list.shift();
    }
  }
}

export function lzDecompress(input) {
  const out = [];
  let pos = 0;
  const n = input.length;

  while (pos < n) {
    const ctrl = input[pos++];
    for (let bit = 0; bit < 8 && pos < n; bit++) {
      if ((ctrl & (1 << bit)) === 0) {
        out.push(input[pos++]);
      } else {
        if (pos + 1 >= n) {
          throw new Error('Truncated compressed seed data.');
        }
        const a = input[pos++];
        const b = input[pos++];
        const len = ((a >> 4) & 0x0f) + MIN_MATCH;
        const dist = ((a & 0x0f) << 8) | b;
        if (dist === 0 || dist > out.length) {
          throw new Error('Corrupted compressed seed stream.');
        }
        for (let k = 0; k < len; k++) {
          out.push(out[out.length - dist]);
        }
      }
      if (out.length > MAX_DECOMPRESSED_BYTES) {
        throw new Error('Seed payload exceeds maximum supported size.');
      }
    }
  }

  return new Uint8Array(out);
}

export function toBase64Url(bytes) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(str) {
  const cleaned = str.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9_-]+$/.test(cleaned)) {
    throw new Error('Seed key contains invalid characters.');
  }
  const padLen = (4 - (cleaned.length % 4)) % 4;
  const b64 = cleaned.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
  if (typeof atob === 'function') {
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

export function packUtf8(text) {
  const raw = encoder.encode(text);
  const checksum = crc32(raw);
  const compressed = lzCompress(raw);
  const useCompressed = compressed.length < raw.length;
  const payload = useCompressed ? compressed : raw;

  const frame = new Uint8Array(5 + payload.length);
  frame[0] = useCompressed ? 1 : 0;
  frame[1] = (checksum >>> 24) & 0xff;
  frame[2] = (checksum >>> 16) & 0xff;
  frame[3] = (checksum >>> 8) & 0xff;
  frame[4] = checksum & 0xff;
  frame.set(payload, 5);
  return toBase64Url(frame);
}

export function unpackUtf8(encoded) {
  const frame = fromBase64Url(encoded);
  if (frame.length < 5) {
    throw new Error('Seed key is too short or incomplete.');
  }
  const flag = frame[0];
  if (flag !== 0 && flag !== 1) {
    throw new Error('Unsupported seed compression format.');
  }
  const expectedCrc =
    (((frame[1] << 24) | (frame[2] << 16) | (frame[3] << 8) | frame[4]) >>> 0);
  const payload = frame.subarray(5);
  const raw = flag === 1 ? lzDecompress(payload) : payload;

  if (crc32(raw) !== expectedCrc) {
    throw new Error('Seed checksum mismatch — make sure you pasted the entire seed key.');
  }
  return decoder.decode(raw);
}
