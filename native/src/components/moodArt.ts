// One set of drawings for the web, iPhone and Android mood pickers.
const faces = [
  { fill: '#FF414B', ink: '#430B1D', shape: 'M50 12C74 12 94 49 94 66C94 84 78 94 50 94S6 84 6 66C6 49 26 12 50 12Z',
    eyes: 'M25 43L37 48L25 53M75 43L63 48L75 53', mouth: 'M37 73Q50 53 63 73', detail: 'M21 32L33 38M79 32L67 38' },
  { fill: '#FF7885', ink: '#62122C', shape: 'M50 9C68 9 91 44 91 61C91 84 73 95 50 95S9 84 9 61C9 44 32 9 50 9Z',
    eyes: 'M27 49Q33 54 39 49M61 49Q67 54 73 49', mouth: 'M39 73Q50 61 61 73', detail: 'M25 40Q31 40 36 34M75 40Q69 40 64 34' },
  { fill: '#F3A1BB', ink: '#58213B', shape: 'M10 46Q10 14 45 14H55Q90 14 90 46V66Q90 93 58 93H42Q10 93 10 66Z',
    eyes: 'M33 48V52M67 48V52', mouth: 'M40 68Q49 62 60 65', detail: 'M25 39L36 36M64 36L75 39' },
  { fill: '#8AC7FF', ink: '#123A59', shape: 'M50 10A42 42 0 1 1 50 94A42 42 0 1 1 50 10',
    eyes: 'M33 46V51M67 46V51', mouth: 'M42 65H58' },
  { fill: '#55DFBF', ink: '#064C40', shape: 'M9 51C9 26 23 12 50 12S91 26 91 51S76 94 50 94S9 76 9 51Z',
    eyes: 'M33 45V49M67 45V49', mouth: 'M38 61Q50 74 62 61' },
  { fill: '#36D885', ink: '#064329', shape: 'M50 11C64 2 79 11 81 24C96 27 100 45 91 55C100 71 86 87 73 85C66 98 35 98 27 85C12 87 0 71 9 55C0 43 6 27 19 24C21 11 36 2 50 11Z',
    eyes: 'M25 48Q32 37 39 48M61 48Q68 37 75 48', mouth: 'M35 59Q50 80 65 59Z', open: true },
  { fill: '#61B147', ink: '#092F1A', shape: 'M50 4Q55 4 65 18Q89 10 84 35Q107 50 87 62Q92 85 68 83Q52 107 36 85Q10 92 14 66Q-8 54 12 37Q6 13 34 18Q44 4 50 4Z',
    eyes: 'M31 38L34 45L41 47L34 50L31 57L28 50L21 47L28 45ZM69 38L72 45L79 47L72 50L69 57L66 50L59 47L66 45Z', mouth: 'M35 60Q50 85 65 60Z', open: true, stars: true },
]
export function moodArt(level: number) {
  return faces[Math.round(level) - 1] ?? faces[3]
}

// The large face settles after one reaction. Small calendar faces stay still.
export function moodReaction(level: number) {
  const low = level < 4
  const lift = [2, 3, 2, -2, -4, -6, -9][level - 1] ?? 0
  const tilt = [-6, 5, -4, 3, -6, 8, -10][level - 1] ?? 0
  return {
    lift, tilt, duration: low ? 720 : 600,
    accent: low ? '#D83B58' : level === 4 ? '#3878AB' : '#34883A',
    // Paired ripples, small dashes, or four-point stars to either side.
    marks: low
      ? 'M32 33Q21 49 32 65M21 39Q15 49 21 59M148 33Q159 49 148 65M159 39Q165 49 159 59'
      : level < 6
        ? 'M32 32L23 24M27 48H13M32 64L23 72M148 32L157 24M153 48H167M148 64L157 72'
        : 'M25 16Q26 28 35 29Q26 30 25 42Q24 30 15 29Q24 28 25 16ZM14 55L16 61L22 63L16 65L14 71L12 65L6 63L12 61ZM157 50Q158 62 167 63Q158 64 157 76Q156 64 147 63Q156 62 157 50ZM163 18L165 24L171 26L165 28L163 34L161 28L155 26L161 24Z',
  }
}
