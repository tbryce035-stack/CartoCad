// CartoCad offline helper.
// Everything in SHELL is saved on the first visit. Other files (the PDF engine that CartoMeasure
// loads from jsDelivr, its fonts and character maps) are saved the first time a tool uses them.
// Bump CACHE (for example to "cartocad-v6") when you upload new versions, so old copies are cleared.
const CACHE = "cartocad-v7";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png","./icon-main-192.png","./icon-main-180.png","./icon-cartomeasure-192.png","./icon-cartomeasure-180.png","./icon-cartocad-192.png","./icon-cartocad-180.png","./icon-designer-192.png","./icon-designer-180.png","./icon-manual-192.png","./icon-manual-180.png","./icon-privacy-192.png","./icon-privacy-180.png",
  "./CartoCad.html", "./CartoMeasure.html", "./Package_Designer.html", "./Training_Manual.html", "./Privacy_Terms.html"];
const LIBS = ["./lib/pdfjs/build/pdf.min.mjs","./lib/pdfjs/build/pdf.worker.min.mjs","./lib/pdfjs/iccs/CGATS001Compat-v2-micro.icc","./lib/pdfjs/standard_fonts/FoxitDingbats.pfb","./lib/pdfjs/standard_fonts/FoxitFixed.pfb","./lib/pdfjs/standard_fonts/FoxitFixedBold.pfb","./lib/pdfjs/standard_fonts/FoxitFixedBoldItalic.pfb","./lib/pdfjs/standard_fonts/FoxitFixedItalic.pfb","./lib/pdfjs/standard_fonts/FoxitSerif.pfb","./lib/pdfjs/standard_fonts/FoxitSerifBold.pfb","./lib/pdfjs/standard_fonts/FoxitSerifBoldItalic.pfb","./lib/pdfjs/standard_fonts/FoxitSerifItalic.pfb","./lib/pdfjs/standard_fonts/FoxitSymbol.pfb","./lib/pdfjs/standard_fonts/LiberationSans-Bold.ttf","./lib/pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf","./lib/pdfjs/standard_fonts/LiberationSans-Italic.ttf","./lib/pdfjs/standard_fonts/LiberationSans-Regular.ttf","./lib/pdfjs/wasm/jbig2.wasm","./lib/pdfjs/wasm/jbig2_nowasm_fallback.js","./lib/pdfjs/wasm/openjpeg.wasm","./lib/pdfjs/wasm/openjpeg_nowasm_fallback.js","./lib/pdfjs/wasm/qcms_bg.wasm","./lib/tess/eng.traineddata.gz","./lib/tess/tesseract-core-lstm.wasm.js","./lib/tess/tesseract-core-simd-lstm.wasm.js","./lib/tess/tesseract.min.js","./lib/tess/worker.min.js"];
const CDN = "https://cdn.jsdelivr.net/";
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL).then(() => Promise.all(LIBS.map((u) => c.add(u).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  const own = url.origin === self.location.origin, cdn = req.url.startsWith(CDN);
  if (!own && !cdn) return;
  // Try the network first so updates arrive; keep a copy; fall back to the copy when offline.
  e.respondWith(fetch(req).then((res) => {
    if (res && res.ok && (res.type === "basic" || res.type === "cors")) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined))));
});
