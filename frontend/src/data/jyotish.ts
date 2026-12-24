/** Names used on the sky wheel and the sign niches. */
export const RASHIS = [
  { key: 'aries', name: 'Aries', sanskrit: 'Mesha', script: 'मेष' },
  { key: 'taurus', name: 'Taurus', sanskrit: 'Vrishabha', script: 'वृषभ' },
  { key: 'gemini', name: 'Gemini', sanskrit: 'Mithuna', script: 'मिथुन' },
  { key: 'cancer', name: 'Cancer', sanskrit: 'Karka', script: 'कर्क' },
  { key: 'leo', name: 'Leo', sanskrit: 'Simha', script: 'सिंह' },
  { key: 'virgo', name: 'Virgo', sanskrit: 'Kanya', script: 'कन्या' },
  { key: 'libra', name: 'Libra', sanskrit: 'Tula', script: 'तुला' },
  { key: 'scorpio', name: 'Scorpio', sanskrit: 'Vrishchika', script: 'वृश्चिक' },
  { key: 'sagittarius', name: 'Sagittarius', sanskrit: 'Dhanu', script: 'धनु' },
  { key: 'capricorn', name: 'Capricorn', sanskrit: 'Makara', script: 'मकर' },
  { key: 'aquarius', name: 'Aquarius', sanskrit: 'Kumbha', script: 'कुम्भ' },
  { key: 'pisces', name: 'Pisces', sanskrit: 'Meena', script: 'मीन' },
] as const;

export const NAKSHATRA_SCRIPT = [
  'अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा',
  'मघा', 'पूर्व फाल्गुनी', 'उत्तर फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा',
  'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्व भाद्रपद', 'उत्तर भाद्रपद', 'रेवती',
];

export const GRAHAS = {
  sun: { name: 'Sun', sanskrit: 'Surya', mark: 'सू' },
  moon: { name: 'Moon', sanskrit: 'Chandra', mark: 'चं' },
  mars: { name: 'Mars', sanskrit: 'Mangala', mark: 'मं' },
  mercury: { name: 'Mercury', sanskrit: 'Budha', mark: 'बु' },
  jupiter: { name: 'Jupiter', sanskrit: 'Guru', mark: 'गु' },
  venus: { name: 'Venus', sanskrit: 'Shukra', mark: 'शु' },
  saturn: { name: 'Saturn', sanskrit: 'Shani', mark: 'श' },
  rahu: { name: 'Rahu', sanskrit: 'North lunar node', mark: 'रा' },
  ketu: { name: 'Ketu', sanskrit: 'South lunar node', mark: 'के' },
} as const;
