#!/usr/bin/env node
// Offline React checks. Same temporary react-test-renderer@18.3.1 NODE_PATH as hel582-screen-check.cjs.
// No application startup, account, network, model, database or wallet.
const assert = require('node:assert/strict')
const fs = require('node:fs')
// HEL-587 · 18 December 2026. The page lock covers the TSX. Keep the approved styling with it.
assert.equal(
  require('node:crypto').createHash('sha256').update(fs.readFileSync('app/onboarding/Onboarding.module.css')).digest('hex'),
  '0bb3eb8b8dcec9323ef4e3b25f8103e4250d206717e81f38de04a83f86199d83',
  'Health Setup styling changed. Review the complete screens with the owner before updating this snapshot.'
)
const vm = require('node:vm')
const ts = require('typescript')
const renderer = require('react-test-renderer')
const React = require(require.resolve('react', { paths: [require.resolve('react-test-renderer')] }))
const copy = (x) => JSON.parse(JSON.stringify(x))
const noop = () => {}
const stub = () => null
const deps = {
  react: React,
  'react-dom': { flushSync: (fn) => fn() },
  'next-auth/react': { useSession: () => ({ status: 'authenticated', data: { user: { id: 'example' } } }) },
  'next/navigation': { useRouter: () => ({}) },
  'next/image': stub,
  'next/link': 'a',
  '@heroicons/react/24/outline': { InformationCircleIcon: stub, UserIcon: stub },
  '@/components/providers/UserDataProvider': { useUserData: () => ({ updateUserData: noop }) },
  '@/lib/terms-version': { termsVersion: 'example' },
}
function load(file, extra = '', vars = {}) {
  const source = file === 'app/onboarding/page.tsx' && process.argv.includes('--preview') ? 0 : file
  const js = ts.transpileModule(fs.readFileSync(source, 'utf8') + extra, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  }).outputText
  const exports = {}
  vm.runInNewContext(
    js,
    {
      exports,
      URL,
      Date,
      JSON,
      ...vars,
      process: { env: {} },
      console: { log: noop, warn: noop, error: noop, time: noop, timeEnd: noop },
      require(key) {
        if (Object.hasOwn(deps, key)) return deps[key]
        if (key.startsWith('@/components/')) return stub
        if (key.endsWith('.module.css')) return {}
        throw Error('Unexpected dependency ' + key)
      },
    },
    { filename: file },
  )
  return exports
}
for (const lib of ['daily-targets', 'food-health-check-settings', 'diets', 'interaction-review'])
  deps['@/lib/' + lib] = load('lib/' + lib + '.ts')
