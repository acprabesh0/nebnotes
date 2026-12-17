const CDN = "https://cdn.jsdelivr.net/npm/pdfjs-dist@6.2.108/";

const status = document.getElementById("status");
const pages = document.getElementById("pages");
const file = new URLSearchParams(location.search).get("file") || "";

async function show() {
  // Only open PDFs from this site's own pdfs folder
  if (!/^pdfs\/[^\\]+\.pdf$/i.test(file) || file.includes("..")) {
    status.textContent = "PDF not found.";
    return;
  }
  document.getElementById("download").href = file;
  status.textContent = "Loading viewer…";

  const pdfjs = await import(CDN + "legacy/build/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = CDN + "legacy/build/pdf.worker.min.mjs";

  status.textContent = "Loading PDF…";
  const task = pdfjs.getDocument({
    url: file,
    // Fetch only the parts needed for the pages on screen (if the server allows it)
    disableAutoFetch: true,
    disableStream: true,
    rangeChunkSize: 262144,
    cMapUrl: CDN + "cmaps/",
    cMapPacked: true,
    standardFontDataUrl: CDN + "standard_fonts/",
    wasmUrl: CDN + "wasm/",
  });
  task.onProgress = ({ loaded, total }) => {
    if (total) status.textContent = "Loading PDF… " + Math.min(100, Math.round((loaded / total) * 100)) + "%";
  };
  const pdf = await task.promise;

  // Draw each page only when it is about to be seen, so long notes stay fast
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      draw(pdf, entry.target).catch(fail);
    }
  }, { rootMargin: "800px" });

  const first = (await pdf.getPage(1)).getViewport({ scale: 1 });

  for (let number = 1; number <= pdf.numPages; number++) {
    const canvas = document.createElement("canvas");
    canvas.dataset.page = number;
    canvas.width = first.width;
    canvas.height = first.height;
    pages.append(canvas);
    observer.observe(canvas);
  }
  status.hidden = true;
}

async function draw(pdf, canvas) {
  const page = await pdf.getPage(Number(canvas.dataset.page));
  const base = page.getViewport({ scale: 1 });
  // Extra sharpness so text stays readable when pinch-zoomed
  const sharpness = Math.min(window.devicePixelRatio || 1, 2);
  const scale = (pages.clientWidth * sharpness) / base.width;
  const viewport = page.getViewport({ scale });
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  await page.render({ canvas, viewport }).promise;
}

function fail(error) {
  status.hidden = false;
  status.textContent = "Could not show this PDF. Use Download instead. (" + error.message + ")";
}

show().catch(fail);
