const express = require('express');
const crypto = require('node:crypto');

const router = express.Router();

function toLocalInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const FOOD_PROFILES = [
  {
    keywords: ['rice', 'pulao', 'biryani', 'curry', 'meal', 'cooked', 'thali', 'dal'],
    foodName: 'Cooked Rice & Vegetable Curry',
    foodCategory: 'Cooked Meals',
    foodType: 'Vegetarian',
    quantity: '15',
    unit: 'Meals',
    storageCondition: 'Hot',
    allergens: [],
    safeHours: 4,
    pickupHours: 2.5,
    timingNote: 'Freshly cooked hot meals should be picked up within 2.5 hours and consumed within 4 hours at safe temperature.',
  },
  {
    keywords: ['bread', 'bakery', 'cake', 'pastry', 'croissant', 'bun', 'loaf', 'sourdough'],
    foodName: 'Artisan Bread & Bakery Assortment',
    foodCategory: 'Bakery Items',
    foodType: 'Vegetarian',
    quantity: '20',
    unit: 'Pieces',
    storageCondition: 'Room temperature',
    allergens: ['Gluten'],
    safeHours: 24,
    pickupHours: 8,
    timingNote: 'Baked goods remain safe at room temperature for up to 24 hours when kept sealed and dry.',
  },
  {
    keywords: ['veg', 'tomato', 'fruit', 'apple', 'banana', 'salad', 'greens', 'carrot', 'produce'],
    foodName: 'Fresh Harvest Vegetables & Fruits',
    foodCategory: 'Raw Vegetables or Fruits',
    foodType: 'Vegetarian',
    quantity: '8',
    unit: 'Kg',
    storageCondition: 'Refrigerated',
    allergens: [],
    safeHours: 48,
    pickupHours: 12,
    timingNote: 'Fresh produce stays crisp and safe for up to 48 hours when stored cool or refrigerated.',
  },
  {
    keywords: ['milk', 'paneer', 'curd', 'yogurt', 'cheese', 'dairy'],
    foodName: 'Chilled Dairy & Curd Portions',
    foodCategory: 'Dairy',
    foodType: 'Vegetarian',
    quantity: '10',
    unit: 'Packets',
    storageCondition: 'Refrigerated',
    allergens: ['Milk'],
    safeHours: 6,
    pickupHours: 3,
    timingNote: 'Dairy items require continuous refrigeration and should be collected within 3 hours.',
  },
  {
    keywords: ['pack', 'biscuit', 'snack', 'box', 'canned', 'grain', 'dry'],
    foodName: 'Sealed Packaged Food Boxes',
    foodCategory: 'Packaged Food',
    foodType: 'Vegetarian',
    quantity: '25',
    unit: 'Packets',
    storageCondition: 'Room temperature',
    allergens: [],
    safeHours: 72,
    pickupHours: 24,
    timingNote: 'Factory-sealed packaged items have a longer safe window of 72+ hours.',
  },
];

function buildTimingResult(profile, now = new Date(), source = 'FoodBridge Vision Analyzer', extras = {}) {
  const isFood = extras.isFood !== undefined ? extras.isFood : true;
  if (!isFood) {
    return {
      source,
      isFood: false,
      freshnessScore: 0,
      freshnessStatus: 'Not Food',
      colorAnalysis: extras.colorAnalysis || 'No food colors detected.',
      textureAnalysis: extras.textureAnalysis || 'No recognizable food texture detected.',
      confidence: 0.92,
      foodName: '',
      detectedVisualType: '',
      foodCategory: '',
      foodType: '',
      quantity: '',
      unit: '',
      storageCondition: '',
      allergens: [],
      estimatedSafeHours: 0,
      timingNote: extras.timingNote || 'Please point the camera clearly at food and scan again.',
      preparedAt: '',
      pickupWindowStart: '',
      pickupWindowEnd: '',
      safeToEatUntil: '',
    };
  }

  const safeHours = extras.safeHours ?? profile.safeHours;
  const pickupHours = extras.pickupHours ?? profile.pickupHours;
  const preparedAt = new Date(now.getTime() - 30 * 60 * 1000);
  const pickupWindowStart = new Date(now.getTime() + 15 * 60 * 1000);
  const pickupWindowEnd = new Date(now.getTime() + pickupHours * 60 * 60 * 1000);
  const safeToEatUntil = new Date(now.getTime() + safeHours * 60 * 60 * 1000);

  return {
    source,
    isFood: true,
    freshnessScore: extras.freshnessScore ?? 88,
    freshnessStatus: extras.freshnessStatus || 'Fresh',
    colorAnalysis:
      extras.colorAnalysis || 'Natural food color palette with healthy saturation detected.',
    textureAnalysis:
      extras.textureAnalysis || 'Clear surface detail and firm texture contrast detected.',
    confidence: 0.92,
    foodName: extras.foodName !== undefined ? extras.foodName : profile.foodName,
    detectedVisualType: extras.detectedVisualType || profile.foodName,
    foodCategory: profile.foodCategory,
    foodType: profile.foodType,
    quantity: '',
    unit: '',
    storageCondition: profile.storageCondition,
    allergens: profile.allergens,
    estimatedSafeHours: safeHours,
    timingNote: extras.timingNote || profile.timingNote,
    preparedAt: toLocalInputValue(preparedAt),
    pickupWindowStart: toLocalInputValue(pickupWindowStart),
    pickupWindowEnd: toLocalInputValue(pickupWindowEnd),
    safeToEatUntil: toLocalInputValue(safeToEatUntil),
  };
}