const sample = {
  healthSituations: { healthIssues: '', healthProblems: '', additionalInfo: '', skipped: false },
  gender: 'female',
  weight: '68',
  height: '165',
  goalChoice: 'maintain weight',
  birthdate: '1988-05-12',
  allergies: ['Peanuts'],
  dietTypes: ['vegetarian'],
  goals: ['Energy', 'Sleep Quality'],
  exerciseFrequency: '3 days a week',
  exerciseTypes: ['Walking'],
  exerciseDurations: { Walking: '30' },
  supplements: [
    { id: 's', name: 'Example supplement', dosage: '500 mg', timing: ['Evening: 500 mg'], scheduleInfo: 'Friday' },
  ],
  medications: [
    { id: 'm', name: 'Example medicine', dosage: '50 mcg', timing: ['Morning: 50 mcg'], scheduleInfo: 'Monday' },
  ],
  healthSetupUpdatedAt: 52,
}
const response = (obj, status = 200) => ({ ok: status === 200, status, json: async () => obj, headers: new Map() })
const empty = async () => response({ reports: [] })
let fetchReply, messages, tick
const listeners = { addEventListener: noop, removeEventListener: noop, dispatchEvent: noop }
const location = { pathname: '/onboarding', href: 'https://example.invalid/onboarding', hash: '' }
const timers = {
  setTimeout: (fn, ms) => {
    if (ms === 400 || ms === 150) queueMicrotask(fn)
    return 1
  },
  clearTimeout: noop,
}
const storage = { getItem: () => null, setItem: noop, removeItem: noop }
const steps = load(
  'app/onboarding/page.tsx',
  '\nexport { GenderStep, PhysicalStep, ExerciseStep, HealthGoalsStep, HealthSituationsStep, SupplementsStep, MedicationsStep, BloodResultsStep, AIInsightsStep, ReviewStep }',
  {
    AbortController,
    AbortSignal,
    URLSearchParams,
    sessionStorage: storage,
    localStorage: storage,
    requestAnimationFrame: noop,
    window: {
      history: {
        replaceState: (_, __, url) => {
          location.search = new URL(url).search
        },
      },
      ...listeners,
      ...timers,
      setInterval: (fn, ms) => {
        if (ms === 12000) tick = fn
      },
      clearInterval: noop,
      location,
      scrollTo: noop,
      matchMedia: () => ({ matches: true }),
    },
    document: { ...listeners, visibilityState: 'visible', getElementById: noop, querySelector: noop },
    ...timers,
    alert: (message) => messages.push(message),
    fetch: (...args) => fetchReply(...args),
  },
)
const words = (node) => (typeof node === 'string' ? node : node.children?.map(words).join(' ') || '')
async function screen(name, initial = {}, fetch = empty) {
  const events = { saves: [], next: [], checks: 0, requests: [] }
  fetchReply = async (path, options) => {
    events.requests.push(path)
    return fetch(path, options)
  }
  messages = []
  location.href = 'https://example.invalid/onboarding'
  const props = {
    initial,
    data: initial,
    onPartialSave: (d) => events.saves.push(copy(d)),
    onNext: (d) => events.next.push(copy(d)),
    onBack: noop,
    onRequestAnalysis: () => events.checks++,
  }
  let tree
  await renderer.act(async () => {
    tree = renderer.create(React.createElement(steps[name === 'default' ? name : name + 'Step'], props))
  })
  const all = (type) => tree.root.findAllByType(type)
  const find = (type, predicate) => {
    const item = all(type).find(predicate)
    assert.ok(item, 'Missing ' + type + ' on ' + name)
    return item
  }
  const button = (pattern) =>
    find('button', (b) => typeof b.props.onClick === 'function' && pattern.test(words(b).trim()))
  const press = async (pattern) => {
    const b = button(pattern)
    assert.ok(!b.props.disabled, 'Disabled ' + pattern)
    await renderer.act(async () => {
      await b.props.onClick({ preventDefault: noop, stopPropagation: noop })
    })
  }
  const change = async (item, value) =>
    renderer.act(async () => {
      item.props.onChange({ target: { value, checked: value } })
    })
  const id = (value) => find('input', (n) => n.props.id === value)
  return {
    events,
    press,
    all,
    find,
    button,
    change,
    id,
    text: () => words(tree.root),
    close: () => renderer.act(async () => tree.unmount()),
  }
}

let count = 0
async function test(title, fn) {
  try {
    await fn()
    count++
    console.log('PASS', title)
  } catch (error) {
    process.exitCode = 1
    console.error('FAIL', title, error.message, error.stack.split('\n').slice(1, 3).join('\n'))
  }
}

