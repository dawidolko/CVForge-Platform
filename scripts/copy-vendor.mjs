/*
 * What the PDF import loads on demand, copied from node_modules so the site talks to no third party.
 * pdf.js needs its worker, and the decoders of scanned pages, as separate addresses.
 * Tesseract reads the text of a CV saved as a picture: its page script, its worker, three builds of the core of which
 * a browser takes one, and the Polish and English models.
 */
import { copyFileSync, mkdirSync } from 'node:fs';

const FILES = {
  pdfjs: ['pdfjs-dist/build/pdf.min.mjs', 'pdfjs-dist/build/pdf.worker.min.mjs', 'pdfjs-dist/wasm/jbig2.wasm', 'pdfjs-dist/wasm/openjpeg.wasm'],
  tesseract: [
    'tesseract.js/dist/tesseract.esm.min.js', 'tesseract.js/dist/worker.min.js',
    'tesseract.js-core/tesseract-core-lstm.wasm.js', 'tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js',
    '@tesseract.js-data/pol/4.0.0_best_int/pol.traineddata.gz', '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  ],
};
for (const [folder, files] of Object.entries(FILES)) {
  mkdirSync(`public/vendor/${folder}`, { recursive: true });
  for (const file of files) copyFileSync(`node_modules/${file}`, `public/vendor/${folder}/${file.split('/').pop()}`);
}