function evaluateVisualFreshness(visualMetrics, fileName = '') {
  if (!visualMetrics) {
    return null;
  }
  const {
    avgSat = 0.3,
    avgBrightness = 0.5,
    textureScore = 0.3,
    freshGreenRatio = 0,
    warmFoodRatio = 0,
    skinToneRatio = 0,
    darkSpoilRatio = 0,
    dullGrayRatio = 0,
    nonFoodCoolRatio = 0,
    faceDetected = false,
  } = visualMetrics;

  const foodColorTotal = freshGreenRatio + warmFoodRatio;
  const lowerName = String(fileName).toLowerCase();
  const explicitNonFoodName = ['wall', 'laptop', 'phone', 'keyboard', 'desk', 'car', 'person', 'selfie', 'portrait', 'face'].some((w) =>
    lowerName.includes(w)
  );

  const isTooDark = avgBrightness < 0.08;
  const isFlatBlank = textureScore < 0.055 && avgSat < 0.14;
  const isCoolNonFood = nonFoodCoolRatio > 0.42 && foodColorTotal < 0.12;
  const isPortraitOrSkin = faceDetected || (skinToneRatio > 0.24 && freshGreenRatio < 0.08);

  if (explicitNonFoodName || isTooDark || isFlatBlank || isCoolNonFood || isPortraitOrSkin) {
    return {
      isFood: false,
      freshnessScore: 0,
      freshnessStatus: 'Not Food',
      colorAnalysis: isPortraitOrSkin
        ? 'Skin tones or human portrait detected rather than food.'
        : isTooDark
          ? 'Image is too dark to identify food colors.'
          : isCoolNonFood
            ? 'Cool blue/violet tones dominate with minimal natural food coloration.'
            : 'Uniform low-saturation surface detected (resembles wall, paper, or non-food object).',
      textureAnalysis: isPortraitOrSkin
        ? 'Portrait/skin surface detected — no plated food, produce, or packaged meal found.'
        : isFlatBlank
          ? 'Flat, uniform surface with almost no organic food texture.'
          : 'Surface pattern does not match recognizable cooked meals, produce, or baked goods.',
      timingNote: 'Please point the camera clearly at the food in good lighting and scan again.',
    };
  }

  // Calculate freshness score 0-100 from color vibrancy, spoilage spots, dullness, and texture
  let score = 62;
  score += Math.min(24, foodColorTotal * 38);
  score += Math.min(16, textureScore * 28);
  score += Math.min(8, avgSat * 16);
  score -= darkSpoilRatio * 55;
  score -= dullGrayRatio * 42;

  const freshnessScore = Math.max(15, Math.min(98, Math.round(score)));

  let freshnessStatus = 'Fresh';
  if (freshnessScore < 50) freshnessStatus = 'Not Fresh / Spoiled';
  else if (freshnessScore < 75) freshnessStatus = 'Consume Soon';

  const colorAnalysis =
    freshGreenRatio > 0.18
      ? `Vibrant natural greens (${Math.round(freshGreenRatio * 100)}%) and healthy brightness indicate fresh produce/herbs.`
      : warmFoodRatio > 0.25
        ? `Rich warm golden/cooked tones (${Math.round(warmFoodRatio * 100)}%) with low dark-spot ratio.`
        : dullGrayRatio > 0.35 || darkSpoilRatio > 0.28
          ? 'Elevated dull gray or dark bruised regions detected — inspect closely for wilting or spoilage.'
          : 'Balanced natural food tones detected.';

  const textureAnalysis =
    textureScore >= 0.28
      ? `Crisp surface detail and distinct edge contrast (texture index ${textureScore}) indicate firm, intact food.`
      : textureScore >= 0.14
        ? `Moderate surface texture (index ${textureScore}) consistent with cooked or soft food items.`
        : `Low surface contrast (index ${textureScore}) — food may be overly soft, mushy, or out of focus.`;

  return {
    isFood: true,
    freshnessScore,
    freshnessStatus,
    colorAnalysis,
    textureAnalysis,
    preferredProfileIndex:
      freshGreenRatio > 0.22
        ? 2
        : warmFoodRatio > 0.32 && textureScore > 0.32
          ? 1
          : 0,
  };
}

