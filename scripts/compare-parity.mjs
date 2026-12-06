import http from 'node:http';

const NEXT_BASE = process.env.NEXT_BASE || 'http://127.0.0.1:3000';
const RUST_BASE = process.env.RUST_BASE || 'http://127.0.0.1:3001';

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, json: JSON.parse(body) });
        } catch (err) {
          reject(new Error(`Invalid JSON from ${url}: ${err.message}`));
        }
      });
    }).on('error', reject);
  });
}

const endpoints = [
  '/api/health',
  '/api/videos?page=1&limit=5',
  '/api/videos/featured',
  '/api/videos/recent',
  '/api/sources',
  '/api/categories',
  '/api/search?q=2026',
];

async function main() {
  let failures = 0;
  for (const ep of endpoints) {
    const [nextRes, rustRes] = await Promise.all([
      fetchJson(`${NEXT_BASE}${ep}`),
      fetchJson(`${RUST_BASE}${ep}`),
    ]);
    const statusOk = nextRes.status === rustRes.status;
    const successOk = nextRes.json.success === rustRes.json.success;
    if (!statusOk || !successOk) {
      failures++;
      console.error(`MISMATCH ${ep}: status=${nextRes.status}/${rustRes.status}, success=${nextRes.json.success}/${rustRes.json.success}`);
    } else {
      console.log(`PARITY OK ${ep} [HTTP ${rustRes.status}]`);
    }
  }
  if (failures > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
