import { readFileSync, writeFileSync } from 'node:fs'
import { Script } from 'node:vm'

const read = file => readFileSync('dist/' + file, 'utf8').replaceAll('\r\n', '\n')
const output = read('index.html')
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + read('style.css') + '</style>')
  .replace(/<script src="([\w.-]+)"><\/script>/g, (_, file) => {
    const source = read(file)
    new Script(source, { filename: file })
    return '<script>' + source + '</script>'
  })

if (/<script src=|<link rel="stylesheet"/.test(output)) throw Error('Unbundled asset')
writeFileSync('Norwell.html', output)
