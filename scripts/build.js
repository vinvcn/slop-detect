const fs = require('node:fs')
// Isolate CommonJS exports when opened directly from a file:// URL.
const body = fs.readFileSync('dist/detector.js', 'utf8')
fs.writeFileSync('detector.js', `// Generated from src/detector.ts by npm run build
(function (exports) {
${body}
})(typeof module === 'object' ? module.exports : (globalThis.SlopDetector = {}))
`)
fs.copyFileSync('dist/detector.d.ts', 'detector.d.ts')
