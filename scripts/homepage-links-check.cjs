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
    if (name === 'next/image') return ({ fill, ...props }) => React.createElement('img', props)
    if (name === '@/lib/site-url') return { absoluteUrl: path => 'https://helfi.ai' + path }
    if (name.startsWith('@/components/marketing/')) return () => null
    throw Error('Unexpected dependency ' + name)
  })
  return exports
}

const page = renderToStaticMarkup(React.createElement(load('app/page.tsx').default))
// Next encodes each local image path when building the image request.
const images = Array.from(page.matchAll(/<img [^>]*src="([^"]+)"/g), match => match[1])
assert.equal(images.length, 6)
assert.match(page, /Play demonstration, Log tea with honey/)
assert.match(page, /Play demonstration, Photograph a meal/)
for (const name of ['WATER','COFFEE','TEA','JUICE']) assert.ok(images.some(src => src.endsWith('/'+name+'.png')))
assert.ok(images.some(src => src.includes('FOOD-SCAN-SALMON')))
const { featurePages } = load('data/feature-pages.ts')
const catalogue = { ...require('../data/feature-demos.json'), 'nutrition-food': require('../data/food-demos.json') }
assert.deepEqual(Object.keys(catalogue).sort(), featurePages.map(p => p.slug).sort())
const { FeatureDemos } = load('components/marketing/FeatureDemos.tsx')
for (const feature of featurePages) {
  assert.ok(fs.existsSync('public' + feature.banner), feature.banner)
  const demos = catalogue[feature.slug]
  assert.ok(demos.length >= 3)
  const preview = renderToStaticMarkup(React.createElement(FeatureDemos, { demos }))
  assert.equal(preview.match(/aria-label="Play demonstration,/g)?.length, demos.length)
  for (const demo of demos) {
    assert.ok(demo.steps.length >= 4 && demo.steps[demo.preview])
    demo.steps.forEach((step,i) => {
      if (step.visual === 'energy') {
        const expected = { 'Photograph a meal': '460 kcal', 'Build a meal': '118 kcal', 'Type a breakfast': '155 kcal' }[demo.title]
        const screen = renderToStaticMarkup(React.createElement(FeatureDemos, { demos: [{ ...demo, preview: i }] }))
        assert.ok(expected && screen.split('<b>' + expected + '</b>').length === 3, 'Ring and total must agree for ' + demo.title)
      }
      assert.ok(step.screen && step.caption && step.rows.length, demo.title)
      if (i < demo.steps.length - 1) assert.ok(step.action || step.rows[step.target], demo.title)
      if (step.target != null) assert.ok(step.rows[step.target], demo.title)
    })
  }
}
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
