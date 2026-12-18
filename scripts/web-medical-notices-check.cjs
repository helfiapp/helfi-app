#!/usr/bin/env node
// Offline safety checks. No login, provider, database, or browser.
'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const source = file => fs.readFileSync(file, 'utf8')
function load(file, dependencies = {}) {
  const { outputText } = ts.transpileModule(source(file), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  })
  const exports = {}
  vm.runInNewContext(outputText, { exports, require(id) {
    if (id === 'react/jsx-runtime') return require(id)
    assert.ok(Object.hasOwn(dependencies, id), 'Unexpected import ' + id)
    return dependencies[id]
  } })
  return exports
}
const notice = load('components/MedicalNotice.tsx')
const render = (component, props) => renderToStaticMarkup(React.createElement(component, props))
const warnings = {
  clinical: /emergency services.*000/, chat: /emergency services/, foodChat: /allergens/,
  interactions: /doctor or pharmacist/, nutrition: /medication doses/, labs: /original report/,
  report: /doctor/, coach: /clinician/, mood: /crisis/, device: /readings/,
  hydration: /fluid limits/, exercise: /health professional/, targets: /dietitian/, general: /professional/,
}
for (const [kind, pattern] of Object.entries(warnings)) {
  const html = render(notice.default, { kind })
  assert.match(html, /role="note"/)
  assert.match(html, /Not medical advice/)
  assert.match(html, pattern)
  assert.doesNotMatch(html, /hidden|opacity-0/)
}

let path
const nav = load('app/insights/issues/[issueSlug]/IssueSectionNav.tsx', {
  '@/components/MedicalNotice': notice, 'next/link': 'a', 'next/navigation': { usePathname: () => path },
})
const routes = { '': 'report', overview: 'report', 'medications/working': 'interactions',
  'supplements/suggested': 'interactions', interactions: 'interactions', labs: 'labs',
  'exercise/avoid': 'exercise', 'nutrition/suggested': 'nutrition' }
for (const [route, kind] of Object.entries(routes)) {
  path = '/insights/issues/sample/' + route
  const html = render(nav.default, { issueSlug: 'sample', sections: ['overview', 'labs', 'medications', 'nutrition'] })
  assert.match(html, warnings[kind], route)
}

function inOrder(file, ...parts) {
  const text = source(file)
  let offset = 0
  for (const part of parts) {
    const at = text.indexOf(part, offset)
    assert.ok(at >= 0, file + ' missing or misplaced ' + part)
    offset = at + part.length
  }
}
const clinical = '<MedicalNotice kind="clinical"'
for (const area of ['symptoms', 'medical-images']) {
  const summary = area === 'symptoms' ? '{result.summary &&' : '{analysisResult?.summary &&'
  inOrder('app/' + area + '/page.tsx', clinical, 'ref={resultRef}', clinical, summary)
  inOrder('app/' + area + '/history/page.tsx', clinical, '{isExpanded &&')
}
for (const file of ['components/VoiceChat.tsx', 'app/medical-images/MedicalImageChat.tsx',
  'app/symptoms/SymptomChat.tsx', 'app/insights/issues/[issueSlug]/SectionChat.tsx']) {
  inOrder(file, '<MedicalNotice', '<form', '<textarea')
}
for (const area of ['health-tips', 'health-tips/history']) {
  inOrder('app/' + area + '/page.tsx', '<MedicalNotice kind="coach"', 'blocks.map')
}
inOrder('components/reports/LabReportUpload.tsx', '<MedicalNotice kind="labs"', 'type="file"')
inOrder('app/insights/issues/[issueSlug]/layout.tsx', '<IssueSectionNav', '{children}')
inOrder('app/insights/weekly-report/WeeklyDataExplorer.tsx', '<MedicalNotice', '<DetailContent')
inOrder('app/onboarding/page.tsx', 'Latest Analysis Results', '<MedicalNotice kind="interactions"', 'Previous Analysis History', '<MedicalNotice kind="interactions"')
inOrder('app/insights/weekly-report/WeeklyReportClient.tsx', '<MedicalNotice kind="report"', 'replaceIsoDates(summaryText)')
inOrder('app/insights/weekly-report/print/weekly-report-print-client.tsx', '<MedicalNotice kind="report"', 'Data used this week')
inOrder('app/food/page.tsx', '>Health check</div>', '<MedicalNotice kind="nutrition"', 'healthCheckResult.summary', '>Review your meal', '<MedicalNotice kind="nutrition"')
console.log('PASS Web medical warnings, section links, results, history, chats, food checks and printable reports')

const details = load('lib/insights/detail-bullets.ts')
const proposed = details.buildDetailBullets({ variant: 'suggested', suggestion: 'Synthetic dosage instruction' }).join(' ')
assert.doesNotMatch(proposed, /Synthetic dosage instruction|How to try it/)
assert.match(proposed, /Do not start or change treatment/)
for (const area of ['medications', 'supplements', 'nutrition', 'exercise']) {
  const base = 'app/insights/issues/[issueSlug]/' + area + '/'
  for (const section of ['working','suggested','avoid']) {
    const content = source(base + section + '/page.tsx')
    assert.doesNotMatch(content, /Suggested protocol|are flagging as risky|already cover|already covered|keep monitoring/i)
  }
}
console.log('PASS empty results avoid false reassurance and medication suggestions omit protocols')
