const fs = require('node:fs')
const {execFileSync} = require('node:child_process')
const html = fs.readFileSync('web/index.html', 'utf8')
for (const [, src] of html.matchAll(/<script src="([^"]+)"/g)) {
  execFileSync(process.execPath, ['--check', 'web/' + src], {stdio:'inherit'})
}
for (const dir of ['models','audio']) {
  const files = fs.readdirSync('web/' + dir).filter(name => !name.endsWith('.txt'))
  if (!files.length) throw Error('Missing ' + dir)
  for (const name of files) {
    const file = 'web/' + dir + '/' + name
    if (!fs.statSync(file).size) throw Error('Empty asset ' + file)
  }
}
console.log('Game scripts and asset directories checked')
