import { build, context } from 'esbuild'
import fs from 'node:fs'
fs.mkdirSync('dist', { recursive: true })
for (const f of ['index.html', 'sw.js']) fs.copyFileSync(f, 'dist/' + f)
for (const [font, script] of [
  ['nunito', 'latin'],
  ['noto-sans-arabic', 'arabic'],
]) {
  const path = 'node_modules/@fontsource-variable/' + font
  fs.copyFileSync(
    path + '/files/' + font + '-' + script + '-wght-normal.woff2',
    'dist/' + script + '.woff2',
  )
  fs.copyFileSync(path + '/LICENSE', 'dist/' + font + '-license.txt')
}
fs.copyFileSync('node_modules/three/LICENSE', 'dist/three-license.txt')
const opts = {
  external: ['*.woff2'],
  entryPoints: ['game.js'],
  outfile: 'dist/game.js',
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2020',
}
if (process.argv.includes('--serve')) {
  const dev = await context(opts)
  await dev.watch()
  console.log(await dev.serve({ servedir: 'dist', port: 4173, host: '127.0.0.1' }))
} else await build(opts)
