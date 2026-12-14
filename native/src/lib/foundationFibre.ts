// USDA Foundation, 18 Dec 2025. Total dietary fibre (2033) per 100 g where 1079 was absent.
const recorded: Record<string, [string, number]> = {
  1104705: ["Flour, soy, defatted", 24.3],
  2346396: ["Oats, whole grain, rolled, old fashioned", 10.42],
  2346397: ["Oats, whole grain, steel cut", 11.95],
  2346401: ["Potatoes, russet, without skin, raw", 14.93],
  2346402: ["Potatoes, red, without skin, raw", 13.79],
  2346403: ["Potatoes, gold, without skin, raw", 13.83],
  2346404: ["Sweet potatoes, orange flesh, without skin, raw", 4.441],
  2644285: ["Beans, black, canned, sodium added, drained and rinsed", 6.688],
  2644286: ["Beans, navy, canned, sodium added, drained and rinsed", 6.85],
  2644287: ["Beans, cannellini, canned, sodium added, drained and rinsed", 6.763],
  2644288: ["Chickpeas (garbanzo beans, bengal gram), canned, sodium added, drained and rinsed", 5.925],
  2644289: ["Beans, kidney, dark red, canned, sodium added, sugar added, drained and rinsed", 7.013],
  2644290: ["Beans, kidney, light red, canned, sodium added, sugar added, drained and rinsed", 7.4],
  2644291: ["Peas, green, sweet, canned, sodium added, sugar added, drained and rinsed", 5.95],
  2644292: ["Beans, pinto, canned, sodium added, drained and rinsed", 7.088],
  2644293: ["Blackeye pea, canned, sodium added, drained and rinsed", 4.338],
  2644294: ["Beans, great northern, canned, sodium added, drained and rinsed", 6.913],
}

export function foundationFibre(id: unknown, name: unknown, serving: unknown) {
  if (!/^100\s*g$/i.test(String(serving).trim())) return null
  const row = recorded[String(id)]
  return Array.isArray(row) && row[0] === name ? row[1] : null
}