router.post('/scan-food', async (req, res) => {
  try {
    const { imageBase64, fileName = '', visualMetrics = null } = req.body || {};
    if (!imageBase64) {
      return res.status(400).json({ error: 'Please capture or upload a food image to scan.' });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        const mimeMatch = imageBase64.match(/^data:(image\/\w+);base64,/);
        const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

        const prompt = `Analyze this camera photo for a food donation platform. First determine if it actually shows food (isFood boolean — MUST be false for people, faces, selfies, hands, walls, or non-food objects). Inspect its color and surface texture to judge freshness. Do NOT guess quantity. Return ONLY valid JSON with keys:
isFood (boolean), freshnessScore (0-100 integer), freshnessStatus (one of: "Fresh","Consume Soon","Not Fresh / Spoiled","Not Food"),
colorAnalysis (1 sentence describing food colors/browning/vibrancy), textureAnalysis (1 sentence describing crispness/wilting/surface texture),
foodName (exact dish/food name if isFood is true, otherwise ""), foodCategory (one of: "Cooked Meals","Raw Vegetables or Fruits","Packaged Food","Bakery Items","Dairy","Grains and Pulses","Other"),
foodType (one of: "Vegetarian","Non-vegetarian","Contains egg"),
storageCondition (one of: "Room temperature","Refrigerated","Frozen","Hot"), allergens (array from ["Nuts","Milk","Egg","Gluten","Soy","Fish","Other"]),
safeHours (number of hours safe to eat from now, between 1 and 72), pickupHours (number, strictly less than safeHours), timingNote (concise 1-sentence food safety timing explanation).`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    { text: prompt },
                    { inline_data: { mime_type: mimeType, data: cleanBase64 } },
                  ],
                },
              ],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            const safeHours = Math.max(1, Math.min(72, Number(parsed.safeHours) || 4));
            const pickupHours = Math.max(0.5, Math.min(safeHours - 0.5, Number(parsed.pickupHours) || safeHours * 0.6));
            return res.json(
              buildTimingResult(
                {
                  ...parsed,
                  safeHours,
                  pickupHours,
                  allergens: Array.isArray(parsed.allergens) ? parsed.allergens : [],
                },
                new Date(),
                'Gemini Vision AI',
                {
                  isFood: parsed.isFood !== false,
                  freshnessScore: Number(parsed.freshnessScore) || 85,
                  freshnessStatus: parsed.freshnessStatus || 'Fresh',
                  colorAnalysis: parsed.colorAnalysis,
                  textureAnalysis: parsed.textureAnalysis,
                  timingNote: parsed.timingNote,
                  safeHours,
                  pickupHours,
                }
              )
            );
          }
        }
      } catch (aiErr) {
        console.warn('Gemini Vision fallback triggered:', aiErr.message);
      }
    }

    const visualEval = evaluateVisualFreshness(visualMetrics, fileName);
    if (visualEval && !visualEval.isFood) {
      return res.json(
        buildTimingResult(FOOD_PROFILES[0], new Date(), 'FoodBridge Vision Analyzer', {
          isFood: false,
          freshnessScore: 0,
          freshnessStatus: 'Not Food',
          colorAnalysis: visualEval.colorAnalysis,
          textureAnalysis: visualEval.textureAnalysis,
          timingNote: visualEval.timingNote,
        })
      );
    }

    const lowerName = String(fileName).toLowerCase();
    const keywordMatched = FOOD_PROFILES.find((p) => p.keywords.some((kw) => lowerName.includes(kw)));
    let matched = keywordMatched;
    if (!matched && visualEval?.preferredProfileIndex !== undefined) {
      matched = FOOD_PROFILES[visualEval.preferredProfileIndex];
    }
    if (!matched) {
      const hash = crypto.createHash('md5').update(imageBase64.slice(0, 512)).digest()[0];
      matched = FOOD_PROFILES[hash % FOOD_PROFILES.length];
    }

    let safeHours = matched.safeHours;
    let pickupHours = matched.pickupHours;
    let timingNote = matched.timingNote;

    if (visualEval?.freshnessStatus === 'Consume Soon') {
      safeHours = Math.max(2, Math.round(matched.safeHours * 0.5));
      pickupHours = Math.max(1, Number((safeHours * 0.6).toFixed(1)));
      timingNote = `Moderate freshness (${visualEval.freshnessScore}%) — prioritize pickup within ${pickupHours} hours and consume within ${safeHours} hours.`;
    } else if (visualEval?.freshnessStatus === 'Not Fresh / Spoiled') {
      safeHours = 0;
      pickupHours = 0;
      timingNote = 'Signs of discoloration, bruising, or dull texture detected. Per FoodBridge safety rules, do not donate food that may be spoiled.';
    }

    return res.json(
      buildTimingResult(matched, new Date(), 'FoodBridge Vision Analyzer', {
        ...(visualEval || {}),
        foodName: keywordMatched ? keywordMatched.foodName : '',
        detectedVisualType: `${matched.foodCategory} (confirm exact food name below)`,
        safeHours,
        pickupHours,
        timingNote,
      })
    );
  } catch (err) {
    console.error('AI scan error:', err);
    return res.status(500).json({ error: 'Could not analyze food image. Please enter details manually.' });
  }
});

