// Offline only. Exercise the real parameterised audience query on a synthetic SQLite database.
// Run with Node 24. No application environment, database connection or email transport is needed.
const { DatabaseSync } = require('node:sqlite')
const { createHash } = require('node:crypto')
const assert = require('node:assert/strict')
require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'commonjs', moduleResolution: 'node' } })
const db = new DatabaseSync(':memory:')
const day = 86400000
const now = new Date('2026-12-19T15:00:00Z')
const ago = (days, offset = 0) => new Date(now.getTime() - day * days + offset).toISOString()
const address = key => key + '@fixtures.invalid.au'
const digest = value => createHash('sha256').update(value).digest('hex')

// Adapt only PostgreSQL built-ins and syntax. Keep the audience joins, conditions and bound parameters.
db.function('encode', (value, encoding) => value)
db.function('sha256', digest)
db.function('convert_to', (value, encoding) => value)
db.function('strpos', (value, search) => value == null ? null : value.indexOf(search) + 1)
db.function('regexp', (pattern, value) => Number(new RegExp(pattern).test(value || '')))
db.aggregate('bool_or', { start: 0, step: (a, b) => a || b })
const prisma = {
  $queryRaw(strings, ...args) {
    const sql = strings.join('?')
      .replace('= ANY(?::text[])', 'IN (SELECT value FROM json_each(?))')
      .replace('CAST(a."createdAt" AS date)', 'date(a."createdAt")')
      .replace('left(trim(g.name),2)', 'substr(trim(g.name),1,2)')
      .replaceAll(' ~ ', ' REGEXP ')
    const values = args.map(v => v instanceof Date ? v.toISOString()
      : Array.isArray(v) ? JSON.stringify(v) : typeof v === 'boolean' ? Number(v) : v)
    return db.prepare(sql).all(...values).map(r => ({ ...r, createdAt: new Date(r.createdAt) }))
  },
}
require.cache[require.resolve('../lib/prisma')] = { exports: { prisma } }
const { audience } = require('../lib/campaign-audience')

db.exec(`
  CREATE TABLE User (id, email, name, createdAt, emailVerified, gender, weight, height);
  CREATE TABLE Waitlist (email, name, createdAt, unsubscribed);
  CREATE TABLE AdminUser (email);
  CREATE TABLE PartnerOutreachContact (email, unsubscribed);
  CREATE TABLE PractitionerOutreachContact (email, unsubscribed);
  CREATE TABLE HelfiCampaignStop (address);
  CREATE TABLE HelfiCampaignMessage (recipient, receipt, startedAt, userId);
  CREATE TABLE FoodLog (userId, createdAt);
  CREATE TABLE WaterLog (userId, createdAt);
  CREATE TABLE HealthJournalEntry (userId, createdAt);
  CREATE TABLE ExerciseEntry (userId, createdAt, source);
  CREATE TABLE HealthGoal (userId, name);
  CREATE TABLE CreditTopUp (userId, amountCents, source, purchasedAt, expiresAt);
  CREATE TABLE Subscription (userId, source, stripeSubscriptionId, monthlyPriceCents, startDate, endDate);
`)
function add(table, ...values) {
  db.prepare('INSERT INTO ' + table + ' VALUES (' + values.map(() => '?').join(',') + ')').run(...values)
}
const member = (id, created = ago(7), verified = true, email = address(id), name = 'Jordan Lee') =>
  add('User', id, email, name, created, verified ? created : null, null, null, null)
const people = (group, extra = {}) => audience({ group, ...extra }, now)
const ids = async (group, extra) => (await people(group, extra)).map(p => p.userId)

