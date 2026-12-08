/**
 * Myths & FAQ: calm, evidence-based answers to the questions people get asked about eating plant-based.
 *
 * Content rules (keep these when editing):
 * - Honest: when an objection has a real point (B12, planning for iron/omega-3/iodine, life stages), say so.
 * - No diagnosis and no doses. Point to a doctor or dietitian for anything personal.
 * - Non-judgmental: the goal is to help the person stay on track, not to win an argument.
 * - Every answer lists its sources and how strong the evidence is.
 *
 * Questions and short answers carry Hindi and Punjabi (pending native-speaker review); the rest is
 * English for now. A missing translation falls back to English.
 * All content is pending review by a qualified nutritionist.
 */
import type { Lang } from "./i18n";

export type Text = { en: string; hi?: string; pa?: string };
export type Verdict = "myth" | "half true" | "fair point";
export type Confidence = "strong" | "moderate" | "limited";
export type Category = "nutrients" | "body" | "life" | "everyday" | "beliefs";

export type Myth = {
  id: string;
  cat: Category;
  q: Text;
  short: Text;
  detail: string;
  tip: string;
  verdict: Verdict;
  confidence: Confidence;
  sources: SourceId[];
  /** The one thing to do next. Every answer ends with a step the person can take. */
  next: { text: string; href?: string; label?: string };
  links?: { href: string; label: string }[];
};

export const pick = (t: Text, lang: Lang) => t[lang] || t.en;

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "nutrients", label: "Nutrients" },
  { id: "body", label: "Body & strength" },
  { id: "life", label: "Life stages" },
  { id: "everyday", label: "Food & everyday life" },
  { id: "beliefs", label: "Beliefs & ethics" },
];

export const VERDICTS: Record<Verdict, { label: string; tone: string; hint: string }> = {
  "myth": { label: "Myth", tone: "green", hint: "The evidence doesn't support this worry." },
  "half true": { label: "Half true", tone: "outline", hint: "There's something to it, but it's easy to handle." },
  "fair point": { label: "Fair point", tone: "mustard", hint: "A real concern. Plan for it rather than dismiss it." },
};

export const CONFIDENCE: Record<Confidence, string> = {
  strong: "Strong evidence",
  moderate: "Moderate evidence",
  limited: "Limited evidence",
};

export const SOURCES = {
  and2016: { title: "Academy of Nutrition and Dietetics: Position paper on vegetarian diets (2016)", url: "https://pubmed.ncbi.nlm.nih.gov/27886704/" },
  dge2024: { title: "German Nutrition Society: Update of the DGE position on vegan diet (2024)", url: "https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/positionen/update-of-the-dge-position-on-vegan-diet/" },
  icmr2024: { title: "ICMR-NIN: Dietary Guidelines for Indians (2024)", url: "https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf" },
  nhs: { title: "NHS: The vegan diet", url: "https://www.nhs.uk/live-well/eat-well/how-to-eat-a-balanced-diet/the-vegan-diet/" },
  protein: { title: "Mariotti & Gardner 2019: Dietary protein and amino acids in vegetarian diets (review)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6893534/" },
  b12: { title: "NIH Office of Dietary Supplements: Vitamin B12 fact sheet", url: "https://ods.od.nih.gov/factsheets/VitaminB12-HealthProfessional/" },
  iron: { title: "NIH Office of Dietary Supplements: Iron fact sheet", url: "https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/" },
  calcium: { title: "NIH Office of Dietary Supplements: Calcium fact sheet", url: "https://ods.od.nih.gov/factsheets/Calcium-HealthProfessional/" },
  omega3: { title: "NIH Office of Dietary Supplements: Omega-3 fatty acids fact sheet", url: "https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/" },
  iodine: { title: "NIH Office of Dietary Supplements: Iodine fact sheet", url: "https://ods.od.nih.gov/factsheets/Iodine-HealthProfessional/" },
  soy: { title: "Messina 2016: Soy and health update (review)", url: "https://pubmed.ncbi.nlm.nih.gov/27886135/" },
  soyMen: { title: "Reed et al. 2021: Soy and isoflavones don't affect male reproductive hormones (meta-analysis)", url: "https://pubmed.ncbi.nlm.nih.gov/33383165/" },
  androgens: { title: "Allen et al. 2000: Normal bioavailable androgens in vegan men (EPIC-Oxford)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2374537/" },
  poore: { title: "Poore & Nemecek 2018: Reducing food's environmental impacts (Science)", url: "https://www.science.org/doi/10.1126/science.aaq0216" },
  cost: { title: "Springmann et al. 2021: Global costs of healthy and sustainable diets (Lancet Planetary Health)", url: "https://www.ox.ac.uk/news/2021-11-11-sustainable-eating-cheaper-and-healthier-oxford-study" },
} as const;
export type SourceId = keyof typeof SOURCES;