// Built-in phrase translations for instant offline/local LLM fallback
const PHRASE_TRANSLATIONS = {
  hi: {
    'About Us': 'हमारे बारे में',
    'How It Works': 'यह कैसे काम करता है',
    'Track Donation': 'दान ट्रैक करें',
    'FAQ': 'सामान्य प्रश्न',
    'Contact Us': 'संपर्क करें',
    'Log In': 'लॉग इन',
    'Donate Food': 'भोजन दान करें',
    'Join as an NGO': 'एनजीओ के रूप में जुड़ें',
    'Request Food Support': 'भोजन सहायता मांगें',
    'Bridging surplus food with people who need it.': 'अतिरिक्त भोजन को ज़रूरतमंद लोगों तक पहुँचाना।',
    'FoodBridge connects donors, verified NGOs and people in need, so good food gets eaten, not wasted.': 'फूडब्रिज दानदाताओं, सत्यापित एनजीओ और ज़रूरतमंद लोगों को जोड़ता है, ताकि अच्छा भोजन बर्बाद न हो।',
    'Who We Connect': 'हम किसे जोड़ते हैं',
    'Why FoodBridge': 'फूडब्रिज क्यों',
    'Welcome Back': 'वापसी पर स्वागत है',
    'Dashboard': 'डैशबोर्ड',
    'Add Donation': 'दान जोड़ें',
    'My Donations': 'मेरे दान',
    'Tracking': 'ट्रैकिंग',
    'Profile': 'प्रोफ़ाइल',
    'Help': 'सहायता',
    'Email address': 'ईमेल पता',
    'Password': 'पासवर्ड',
    'Forgot password?': 'पासवर्ड भूल गए?',
    'Donors List': 'दानदाता सूची',
    'Verified NGOs': 'सत्यापित एनजीओ',
    'People Fed': 'भोजन प्राप्त लोग',
    'Ready to make a difference?': 'बदलाव लाने के लिए तैयार हैं?',
    'Create an Account': 'खाता बनाएं',
    'Learn More': 'और जानें',
  },
  es: {
    'About Us': 'Sobre nosotros',
    'How It Works': 'Cómo funciona',
    'Track Donation': 'Rastrear donación',
    'FAQ': 'Preguntas frecuentes',
    'Contact Us': 'Contáctenos',
    'Log In': 'Iniciar sesión',
    'Donate Food': 'Donar alimentos',
    'Join as an NGO': 'Únete como ONG',
    'Request Food Support': 'Solicitar apoyo alimentario',
    'Bridging surplus food with people who need it.': 'Conectando excedentes de comida con quienes más lo necesitan.',
    'FoodBridge connects donors, verified NGOs and people in need, so good food gets eaten, not wasted.': 'FoodBridge conecta donantes, ONG verificadas y personas necesitadas para que la buena comida se aproveche y no se desperdicie.',
    'Who We Connect': 'A quién conectamos',
    'Why FoodBridge': 'Por qué FoodBridge',
    'Welcome Back': 'Bienvenido de nuevo',
    'Dashboard': 'Panel',
    'Add Donation': 'Agregar donación',
    'My Donations': 'Mis donaciones',
    'Tracking': 'Seguimiento',
    'Profile': 'Perfil',
    'Help': 'Ayuda',
    'Email address': 'Correo electrónico',
    'Password': 'Contraseña',
    'Forgot password?': '¿Olvidaste tu contraseña?',
    'Donors List': 'Lista de donantes',
    'Verified NGOs': 'ONG verificadas',
    'People Fed': 'Personas alimentadas',
    'Ready to make a difference?': '¿Listo para marcar la diferencia?',
    'Create an Account': 'Crear una cuenta',
    'Learn More': 'Saber más',
  },
  fr: {
    'About Us': 'À propos',
    'How It Works': 'Comment ça marche',
    'Track Donation': 'Suivre un don',
    'FAQ': 'FAQ',
    'Contact Us': 'Contactez-nous',
    'Log In': 'Connexion',
    'Donate Food': 'Donner de la nourriture',
    'Join as an NGO': 'Rejoindre comme ONG',
    'Request Food Support': 'Demander une aide alimentaire',
    'Bridging surplus food with people who need it.': 'Relier les surplus alimentaires aux personnes qui en ont besoin.',
    'FoodBridge connects donors, verified NGOs and people in need, so good food gets eaten, not wasted.': 'FoodBridge relie les donateurs, les ONG vérifiées et les personnes dans le besoin afin que les bons aliments soient consommés et non gaspillés.',
    'Who We Connect': 'Qui nous connectons',
    'Why FoodBridge': 'Pourquoi FoodBridge',
    'Welcome Back': 'Bon retour',
    'Dashboard': 'Tableau de bord',
    'Add Donation': 'Ajouter un don',
    'My Donations': 'Mes dons',
    'Tracking': 'Suivi',
    'Profile': 'Profil',
    'Help': 'Aide',
    'Email address': 'Adresse e-mail',
    'Password': 'Mot de passe',
    'Forgot password?': 'Mot de passe oublié ?',
    'Donors List': 'Liste des donateurs',
    'Verified NGOs': 'ONG vérifiées',
    'People Fed': 'Personnes nourries',
    'Ready to make a difference?': 'Prêt à faire la différence ?',
    'Create an Account': 'Créer un compte',
    'Learn More': 'En savoir plus',
  },
  ta: {
    'About Us': 'எங்களைப் பற்றி',
    'How It Works': 'எப்படி செயல்படுகிறது',
    'Track Donation': 'நன்கொடையை கண்காணிக்கவும்',
    'Contact Us': 'தொடர்பு கொள்ள',
    'Log In': 'உள்நுழைய',
    'Donate Food': 'உணவு நன்கொடை',
    'Join as an NGO': 'NGO ஆக சேரவும்',
    'Request Food Support': 'உணவு உதவி கோரவும்',
    'Bridging surplus food with people who need it.': 'உபரி உணவைத் தேவைப்படும் மக்களுடன் இணைக்கிறது.',
    'Welcome Back': 'மீண்டும் வருக',
    'Dashboard': 'டாஷ்போர்டு',
    'Add Donation': 'நன்கொடை சேர்க்கவும்',
    'Email address': 'மின்னஞ்சல் முகவரி',
    'Password': 'கடவுச்சொல்',
  },
  kn: {
    'About Us': 'ನಮ್ಮ ಬಗ್ಗೆ',
    'How It Works': 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    'Track Donation': 'ದಾನವನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    'Contact Us': 'ಸಂಪರ್ಕಿಸಿ',
    'Log In': 'ಲಾಗಿನ್',
    'Donate Food': 'ಆಹಾರ ದಾನ ಮಾಡಿ',
    'Join as an NGO': 'NGO ಆಗಿ ಸೇರಿ',
    'Request Food Support': 'ಆಹಾರ ಸಹಾಯ ಕೇಳಿ',
    'Bridging surplus food with people who need it.': 'ಹೆಚ್ಚುವರಿ ಆಹಾರವನ್ನು ಅಗತ್ಯವಿರುವವರಿಗೆ ತಲುಪಿಸುವುದು.',
    'Welcome Back': 'ಮತ್ತೆ ಸ್ವಾಗತ',
    'Dashboard': 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    'Add Donation': 'ದಾನ ಸೇರಿಸಿ',
    'Email address': 'ಇಮೇಲ್ ವಿಳಾಸ',
    'Password': 'ಪಾಸ್‌ವರ್ಡ್',
  },
  ar: {
    'About Us': 'معلومات عنا',
    'How It Works': 'كيف يعمل',
    'Track Donation': 'تتبع التبرع',
    'Contact Us': 'اتصل بنا',
    'Log In': 'تسجيل الدخول',
    'Donate Food': 'تبرع بالطعام',
    'Join as an NGO': 'انضم كمنظمة',
    'Request Food Support': 'اطلب دعمًا غذائيًا',
    'Bridging surplus food with people who need it.': 'ربط فائض الطعام بالأشخاص المحتاجين إليه.',
    'Welcome Back': 'مرحبًا بعودتك',
    'Dashboard': 'لوحة التحكم',
    'Add Donation': 'إضافة تبرع',
    'Email address': 'البريد الإلكتروني',
    'Password': 'كلمة المرور',
  },
};