async function run() {
  process.env.HELFI_CAMPAIGN_EXCLUDED_EMAILS = address('excluded')
  member('starter', ago(7), true, address('starter'), '<script>')
  member('sync')
  add('ExerciseEntry', 'sync', ago(2), 'FITBIT')
  member('partial')
  add('HealthGoal', 'partial', '__HEALTH_SETUP_META__')
  member('muted')
  add('HealthGoal', 'muted', '__HEALTH_SETUP_META__')
  add('HealthGoal', 'muted', '__HEALTH_SETUP_REMINDER_DISABLED__')
  member('completed')
  db.exec("UPDATE User SET gender='sample', height=1, weight=1 WHERE id='completed'")
  add('HealthGoal', 'completed', 'sample')
  member('single')
  add('FoodLog', 'single', ago(2))
  add('WaterLog', 'single', ago(2, 500))
  member('repeat')
  add('ExerciseEntry', 'repeat', ago(2), 'MANUAL')
  add('HealthJournalEntry', 'repeat', ago(1))
  member('paid')
  add('CreditTopUp', 'paid', 500, 'stripe:cs_live_XYZ', ago(6), ago(-10))
  add('WaterLog', 'paid', ago(2))
  member('plan')
  add('Subscription', 'plan', 'stripe', 'sub_XYZ', 1000, ago(6), ago(-10))
  member('trial')
  add('CreditTopUp', 'trial', 500, 'stripe:cs_test_XYZ', ago(6), ago(-10))
  add('Subscription', 'trial', 'admin', 'sub_XYZ', 1000, ago(6), ago(-10))
  assert.deepEqual(await ids('paying'), ['paid', 'plan'])
  assert.deepEqual(await ids('once'), ['single'])
  assert.deepEqual(await ids('regular'), ['repeat'])
  assert.deepEqual(await ids('setup'), ['partial'])
  assert.deepEqual(await ids('starting'), ['completed', 'muted', 'starter', 'sync', 'trial'])
  assert.equal((await people('all', { query: 'starter' }))[0].firstName, 'there')
  assert.equal((await people('all', { query: 'JORDAN' }))[0].firstName, 'Jordan')
  assert.deepEqual(await ids('all', { query: "%' OR 1=1 --" }), [])
  const base = await ids('week')
  assert.equal(base.length, 10)
  member('early', ago(7, 1))
  member('late', ago(8))
  member('last', ago(8, 1))
  member('prior')
  add('HelfiCampaignMessage', address('prior'), 'accepted', ago(2), null)
  member('renamed')
  add('HelfiCampaignMessage', address('previous'), 'accepted', ago(3), 'renamed')
  member('rejected', ago(7), true, 'invalid..contact@fixtures.invalid.au')
  member('review', ago(7), true, address('apple-review'))
  for (const key of ['excluded', 'test42', 'noreply', 'person+test', 'admin', 'stop', 'optout', 'partner', 'practitioner']) member(key)
  member('internal', ago(7), true, 'fixture@helfi.ai')
  member('unverified', ago(7), false)
  add('AdminUser', address('admin').toUpperCase())
  add('HelfiCampaignStop', digest(address('stop')))
  add('Waitlist', address('optout'), 'Sample', ago(8), 1)
  add('PartnerOutreachContact', address('partner'), 1)
  add('PractitionerOutreachContact', address('practitioner'), 1)
  for (const k of ['single', 'unverified', 'new']) add('Waitlist', address(k), 'Sample', ago(10), 0)
  assert.deepEqual(await ids('week'), [...base, 'last'].sort())
  assert.deepEqual(await ids('waitlist'), [null, 'single'])
  assert.deepEqual(await ids('custom', { emails: ['  ' + address('single').toUpperCase(), address('single'), address('absent'), address('new'), address('admin'), address('unverified')] }), [null, 'single'])
  assert.deepEqual(await ids('all', { emails: [] }), [])
  assert.deepEqual(await ids('custom'), [])
  await assert.rejects(people('anything'))
  db.exec("DELETE FROM User WHERE id='repeat'")
  assert.deepEqual(await ids('regular'), [])
  const [p] = await people('all')
  assert.deepEqual(Object.keys(p).sort(), ['createdAt', 'email', 'firstName', 'userId', 'variant'])
  console.log('Campaign audience passed: five exclusive variants, eligibility, day seven, suppression, privacy and filters. No live access.')
}
run().catch(e => { console.error(e); process.exitCode = 1 }).finally(() => db.close())
