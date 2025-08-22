import puppeteer from 'puppeteer';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function getJson(page, path) {
  const res = await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle0' });
  const status = res.status();
  const text = await page.evaluate(() => document.body.innerText || document.body.textContent || '');
  let json = null;
  try {
    json = JSON.parse(text);
  } catch (e) {
    // keep null
  }
  return { status, json, raw: text };
}

async function postJson(page, path, body) {
  // Use page.evaluate fetch to POST and read JSON and status
  return await page.evaluate(async ({ url, body }) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    let data = null;
    try {
      data = await res.json();
    } catch (e) {}
    return { status: res.status, json: data };
  }, { url: `${BASE_URL}${path}`, body });
}

async function run() {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  const results = [];

  try {
    // --- GET: unemployment 1y ---
    {
      const { status, json, raw } = await getJson(page, '/api/fred?series=unemployment&period=1y');
      if (status === 500 && json && /FRED_API_KEY/i.test(JSON.stringify(json))) {
        console.warn('[SKIP] Missing FRED_API_KEY. Set it in .env.local and rerun tests.');
        await browser.close();
        process.exit(0);
      }
      assert(status === 200, `GET unemployment 1y status=${status}, body=${raw}`);
      assert(json && json.series === 'UNRATE', 'GET unemployment should map to series UNRATE');
      assert(Array.isArray(json.data), 'GET unemployment data should be array');
      assert(typeof json.latest === 'number' || json.latest === null, 'GET unemployment latest should be number|null');
      results.push('GET unemployment 1y: OK');
    }

    // --- GET: 10Y treasury all ---
    {
      const { status, json, raw } = await getJson(page, '/api/fred?series=treasury10Year&period=all');
      assert(status === 200, `GET treasury10Year all status=${status}, body=${raw}`);
      assert(json && json.series === 'DGS10', 'GET treasury10Year should map to series DGS10');
      assert(Array.isArray(json.data) && json.data.length > 0, 'GET treasury10Year data should be non-empty');
      results.push('GET treasury10Year all: OK');
    }

    // --- GET: invalid series -> 400 ---
    {
      const { status } = await getJson(page, '/api/fred?series=notreal&period=1y');
      assert(status === 400, `GET invalid series expected 400, got ${status}`);
      results.push('GET invalid series: OK');
    }

    // --- POST: batch indicators ---
    {
      const { status, json } = await postJson(page, '/api/fred', {
        indicators: ['unemployment', 'inflation', 'treasury10Year'],
        period: '1y',
      });
      assert(status === 200, `POST batch expected 200, got ${status}`);
      assert(json && Array.isArray(json.results), 'POST batch results should be array');
      const keys = new Set(json.results.map((r) => r.indicator));
      assert(keys.has('unemployment') && keys.has('inflation') && keys.has('treasury10Year'), 'POST batch must include all requested indicators');
      results.push('POST batch indicators: OK');
    }

    // --- POST: inflation YoY (derived) with full history ---
    {
      const { status, json } = await postJson(page, '/api/fred', {
        indicators: ['inflation'],
        period: 'all',
      });
      assert(status === 200, `POST inflation all expected 200, got ${status}`);
      assert(json && Array.isArray(json.results) && json.results.length === 1, 'POST inflation results length=1');
      const item = json.results[0];
      assert(item.indicator === 'inflation', 'inflation indicator name');
      assert(Array.isArray(item.data) && item.data.length > 0, 'inflation data non-empty');
      assert(typeof item.latest === 'number' || item.latest === null, 'inflation latest number|null');
      results.push('POST inflation all (YoY): OK');
    }

    // --- Period semantics: all >= 1y length ---
    {
      const a = await getJson(page, '/api/fred?series=treasury10Year&period=1y');
      const b = await getJson(page, '/api/fred?series=treasury10Year&period=all');
      assert(a.status === 200 && b.status === 200, 'period semantics status 200');
      assert(Array.isArray(a.json.data) && Array.isArray(b.json.data), 'period semantics arrays');
      assert(b.json.data.length >= a.json.data.length, 'all should have at least as many points as 1y');
      results.push('Period semantics (all vs 1y): OK');
    }

    console.log('\nPuppeteer endpoint tests passed:');
    for (const line of results) console.log(' -', line);
    await browser.close();
    process.exit(0);
  } catch (err) {
    console.error('\nTest failed:', err?.message || err);
    await browser.close();
    process.exit(1);
  }
}

run();
