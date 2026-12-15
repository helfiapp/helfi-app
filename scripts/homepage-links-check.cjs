// Render the public page offline without a browser, sign-in or checkout.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

function load(file) {
  const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    fileName: file,
    compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  })
  const exports = {}
  new Function('exports', 'require', outputText)(exports, name => {
    if (name.endsWith('.module.css')) return {}
    if (name === '@heroicons/react/24/outline') return require(name)
    if (name === '@/data/food-demos.json') return require('../data/food-demos.json')
    if (name === '@/components/marketing/FeatureDemos') return load('components/marketing/FeatureDemos.tsx')
    if (name === '@/components/mood/MoodFaceIcon') return load('components/mood/MoodFaceIcon.tsx')
    if (name === '@/native/src/components/moodArt') return load('native/src/components/moodArt.ts')
    if (name === 'react' || name === 'react/jsx-runtime') return require(name)
    if (name === 'next-auth/react') return { useSession: () => ({ status: 'unauthenticated' }) }
    if (name === 'next/link') return 'a'
    if (name === 'next/image') return ({ fill, unoptimized, ...props }) => React.createElement('img', props)
    if (name === '@/lib/site-url') return { absoluteUrl: path => 'https://helfi.ai' + path }
    if (name.startsWith('@/components/marketing/')) return () => null
    throw Error('Unexpected dependency ' + name)
  })
  return exports
}

const page = renderToStaticMarkup(React.createElement(load('app/page.tsx').default))
// Next encodes each local image path when building the image request.
const images = Array.from(page.matchAll(/<img [^>]*src="([^"]+)"/g), match => match[1])
assert.equal(images.length, 3)
assert.match(page, /Play tutorial, Log tea with honey/)
assert.match(page, /Play tutorial, Log a meal from a photo/)
assert.ok(images.includes('/tutorials/marin/tea.jpg'))
assert.ok(images.includes('/tutorials/marin/meal-photo.jpg'))
const { featurePages } = load('data/feature-pages.ts')
const catalogue = { ...require('../data/feature-demos.json'), 'nutrition-food': require('../data/food-demos.json') }
assert.deepEqual(Object.keys(catalogue).sort(), featurePages.map(p => p.slug).sort())
const { FeatureDemos } = load('components/marketing/FeatureDemos.tsx')
const clips = new Set()
for (const feature of featurePages) {
  assert.ok(fs.existsSync('public' + feature.banner), feature.banner)
  const demos = catalogue[feature.slug]
  const preview = renderToStaticMarkup(React.createElement(FeatureDemos, { demos }))
  if (feature.slug === 'health-tracking') {
    assert.deepEqual(demos, [])
    assert.equal(preview, '')
    continue
  }
  assert.equal(demos.length, feature.slug === 'nutrition-food' ? 11 : 3)
  assert.equal(preview.match(/aria-label="Play tutorial,/g)?.length, demos.length)
  assert.doesNotMatch(preview, /<video|<audio|\.mp4/, 'Do not load video until Play')
  for (const demo of demos) {
    assert.match(demo.clip, /^[a-z-]+$/)
    assert.ok(!clips.has(demo.clip) && !['devices', 'huawei', 'sync'].includes(demo.clip))
    clips.add(demo.clip)
    assert.match(demo.duration, /^\d+:[0-5]\d$/)
    const base = 'public/tutorials/marin/' + demo.clip
    for (const ext of ['.jpg', '.mp4', '-wide.mp4', '.vtt']) assert.ok(fs.statSync(base + ext).size > 0)
    assert.match(fs.readFileSync(base + '.vtt', 'utf8'), /^WEBVTT[\s\S]+-->/)
  }
}
assert.equal(clips.size, 35)
assert.equal(fs.readdirSync('public/tutorials/marin').length, clips.size * 4)
for (const src of images) {
  assert.ok(fs.existsSync('public' + src), 'Use the literal local filename for ' + src)
}
const hero = page.match(/<section\b[\s\S]*?<\/section>/)[0]
assert.match(hero, /aria-label="Play banner video"/)
assert.match(hero, /poster="\/screenshots\/hero\/hero-poster.jpg"/)
assert.match(hero, /<video[^>]+>[\s\S]*?hero-background\.mp4/)
assert.match(hero, /href="\/auth\/signin\?mode=signup"/)
assert.match(hero, /href="\/features"/)
assert.match(page, /href="\/practitioners"/)
assert.match(page, /href="\/list-your-practice"/)
for (const id of ['features', 'why-helfi', 'pricing', 'affiliate', 'faq']) assert.ok(page.includes('id="' + id + '"'), id)
assert.match(hero, /#61b147[^>]+>one place</)
assert.match(page, /Pause weekly animation/)
assert.match(page, /574 g across 7 days/)
assert.match(page, /Saturday had the most protein at 102 g/)
assert.match(page, /Coming soon to the<\/small>App Store/)
const source = fs.readFileSync('app/page.tsx', 'utf8')
const prices = [
  ['A$10', '700', 'plan_10_monthly'], ['US$20', '1,400', 'plan_20_monthly'],
  ['US$30', '2,100', 'plan_30_monthly'], ['US$50', '3,500', 'plan_50_monthly'],
  ['US$5', '250', 'credits_250'], ['US$10', '500', 'credits_500'], ['US$20', '1,000', 'credits_1000'],
]
for (const [price, amount, id] of prices) {
  assert.ok(source.includes(`price: '${price}', credits: ${amount.replace(',', '')}, id: '${id}'`))
  assert.ok(page.includes(price) && page.includes(amount + ' credits'))
}
const article = load('data/news-posts.ts').newsPostBySlug.get('mobile-apps-coming-soon')
const links = article.internalLinks.map(link => link.href)
assert.match(hero, /href="#pricing"/)
assert.match(hero, /aria-label="Apple iPhone"/)
assert.match(hero, /aria-label="Android"/)
assert.match(hero, /<dialog[^>]*>.*Coming soon.*<\/dialog>/)
assert.equal(hero.match(/aria-haspopup="dialog"/g)?.length, 2)
assert.equal(page.match(/aria-haspopup="dialog"/g)?.length, 6)
assert.doesNotMatch(page, /underline|play\.google\.com/)
assert.ok(links.includes('/#pricing'))
assert.ok(links.includes('https://play.google.com/store/apps/details?id=ai.helfi.app'))
assert.doesNotMatch(page + article.title + article.excerpt, /watch demo|apps are coming soon|apps\.apple\.com/i)
console.log('Public homepage and mobile news links passed')