async function main() {
  await test('Body type is optional and allergies, diet and birthday carry forward', async () => {
    const ui = await screen('Physical', copy(sample))
    await ui.press(/^Next\b/)
    const payload = ui.events.next[0]
    assert.ok(payload)
    assert.deepEqual(payload.allergies, sample.allergies)
    assert.deepEqual(payload.dietTypes, sample.dietTypes)
    assert.equal(payload.birthdate, sample.birthdate)
    await ui.close()
  })
  await test('Required weight still prevents advancing', async () => {
    const ui = await screen('Physical', { ...copy(sample), weight: '' })
    if (!ui.button(/^Next\b/).props.disabled) await ui.press(/^Next\b/)
    assert.equal(ui.events.next.length, 0)
    await ui.close()
  })
  await test('Focusing an exercise duration keeps the saved minutes', async () => {
    const ui = await screen('Exercise', copy(sample))
    const field = ui.find('input', (n) => n.props.value === '30')
    await renderer.act(async () => {
      field.props.onFocus?.({ target: { select: noop }, currentTarget: { select: noop } })
    })
    assert.equal(field.props.value, '30')
    await ui.change(field, '35')
    assert.equal(ui.events.saves.at(-1).exerciseDurations.Walking, '35')
    await ui.close()
  })
  await test('Adding a custom concern keeps prior selections on Next', async () => {
    const ui = await screen('HealthGoals', copy(sample))
    const box = ui.find('input', (n) => n.props.type === 'text')
    await ui.change(box, 'Afternoon slump')
    await renderer.act(async () => {
      box.props.onKeyDown({ key: 'Enter', preventDefault: noop })
    })
    await ui.press(/^Next\b/)
    assert.deepEqual(ui.events.next[0].goals.sort(), [...sample.goals, 'Afternoon slump'].sort())
    await ui.close()
  })
  for (const [i, field] of ['healthIssues', 'healthProblems', 'additionalInfo'].entries()) {
    await test('New ' + field + ' after skipping is included', async () => {
      const ui = await screen('HealthSituations', { healthSituations: { skipped: true } })
      await ui.change(ui.all('textarea')[i], ' New answer ')
      const saved = ui.events.saves.at(-1).healthSituations
      assert.equal(saved.skipped, false)
      assert.equal(saved[field], 'New answer')
      await ui.close()
    })
  }
  await test('Blood notes after earlier skip reach review', async () => {
    const ui = await screen('BloodResults', { bloodResults: { skipped: true } })
    await ui.change(ui.all('textarea')[0], ' New notes ')
    await ui.press(/^Continue|^Next/)
    assert.deepEqual(ui.events.next[0].bloodResults, { skipped: false, reportIds: [], notes: 'New notes' })
    await ui.close()
  })
  await test('Blood upload after earlier skip reaches review', async () => {
    let uploaded = false
    const ui = await screen('BloodResults', { bloodResults: { skipped: true } }, async () =>
      response({ reports: uploaded ? [{ id: 'new' }] : [] }),
    )
    uploaded = true
    await renderer.act(async () => {
      await ui.find(stub, (n) => typeof n.props.onUploadComplete === 'function').props.onUploadComplete()
    })
    await ui.press(/^Continue|^Next/)
    assert.deepEqual(ui.events.next[0].bloodResults, { skipped: false, reportIds: ['new'], notes: '' })
    await ui.close()
  })
  await test('Failed report history request preserves saved links and notes', async () => {
    const initial = { bloodResults: { skipped: false, reportIds: ['original'], notes: 'Already recorded' } }
    const ui = await screen('BloodResults', initial, async () => response({}, 503))
    for (const save of ui.events.saves) assert.deepEqual(save.bloodResults, initial.bloodResults)
    await ui.press(/^Continue|^Next/)
    assert.deepEqual(ui.events.next[0].bloodResults, initial.bloodResults)
    await ui.close()
  })
  for (const [name, supplements, medications] of [
    ['neither', [], []],
    ['supplements only', sample.supplements, []],
    ['medicine only', [], sample.medications],
    ['both', sample.supplements, sample.medications],
  ]) {
    await test('Free path with ' + name + ' preserves list and never starts a review', async () => {
      const ui = await screen('Medications', copy({ medications, supplements }))
      await ui.press(/^(Next|Continue|Skip)/i)
      assert.deepEqual(ui.events.next, [{ medications }])
      assert.equal(ui.events.checks, 0)
      assert.deepEqual(ui.events.requests, [])
      await ui.close()
    })
  }
  await test('Checking supplements alone requests one analysis explicitly', async () => {
    const ui = await screen('Medications', { supplements: sample.supplements, medications: [] })
    await ui.press(/Check interactions/)
    assert.equal(ui.events.checks, 1)
    assert.deepEqual(ui.events.next, [{ medications: [] }])
    await ui.close()
  })
  for (const [step, name, dose, unit, id] of [
    ['Medications', 'Example medicine', '50', 'mcg', 'med-photo-timing-morning'],
    ['Supplements', 'Example supplement', '500', 'mg', 'photo-timing-evening'],
  ]) {
    await test('Manual ' + step + ' name, amount, units and timing survive Add', async () => {
      const ui = await screen(step, { medications: [], supplements: [] })
      await ui.press(/Type name/i)
      await ui.change(
        ui.find('input', (i) => i.props.type === 'text' && i.props.inputMode !== 'decimal'),
        name,
      )
      await ui.change(
        ui.find('input', (i) => i.props.inputMode === 'decimal'),
        dose,
      )
      await ui.change(ui.all('select')[0], unit)
      await ui.change(ui.id(id), true)
      await ui.press(step === 'Medications' ? /Add Medication/i : /Add Supplement/i)
      const list = ui.events.saves.at(-1)[step.toLowerCase()]
      assert.equal(list.length, 1)
      assert.equal(list[0].name.toLowerCase(), name.toLowerCase())
      assert.equal(list[0].dosage, dose + ' ' + unit)
      assert.match(list[0].timing[0], new RegExp(dose + ' ' + unit))
      assert.equal(list[0].scheduleInfo, 'Daily')
      assert.equal(ui.find('input', (i) => i.props.inputMode === 'decimal').props.value, '')
      assert.equal(ui.id(id).props.checked, false)
      await ui.close()
    })
    await test(step + ' removing the last product cannot restore an old list', async () => {
      const ui = await screen(step, copy(sample))
      const key = step.toLowerCase()
      const menu = ui.find('button', (b) => b.props.title === 'Options')
      await renderer.act(async () => {
        menu.props.onClick({ stopPropagation: noop })
      })
      await ui.press(/^Delete$/i)
      assert.deepEqual(ui.events.saves.at(-1)[key], [])
      assert.ok(!ui.text().includes(name))
      await ui.close()
    })
    for (const split of [false, true]) {
      await test(
        step + ' edit ' + (split ? 'preserves explicit split amount' : 'updates matching timing amount'),
        async () => {
          const base = copy(sample)
          const key = step.toLowerCase()
          const item = base[key][0]
          if (split) item.timing = [item.timing[0].replace(dose, '15')]
          const ui = await screen(step, base)
          const menu = ui.find('button', (b) => b.props.title === 'Options')
          await renderer.act(async () => {
            menu.props.onClick({ stopPropagation: noop })
          })
          await ui.press(/^Edit$/i)
          await ui.change(
            ui.find('input', (i) => i.props.inputMode === 'decimal'),
            '75',
          )
          await ui.press(step === 'Medications' ? /Update Medication/i : /Update Supplement/i)
          const edited = ui.events.saves.at(-1)[key][0]
          assert.equal(edited.dosage, '75 ' + unit)
          assert.equal(edited.timing[0], item.timing[0].replace(dose, '75'))
          assert.equal(edited.scheduleInfo, item.scheduleInfo)
          await ui.close()
        },
      )
    }
  }
  await test('Weekly explanation covers report access and credits', async () => {
    const ui = await screen('AIInsights')
    assert.match(ui.text(), /Insights/)
    assert.match(ui.text(), /credit/i)
    await ui.close()
  })
  await test('Review includes food restrictions and schedules', async () => {
    const ui = await screen('Review', copy(sample))
    for (const str of [
      'Peanuts',
      'vegetarian',
      'Example supplement',
      'Example medicine',
      '500 mg',
      '50 mcg',
      'Monday',
      'Friday',
    ])
      assert.ok(ui.text().toLowerCase().includes(str.toLowerCase()), 'Missing ' + str)
    await ui.close()
  })
  for (const reason of ['stale_health_setup_payload', 'missing_health_setup_version', null]) {
    await test('Confirmation ' + (reason || 'succeeds') + ' and redirects only on success', async () => {
      const ui = await screen('Review', copy(sample), async (path, opts) => {
        if (opts?.method === 'POST')
          return response(reason ? { success: true, skipped: true, reason } : { success: true })
        return response({ data: { ...copy(sample), allergies: ['Another allergy'] } })
      })
      await ui.press(/Confirm/i)
      assert.equal(location.href === '/dashboard', !reason)
      if (reason) assert.ok(messages.length || /retry|try again|reload|refresh/i.test(ui.text()))
      await ui.close()
    })
  }
  for (const approved of [false, true]) {
    await test(
      'Terms receipt must match signed-in account before proceeding (' + (approved ? 'matching' : 'other') + ')',
      async () => {
        const ui = await screen('Gender', '', async (path, opts) => {
          assert.equal(path, '/api/terms')
          if (opts?.method !== 'POST') return response({ accepted: false })
          return response({ userId: approved ? 'example' : 'other', version: 'example', accepted: true })
        })
        await ui.press(/^Female$/i)
        assert.ok(ui.button(/^Continue/i).props.disabled)
        await ui.change(ui.id('agree-terms'), true)
        await ui.press(/^Continue/i)
        assert.equal(ui.events.next.length, approved ? 1 : 0)
        if (approved) assert.deepEqual(ui.events.next[0], { gender: 'female', termsAccepted: true })
        await ui.close()
      },
    )
  }
  await test('An invalid step number opens the first screen', async () => {
    location.search = '?step=bad'
    const ui = await screen('default', {}, async (path) =>
      response(path.includes('scope=health-setup') ? { data: copy(sample) } : {}),
    )
    assert.ok(ui.id('agree-terms'))
    await ui.close()
  })
  for (const number of [3, 4, 5, 9]) {
    await test('Opening step ' + number + ' before the saved profile arrives preserves answers', async () => {
      let finish
      const waiting = new Promise((resolve) => {
        finish = resolve
      })
      const data = {
        ...copy(sample),
        healthSituations: {
          healthIssues: 'Tired afternoons',
          healthProblems: 'Concern',
          additionalInfo: 'Evening work',
          skipped: false,
        },
        bloodResults: { notes: 'Initial note', skipped: false, reportIds: ['first'] },
      }
      const posts = []
      location.search = '?step=' + number
      const ui = await screen('default', {}, async (path, opts) => {
        if (path === '/api/user-data?scope=health-setup') return waiting
        if (path === '/api/reports/list') return response({ reports: [{ id: 'first' }] })
        if (path === '/api/user-data' && opts.method === 'POST') posts.push(JSON.parse(opts.body))
        return response({ success: true })
      })
      await renderer.act(async () => {
        finish(response({ data }))
      })
      for (const saved of posts) {
        if (number === 3) assert.deepEqual(saved.exerciseDurations, data.exerciseDurations)
        if (number === 4) assert.deepEqual(saved.goals, data.goals)
        if (number === 5) assert.deepEqual(saved.healthSituations, data.healthSituations)
        if (number === 9) assert.deepEqual(saved.bloodResults, data.bloodResults)
      }
      if (number === 3) assert.ok(ui.all('input').some((n) => n.props.value === '30'))
      if (number === 4) assert.ok(ui.all('button').some((n) => n.props['aria-label'] === 'Remove Energy'))
      if (number === 5) assert.equal(ui.all('textarea')[0]?.props.value, 'Tired afternoons')
      if (number === 9) assert.equal(ui.all('textarea')[0]?.props.value, 'Initial note')
      await ui.close()
    })
  }
  for (const mode of ['empty', 'supplements', 'check']) {
    await test('Steps 7–10 via ' + mode + ' and Back never repeat a paid check', async () => {
      const initial = { ...copy(sample), supplements: mode === 'empty' ? [] : sample.supplements, medications: [] }
      location.search = '?step=7'
      let analyses = 0
      const ui = await screen('default', {}, async (path, opts) => {
        if (path === '/api/user-data?scope=health-setup') return response({ data: initial })
        if (path === '/api/interaction-history') return response({ analyses: [] })
        if (path === '/api/analyze-interactions') {
          analyses++
          return response({
            success: true,
            analysis: { reviewVersion: 2, reviewComplete: true, overallRisk: 'low', interactions: [] },
          })
        }
        if (path === '/api/reports/list') return response({ reports: [] })
        return response({ success: true })
      })
      assert.equal(analyses, 0)
      await ui.press(mode === 'check' ? /Check interactions/ : /^(Next|Continue|Skip)/i)
      if (location.search === '?step=8') {
        await ui.press(/^Back to Medications/i)
        assert.equal(location.search, '?step=7')
        await ui.press(/^(Next|Continue|Skip)/i)
        if (location.search === '?step=8') await ui.press(/^Continue/i)
      }
      assert.equal(location.search, '?step=9')
      await ui.press(/^Skip for now/i)
      assert.equal(location.search, '?step=10')
      assert.equal(analyses, mode === 'check' ? 1 : 0)
      await ui.close()
    })
  }
  await test('Failed profile load offers a retry without saving blank fields', async () => {
    location.search = '?step=5'
    const ui = await screen('default', {}, async () => response({}, 503))
    assert.equal(ui.events.requests.includes('/api/user-data'), false)
    assert.match(ui.text(), /retry|try again|reload|refresh/i)
    assert.equal(ui.all('textarea').length, 0)
    await ui.close()
  })
  await test('Delayed report history never restores a skipped set of notes', async () => {
    let done
    const history = new Promise((resolve) => {
      done = resolve
    })
    const ui = await screen(
      'BloodResults',
      { bloodResults: { notes: 'Old notes', reportIds: ['first'], skipped: false } },
      () => history,
    )
    await ui.press(/^Skip for now/)
    const before = ui.events.saves.length
    await ui.close()
    await renderer.act(async () => {
      done(response({ reports: [{ id: 'first' }] }))
    })
    assert.deepEqual(ui.events.next[0].bloodResults, { reportIds: [], notes: '', skipped: true })
    assert.equal(ui.events.saves.length, before)
  })
  for (const step of ['Supplements', 'Medications']) {
    await test(step + ' partial entry must be added or cleared before continuing', async () => {
      const ui = await screen(step, copy(sample))
      await ui.press(/Type name/i)
      await ui.change(
        ui.find('input', (n) => n.props.type === 'text' && n.props.inputMode !== 'decimal'),
        'Unconfirmed item',
      )
      const next = step === 'Medications' ? /Continue without checking/i : /^Next/i
      if (step === 'Medications') await ui.press(/Check interactions/)
      await ui.press(next)
      assert.equal(ui.events.next.length, 0)
      assert.equal(ui.events.checks, 0)
      await ui.press(/Clear entry/i)
      await ui.press(next)
      assert.equal(ui.events.next.length, 1)
      assert.equal(ui.events.checks, 0)
      await ui.close()
    })
  }
  await test('An overdue background refresh cannot undo a newer local edit', async () => {
    location.search = '?step=5'
    let finish,
      reads = 0
    const waiting = new Promise((resolve) => {
      finish = resolve
    })
    const ui = await screen('default', {}, async (path) => {
      if (path === '/api/user-data?scope=health-setup')
        return reads++ === 0 ? response({ data: copy(sample) }) : waiting
      return response({ success: true })
    })
    await renderer.act(async () => {
      tick()
    })
    assert.equal(reads, 2)
    await ui.change(ui.all('textarea')[0], 'Late afternoon fatigue')
    await renderer.act(async () => {
      finish(response({ data: copy(sample) }))
    })
    await ui.press(/^11\s*Review/i)
    assert.match(ui.text(), /Late afternoon fatigue/i)
    await ui.close()
  })
  await test('A clean refresh shows an exercise duration changed on another device', async () => {
    location.search = '?step=11'
    let reads = 0
    const ui = await screen('default', {}, async (path) => {
      if (path === '/api/user-data?scope=health-setup')
        return response({
          data:
            reads++ === 0
              ? copy(sample)
              : { ...copy(sample), exerciseDurations: { Walking: '45' }, healthSetupUpdatedAt: 77 },
        })
      return response({ success: true })
    })
    assert.match(ui.text(), /30\s*min/i)
    await renderer.act(async () => {
      tick()
    })
    assert.equal(reads, 2)
    assert.match(ui.text(), /45\s*min/i)
    await ui.close()
  })
  for (const variant of ['matching', 'allergies', 'medication', 'schedule', 'duration', 'unavailable']) {
    await test('Confirm after repeated save rechecks stored answers (' + variant + ')', async () => {
      const current = copy(sample)
      if (variant === 'allergies') current.allergies = ['Other']
      if (variant === 'medication') current.medications[0].dosage = '75 mcg'
      if (variant === 'schedule') current.supplements[0].scheduleInfo = 'Sunday'
      if (variant === 'duration') current.exerciseDurations.Walking = '15'
      const ui = await screen('Review', copy(sample), async (path, opts) => {
        if (opts?.method === 'POST') return response({ success: true, skipped: true, reason: 'repeat_write_guard' })
        return variant === 'unavailable' ? response({}, 503) : response({ data: current })
      })
      await ui.press(/Confirm/i)
      assert.deepEqual(ui.events.requests, ['/api/user-data', '/api/user-data?scope=health-setup'])
      assert.equal(location.href === '/dashboard', variant === 'matching')
      if (variant !== 'matching') assert.match(ui.text(), /refresh|retry|try again/i)
      await ui.close()
    })
  }
  for (const step of ['Medications', 'Supplements']) {
    await test(step + ' reject invalid product and per-time amounts', async () => {
      const ui = await screen(step, { medications: [], supplements: [] })
      await ui.press(/Type name/i)
      await ui.change(
        ui.find('input', (n) => n.props.type === 'text' && n.props.inputMode !== 'decimal'),
        'Fictional name',
      )
      const dose = ui.find('input', (n) => n.props['aria-label'] === 'Dosage')
      await ui.change(ui.id(step === 'Medications' ? 'med-photo-timing-morning' : 'photo-timing-evening'), true)
      const add = step === 'Medications' ? /Add Medication/i : /Add Supplement/i
      for (const value of [' ', '-1', '0', 'abc', '1..5']) {
        await ui.change(dose, value)
        assert.ok(ui.button(add).props.disabled, value)
      }
      await ui.change(dose, '0.5')
      assert.equal(ui.button(add).props.disabled, false)
      assert.ok(ui.all('select')[1].props.disabled)
      const time = ui.find('input', (n) => / amount$/i.test(n.props['aria-label']))
      await ui.change(time, '-2')
      assert.ok(ui.button(add).props.disabled)
      await ui.change(time, '0.25')
      assert.equal(ui.button(add).props.disabled, false)
      assert.equal(ui.all('select')[1].props.disabled, false)
      await ui.close()
    })
  }
  console.log(count + ' offline onboarding checks passed')
}
main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