export const MYTHS: Myth[] = [
  {
    id: "protein", cat: "nutrients", verdict: "myth", confidence: "strong",
    q: { en: "Where will you get your protein?", hi: "प्रोटीन कहाँ से मिलेगा?", pa: "ਪ੍ਰੋਟੀਨ ਕਿੱਥੋਂ ਮਿਲੇਗਾ?" },
    short: {
      en: "From dal, chana, rajma, soya, tofu, peanuts and whole grains. Eating enough of these every day covers most adults' protein needs.",
      hi: "दाल, चना, राजमा, सोया, टोफू, मूंगफली और साबुत अनाज से। रोज़ इन्हें पर्याप्त मात्रा में खाने से ज़्यादातर वयस्कों की प्रोटीन ज़रूरत पूरी हो जाती है।",
      pa: "ਦਾਲ, ਛੋਲੇ, ਰਾਜਮਾਂਹ, ਸੋਇਆ, ਟੋਫੂ, ਮੂੰਗਫਲੀ ਅਤੇ ਸਾਬਤ ਅਨਾਜ ਤੋਂ। ਰੋਜ਼ ਇਹ ਕਾਫ਼ੀ ਮਾਤਰਾ ਵਿੱਚ ਖਾਣ ਨਾਲ ਜ਼ਿਆਦਾਤਰ ਬਾਲਗਾਂ ਦੀ ਪ੍ਰੋਟੀਨ ਲੋੜ ਪੂਰੀ ਹੋ ਜਾਂਦੀ ਹੈ।",
    },
    detail: "Major dietetic bodies agree that well-planned plant-based diets meet protein needs for adults. The catch is quantity, not quality: a plate that is mostly rice or roti with a thin dal can fall short. Pulses and soya are the backbone; grains, nuts and seeds add the rest. People who train hard or eat very little overall need to be more deliberate.",
    tip: "Aim for a pulse or soya food at every main meal: besan chilla at breakfast, rajma or chole at lunch, soya chunks or tofu bhurji at dinner, roasted chana as a snack.",
    next: { text: "Add a pulse or soya dish to your next meal, then check today's protein in My Plan.", href: "/plan", label: "Open My Plan" },
    sources: ["and2016", "protein", "icmr2024"],
    links: [{ href: "/nutrients/protein", label: "Protein guide" }, { href: "/plan", label: "See today's protein in My Plan" }],
  },
  {
    id: "complete-protein", cat: "nutrients", verdict: "half true", confidence: "strong",
    q: { en: "Isn't plant protein incomplete?", hi: "क्या प्लांट प्रोटीन अधूरा नहीं होता?", pa: "ਕੀ ਪਲਾਂਟ ਪ੍ਰੋਟੀਨ ਅਧੂਰਾ ਨਹੀਂ ਹੁੰਦਾ?" },
    short: {
      en: "Some plant foods are low in one amino acid, but eating a mix over the day fills the gap. Dal-chawal and rajma-roti already do this.",
      hi: "कुछ प्लांट फ़ूड में एक अमीनो एसिड कम होता है, पर दिन भर में अलग-अलग चीज़ें खाने से कमी पूरी हो जाती है। दाल-चावल और राजमा-रोटी यही करते हैं।",
      pa: "ਕੁਝ ਪਲਾਂਟ ਫ਼ੂਡ ਵਿੱਚ ਇੱਕ ਅਮੀਨੋ ਐਸਿਡ ਘੱਟ ਹੁੰਦਾ ਹੈ, ਪਰ ਦਿਨ ਭਰ ਵਿੱਚ ਵੱਖ-ਵੱਖ ਚੀਜ਼ਾਂ ਖਾਣ ਨਾਲ ਕਮੀ ਪੂਰੀ ਹੋ ਜਾਂਦੀ ਹੈ। ਦਾਲ-ਚੌਲ ਅਤੇ ਰਾਜਮਾਂਹ-ਰੋਟੀ ਇਹੀ ਕਰਦੇ ਹਨ।",
    },
    detail: "Grains tend to be lower in lysine and pulses lower in methionine, so each on its own is less ideal. You don't need to combine them in the same meal; a varied day is enough. Soya is close to animal protein in quality. Plant proteins are also a bit less digestible, which is why a slightly higher intake is sensible.",
    tip: "Keep the classic Indian pairings: dal with rice or roti, chole with bhature or kulcha, idli-sambar, khichdi.",
    next: { text: "Plan tomorrow so each main meal pairs a grain with a pulse.", href: "/plan", label: "Open My Plan" },
    sources: ["protein", "and2016"],
  },
  {
    id: "b12", cat: "nutrients", verdict: "fair point", confidence: "strong",
    q: { en: "Vegans can't get vitamin B12, right?", hi: "वीगन लोगों को विटामिन B12 नहीं मिलता, है ना?", pa: "ਵੀਗਨ ਲੋਕਾਂ ਨੂੰ ਵਿਟਾਮਿਨ B12 ਨਹੀਂ ਮਿਲਦਾ, ਹੈ ਨਾ?" },
    short: {
      en: "This one is true: plant foods don't reliably provide B12. Vegans need a reliable source, such as a supplement or B12-fortified foods. That's simple, but not optional.",
      hi: "यह बात सही है: प्लांट फ़ूड से B12 भरोसेमंद तरीके से नहीं मिलता। वीगन लोगों को सप्लीमेंट या B12-फ़ोर्टिफ़ाइड फ़ूड जैसा भरोसेमंद स्रोत चाहिए। यह आसान है, पर ज़रूरी है।",
      pa: "ਇਹ ਗੱਲ ਸਹੀ ਹੈ: ਪਲਾਂਟ ਫ਼ੂਡ ਤੋਂ B12 ਭਰੋਸੇਯੋਗ ਤਰੀਕੇ ਨਾਲ ਨਹੀਂ ਮਿਲਦਾ। ਵੀਗਨ ਲੋਕਾਂ ਨੂੰ ਸਪਲੀਮੈਂਟ ਜਾਂ B12-ਫ਼ੋਰਟੀਫ਼ਾਈਡ ਫ਼ੂਡ ਵਰਗਾ ਭਰੋਸੇਯੋਗ ਸਰੋਤ ਚਾਹੀਦਾ ਹੈ। ਇਹ ਆਸਾਨ ਹੈ, ਪਰ ਜ਼ਰੂਰੀ ਹੈ।",
    },
    detail: "B12 is made by bacteria, not by plants or animals. Farm animals often get it through supplemented feed. B12 deficiency is also common among Indian vegetarians and non-vegetarians, so this isn't only a vegan issue. Deficiency can develop slowly over years and affect nerves and blood, which is why it's worth getting right early. A doctor can check your level and advise on the right product and amount.",
    tip: "Look for B12 on the label of fortified plant milks or nutritional yeast, and ask your doctor about a B12 test and supplement. Don't count on curd, fermented foods or unwashed vegetables.",
    next: { text: "Ask your doctor about a B12 test this month, and set up your B12 source in the guide.", href: "/nutrients/b12", label: "Set up my B12 source" },
    sources: ["b12", "and2016", "dge2024"],
    links: [{ href: "/nutrients/b12", label: "B12 guide" }],
  },
  {
    id: "calcium", cat: "nutrients", verdict: "half true", confidence: "moderate",
    q: { en: "Won't your bones get weak without milk?", hi: "दूध के बिना हड्डियाँ कमज़ोर नहीं होंगी?", pa: "ਦੁੱਧ ਤੋਂ ਬਿਨਾਂ ਹੱਡੀਆਂ ਕਮਜ਼ੋਰ ਨਹੀਂ ਹੋਣਗੀਆਂ?" },
    short: {
      en: "Bones need calcium, not milk specifically. Ragi, til, calcium-set tofu, rajma and fortified plant milks can cover it, but you do have to include them on purpose.",
      hi: "हड्डियों को कैल्शियम चाहिए, दूध ही ज़रूरी नहीं। रागी, तिल, कैल्शियम से जमा टोफू, राजमा और फ़ोर्टिफ़ाइड प्लांट मिल्क से यह मिल सकता है, पर इन्हें सोच-समझकर खाना होगा।",
      pa: "ਹੱਡੀਆਂ ਨੂੰ ਕੈਲਸ਼ੀਅਮ ਚਾਹੀਦਾ ਹੈ, ਦੁੱਧ ਹੀ ਜ਼ਰੂਰੀ ਨਹੀਂ। ਰਾਗੀ, ਤਿਲ, ਕੈਲਸ਼ੀਅਮ ਨਾਲ ਜਮਾਇਆ ਟੋਫੂ, ਰਾਜਮਾਂਹ ਅਤੇ ਫ਼ੋਰਟੀਫ਼ਾਈਡ ਪਲਾਂਟ ਮਿਲਕ ਤੋਂ ਇਹ ਮਿਲ ਸਕਦਾ ਹੈ, ਪਰ ਇਹਨਾਂ ਨੂੰ ਸੋਚ-ਸਮਝ ਕੇ ਖਾਣਾ ਪਵੇਗਾ।",
    },
    detail: "Some studies found vegans have lower calcium intakes and, in a few, a higher fracture risk, mostly where calcium intake was low. So this is a real point to plan for. Bone health also depends on vitamin D, protein, physical activity and not smoking. Spinach has calcium, but very little of it is absorbed, so don't rely on it.",
    tip: "Make ragi roti or ragi porridge a regular, sprinkle til on sabzi, pick fortified plant milk, and get some sunlight. Ask a doctor about vitamin D if you're rarely outdoors.",
    next: { text: "Add one calcium food today (ragi, til, calcium-set tofu or fortified plant milk) and see the full list.", href: "/nutrients/calcium", label: "See calcium foods" },
    sources: ["calcium", "nhs", "dge2024"],
    links: [{ href: "/nutrients/calcium", label: "Calcium guide" }],
  },
  {
    id: "dairy-natural", cat: "beliefs", verdict: "myth", confidence: "moderate",
    q: { en: "Humans need dairy. Isn't milk natural for us?", hi: "इंसान को दूध चाहिए। क्या दूध हमारे लिए प्राकृतिक नहीं है?", pa: "ਇਨਸਾਨ ਨੂੰ ਦੁੱਧ ਚਾਹੀਦਾ ਹੈ। ਕੀ ਦੁੱਧ ਸਾਡੇ ਲਈ ਕੁਦਰਤੀ ਨਹੀਂ?" },
    short: {
      en: "Milk is a convenient source of some nutrients, but no nutrient in it is unique to dairy. Many adults, including many Indians, don't digest lactose well.",
      hi: "दूध कुछ पोषक तत्वों का आसान स्रोत है, पर इसमें ऐसा कोई पोषक तत्व नहीं जो सिर्फ़ दूध में मिले। कई वयस्क, कई भारतीय भी, लैक्टोज़ ठीक से नहीं पचा पाते।",
      pa: "ਦੁੱਧ ਕੁਝ ਪੋਸ਼ਕ ਤੱਤਾਂ ਦਾ ਆਸਾਨ ਸਰੋਤ ਹੈ, ਪਰ ਇਸ ਵਿੱਚ ਕੋਈ ਅਜਿਹਾ ਪੋਸ਼ਕ ਤੱਤ ਨਹੀਂ ਜੋ ਸਿਰਫ਼ ਦੁੱਧ ਵਿੱਚ ਮਿਲੇ। ਕਈ ਬਾਲਗ, ਕਈ ਭਾਰਤੀ ਵੀ, ਲੈਕਟੋਜ਼ ਠੀਕ ਨਾਲ ਨਹੀਂ ਪਚਾ ਸਕਦੇ।",
    },
    detail: "Dairy is a big part of Indian food culture and it does provide calcium, protein, B12 and iodine conveniently. Those same nutrients can come from pulses, soya, ragi, til, fortified foods, iodised salt and a B12 supplement. Being able to digest milk as an adult varies a lot between people. Whether it's 'natural' doesn't decide whether it's needed; what matters is getting the nutrients somewhere.",
    tip: "Swap one dairy item at a time: soy or peanut milk in chai, soya curd for raita, tofu for paneer. The Make it yourself guides show how to prepare these at home.",
    next: { text: "Pick one dairy item you use daily and try its plant swap this week.", href: "/make", label: "Make a plant swap" },
    sources: ["and2016", "nhs", "calcium"],
    links: [{ href: "/make", label: "Make plant milk and curd" }],
  },
  {
    id: "iron", cat: "nutrients", verdict: "half true", confidence: "moderate",
    q: { en: "Won't you become anaemic without meat?", hi: "मांस के बिना खून की कमी (एनीमिया) नहीं होगी?", pa: "ਮੀਟ ਤੋਂ ਬਿਨਾਂ ਖ਼ੂਨ ਦੀ ਕਮੀ (ਅਨੀਮੀਆ) ਨਹੀਂ ਹੋਵੇਗੀ?" },
    short: {
      en: "Not necessarily. Vegans often eat as much iron as others, but plant iron is absorbed less well, so pairing it with vitamin C helps. Anaemia is common in India across all diets.",
      hi: "ज़रूरी नहीं। वीगन लोग अक्सर दूसरों जितना ही आयरन खाते हैं, पर प्लांट आयरन कम सोखा जाता है, इसलिए साथ में विटामिन C लेना मदद करता है। भारत में एनीमिया हर तरह के खाने वालों में आम है।",
      pa: "ਜ਼ਰੂਰੀ ਨਹੀਂ। ਵੀਗਨ ਲੋਕ ਅਕਸਰ ਦੂਜਿਆਂ ਜਿੰਨਾ ਹੀ ਆਇਰਨ ਖਾਂਦੇ ਹਨ, ਪਰ ਪਲਾਂਟ ਆਇਰਨ ਘੱਟ ਸੋਖਿਆ ਜਾਂਦਾ ਹੈ, ਇਸ ਲਈ ਨਾਲ ਵਿਟਾਮਿਨ C ਲੈਣਾ ਮਦਦ ਕਰਦਾ ਹੈ। ਭਾਰਤ ਵਿੱਚ ਅਨੀਮੀਆ ਹਰ ਤਰ੍ਹਾਂ ਦੇ ਖਾਣ ਵਾਲਿਆਂ ਵਿੱਚ ਆਮ ਹੈ।",
    },
    detail: "Iron stores tend to be lower in vegetarians and vegans, though rates of iron-deficiency anaemia are often similar to meat-eaters. Women, teenagers and anyone who has heavy periods or donates blood should pay extra attention. Tea and coffee with meals reduce absorption. Tiredness has many causes, so don't self-treat with iron tablets; a blood test tells you what's going on.",
    tip: "Squeeze nimbu on dal and chole, add amla or tomato, and keep chai at least an hour away from meals. Good sources: rajma, chana, soya, poha, bajra, til and jaggery-based chikki.",
    next: { text: "At your next dal or chole, add nimbu or tomato and keep chai an hour away. Feeling tired a lot? Ask a doctor for a blood test.", href: "/nutrients/iron", label: "See iron foods" },
    sources: ["iron", "and2016", "icmr2024"],
    links: [{ href: "/nutrients/iron", label: "Iron guide" }],
  },
  {
    id: "omega3", cat: "nutrients", verdict: "half true", confidence: "moderate",
    q: { en: "Don't you need fish for omega-3?", hi: "ओमेगा-3 के लिए मछली नहीं चाहिए?", pa: "ਓਮੇਗਾ-3 ਲਈ ਮੱਛੀ ਨਹੀਂ ਚਾਹੀਦੀ?" },
    short: {
      en: "Flax, chia and walnuts give you ALA omega-3, and the body converts a small amount into the longer EPA and DHA. Fish get their DHA from algae, and algae-based supplements exist.",
      hi: "अलसी, चिया और अखरोट से ALA ओमेगा-3 मिलता है, और शरीर इसका थोड़ा हिस्सा EPA और DHA में बदलता है। मछली को DHA शैवाल (एल्गी) से मिलता है, और एल्गी वाले सप्लीमेंट भी मिलते हैं।",
      pa: "ਅਲਸੀ, ਚੀਆ ਅਤੇ ਅਖਰੋਟ ਤੋਂ ALA ਓਮੇਗਾ-3 ਮਿਲਦਾ ਹੈ, ਅਤੇ ਸਰੀਰ ਇਸਦਾ ਥੋੜ੍ਹਾ ਹਿੱਸਾ EPA ਅਤੇ DHA ਵਿੱਚ ਬਦਲਦਾ ਹੈ। ਮੱਛੀ ਨੂੰ DHA ਐਲਗੀ ਤੋਂ ਮਿਲਦਾ ਹੈ, ਅਤੇ ਐਲਗੀ ਵਾਲੇ ਸਪਲੀਮੈਂਟ ਵੀ ਮਿਲਦੇ ਹਨ।",
    },
    detail: "Vegans have lower blood levels of EPA and DHA. Whether that matters for healthy adults isn't clear yet, which is why the evidence here is only moderate. It's more relevant in pregnancy and breastfeeding, where many experts suggest discussing an algae-based DHA supplement with a doctor.",
    tip: "A spoon of ground alsi (flaxseed) in atta, chutney or a smoothie most days is an easy habit. Mustard oil also has some ALA.",
    next: { text: "Buy a pack of alsi (flaxseed) and add a spoon of it, ground, to your food most days.", href: "/nutrients/ala", label: "See omega-3 foods" },
    sources: ["omega3", "dge2024", "and2016"],
    links: [{ href: "/nutrients/ala", label: "Omega-3 guide" }],
  },
  {
    id: "soy", cat: "body", verdict: "myth", confidence: "strong",
    q: { en: "Doesn't soy have estrogen? Isn't it bad for men and linked to cancer?", hi: "क्या सोया में एस्ट्रोजन नहीं होता? क्या यह पुरुषों के लिए बुरा और कैंसर से जुड़ा नहीं है?", pa: "ਕੀ ਸੋਇਆ ਵਿੱਚ ਐਸਟ੍ਰੋਜਨ ਨਹੀਂ ਹੁੰਦਾ? ਕੀ ਇਹ ਮਰਦਾਂ ਲਈ ਮਾੜਾ ਅਤੇ ਕੈਂਸਰ ਨਾਲ ਜੁੜਿਆ ਨਹੀਂ?" },
    short: {
      en: "Soy has isoflavones, which are plant compounds, not human estrogen. Studies in men find no effect on testosterone or estrogen at normal intakes, and soy foods are not linked to higher cancer risk.",
      hi: "सोया में आइसोफ़्लेवोन होते हैं, जो प्लांट के तत्व हैं, इंसानी एस्ट्रोजन नहीं। पुरुषों पर हुए अध्ययनों में सामान्य मात्रा में टेस्टोस्टेरोन या एस्ट्रोजन पर कोई असर नहीं मिला, और सोया फ़ूड से कैंसर का खतरा नहीं बढ़ता।",
      pa: "ਸੋਇਆ ਵਿੱਚ ਆਈਸੋਫ਼ਲੇਵੋਨ ਹੁੰਦੇ ਹਨ, ਜੋ ਪਲਾਂਟ ਦੇ ਤੱਤ ਹਨ, ਇਨਸਾਨੀ ਐਸਟ੍ਰੋਜਨ ਨਹੀਂ। ਮਰਦਾਂ ਉੱਤੇ ਹੋਏ ਅਧਿਐਨਾਂ ਵਿੱਚ ਆਮ ਮਾਤਰਾ ਵਿੱਚ ਟੈਸਟੋਸਟੀਰੋਨ ਜਾਂ ਐਸਟ੍ਰੋਜਨ ਉੱਤੇ ਕੋਈ ਅਸਰ ਨਹੀਂ ਮਿਲਿਆ, ਅਤੇ ਸੋਇਆ ਫ਼ੂਡ ਨਾਲ ਕੈਂਸਰ ਦਾ ਖ਼ਤਰਾ ਨਹੀਂ ਵਧਦਾ।",
    },
    detail: "A 2021 meta-analysis of clinical studies found soy and isoflavones don't change men's reproductive hormones. Reviews of population studies link moderate soy-food intake with neutral or lower risk of breast and prostate cancer. People with an underactive thyroid can still eat soy, but should take thyroid medicine as their doctor advises and keep timing consistent. Very large amounts of isolated supplements are a different question from eating tofu or soya chunks.",
    tip: "Whole or lightly processed soya is the easiest win: soya chunks in pulao, tofu bhurji, homemade soy milk. One to two servings a day is a common, well-studied amount.",
    next: { text: "Try one soya dish this week, like tofu bhurji or soya pulao.", href: "/recipes?q=soya", label: "Find a soya recipe" },
    sources: ["soyMen", "soy"],
    links: [{ href: "/mens-health", label: "Men's health" }],
  },
  {
    id: "testosterone", cat: "body", verdict: "myth", confidence: "moderate",
    q: { en: "Won't a vegan diet lower your testosterone and muscle?", hi: "क्या वीगन आहार से टेस्टोस्टेरोन और मसल कम नहीं होंगे?", pa: "ਕੀ ਵੀਗਨ ਖ਼ੁਰਾਕ ਨਾਲ ਟੈਸਟੋਸਟੀਰੋਨ ਅਤੇ ਮਸਲ ਘੱਟ ਨਹੀਂ ਹੋਣਗੇ?" },
    short: {
      en: "Studies of vegan men show normal testosterone levels. Muscle depends on eating enough overall, enough protein and training, all of which work on plants.",
      hi: "वीगन पुरुषों पर अध्ययनों में टेस्टोस्टेरोन सामान्य पाया गया। मसल के लिए कुल मिलाकर पर्याप्त खाना, पर्याप्त प्रोटीन और व्यायाम चाहिए, और ये सब प्लांट-आधारित खाने से हो सकते हैं।",
      pa: "ਵੀਗਨ ਮਰਦਾਂ ਉੱਤੇ ਅਧਿਐਨਾਂ ਵਿੱਚ ਟੈਸਟੋਸਟੀਰੋਨ ਆਮ ਪਾਇਆ ਗਿਆ। ਮਸਲ ਲਈ ਕੁੱਲ ਮਿਲਾ ਕੇ ਕਾਫ਼ੀ ਖਾਣਾ, ਕਾਫ਼ੀ ਪ੍ਰੋਟੀਨ ਅਤੇ ਕਸਰਤ ਚਾਹੀਦੀ ਹੈ, ਅਤੇ ਇਹ ਸਭ ਪਲਾਂਟ-ਆਧਾਰਿਤ ਖਾਣੇ ਨਾਲ ਹੋ ਸਕਦੇ ਹਨ।",
    },
    detail: "In the large EPIC-Oxford study, vegan men had slightly higher total testosterone than meat-eaters and similar free testosterone. What can lower it in any diet: eating too little, a very-low-fat diet, low zinc, low vitamin D, poor sleep and excess weight. If you have symptoms like low libido or constant fatigue, a blood test from a doctor is the only way to know.",
    tip: "Don't under-eat while switching. Keep some healthy fat (groundnuts, til, mustard oil), and see the Men's health checklist for zinc, B12 and vitamin D.",
    next: { text: "Run your 7-day Men's health checklist to see where you stand.", href: "/mens-health", label: "Open the checklist" },
    sources: ["androgens", "soyMen", "protein"],
    links: [{ href: "/mens-health", label: "Men's health checklist" }],
  },
  {
    id: "felt-weak", cat: "body", verdict: "fair point", confidence: "moderate",
    q: { en: "I tried going vegan and felt weak.", hi: "मैंने वीगन बनकर देखा था, कमज़ोरी महसूस हुई।", pa: "ਮੈਂ ਵੀਗਨ ਬਣ ਕੇ ਵੇਖਿਆ ਸੀ, ਕਮਜ਼ੋਰੀ ਮਹਿਸੂਸ ਹੋਈ।" },
    short: {
      en: "That experience is real and worth taking seriously. The usual causes are eating too few calories or too little protein after removing dairy and eggs, and sometimes low B12 or iron.",
      hi: "यह अनुभव सच्चा है और इसे गंभीरता से लेना चाहिए। आम वजहें होती हैं: दूध और अंडे हटाने के बाद कम कैलोरी या कम प्रोटीन खाना, और कभी-कभी B12 या आयरन की कमी।",
      pa: "ਇਹ ਤਜਰਬਾ ਸੱਚਾ ਹੈ ਅਤੇ ਇਸਨੂੰ ਗੰਭੀਰਤਾ ਨਾਲ ਲੈਣਾ ਚਾਹੀਦਾ ਹੈ। ਆਮ ਕਾਰਨ ਹੁੰਦੇ ਹਨ: ਦੁੱਧ ਅਤੇ ਆਂਡੇ ਹਟਾਉਣ ਤੋਂ ਬਾਅਦ ਘੱਟ ਕੈਲੋਰੀ ਜਾਂ ਘੱਟ ਪ੍ਰੋਟੀਨ ਖਾਣਾ, ਅਤੇ ਕਦੇ-ਕਦੇ B12 ਜਾਂ ਆਇਰਨ ਦੀ ਕਮੀ।",
    },
    detail: "Plant foods are often more filling for fewer calories, so many people accidentally eat less when they switch. Dropping paneer, milk and curd without adding pulses, soya or nuts in their place also cuts protein. Persistent tiredness can have medical causes unrelated to diet, such as thyroid problems or anaemia, so if it lasts, see a doctor rather than guessing.",
    tip: "Log a few typical days in PlantPath to see whether energy and protein are close to your targets. Add a handful of nuts, an extra roti or a soya dish before cutting anything else.",
    next: { text: "Log three typical days, then compare your energy and protein with your targets. If tiredness lasts, see a doctor.", href: "/progress", label: "Check my progress" },
    sources: ["and2016", "nhs", "b12"],
    links: [{ href: "/progress", label: "Check my progress" }],
  },
  {
    id: "kids-pregnancy", cat: "life", verdict: "fair point", confidence: "limited",
    q: { en: "Children and pregnant women can't be vegan.", hi: "बच्चे और गर्भवती महिलाएँ वीगन नहीं रह सकते।", pa: "ਬੱਚੇ ਅਤੇ ਗਰਭਵਤੀ ਔਰਤਾਂ ਵੀਗਨ ਨਹੀਂ ਰਹਿ ਸਕਦੀਆਂ।" },
    short: {
      en: "Experts disagree here, so be honest about it. Some say a carefully planned vegan diet can work at every life stage; others say there isn't enough evidence yet. Either way, it needs guidance from a doctor or dietitian.",
      hi: "इस पर विशेषज्ञों की राय अलग-अलग है, इसलिए इसे ईमानदारी से मानें। कुछ कहते हैं कि सोच-समझकर बनाया वीगन आहार हर उम्र में चल सकता है; दूसरे कहते हैं कि अभी पर्याप्त सबूत नहीं। दोनों हालात में डॉक्टर या डाइटीशियन की सलाह ज़रूरी है।",
      pa: "ਇਸ ਬਾਰੇ ਮਾਹਿਰਾਂ ਦੀ ਰਾਏ ਵੱਖ-ਵੱਖ ਹੈ, ਇਸ ਲਈ ਇਸਨੂੰ ਇਮਾਨਦਾਰੀ ਨਾਲ ਮੰਨੋ। ਕੁਝ ਕਹਿੰਦੇ ਹਨ ਕਿ ਸੋਚ-ਸਮਝ ਕੇ ਬਣਾਈ ਵੀਗਨ ਖ਼ੁਰਾਕ ਹਰ ਉਮਰ ਵਿੱਚ ਚੱਲ ਸਕਦੀ ਹੈ; ਦੂਜੇ ਕਹਿੰਦੇ ਹਨ ਕਿ ਅਜੇ ਕਾਫ਼ੀ ਸਬੂਤ ਨਹੀਂ। ਦੋਵਾਂ ਹਾਲਤਾਂ ਵਿੱਚ ਡਾਕਟਰ ਜਾਂ ਡਾਇਟੀਸ਼ੀਅਨ ਦੀ ਸਲਾਹ ਜ਼ਰੂਰੀ ਹੈ।",
    },
    detail: "The Academy of Nutrition and Dietetics says well-planned vegan diets are appropriate for all life stages. The German Nutrition Society's 2024 update says a vegan diet can suit healthy adults, but doesn't give a recommendation for pregnancy, breastfeeding, children or older people because data are limited. During these stages needs for B12, iron, iodine, calcium, DHA and energy are higher and mistakes matter more. PlantPath's plans are designed for adults and don't replace antenatal or paediatric care.",
    tip: "If you're pregnant, breastfeeding or planning meals for a child, tell your doctor you eat plant-based and ask for a dietitian referral. Bring your food log; it makes the conversation easier.",
    next: { text: "Book a visit with your doctor and ask for a dietitian who knows plant-based diets. Take your food log along." },
    sources: ["and2016", "dge2024", "icmr2024"],
  },
  {
    id: "processed", cat: "everyday", verdict: "fair point", confidence: "moderate",
    q: { en: "Isn't vegan junk food and mock meat just as unhealthy?", hi: "क्या वीगन जंक फ़ूड और मॉक मीट भी उतने ही नुकसानदायक नहीं?", pa: "ਕੀ ਵੀਗਨ ਜੰਕ ਫ਼ੂਡ ਅਤੇ ਮੌਕ ਮੀਟ ਵੀ ਓਨੇ ਹੀ ਨੁਕਸਾਨਦੇਹ ਨਹੀਂ?" },
    short: {
      en: "Fair point. Vegan doesn't automatically mean healthy; chips, biscuits and fried snacks are often vegan. The benefits come from whole foods like dal, sabzi, grains, fruit and nuts.",
      hi: "सही बात है। वीगन का मतलब अपने-आप सेहतमंद नहीं; चिप्स, बिस्किट और तले स्नैक्स अक्सर वीगन होते हैं। फ़ायदा दाल, सब्ज़ी, अनाज, फल और मेवे जैसे साबुत खाने से आता है।",
      pa: "ਸਹੀ ਗੱਲ ਹੈ। ਵੀਗਨ ਦਾ ਮਤਲਬ ਆਪਣੇ-ਆਪ ਸਿਹਤਮੰਦ ਨਹੀਂ; ਚਿਪਸ, ਬਿਸਕੁਟ ਅਤੇ ਤਲੇ ਸਨੈਕਸ ਅਕਸਰ ਵੀਗਨ ਹੁੰਦੇ ਹਨ। ਫ਼ਾਇਦਾ ਦਾਲ, ਸਬਜ਼ੀ, ਅਨਾਜ, ਫਲ ਅਤੇ ਮੇਵਿਆਂ ਵਰਗੇ ਸਾਬਤ ਖਾਣੇ ਤੋਂ ਆਉਂਦਾ ਹੈ।",
    },
    detail: "ICMR-NIN advises limiting ultra-processed foods high in salt, sugar and fat for everyone. Mock meats vary a lot: some are mostly soya or wheat protein and useful for protein, others are high in salt and oil. They are fine as a convenience, not as the base of the diet.",
    tip: "Read the label for protein, sodium and fat. Plain soya chunks, tofu, tempeh and seitan are cheaper and less processed than most ready-to-eat mock meats.",
    next: { text: "Next time you shop, compare protein and sodium on the label and pick the less processed option.", href: "/products", label: "Compare products" },
    sources: ["icmr2024", "and2016"],
    links: [{ href: "/products", label: "Compare products" }],
  },
  {
    id: "cost", cat: "everyday", verdict: "half true", confidence: "moderate",
    q: { en: "Isn't vegan food expensive?", hi: "क्या वीगन खाना महँगा नहीं होता?", pa: "ਕੀ ਵੀਗਨ ਖਾਣਾ ਮਹਿੰਗਾ ਨਹੀਂ ਹੁੰਦਾ?" },
    short: {
      en: "Specialty products like vegan cheese and imported milks can be, but the basics are some of the cheapest foods in India: dal, chana, rajma, soya chunks, seasonal sabzi, rice, atta and peanuts.",
      hi: "वीगन चीज़ और विदेशी प्लांट मिल्क जैसे खास प्रोडक्ट महँगे हो सकते हैं, पर बुनियादी चीज़ें भारत के सबसे सस्ते खानों में हैं: दाल, चना, राजमा, सोया चंक्स, मौसमी सब्ज़ी, चावल, आटा और मूंगफली।",
      pa: "ਵੀਗਨ ਚੀਜ਼ ਅਤੇ ਵਿਦੇਸ਼ੀ ਪਲਾਂਟ ਮਿਲਕ ਵਰਗੇ ਖ਼ਾਸ ਪ੍ਰੋਡਕਟ ਮਹਿੰਗੇ ਹੋ ਸਕਦੇ ਹਨ, ਪਰ ਬੁਨਿਆਦੀ ਚੀਜ਼ਾਂ ਭਾਰਤ ਦੇ ਸਭ ਤੋਂ ਸਸਤੇ ਖਾਣਿਆਂ ਵਿੱਚ ਹਨ: ਦਾਲ, ਛੋਲੇ, ਰਾਜਮਾਂਹ, ਸੋਇਆ ਚੰਕਸ, ਮੌਸਮੀ ਸਬਜ਼ੀ, ਚੌਲ, ਆਟਾ ਅਤੇ ਮੂੰਗਫਲੀ।",
    },
    detail: "A modelling study from Oxford (2021) found that in higher-income countries vegan and vegetarian diets were the cheapest healthy options; in lower-income countries, healthy diets of any kind cost more than current diets. In Indian kitchens, a dal-sabzi-roti plate is already plant-based, so the extra cost mostly comes from replacing paneer, ghee and milk with packaged substitutes.",
    tip: "Soya chunks are among the cheapest protein per rupee. Make peanut or soy milk and soya curd at home, and use PlantPath's grocery list and budget to keep track.",
    next: { text: "Build this week's grocery list around dal, chana, soya chunks and seasonal sabzi.", href: "/grocery", label: "Open grocery list" },
    sources: ["cost", "icmr2024"],
    links: [{ href: "/grocery", label: "Grocery list" }, { href: "/make", label: "Make it yourself" }],
  },
  {
    id: "taste", cat: "everyday", verdict: "half true", confidence: "limited",
    q: { en: "Indian food won't taste the same without ghee, paneer and curd.", hi: "घी, पनीर और दही के बिना भारतीय खाने का स्वाद वैसा नहीं रहेगा।", pa: "ਘਿਓ, ਪਨੀਰ ਅਤੇ ਦਹੀਂ ਤੋਂ ਬਿਨਾਂ ਭਾਰਤੀ ਖਾਣੇ ਦਾ ਸੁਆਦ ਉਹੋ ਜਿਹਾ ਨਹੀਂ ਰਹੇਗਾ।" },
    short: {
      en: "Some dishes will taste different, and that's okay to admit. But a large part of Indian cooking is already dairy-free, and good swaps exist for most of the rest.",
      hi: "कुछ व्यंजनों का स्वाद अलग लगेगा, और यह मानना ठीक है। पर भारतीय खाने का बड़ा हिस्सा पहले से ही बिना दूध का है, और बाकी के लिए भी अच्छे विकल्प हैं।",
      pa: "ਕੁਝ ਪਕਵਾਨਾਂ ਦਾ ਸੁਆਦ ਵੱਖਰਾ ਲੱਗੇਗਾ, ਅਤੇ ਇਹ ਮੰਨਣਾ ਠੀਕ ਹੈ। ਪਰ ਭਾਰਤੀ ਖਾਣੇ ਦਾ ਵੱਡਾ ਹਿੱਸਾ ਪਹਿਲਾਂ ਹੀ ਬਿਨਾਂ ਦੁੱਧ ਦਾ ਹੈ, ਅਤੇ ਬਾਕੀ ਲਈ ਵੀ ਚੰਗੇ ਬਦਲ ਹਨ।",
    },
    detail: "Chole, rajma, sambar, poha, upma, most sabzis, dosa and idli are naturally vegan or need only a small change such as oil instead of ghee for the tadka. Cravings for familiar foods are normal and usually ease over weeks. Being flexible while you learn new recipes is better than giving up altogether.",
    tip: "Use cold-pressed mustard or groundnut oil for tadka, cashew paste for creamy gravies, tofu in palak or matar dishes, and peanut or soya curd for raita.",
    next: { text: "Pick one family favourite and cook its vegan version this weekend.", href: "/recipes", label: "Browse recipes" },
    sources: ["and2016"],
    links: [{ href: "/recipes", label: "Browse recipes" }, { href: "/make", label: "Make curd and tofu" }],
  },
  {
    id: "little-milk", cat: "everyday", verdict: "half true", confidence: "limited",
    q: { en: "A little milk in chai won't make a difference.", hi: "चाय में थोड़ा सा दूध कोई फ़र्क नहीं डालेगा।", pa: "ਚਾਹ ਵਿੱਚ ਥੋੜ੍ਹਾ ਜਿਹਾ ਦੁੱਧ ਕੋਈ ਫ਼ਰਕ ਨਹੀਂ ਪਾਏਗਾ।" },
    short: {
      en: "For nutrition, a splash of milk isn't a big deal either way. Whether it matters to you depends on why you chose plant-based: health, animals, the planet or digestion. It's your call.",
      hi: "पोषण के लिहाज़ से थोड़ा सा दूध किसी भी तरफ़ बड़ी बात नहीं। यह आपके लिए मायने रखता है या नहीं, यह इस पर निर्भर है कि आपने प्लांट-आधारित खाना क्यों चुना: सेहत, जानवर, धरती या पाचन। फ़ैसला आपका है।",
      pa: "ਪੋਸ਼ਣ ਪੱਖੋਂ ਥੋੜ੍ਹਾ ਜਿਹਾ ਦੁੱਧ ਕਿਸੇ ਵੀ ਪਾਸੇ ਵੱਡੀ ਗੱਲ ਨਹੀਂ। ਇਹ ਤੁਹਾਡੇ ਲਈ ਮਾਇਨੇ ਰੱਖਦਾ ਹੈ ਜਾਂ ਨਹੀਂ, ਇਹ ਇਸ ਉੱਤੇ ਨਿਰਭਰ ਹੈ ਕਿ ਤੁਸੀਂ ਪਲਾਂਟ-ਆਧਾਰਿਤ ਖਾਣਾ ਕਿਉਂ ਚੁਣਿਆ: ਸਿਹਤ, ਜਾਨਵਰ, ਧਰਤੀ ਜਾਂ ਪਾਚਨ। ਫ਼ੈਸਲਾ ਤੁਹਾਡਾ ਹੈ।",
    },
    detail: "Small, repeated choices add up for whatever reason you care about, and they also shape habits. At the same time, PlantPath isn't about purity. If a cup of chai at a relative's house keeps the peace, that's a personal decision, not a failure. What helps most is knowing your own reason so the question doesn't throw you.",
    tip: "Carry a small pack of plant milk when visiting, or ask for black chai, nimbu chai or kahwa. Soy milk works best in chai because it doesn't split as easily.",
    next: { text: "Write down your own reason for eating plant-based in one line, so the next chai question is easy." },
    sources: ["and2016"],
  },
  {
    id: "plants-feelings", cat: "beliefs", verdict: "myth", confidence: "moderate",
    q: { en: "Plants have feelings too, so what's the difference?", hi: "पौधों में भी तो भावनाएँ होती हैं, तो फ़र्क क्या है?", pa: "ਪੌਦਿਆਂ ਵਿੱਚ ਵੀ ਤਾਂ ਭਾਵਨਾਵਾਂ ਹੁੰਦੀਆਂ ਹਨ, ਤਾਂ ਫ਼ਰਕ ਕੀ ਹੈ?" },
    short: {
      en: "Plants respond to their environment, but they have no brain or nervous system, which science links to feeling pain. And raising animals for food uses far more plants as feed, so eating plants directly uses fewer plants overall.",
      hi: "पौधे अपने माहौल पर प्रतिक्रिया करते हैं, पर उनमें दिमाग या नर्वस सिस्टम नहीं होता, जिसे विज्ञान दर्द महसूस करने से जोड़ता है। और खाने के लिए जानवर पालने में चारे के रूप में कहीं ज़्यादा पौधे लगते हैं, इसलिए सीधे पौधे खाने से कुल मिलाकर कम पौधे लगते हैं।",
      pa: "ਪੌਦੇ ਆਪਣੇ ਮਾਹੌਲ ਉੱਤੇ ਪ੍ਰਤੀਕਿਰਿਆ ਕਰਦੇ ਹਨ, ਪਰ ਉਹਨਾਂ ਵਿੱਚ ਦਿਮਾਗ ਜਾਂ ਨਰਵਸ ਸਿਸਟਮ ਨਹੀਂ ਹੁੰਦਾ, ਜਿਸਨੂੰ ਵਿਗਿਆਨ ਦਰਦ ਮਹਿਸੂਸ ਕਰਨ ਨਾਲ ਜੋੜਦਾ ਹੈ। ਅਤੇ ਖਾਣ ਲਈ ਜਾਨਵਰ ਪਾਲਣ ਵਿੱਚ ਚਾਰੇ ਵਜੋਂ ਕਿਤੇ ਵੱਧ ਪੌਦੇ ਲੱਗਦੇ ਹਨ, ਇਸ ਲਈ ਸਿੱਧੇ ਪੌਦੇ ਖਾਣ ਨਾਲ ਕੁੱਲ ਮਿਲਾ ਕੇ ਘੱਟ ਪੌਦੇ ਲੱਗਦੇ ਹਨ।",
    },
    detail: "This question is often half a joke, and it's fine to answer lightly. Plant signalling is a fascinating area of research, but it isn't the same as conscious experience. You don't need to win this one: people eat plant-based for many reasons, including health and digestion, and none of them require everyone to agree.",
    tip: "A friendly reply works better than a lecture: \"Fair enough, then the fewest plants are used when we eat them directly instead of feeding them to animals first.\"",
    next: { text: "Save or share this answer for the next time it comes up." },
    sources: ["poore"],
  },
  {
    id: "ancestors", cat: "beliefs", verdict: "half true", confidence: "moderate",
    q: { en: "Humans evolved to eat meat. It's natural.", hi: "इंसान का विकास मांस खाने के लिए हुआ है। यह प्राकृतिक है।", pa: "ਇਨਸਾਨ ਦਾ ਵਿਕਾਸ ਮੀਟ ਖਾਣ ਲਈ ਹੋਇਆ ਹੈ। ਇਹ ਕੁਦਰਤੀ ਹੈ।" },
    short: {
      en: "Humans are omnivores: we can eat meat, but we don't need it. Health bodies agree a well-planned plant-based diet can meet adults' needs today, with a B12 source.",
      hi: "इंसान सर्वाहारी हैं: हम मांस खा सकते हैं, पर हमें इसकी ज़रूरत नहीं। स्वास्थ्य संस्थाएँ मानती हैं कि B12 स्रोत के साथ सोच-समझकर बनाया प्लांट-आधारित आहार आज वयस्कों की ज़रूरतें पूरी कर सकता है।",
      pa: "ਇਨਸਾਨ ਸਰਵਾਹਾਰੀ ਹਨ: ਅਸੀਂ ਮੀਟ ਖਾ ਸਕਦੇ ਹਾਂ, ਪਰ ਸਾਨੂੰ ਇਸਦੀ ਲੋੜ ਨਹੀਂ। ਸਿਹਤ ਸੰਸਥਾਵਾਂ ਮੰਨਦੀਆਂ ਹਨ ਕਿ B12 ਸਰੋਤ ਨਾਲ ਸੋਚ-ਸਮਝ ਕੇ ਬਣਾਈ ਪਲਾਂਟ-ਆਧਾਰਿਤ ਖ਼ੁਰਾਕ ਅੱਜ ਬਾਲਗਾਂ ਦੀਆਂ ਲੋੜਾਂ ਪੂਰੀਆਂ ਕਰ ਸਕਦੀ ਹੈ।",
    },
    detail: "Our ancestors' diets varied hugely by place and season, and many traditional Indian communities have eaten little or no meat for generations. 'Natural' doesn't settle what's healthiest today, when we have fortified foods, supplements and year-round access to pulses and grains. The honest part: going fully vegan does need a bit of planning that an omnivore diet may not.",
    tip: "If the conversation is about tradition, mention dishes from your own family's kitchen that are already vegan. It turns an argument into a shared meal.",
    next: { text: "Note three dishes from your family's kitchen that are already vegan, and share them next time.", href: "/recipes", label: "Browse recipes" },
    sources: ["and2016", "dge2024"],
  },
];

/** Short guidance for staying calm when the questions come. */
export const CALM_TIPS: string[] = [
  "You don't have to win. \"It's working for me, and I'm keeping an eye on B12 and protein\" is a complete answer.",
  "Agree with what's true. Admitting the fair points (like B12) makes the rest of what you say more believable.",
  "Ask what's behind the question. Often it's care: a parent worried you aren't eating enough.",
  "Share food, not facts. A good plate of chole or tofu bhurji does more than a statistic.",
  "Bring the doctor in. A normal blood test is the calmest answer to \"you'll get weak\".",
];