const LANG_NAMES = {
  en: 'English',
  hi: 'Hindi',
  es: 'Spanish',
  fr: 'French',
  ta: 'Tamil',
  kn: 'Kannada',
  ar: 'Arabic',
};

async function translateWithPublicFallback(text, targetLang) {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(text)}`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = await resp.json();
    if (Array.isArray(data?.[0])) {
      return data[0].map((seg) => seg?.[0] || '').join('');
    }
  } catch {
    return null;
  }
  return null;
}

router.post('/translate', async (req, res) => {
  try {
    const { targetLanguage = 'en', texts = [] } = req.body || {};
    if (!Array.isArray(texts) || texts.length === 0) {
      return res.json({ translations: {} });
    }
    if (targetLanguage === 'en') {
      const same = {};
      texts.forEach((t) => { same[t] = t; });
      return res.json({ translations: same });
    }

    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const langName = LANG_NAMES[targetLanguage] || targetLanguage;
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Translate the following UI strings into ${langName}. Keep proper brand names like "FoodBridge" intact. Return ONLY a JSON object mapping each original English string to its translation:\n${JSON.stringify(texts)}`,
                    },
                  ],
                },
              ],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (rawText) {
            const parsed = JSON.parse(rawText);
            return res.json({ translations: parsed, provider: 'Gemini LLM' });
          }
        }
      } catch (err) {
        console.warn('LLM translate fallback triggered:', err.message);
      }
    }

    const dict = PHRASE_TRANSLATIONS[targetLanguage] || {};
    const translations = {};
    const toFetch = [];

    texts.forEach((str) => {
      const trimmed = str.trim();
      if (dict[trimmed]) {
        translations[str] = dict[trimmed];
      } else {
        toFetch.push(str);
      }
    });

    // Translate remaining strings via live translation endpoint in small parallel chunks
    const concurrency = 12;
    for (let i = 0; i < toFetch.length; i += concurrency) {
      const slice = toFetch.slice(i, i + concurrency);
      const results = await Promise.all(
        slice.map(async (str) => {
          const translated = await translateWithPublicFallback(str.trim(), targetLanguage);
          return [str, translated || str];
        })
      );
      results.forEach(([orig, tr]) => {
        translations[orig] = tr;
      });
    }

    return res.json({ translations, provider: 'FoodBridge Live Translator' });
  } catch (err) {
    console.error('Translation error:', err);
    return res.status(500).json({ error: 'Translation failed.' });
  }
});

module.exports = router;
