// No email, database or network access. Exercise the actual provider command and SNS verifier.
require('ts-node').register({ transpileOnly: true, compilerOptions: { module: 'commonjs', moduleResolution: 'node' } })
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const { topic, attemptTag, configurationSet, campaignHtml, readEvent, deliveryStatus } = require('../lib/campaign-events')
const { authentic } = require('../lib/campaign-sns')
const { Resend } = require('../lib/email-client')
const { SESv2Client } = require('@aws-sdk/client-sesv2')
const attempt = crypto.randomUUID()
const mail = {
  tags: { [attemptTag]: [attempt], 'ses:configuration-set': [configurationSet] },
  source: 'Helfi Team <support@helfi.ai>', messageId: 'example', destination: ['sample@example.invalid'],
  timestamp: new Date().toISOString(),
}
async function run() {
  const event = (eventType, extra = {}) => readEvent({ eventType, mail, ...extra })
  assert.equal(event('Delivery').kind, 'Delivered')
  assert.equal(event('Send', { mail: { ...mail, tags: {} } }), null)
  assert.equal(event('Open', { open: { isBotEvent: 'Likely' } }), null)
  assert.equal(event('Bounce', { bounce: { bounceType: 'Permanent' } }).stop, true)
  assert.equal(event('Bounce', { bounce: { bounceType: 'Transient' } }).stop, false)
  assert.equal(event('Complaint').stop, true)
  assert.equal(event('Subscription', { subscription: { newTopicPreferences: { unsubscribeAll: true } } }).stop, true)
  assert.equal(event('Click', { click: { link: 'https://helfi.ai/dashboard?personal=yes' } }), null)
  assert.equal(event('Click', { click: { link: 'https://helfi.ai/features/ai-insights' } }).label, 'Weekly reports')
  assert.equal(deliveryStatus([event('Send'), event('Delivery'), event('DeliveryDelay')], true, false), 'Delivered')
  assert.equal(deliveryStatus([event('Bounce'), event('Delivery')], true, false), 'Bounced')
  assert.equal(deliveryStatus([event('Open')], true, false), 'Accepted')
  const html = campaignHtml('<a href="https://helfi.ai/dashboard">App</a><a href="https://helfi.ai/api/unsubscribe?email=test">Stop</a><a href="mailto:support@helfi.ai">Reply</a>')
  assert.match(html, /<a href="https:\/\/helfi.ai\/dashboard"/)
  assert.match(html, /<a ses:no-track href="https:\/\/helfi.ai\/api\/unsubscribe/)
  assert.match(html, /<a ses:no-track href="mailto:/)

  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 })
  const cert = async () => publicKey
  const message = { Message: '{}', MessageId: 'sample', Subject: 'SES', Timestamp: mail.timestamp, TopicArn: topic, Type: 'Notification',
    SigningCertURL: 'https://sns.ap-southeast-2.amazonaws.com/SimpleNotificationService-test.pem', SignatureVersion: '2' }
  const payload = 'Message\n{}\nMessageId\nsample\nSubject\nSES\nTimestamp\n' + mail.timestamp + '\nTopicArn\n' + topic + '\nType\nNotification\n'
  message.Signature = crypto.sign('RSA-SHA256', Buffer.from(payload), privateKey).toString('base64')
  assert(await authentic(message, cert))
  for (const bad of [{ Message: 'changed' }, { SignatureVersion: '1' }, { TopicArn: 'other' }, { SigningCertURL: 'https://example.invalid/cert' }]) {
    assert.equal(await authentic({ ...message, ...bad }, cert), false)
  }
  process.env.EMAIL_PROVIDER = 'ses'
  process.env.HELFI_AWS_SES_REGION = 'ap-southeast-2'
  let command
  SESv2Client.prototype.send = async c => { command = c.input; return { MessageId: 'sample' } }
  const client = new Resend()
  const options = { from: mail.source, to: mail.destination[0], subject: 'Test', html: '<p>Sample</p>' }
  await client.emails.send(options)
  assert.equal(command.ConfigurationSetName, undefined)
  assert.equal(command.EmailTags, undefined)
  await client.emails.send({ ...options, campaignId: attempt })
  assert.equal(command.ConfigurationSetName, configurationSet)
  assert.equal(command.EmailTags[0].Value, attempt)
  console.log('Campaign checks passed. No messages sent.')
}
run().catch(() => { console.error('Campaign check failed'); process.exitCode = 1 })
