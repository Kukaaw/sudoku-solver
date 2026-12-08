/* Распознавание судоку со скриншота. Работает офлайн, без библиотек.
   Принимает ImageData-подобный объект: {width, height, data: RGBA}. */
(function (root) {
  'use strict';

  const FW = 24, FH = 28;                 // размер нормализованной цифры
  const TEMPLATES_B64 = 'AAAAAAAAAAEBAAABASeMu/90AgAAAAAAAAABAQEBAAAAAQItnf////91AgAAAAAAAQABAAAAAQEkY7j///////91AgAAAAAAAQAAAAAAMsr///////////90AgAAAAAAAAAAAAABcv////////////90AgAAAAAAAAAAAAABcv///8RsNWv///90AgAAAAAAAAAAAQEBX6pYHAEAAGv///90AgAAAAAAAAAAAQEAAQEBAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AgAAAAAAAAAAAAAAAAAAAAAAAGr///90AQAAAAAAAAAAAAAAAAAAAAAAAGr///90AQAAAAEAAAAAAAAAAQEAAAAAAWr///90AQAAAAEAAAAAAAAAAQEAAAAAAGv///90AQAAAAAAAAAAAAAAASeBw+Hx5bmRUwEAAAAAAAAAAAABAAFF5v///////////85IAQAAAAAAAAAAAA3D///////////////GJQABAAAAAAABAsH////vhmxacK3q////2gEAAAAAAAEBtv///8wSAQEAAQEV1////2oAAAAAAAAi////vT8AAAAAAAEBb////5EBAAAAAABw////cAEAAAABAAAADf///8wBAAAAAAGB////JAEBAQAAAAEBAfr//+QBAAAAAAFBgICAAQEBAAAAAQABAvz//8UBAAAAAAABAQEBAQAAAAAAAQAAA////5wBAAAAAAABAAABAAAAAAAAAAAAX////2IBAAAAAAAAAAABAAAAAAAAAQEE2v//5QEBAQEAAAAAAAAAAAAAAAAAAQFs////gAEBAAAAAAAAAAAAAAAAAAAAAXPg///oGAEAAAAAAAAAAAAAAAAAAAABTv///9EIAQEAAAAAAAAAAAAAAAAAAAI4/v//7yIAAAAAAAAAAAAAAAAAAAAAAAKm////qQIBAAABAAAAAAAAAAAAAAAAIc3////FAwEBAAABAQAAAAAAAAABAAAT2P///1YKAQAAAAEAAQEAAAAAAQABAAGZ////oAEBAAABAAAAAAAAAAAAAAABBUv////ZFwAAAQAAAAAAAAABAAAAAAEBtv7//8ogAQEAAAABAAAAAAAAAAAAAAGV////mQEBAAAAAAAAAAAAAAAAAAAAASDm///1MAEAAAAAAAAAAAAAAAAAAQEBJtj///9AAgECAgEBAgECAQEBAQAAAAAT///////////////////////+gAAAAAAb////////////////////////gQAAAQEa////////////////////////gAAAAAAAAAEBAQRqo8vt7M2mbgcBAAABAAAAAAAAAAEJRuj//////////+1MDQABAAAAAAAAAAFUxf/////////////LUwEBAQAAAAAAAT7/////qoJfX4Ko/////ycBAAAAAAEAAdL///9YAQEBAQABZP///6MBAAAAAAAAIf///6YBAAEBAAEAAuT///gBAQEAAAAAS////4ABAAEBAAEAArH///8BAQAAAAAAUtzc3E8AAAAAAAAAAID///8QAAAAAAEBAAEBAQEBAAAAAAAAAZL///8IAAAAAAAAAAABAQAAAAAAAQEBBe3//+ABAQAAAAAAAAABAAAAAAAAAAABO////6EBAAAAAAAAAAAAAAAAAQEBASJj8///6xsAAAAAAAAAAAAAAABL19bZ9P////+VMQEBAAAAAAAAAAAAAABm/////////64EAQAAAAAAAAAAAAAAAABl/////////+xfHQEAAAAAAAAAAAAAAAAdamptfZrZ////6CUAAQAAAAAAAAABAQEAAAEBAQEBcP///8wBAAAAAAAAAAAAAAAAAAABAQEBAqf///84AAAAAAAAAAABAAAAAAABAQABAnn///9qAAEAAAAAAQEBAQABAQABAQEAAEn///+AAQEAAAABbdnZ2hYAAAAAAAEBAEX///+AAQAAAAABgP///1gBAQAAAAAAAHP///9xAAAAAAAAcv///4ABAAAAAQAAAZX///9IAAAAAQAAEv////s2AQEAAAEBPv///+kBAAEAAAAAAHz/////l3hQUnma/////1UBAQAAAAAAAAGV5P/////////////UcQEAAAAAAAAAAQEmdP////////////ZbFgEAAAAAAAAAAAEBARV8vN75+Nq0dQ0BAAAAAAAAAAAAAAAAAAAAAAABABz3////lwEBAAAAAAAAAAAAAAAAAAABAob/////mAEBAAAAAAAAAAAAAAAAAAABGPP/////mAEAAAAAAAAAAAAAAAAAAAAysf//////mAIAAAAAAAAAAQEAAAEAAAGk////////mAEAAAAAAAAAAAAAAAEAACv////p////mAEAAAAAAAAAAAAAAAABAc3//9OA////mAEAAAAAAAABAAAAAAALb////zaB////mAEAAAAAAAEBAAAAAABIx///2QWA////mAEAAAAAAAAAAAAAAQnf///AQgGA////mAIAAAAAAAAAAAECApT///4jAQGA////mAEAAAAAAAAAAAEBBdr//8sCAQGA////mAEAAAAAAAAAAAEYi////ysAAAGA////mAEAAAAAAAABAQGx///wgwEAAAGA////mAEAAAAAAAABARLv//+zNQABAAGA////mAEAAAAAAAAAAar///gbAQAAAAGA////mAEAAAAAAAAATv///2gBAAABAQGA////mQEBAAAAAAABpP///iIBAQABAAGA////mQEAAQAAAAGO////y4CBgYCAgYDA////zICBgTUAAD3//////////////////////////3wBAEb//////////////////////////3wAACqkpKSjpKSkpKSkpKTS////2KOkpEsBAAEBAgEBAQECAgEBAgKA////mAECAgAAAAABAQEBAQABAQAAAAGB////mAEBAAEBAAEBAQABAAAAAQAAAAGB////mAEAAQABAAABAQAAAAAAAAAAAAGA////mAEAAAAAAAAAAAAAAAAAAAAAAAGA////mAEAAAAAAAAAAAAAAAAAAAABAQCA////mQEAAAAAAAAAAAGY/////////////////5cAAAAAAAAAAAHG/////////////////5kAAAEAAAAAAAHY/////////////////5kBAAAAAQEAAAH5///DeXh5eXl5eXl4eUUAAAAAAAAAAAH///+BAQEBAQEBAQEBAQEAAAABAAABAAH///+AAQAAAAAAAQAAAAAAAAAAAAAAAB////9xAQEAAQAAAAAAAAAAAAAAAAAAAEz///9LAAAAAQAAAAEAAAAAAAAAAAAAAHD///8bAQEBAQEBAAAAAAAAAAAAAAAAAHz///8HHF58gGxMAwEAAAAAAAAAAAABAID////H////////93kAAQAAAAAAAQAAAYz////////////////8QwAAAQAAAAEAArD/////////////////1wEBAAAAAAEAAbz///+RGwEBBmKm/////1UAAAAAAAAAAQEicEMBAAAAAAECiv///8UBAAAAAAAAAAAAAAAAAAAAAAEBAef///8HAQAAAAAAAAAAAAAAAQAAAAAAAa7///8jAQEAAAAAAAAAAAEAAAAAAAAAAYD///9VAQAAAAAAAAABAQAAAAAAAAEBAHb///9nAQAAAQEBAgICAQABAQEAAQEAAYD///9bAQAAAQEB2dnZYwEBAQAAAQAAAYD///9FAQAAAAAC8P//tDUBAQAAAAAAAcr///8HAQAAAAEBN////7ECAAABAAABSv///8QBAQAAAAEBAuv//+8oAQAAAAEBs////4wBAQAAAQABAVv////7jmZNXJHR////5BIAAAAAAAABAAF+///////////////hNgAAAQAAAAAAAQABl////////////7kEAQAAAQAAAQEAAAAAARZ+xOz7+tKraAUAAQAAAQAAAAAAAAABAAABAR1ytvj//9ECAAAAAAAAAAAAAAAAAAEsyf///////9ECAAAAAAAAAAABAQAAAQeq/////////9ICAQAAAAAAAAAAAAAAS8f/////v3tnPxsAAAAAAAAAAAAAAAAj+f///7g5AQEBAQAAAQAAAAAAAAEAAQGK////nQIAAAAAAAAAAAAAAAAAAAAAAAfx///kGAAAAAAAAAAAAQAAAAAAAAAAAWv///9bAQEAAAAAAQAAAQEAAAAAAAAAA7v//+8BAQECAQEBAQAAAAAAAAAAAAEAAuz//74CC1F7gIB4JgEAAQAAAAAAAAAAGf///4KM/////////749AQAAAAAAAAABlP//+vr/////////////iQEBAAAAAAAB1P////////+beuD//////xcAAAAAAAAB+P/////lTwEBAQEk0f///5cBAAAAAAAB/////+sgAQABAAEBF/T///wJAAAAAAAB////6WoBAAAAAQABAYr///9WAQAAAAAB////ykwAAAAAAgABAW3///91AQAAAAAB////xkcAAAAAAAAAASb///+BAgAAAAAB9f//2lwAAAAAAAAAAQf///+BAgAAAAABu////X4BAAEAAQAAARr///+BAgAAAAABSP///48BAAEAAQABAEj///98AgAAAAAAAur///IHAAAAAAAAAYz///85AQAAAAAAAX7///+TAQABAAABHfj//+kBAAEAAQAAAT/////dGgEBAQEBc////60BAAEAAAEAAAGb////8IhtWn+v////+yYBAAAAAAAAAQABvPr/////////////TgEAAAAAAAAAAQAAAkz//////////94BAQABAAAAAAABAQAAAAE6ltf3/uTEdg0BAAAAAAAAAAHS////////////////////////dgEAAAHZ////////////////////////egEBAQHX////////////////////////LQEAAAEBAgIBAQEBAQEBAQICAgLq//+nAQAAAAAAAAAAAAAAAAAAAAAAAEb///9eAQAAAAABAQAAAAAAAAAAAAAAAZv///YIAAAAAAAAAAAAAAAAAAAAAAABFf///48BAQAAAAAAAAAAAAAAAAEAAAAOiv///xoAAAABAAAAAAAAAAAAAAAAAABGxP//4wEAAAAAAAAAAAAAAAAAAAAAAAG4///sbgEBAAAAAAAAAAAAAAAAAAAAAC7///99CAAAAAAAAAAAAAAAAAAAAAAAAGr///9FAgAAAQABAAAAAAAAAAAAAAAAAeL//9YBAQEBAAAAAAAAAAAAAAAAAAABW////2IAAAABAAAAAAAAAAAAAAAAAAAUk////yMAAAAAAAAAAAAAAAAAAAABAQGK/P//sQEAAAABAAAAAAAAAAAAAAEAAAn1///BQgABAAAAAAAAAAAAAAAAAAEBATn///+KDQAAAAAAAAAAAAAAAAAAAAAAAaz///8WAQEAAAAAAAAAAAAAAAAAAAABI////6ABAQAAAAAAAAEAAAAAAAABAAABY////2oAAAAAAAAAAAAAAAABAAAAAQFb2f//8gUAAAAAAAAAAAAAAAAAAAABAAHP///7iAEAAAAAAAAAAAAAAAAAAAABARv///+oKQAAAAAAAAAAAAAAAAAAAAABAX7///9fAQAAAAAAAAAAAAAAAAAAAAEBBO///+gBAQAAAAAAAAAAAAAAAAAAAAABVP///4YAAAAAAAAAAAAAAAAAAAAAAAAjof///zwBAQAAAAAAAAAAAAAAAAABAQAAAQ9Gj9bw8NiQSxIBAAAAAAAAAAABAAABXPj///////////xfAQAAAAAAAAABAQAU1f/////////////XFgABAAAAAQABAQHF////5n1cW37o////ywEBAQAAAAEBAkr////UEQEAAAET1P///1IBAAAAAAABC4r//8xNAAABAQEAQ8H//48QAAAAAAEAIqD//5QVAAABAQAADo3//6wuAAAAAAEARcT//4ABAAAAAQABAYD//85QAAAAAAEAL67//4IEAQEAAAABAYD//7o7AAAAAAAAAXr//9xdAAABAQAATMv//3wBAAAAAAAAAU3///+lAQAAAAABmPr//1IBAAAAAAEAAQG8////ohcCAROa////vQEAAQAAAAAAAQENyP/////////////IDAAAAAAAAQAAAQEBGuT//////////+QYAAAAAQAAAQAAAQEBjP////////////+HAQAAAAAAAAAAAAG8////z3RTVHbT////uQIBAAAAAAAACXD//+6ZAQEBAQEBmu3//3IKAAEAAAAAcO7//2MBAAAAAAAAAVv///JzAQAAAAABi////ygBAAAAAAAAARz///+RAQAAAAAByv///wEBAAAAAQAAAgH6///VAQAAAAAB1v///wEBAAAAAAEAAQH3///gAQAAAAABrP///xYBAAABAAEAAQv///+4AQAAAAABjP///1IBAAABAAAAAT////+TAQAAAAEAQb///9tzAgEAAQEBatX//8tNAAAAAAAAATX/////uHFMS3Cy/////z8BAQAAAQABAAFS/f//////////////WgEAAQAAAQABAAAJo/////////////+sDAAAAQAAAAAAAAAAASlno+b8/eioay8BAQAAAAAAAAAAAAAAAQFkpdzw7ryUQgEAAQAAAAAAAAAAAAABhtj//////////68PAQABAQAAAAAAAAEy7P////////////+NBwABAQAAAAAAABHk////zYBsdrjw////pQEAAAABAAAAAZH///+cAQEBAAEd4P///z8AAAAAAAAAAvD///8FAQAAAQABb////4YAAAAAAAEBLP///6ABAQAAAAAACvT//+IBAAAAAAABzv//5WYAAAAAAAAAAZP///8RAQAAAAEB////szQAAAAAAAABAXD///9cAQAAAAAB////qCoAAAAAAAAAAFj///9yAQAAAAAB////uDkAAAAAAAAAAD7///+AAQAAAAAB3f//73EBAAEAAAABATf///+BAQAAAQABc////5ABAAAAAAEBAWb///+BAQAAAAABBv7//+0MAAEAAQEBBc////+BAQAAAAEBAZz///+/BgEBAQEVxf////+AAQAAAAAAABrv////44WAgMz5//////9uAQAAAAAAAAGr/////////////+f///9cAQAAAAAAAAACl+D/////////jm7///8iAQAAAAAAAAAAAQRnkbjAk2UlAoP///4BAQAAAAAAAAAAAAABAQICAQEAAb3//9YBAAAAAAAAAAAAAAAAAAEAAAEBC/v//4wBAAAAAAAAAAAAAAABAQAAAQEBkf///y0BAQAAAAAAAAAAAAAAAQAAARxq////rgEAAAAAAAAAAAAAAAAAAAABBIva////WwEAAAAAAAAAAAAAAgojSHaK8v////BXAQAAAAAAAAAAAAEALav/////////2iwBAAAAAQAAAAAAAAAALav////////fCAEAAAAAAAAAAAAAAAAALKv////ViC0EAQAAAAAAAAAA';  // эталоны цифр 1-9 (подставляет сборка)

  // ---------- вспомогательное ----------
  function toGray(img) {
    const d = img.data, g = new Uint8Array(img.width * img.height);
    for (let i = 0, j = 0; i < g.length; i++, j += 4)
      g[i] = (d[j] * 299 + d[j + 1] * 587 + d[j + 2] * 114) / 1000;
    return g;
  }

  function globalMedian(g) {
    const hist = new Uint32Array(256);
    let n = 0;
    for (let i = 0; i < g.length; i += 7) { hist[g[i]]++; n++; }
    let s = 0;
    for (let v = 0; v < 256; v++) { s += hist[v]; if (s >= n / 2) return v; }
    return 0;
  }

  function groupRuns(flags) {
    const out = [];
    let a = -1;
    for (let i = 0; i <= flags.length; i++) {
      if (i < flags.length && flags[i]) { if (a < 0) a = i; }
      else if (a >= 0) { out.push({ a, b: i - 1 }); a = -1; }
    }
    return out;
  }

  // из найденных линий делаем ровно 10 (границы 9 клеток)
  function pick10(c) {
    if (c.length < 2) return null;
    if (c.length === 10) return c;
    if (c.length > 10) {
      let best = null, bestV = Infinity;
      for (let s = 0; s + 10 <= c.length; s++) {
        const win = c.slice(s, s + 10), step = (win[9] - win[0]) / 9;
        let v = 0;
        win.forEach((x, i) => { v += Math.abs(x - (win[0] + step * i)); });
        if (v < bestV) { bestV = v; best = win; }
      }
      return best;
    }
    const a = c[0], b = c[c.length - 1];
    return Array.from({ length: 10 }, (_, i) => a + (b - a) * i / 9);
  }

  // ---------- поиск сетки ----------
  function findGrid(g, w, h) {
    const ref = globalMedian(g), T = 40;
    const rowOk = new Uint8Array(h), rs = new Int32Array(h), re = new Int32Array(h);
    for (let y = 0; y < h; y++) {
      let best = 0, bs = 0, cur = 0, st = 0;
      const o = y * w;
      for (let x = 0; x < w; x++) {
        if (Math.abs(g[o + x] - ref) > T) {
          if (!cur) st = x;
          cur++;
          if (cur > best) { best = cur; bs = st; }
        } else cur = 0;
      }
      if (best > 0.4 * w) { rowOk[y] = 1; rs[y] = bs; re[y] = bs + best; }
    }
    const maxThickY = Math.max(12, 0.02 * h);
    const hr = groupRuns(rowOk).filter(r => r.b - r.a + 1 <= maxThickY);
    if (hr.length < 2) return null;
    const ys = pick10(hr.map(r => (r.a + r.b) / 2));

    const xa = [], xb = [];
    hr.forEach(r => { for (let y = r.a; y <= r.b; y++) { xa.push(rs[y]); xb.push(re[y]); } });
    xa.sort((p, q) => p - q); xb.sort((p, q) => p - q);
    const gx0 = xa[xa.length >> 1], gx1 = xb[xb.length >> 1];
    const gy0 = Math.floor(ys[0]), gy1 = Math.ceil(ys[ys.length - 1]);

    const colOk = new Uint8Array(w);
    for (let x = Math.max(0, gx0 - 2); x < Math.min(w, gx1 + 2); x++) {
      let n = 0;
      for (let y = gy0; y <= gy1; y++) if (Math.abs(g[y * w + x] - ref) > T) n++;
      if (n > 0.6 * (gy1 - gy0)) colOk[x] = 1;
    }
    const maxThickX = Math.max(12, 0.02 * w);
    const vr = groupRuns(colOk).filter(r => r.b - r.a + 1 <= maxThickX);
    if (vr.length < 2) return null;
    const xs = pick10(vr.map(r => (r.a + r.b) / 2));
    return { xs, ys };
  }

  // ---------- анализ одной клетки ----------
  function analyzeCell(g, w, xs, ys, r, c) {
    const cw = xs[c + 1] - xs[c], ch = ys[r + 1] - ys[r];
    const mx = Math.round(cw * 0.14), my = Math.round(ch * 0.14);
    const x0 = Math.round(xs[c]) + mx, x1 = Math.round(xs[c + 1]) - mx;
    const y0 = Math.round(ys[r]) + my, y1 = Math.round(ys[r + 1]) - my;

    const hist = new Uint32Array(256);
    let n = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { hist[g[y * w + x]]++; n++; }
    let s = 0, med = 0;
    for (let v = 0; v < 256; v++) { s += hist[v]; if (s >= n / 2) { med = v; break; } }

    let minx = 1e9, maxx = -1, miny = 1e9, maxy = -1, cnt = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (Math.abs(g[y * w + x] - med) > 50) {
        cnt++;
        if (x < minx) minx = x; if (x > maxx) maxx = x;
        if (y < miny) miny = y; if (y > maxy) maxy = y;
      }
    }
    if (cnt < 30 || maxy - miny + 1 < 0.25 * ch) return null;   // пустая клетка
    return { med, minx, maxx, miny, maxy };
  }

  // цифра -> вектор FW*FH (масштаб по высоте, центр по ширине)
  function featurize(g, w, h, info) {
    const bh = info.maxy - info.miny + 1;
    const s = FH / bh;
    const cx = (info.minx + info.maxx + 1) / 2, cy = info.miny;
    const vec = new Float32Array(FW * FH);
    for (let ty = 0; ty < FH; ty++) for (let tx = 0; tx < FW; tx++) {
      let acc = 0;
      for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
        const px = Math.floor(cx + (tx + (sx + 0.5) / 2 - FW / 2) / s);
        const py = Math.floor(cy + (ty + (sy + 0.5) / 2) / s);
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        acc += Math.min(1, Math.abs(g[py * w + px] - info.med) / 120);
      }
      vec[ty * FW + tx] = acc / 4;
    }
    return vec;
  }

  function normalize(v) {
    let m = 0;
    for (let i = 0; i < v.length; i++) m += v[i];
    m /= v.length;
    let n = 0;
    const o = new Float32Array(v.length);
    for (let i = 0; i < v.length; i++) { o[i] = v[i] - m; n += o[i] * o[i]; }
    n = Math.sqrt(n) || 1;
    for (let i = 0; i < o.length; i++) o[i] /= n;
    return o;
  }

  // ---------- эталоны ----------
  let templates = null;
  function loadTemplates() {
    if (templates) return templates;
    const bin = typeof atob === 'function' ? atob(TEMPLATES_B64) : Buffer.from(TEMPLATES_B64, 'base64').toString('binary');
    templates = [];
    for (let d = 0; d < 9; d++) {
      const v = new Float32Array(FW * FH);
      for (let i = 0; i < v.length; i++) v[i] = bin.charCodeAt(d * FW * FH + i) / 255;
      templates.push(normalize(v));
    }
    return templates;
  }

  function classify(vec, tpls) {
    const t = tpls || loadTemplates(), v = normalize(vec);
    let best = -1, bestS = -2, second = -2;
    for (let d = 0; d < 9; d++) {
      let s = 0;
      for (let i = 0; i < v.length; i++) s += v[i] * t[d][i];
      if (s > bestS) { second = bestS; bestS = s; best = d + 1; }
      else if (s > second) second = s;
    }
    return { digit: best, score: bestS, margin: bestS - second };
  }

  // ---------- публичный API ----------
  function readCells(img) {
    const w = img.width, h = img.height, g = toGray(img);
    const grid = findGrid(g, w, h);
    if (!grid) return null;
    const cells = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
      const info = analyzeCell(g, w, grid.xs, grid.ys, r, c);
      cells.push(info ? featurize(g, w, h, info) : null);
    }
    return { cells, xs: grid.xs, ys: grid.ys };
  }

  function recognize(img) {
    const res = readCells(img);
    if (!res) return null;
    const tpls = loadTemplates();
    const grid = [], conf = [];
    res.cells.forEach(v => {
      if (!v) { grid.push(0); conf.push(1); return; }
      const c = classify(v, tpls);
      grid.push(c.digit); conf.push(c.margin);
    });
    return { grid, conf, xs: res.xs, ys: res.ys };
  }

  const api = { recognize, readCells, classify, normalize, FW, FH };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SudokuRecognizer = api;
})(typeof self !== 'undefined' ? self : this);
