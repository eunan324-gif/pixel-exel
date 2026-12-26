// PIXEL EXEL 오프라인 저장 장치 (서비스 워커)
// 버전이 바뀌면 새 파일을 다시 받아 둬요.
const VERSION = "px-20261226-161459";
const FILES = ["apple-touch-icon.png", "bgm-stage1.mp3", "bgm-stage2.mp3", "bgm-stage3.mp3", "bgm-stage4.mp3", "bgm-stage5.mp3", "bgm-stage6.mp3", "bgm-stage7.mp3", "bgm-stage8.mp3", "bgm-title.mp3", "boss1.png", "boss2.png", "boss3.png", "boss4.png", "boss4_1.png", "boss4_2.png", "boss4_3.png", "boss4_4.png", "boss4_5.png", "boss4_6.png", "boss4_7.png", "boss4_8.png", "boss5.png", "boss5_1.png", "boss5_2.png", "boss5_3.png", "boss5_4.png", "boss5_5.png", "boss5_6.png", "boss5_7.png", "boss5_8.png", "boss6.png", "boss6_1.png", "boss6_2.png", "boss6_3.png", "boss6_4.png", "boss6_5.png", "boss6_6.png", "boss6_7.png", "boss6_8.png", "boss7.png", "boss8.png", "boss8_1.png", "boss8_2.png", "boss8_3.png", "boss8_4.png", "dex.js", "game.js", "icon-192.png", "icon-512.png", "icon-maskable.png", "index.html", "item1.png", "item2.png", "item3.png", "item4.png", "item5.png", "items.png", "manifest.webmanifest", "mob1.png", "mob10.png", "mob11.png", "mob12.png", "mob13.png", "mob14.png", "mob2.png", "mob3.png", "mob4.png", "mob5.png", "mob6.png", "mob7.png", "mob8.png", "mob9.png", "perm.png", "perm1.png", "perm2.png", "perm3.png", "perm4.png", "perm5.png", "plane1.png", "plane2.png", "plane3.png", "plane4.png", "sp1.png", "sp2.png", "sp3.png", "sp4.png", "sp5.png", "sp6.png", "sp7.png", "sp8.png", "style.css", "title.jpg", "unknown.png"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    // 하나라도 실패해도 나머지는 저장되게 하나씩 받음
    await Promise.all(["./", ...FILES].map((f) => c.add(new Request(f, { cache: "reload" })).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

// 음악처럼 일부만 달라는 요청(Range)에도 저장된 파일로 대답
async function rangeResponse(req, res) {
  const buf = await res.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  const size = buf.byteLength;
  let start = m && m[1] ? Number(m[1]) : 0, end = m && m[2] ? Number(m[2]) : size - 1;
  if (m && !m[1] && m[2]) { start = size - Number(m[2]); end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
    "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;   // 글꼴 같은 바깥 파일은 그냥 인터넷으로
  const isCode = req.mode === "navigate" || /\.(html|js|css|webmanifest)$/.test(url.pathname) || url.pathname.endsWith("/");
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const key = req.mode === "navigate" ? "./" : new Request(url.pathname.split("/").pop() || "./");
    if (isCode) {                       // 코드: 인터넷 먼저(업데이트 바로 반영), 안 되면 저장본
      try { const r = await fetch(req.mode === "navigate" ? url.href : req, { cache: "no-cache" }); if (r.ok) c.put(key, r.clone()); return r; }
      catch { return (await c.match(key)) || (await c.match(req)) || Response.error(); }
    }
    // 그림·음악: 저장본 먼저(빠르고 인터넷 없이도 됨) + 뒤에서 새 파일로 갱신
    const plain = new Request(url.href);
    const hit = await c.match(plain, { ignoreSearch: true });
    const refresh = fetch(plain, { cache: "no-cache" }).then((r) => { if (r.ok && r.status === 200) c.put(plain, r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(refresh); return req.headers.has("range") ? rangeResponse(req, hit) : hit; }
    const r = await refresh;
    if (r) return req.headers.has("range") && r.status === 200 ? rangeResponse(req, r.clone()) : r;
    return Response.error();
  })());
});
