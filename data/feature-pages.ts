export type FeaturePageImage = {
  src: string
  alt: string
  width?: number
  height?: number
  kind?: 'phone' | 'photo'
}

export type FeaturePageContent = {
  slug: string
  title: string
  banner: string
  summary: string
  headline: string
  intro: string
  tips: [string, string][]
  seo: { title: string; description: string }
}

function feature(slug: string, title: string, banner: string, summary: string, headline: string,
  intro: string, tips: FeaturePageContent['tips']): FeaturePageContent {
  return { slug, title, banner, summary, headline, intro, tips, seo: { title, description: summary } }
}

export const featurePages = [
  feature('nutrition-food', 'Food Diary', '/WEBSITE IMAGES/FOOD DIARY/FOOD DIARY BANNER.jpg',
    'Photograph lunch, scan a packet or log a cup of tea. See how each entry fits into your day.',
    'From your plate to your diary',
    'Start with a photo when you’re eating out, or build a meal ingredient by ingredient at home. Review your portions before saving.',
    [
      ['What does the photo pick up?', 'Keep the whole plate in view. Check the foods Helfi suggests and add anything hard to see, like cooking oil or dressing. Calories and portions are estimates.'],
      ['Where do the calories go?', 'Choose a meal and check the time. Once you save, your diary shows the meal alongside daily energy and nutrient totals. Switch between kcal and kJ.'],
      ['What happens when I add a drink?', 'Pick a drink and volume in Water Intake. For tea with honey, the drink goes into your water log and the honey adds calories to your diary.'],
    ]),
  feature('health-tracking', 'Health Tracking', '/WEBSITE IMAGES/HEALTH TRACKING/HEALTH TRACKING BANNER.jpg',
    'Learn how to check the source of your activity data and manage sharing permissions.',
    'See what your walks add up to',
    'A short walk to the shops can be easy to forget. Bring in activity from a supported device and look at movement across the week.',
    [
      ['Which devices can I use?', 'Look under Your devices for Fitbit and Garmin Connect. Apple Health is available on iPhone. The information you can bring in depends on the device and permissions.'],
      ['What gets shared?', 'Choose the information to share when you connect. Check the connection and permissions if an activity is missing.'],
      ['Where can I see changes?', 'Open a weekly report in Insights and choose Charts to compare the minutes you logged on different days. Report access depends on your plan or credits.'],
    ]),
  feature('daily-check-ins', 'Daily Check-ins', '/screenshots/hero/hero-poster.jpg',
    'Rate how you feel, add a note and choose a reminder that fits your routine.',
    'Remember how today felt',
    'Give energy or sleep a quick rating. A few words about your day can make that number much more meaningful when you look back.',
    [
      ['How do I get started?', 'Complete Health Setup and choose what you want to track. Open Daily Check-In from your dashboard to rate each item.'],
      ['Can I compare two ratings?', 'Open Trends, pick a period and choose Compare. Look at energy alongside sleep quality, for example.'],
      ['Can Helfi remind me?', 'Choose a time in Reminders, check your time zone and allow notifications on your device.'],
    ]),
  feature('mood-tracking', 'Mood Tracker', '/news-images/what-is-next-for-helfi.png',
    'Pick a face, capture a memory and see how your mood changes over time.',
    'Give a good day a little context',
    'Was it the afternoon walk, time with family or a quiet hour to yourself? Add a tag or write a few lines while it’s fresh.',
    [
      ['How quickly can I check in?', 'Choose one of seven faces, from Terrible to Amazing. Add a feeling or activity if you want to remember what was happening.'],
      ['What if I want to write more?', 'Open Journal, choose a prompt or start with your own words. Give the entry a title so you can find it again.'],
      ['How do I look back?', 'In History, switch the date range. Wave shows how your mood moved over time. Pie shows how often you picked each mood.'],
    ]),
  feature('ai-insights', 'AI Insights', '/WEBSITE IMAGES/AI INSIGHTS/AI INSIGHTS BANNER.png',
    'Check which entries went into a weekly report, view your macros and compare daily calories.',
    'Look closer at a change in your week',
    'If Friday looks different, open the chart and check the entries behind it. A quieter day in your diary might simply mean you logged less.',
    [
      ['What goes into a report?', 'Helfi uses the entries available for that week. Open the report to see which data was included. Full reports may require a plan or credits.'],
      ['How do I compare weeks?', 'Choose an earlier date under Previous reports and open the same chart or group of entries.'],
      ['Can I focus on one concern?', 'Select a tracked issue in Insights to review its rating and available notes. These observations can help you prepare questions for a clinician.'],
    ]),
  feature('talk-to-helfi', 'Talk to Helfi', '/WEBSITE IMAGES/TALK TO HELFI/WOMAN ON COUCH.jpg',
    'Ask how to log a meal, answer a follow-up and find the photo options.',
    'Keep the conversation going',
    'Start with a question about a meal photo. Tell Helfi which phone you use so it can suggest the next step.',
    [
      ['How do I use my voice?', 'Choose Log food or exercise in a supported web browser, start voice input and allow microphone access. You can also type. Voice options vary by device and account.'],
      ['Can I check a meal first?', 'Review the food, serving size and estimated nutrition. Make any changes before you confirm the entry. AI requests can use credits.'],
      ['Where are my chats?', 'Open the chat list on the web to revisit a saved conversation. On the phone, a recent conversation can be stored on that device.'],
    ]),
  feature('supplement-safety', 'Supplement Safety', '/WEBSITE IMAGES/FOOD DIARY/WOMAN MAKING FOOD.jpg',
    'Find the photo options for a supplement label or look up a product by name.',
    'Bring your routine into one list',
    'Keep names, amounts and timing together so you can explain what you take without trying to remember every label.',
    [
      ['Can I photograph the label?', 'Choose Use photos and capture the front and back. Check the name and amount against the pack before saving.'],
      ['How do I add a medication?', 'Enter the product name, the dose you already take and your usual schedule. Keep this list up to date when anything changes.'],
      ['What can a check tell me?', 'A check can miss interactions. Review the discussion notes with a pharmacist or doctor before making any changes.'],
    ]),
  feature('lab-reports', 'Lab Reports', '/WEBSITE IMAGES/AI INSIGHTS/GUY IN GYM.jpg',
    'Review how files are handled, choose a report source and find the notes field.',
    'Keep the details behind a result',
    'A date, a report and a short note can help you remember what you wanted to ask at your next appointment.',
    [
      ['Which files can I add?', 'Choose a PDF or a clear JPG or PNG. Read the sharing and processing information before continuing.'],
      ['Where do I put my notes?', 'Open Blood Results in Health Setup to add context to your blood results. Include a date if you’re referring to a particular test.'],
      ['How can I compare results?', 'When a weekly report includes lab uploads, review the available markers. Check values and units against the original reports and ask your clinician to interpret them.'],
    ]),
  feature('health-image-notes', 'Health Image Notes', '/news-images/blog-banner.png',
    'Choose a photo, request image notes and ask a follow-up about lighting.',
    'Remember what you wanted to ask',
    'A photo can help you explain what you noticed. Use the notes to prepare for a conversation with a health professional.',
    [
      ['How do I add a photo?', 'Choose a photo or use the camera. Check the image and review the information about AI processing before you continue.'],
      ['Can I ask another question?', 'Open the notes and ask a follow-up. The notes can be wrong and cannot diagnose a condition.'],
      ['What appears in History?', 'Choose Save to history to keep an image with its notes. Reopen that entry by date when you need it.'],
    ]),
  feature('symptom-tracking', 'Health Notes', '/WEBSITE IMAGES/AI INSIGHTS/WOMAN IN FRONT OF FIREPLACE.jpg',
    'Find a symptom in the list or describe it in your own words. Add when it started and review your note.',
    'Take the guesswork out of remembering',
    'Write down when a symptom started and what was happening at the time. Bring those details to your next appointment.',
    [
      ['What can I record?', 'Choose a symptom, enter how long it has lasted and add anything you noticed, such as when it tends to happen.'],
      ['What do the notes include?', 'Review your description and suggested questions. You can ask a follow-up. AI notes can miss details and do not provide a diagnosis.'],
      ['Where are earlier entries?', 'Open History, choose a date and select View details to read your earlier notes.'],
    ]),
]

export const featurePageSlugs = featurePages.map(page => page.slug)
export function getFeaturePage(slug: string) {
  return featurePages.find(page => page.slug === slug) || null
}
