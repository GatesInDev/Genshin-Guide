import { readdir, readFile, stat, access } from 'node:fs/promises'
import { join } from 'node:path'
import mongoose from 'mongoose'

const output = process.argv[2] || 'out'
async function bytes(dir) {
  let size = 0
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    size += entry.isDirectory() ? await bytes(path) : (await stat(path)).size
  }
  return size
}

const total = await bytes(output)
console.log(`Export: ${(total / 1e6).toFixed(2)} MB (${total} bytes)`)
if (total > 900_000_000) throw new Error('Export exceeds the 900 MB Pages budget')
const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8')
for (const file of ['index.html', '404.html', 'robots.txt', 'characters/aether/index.html', 'characters/lumine/index.html']) {
  await access(join(output, file))
}
await mongoose.connect(process.env.MONGODB_URI)
try {
  for (const section of ['characters', 'weapons', 'artifacts', 'items', 'mobs', 'domains']) {
    const slugs = await mongoose.connection.collection(section).distinct('slug')
    if (!slugs.length) throw new Error(`Empty collection: ${section}`)
    await access(join(output, section, 'index.html'))
    for (const slug of slugs) {
      await access(join(output, section, slug, 'index.html'))
      if (!sitemap.includes(`/${section}/${slug}</loc>`)) throw new Error(`Missing sitemap entry: ${section}/${slug}`)
    }
    console.log(`${section}: ${slugs.length} pages`)
  }
} finally {
  await mongoose.disconnect()
}
