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
  gas: { title: "UCLA Health: Why a vegan diet can cause more intestinal gas", url: "https://www.uclahealth.org/news/article/vegan-diet-causes-increased-intestinal-gas" },
  zinc: { title: "NIH Office of Dietary Supplements: Zinc fact sheet", url: "https://ods.od.nih.gov/factsheets/Zinc-HealthProfessional/" },
  faunalytics: { title: "Faunalytics 2014: Study of current and former vegetarians and vegans", url: "https://faunalytics.org/a-summary-of-faunalytics-study-of-current-and-former-vegetarians-and-vegans/" },
  mood1: { title: "Iguacel et al. 2021: Vegetarianism and veganism compared with mental health outcomes (meta-analysis)", url: "https://pubmed.ncbi.nlm.nih.gov/32483598/" },
  mood2: { title: "Association between vegetarian and vegan diets and depression (systematic review, 2022)", url: "https://pubmed.ncbi.nlm.nih.gov/36045075/" },
  vitd: { title: "NIH Office of Dietary Supplements: Vitamin D fact sheet", url: "https://ods.od.nih.gov/factsheets/VitaminD-HealthProfessional/" },
  vitdIndia: { title: "Aparna et al. 2018: Vitamin D deficiency in India (review)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6060930/" },
  gym: { title: "Hevia-Larraín et al. 2021: Vegan vs omnivore diet, protein-matched, and muscle gain (Sports Medicine)", url: "https://link.springer.com/doi/10.1007/s40279-021-01434-9" },
  diabetes: { title: "Qian et al. 2019: Plant-based dietary patterns and type 2 diabetes risk (meta-analysis)", url: "https://pubmed.ncbi.nlm.nih.gov/31329220/" },
  ed1: { title: "Vegetarian diets and eating disorders in adolescents and young adults (systematic review, 2020)", url: "https://pubmed.ncbi.nlm.nih.gov/33379220/" },
  ed2: { title: "Disordered eating and the meat-avoidance spectrum (systematic review, 2022)", url: "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9556390/" },
  soyFeed: { title: "Our World in Data: Soy production and use", url: "https://ourworldindata.org/soy" },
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
  {
    id: "gas-bloating", cat: "body", verdict: "half true", confidence: "moderate",
    q: { en: "Dal, rajma and chole give me gas and bloating.", hi: "दाल, राजमा और छोले से गैस और पेट फूलता है।", pa: "ਦਾਲ, ਰਾਜਮਾਂਹ ਅਤੇ ਛੋਲਿਆਂ ਨਾਲ ਗੈਸ ਅਤੇ ਪੇਟ ਫੁੱਲਦਾ ਹੈ।" },
    short: {
      en: "Very common when fibre goes up quickly, and usually settles in a few weeks. Soaking, pressure-cooking and increasing pulses slowly help a lot.",
      hi: "जब फ़ाइबर अचानक बढ़ता है तो यह बहुत आम है, और आमतौर पर कुछ हफ़्तों में ठीक हो जाता है। भिगोना, प्रेशर कुकर में पकाना और दालें धीरे-धीरे बढ़ाना बहुत मदद करता है।",
      pa: "ਜਦੋਂ ਫ਼ਾਈਬਰ ਅਚਾਨਕ ਵਧਦਾ ਹੈ ਤਾਂ ਇਹ ਬਹੁਤ ਆਮ ਹੈ, ਅਤੇ ਆਮ ਤੌਰ 'ਤੇ ਕੁਝ ਹਫ਼ਤਿਆਂ ਵਿੱਚ ਠੀਕ ਹੋ ਜਾਂਦਾ ਹੈ। ਭਿਉਣਾ, ਪ੍ਰੈਸ਼ਰ ਕੁੱਕਰ ਵਿੱਚ ਪਕਾਉਣਾ ਅਤੇ ਦਾਲਾਂ ਹੌਲੀ-ਹੌਲੀ ਵਧਾਉਣਾ ਬਹੁਤ ਮਦਦ ਕਰਦਾ ਹੈ।",
    },
    detail: "Gas comes from gut bacteria fermenting fibre that reaches the large intestine. When someone switches from paneer and milk to lots of pulses overnight, the gut needs time to adjust. It's usually harmless. But pain, blood, weight loss, or symptoms that don't settle deserve a doctor's visit, since conditions like IBS can be involved. Some people with IBS do better with smaller portions of certain pulses.",
    tip: "Soak rajma and chole overnight and throw away the water, pressure-cook well, and use the old tricks: hing, jeera, ajwain and ginger in the tadka. Moong and masoor dal are gentler to start with than rajma or chole.",
    next: { text: "This week, have one smaller pulse portion a day (moong or masoor first) and add more every few days.", href: "/recipes?q=moong", label: "Find moong recipes" },
    sources: ["gas", "and2016"],
  },
  {
    id: "hair-skin", cat: "body", verdict: "fair point", confidence: "moderate",
    q: { en: "My hair started falling out after I went vegan.", hi: "वीगन बनने के बाद मेरे बाल झड़ने लगे।", pa: "ਵੀਗਨ ਬਣਨ ਤੋਂ ਬਾਅਦ ਮੇਰੇ ਵਾਲ ਝੜਨ ਲੱਗ ਪਏ।" },
    short: {
      en: "Take it seriously, but it isn't veganism itself. Hair loss after a diet change is usually from eating too little, too little protein, or low iron, zinc or B12. Thyroid and stress can also cause it, so get checked.",
      hi: "इसे गंभीरता से लें, पर वजह खुद वीगन होना नहीं है। खाना बदलने के बाद बाल झड़ना अक्सर कम खाने, कम प्रोटीन, या आयरन, ज़िंक या B12 की कमी से होता है। थायरॉइड और तनाव भी वजह हो सकते हैं, इसलिए जाँच कराएँ।",
      pa: "ਇਸਨੂੰ ਗੰਭੀਰਤਾ ਨਾਲ ਲਓ, ਪਰ ਕਾਰਨ ਆਪਣੇ-ਆਪ ਵੀਗਨ ਹੋਣਾ ਨਹੀਂ। ਖਾਣਾ ਬਦਲਣ ਤੋਂ ਬਾਅਦ ਵਾਲ ਝੜਨਾ ਅਕਸਰ ਘੱਟ ਖਾਣ, ਘੱਟ ਪ੍ਰੋਟੀਨ, ਜਾਂ ਆਇਰਨ, ਜ਼ਿੰਕ ਜਾਂ B12 ਦੀ ਕਮੀ ਨਾਲ ਹੁੰਦਾ ਹੈ। ਥਾਇਰਾਇਡ ਅਤੇ ਤਣਾਅ ਵੀ ਕਾਰਨ ਹੋ ਸਕਦੇ ਹਨ, ਇਸ ਲਈ ਜਾਂਚ ਕਰਵਾਓ।",
    },
    detail: "This is one of the most common stories from people who quit. Hair grows in cycles, so shedding often shows up two to three months after a big change such as rapid weight loss or a period of under-eating. Low ferritin (iron stores) is a frequent finding, especially in women. A blood test tells you what's actually low, which is better than guessing with random supplements.",
    tip: "Check that each day has enough food overall and a protein food at every meal. Pumpkin seeds, til, cashews and chana help with zinc; rajma, poha and bajra with iron.",
    next: { text: "See a doctor and ask about iron (ferritin), B12, vitamin D and thyroid tests. Meanwhile, log three days to check your energy and protein.", href: "/progress", label: "Check my progress" },
    sources: ["iron", "zinc", "and2016"],
    links: [{ href: "/nutrients/iron", label: "Iron guide" }, { href: "/nutrients/zinc", label: "Zinc guide" }],
  },
  {
    id: "cravings", cat: "everyday", verdict: "half true", confidence: "limited",
    q: { en: "I keep craving paneer, cheese or meat. Isn't my body telling me it needs it?", hi: "मुझे बार-बार पनीर, चीज़ या मांस की इच्छा होती है। क्या मेरा शरीर नहीं बता रहा कि उसे इसकी ज़रूरत है?", pa: "ਮੈਨੂੰ ਵਾਰ-ਵਾਰ ਪਨੀਰ, ਚੀਜ਼ ਜਾਂ ਮੀਟ ਦੀ ਇੱਛਾ ਹੁੰਦੀ ਹੈ। ਕੀ ਮੇਰਾ ਸਰੀਰ ਨਹੀਂ ਦੱਸ ਰਿਹਾ ਕਿ ਉਸਨੂੰ ਇਸਦੀ ਲੋੜ ਹੈ?" },
    short: {
      en: "Cravings are mostly about habit, taste, comfort and memories, not a sign of one missing nutrient. But they can get stronger when you're under-eating or your meals lack fat, salt and satisfying textures.",
      hi: "इच्छा ज़्यादातर आदत, स्वाद, सुकून और यादों से जुड़ी होती है, किसी एक पोषक तत्व की कमी का संकेत नहीं। पर जब आप कम खा रहे हों या खाने में वसा, नमक और पेट भरने वाली चीज़ें कम हों, तो यह बढ़ सकती है।",
      pa: "ਇੱਛਾ ਜ਼ਿਆਦਾਤਰ ਆਦਤ, ਸੁਆਦ, ਸਕੂਨ ਅਤੇ ਯਾਦਾਂ ਨਾਲ ਜੁੜੀ ਹੁੰਦੀ ਹੈ, ਕਿਸੇ ਇੱਕ ਪੋਸ਼ਕ ਤੱਤ ਦੀ ਕਮੀ ਦਾ ਸੰਕੇਤ ਨਹੀਂ। ਪਰ ਜਦੋਂ ਤੁਸੀਂ ਘੱਟ ਖਾ ਰਹੇ ਹੋ ਜਾਂ ਖਾਣੇ ਵਿੱਚ ਚਰਬੀ, ਨਮਕ ਅਤੇ ਪੇਟ ਭਰਨ ਵਾਲੀਆਂ ਚੀਜ਼ਾਂ ਘੱਟ ਹੋਣ, ਤਾਂ ਇਹ ਵਧ ਸਕਦੀ ਹੈ।",
    },
    detail: "In a large US survey of people who had stopped being vegetarian or vegan, the most common reason was dissatisfaction with the food, ahead of health. That's useful: it means the fix is often better food, not giving up. There's little evidence that cravings point to a specific deficiency. If cravings come with tiredness or weakness, it's still worth checking how much you're eating and getting a blood test.",
    tip: "Recreate the texture you miss: pan-fried tofu for paneer, cashew or peanut 'cheese' sauce, soya chaap or seitan for a chewy bite. Don't skimp on oil, salt and masala while you learn.",
    next: { text: "Pick the one food you miss most and make a plant version of it this week.", href: "/make", label: "Make tofu or seitan" },
    sources: ["faunalytics", "and2016"],
  },
  {
    id: "mood", cat: "body", verdict: "half true", confidence: "limited",
    q: { en: "Doesn't a vegan diet cause depression or anxiety?", hi: "क्या वीगन आहार से डिप्रेशन या एंग्ज़ायटी नहीं होती?", pa: "ਕੀ ਵੀਗਨ ਖ਼ੁਰਾਕ ਨਾਲ ਡਿਪ੍ਰੈਸ਼ਨ ਜਾਂ ਐਂਗਜ਼ਾਇਟੀ ਨਹੀਂ ਹੁੰਦੀ?" },
    short: {
      en: "Some studies find more depression among vegetarians and vegans, but they can't show the diet causes it, and results are mixed. Low B12, omega-3 or under-eating can affect mood, so those are worth covering.",
      hi: "कुछ अध्ययनों में शाकाहारी और वीगन लोगों में डिप्रेशन ज़्यादा पाया गया, पर वे यह साबित नहीं कर सकते कि आहार इसकी वजह है, और नतीजे मिले-जुले हैं। B12, ओमेगा-3 की कमी या कम खाना मूड पर असर डाल सकता है, इसलिए इनका ध्यान रखें।",
      pa: "ਕੁਝ ਅਧਿਐਨਾਂ ਵਿੱਚ ਸ਼ਾਕਾਹਾਰੀ ਅਤੇ ਵੀਗਨ ਲੋਕਾਂ ਵਿੱਚ ਡਿਪ੍ਰੈਸ਼ਨ ਵੱਧ ਪਾਇਆ ਗਿਆ, ਪਰ ਉਹ ਇਹ ਸਾਬਤ ਨਹੀਂ ਕਰ ਸਕਦੇ ਕਿ ਖ਼ੁਰਾਕ ਇਸਦਾ ਕਾਰਨ ਹੈ, ਅਤੇ ਨਤੀਜੇ ਰਲੇ-ਮਿਲੇ ਹਨ। B12, ਓਮੇਗਾ-3 ਦੀ ਕਮੀ ਜਾਂ ਘੱਟ ਖਾਣਾ ਮੂਡ ਉੱਤੇ ਅਸਰ ਪਾ ਸਕਦਾ ਹੈ, ਇਸ ਲਈ ਇਹਨਾਂ ਦਾ ਧਿਆਨ ਰੱਖੋ।",
    },
    detail: "Most of this research is observational. People who already feel low, or who care deeply about animal suffering, may be more likely to choose a vegan diet, so the link can run the other way. Some reviews find no clear difference. What's well established: B12 deficiency can affect mood and memory, and eating too little affects energy and mood in anyone.",
    tip: "Keep regular meals with enough food, a reliable B12 source and a daily omega-3 food such as ground alsi or walnuts.",
    next: { text: "If you've felt low or anxious for more than two weeks, talk to a doctor or counsellor. You can call Tele-MANAS on 14416, free, any time. In an emergency, call 112.", href: "/nutrients/b12", label: "Check my B12 source" },
    sources: ["mood1", "mood2", "b12"],
  },
  {
    id: "vitd", cat: "nutrients", verdict: "half true", confidence: "moderate",
    q: { en: "Won't vegans lack vitamin D without milk and fish?", hi: "क्या दूध और मछली के बिना वीगन लोगों में विटामिन D की कमी नहीं होगी?", pa: "ਕੀ ਦੁੱਧ ਅਤੇ ਮੱਛੀ ਤੋਂ ਬਿਨਾਂ ਵੀਗਨ ਲੋਕਾਂ ਵਿੱਚ ਵਿਟਾਮਿਨ D ਦੀ ਕਮੀ ਨਹੀਂ ਹੋਵੇਗੀ?" },
    short: {
      en: "Most vitamin D comes from sunlight on skin, not food, and in India deficiency is very common whatever people eat. Vegans should simply plan for it like everyone else.",
      hi: "ज़्यादातर विटामिन D त्वचा पर धूप से बनता है, खाने से नहीं, और भारत में इसकी कमी बहुत आम है, चाहे लोग कुछ भी खाएँ। वीगन लोगों को भी बाकी सबकी तरह इसकी योजना बनानी चाहिए।",
      pa: "ਜ਼ਿਆਦਾਤਰ ਵਿਟਾਮਿਨ D ਚਮੜੀ ਉੱਤੇ ਧੁੱਪ ਨਾਲ ਬਣਦਾ ਹੈ, ਖਾਣੇ ਤੋਂ ਨਹੀਂ, ਅਤੇ ਭਾਰਤ ਵਿੱਚ ਇਸਦੀ ਕਮੀ ਬਹੁਤ ਆਮ ਹੈ, ਭਾਵੇਂ ਲੋਕ ਕੁਝ ਵੀ ਖਾਣ। ਵੀਗਨ ਲੋਕਾਂ ਨੂੰ ਵੀ ਬਾਕੀ ਸਾਰਿਆਂ ਵਾਂਗ ਇਸਦੀ ਯੋਜਨਾ ਬਣਾਉਣੀ ਚਾਹੀਦੀ ਹੈ।",
    },
    detail: "Very few foods are naturally rich in vitamin D, and Indian milk is not always fortified. Studies across India find low vitamin D levels in a large share of people, linked to indoor lifestyles, clothing, skin tone and pollution. Some plant milks are fortified (check the label for D2 or D3; most D3 is from lanolin, though vegan D3 from lichen exists). Mushrooms left in the sun make some vitamin D too.",
    tip: "Get some midday sun on your arms and face when you safely can, and pick fortified plant milk.",
    next: { text: "Ask your doctor whether a vitamin D test makes sense for you, especially if you're mostly indoors.", href: "/nutrients/vitd", label: "Vitamin D guide" },
    sources: ["vitd", "vitdIndia"],
  },
  {
    id: "iodine", cat: "nutrients", verdict: "fair point", confidence: "moderate",
    q: { en: "Where do vegans get iodine?", hi: "वीगन लोगों को आयोडीन कहाँ से मिलता है?", pa: "ਵੀਗਨ ਲੋਕਾਂ ਨੂੰ ਆਇਓਡੀਨ ਕਿੱਥੋਂ ਮਿਲਦੀ ਹੈ?" },
    short: {
      en: "Mainly from iodised salt. Dairy is a hidden iodine source for many people, so if you cut dairy and use sendha namak, rock salt or sea salt, you may be getting too little.",
      hi: "मुख्य रूप से आयोडीन वाले नमक से। कई लोगों के लिए दूध आयोडीन का छुपा स्रोत है, इसलिए अगर आपने दूध छोड़ा है और सेंधा नमक या समुद्री नमक इस्तेमाल करते हैं, तो आयोडीन कम पड़ सकता है।",
      pa: "ਮੁੱਖ ਤੌਰ 'ਤੇ ਆਇਓਡੀਨ ਵਾਲੇ ਨਮਕ ਤੋਂ। ਕਈ ਲੋਕਾਂ ਲਈ ਦੁੱਧ ਆਇਓਡੀਨ ਦਾ ਲੁਕਿਆ ਸਰੋਤ ਹੈ, ਇਸ ਲਈ ਜੇ ਤੁਸੀਂ ਦੁੱਧ ਛੱਡਿਆ ਹੈ ਅਤੇ ਸੇਂਧਾ ਨਮਕ ਜਾਂ ਸਮੁੰਦਰੀ ਨਮਕ ਵਰਤਦੇ ਹੋ, ਤਾਂ ਆਇਓਡੀਨ ਘੱਟ ਪੈ ਸਕਦੀ ਹੈ।",
    },
    detail: "Iodine is needed for thyroid hormones. India's salt iodisation programme makes iodised salt the easiest source; plant foods vary a lot with soil. Seaweed can contain far too much iodine, so it isn't a safe daily fix. Iodine matters even more in pregnancy and breastfeeding.",
    tip: "Use iodised salt for everyday cooking, keep it in a closed container away from heat, and add it towards the end of cooking. Save sendha namak for fasts.",
    next: { text: "Check your salt pack for 'iodised' today. If it isn't, switch your everyday salt.", href: "/nutrients/iodine", label: "Iodine guide" },
    sources: ["iodine", "icmr2024"],
  },
  {
    id: "gym", cat: "body", verdict: "myth", confidence: "moderate",
    q: { en: "You can't build muscle at the gym without whey, eggs or chicken.", hi: "व्हे, अंडे या चिकन के बिना जिम में मसल नहीं बनती।", pa: "ਵੇਅ, ਆਂਡੇ ਜਾਂ ਚਿਕਨ ਤੋਂ ਬਿਨਾਂ ਜਿੰਮ ਵਿੱਚ ਮਸਲ ਨਹੀਂ ਬਣਦੀ।" },
    short: {
      en: "A 2021 trial found that when protein was matched, vegan and omnivore young men gained muscle and strength equally. You need enough total protein and training; soya, pulses and a plant protein powder can supply it.",
      hi: "2021 के एक ट्रायल में पाया गया कि जब प्रोटीन बराबर था, तो वीगन और मांस खाने वाले युवा पुरुषों में मसल और ताकत बराबर बढ़ी। ज़रूरत है कुल पर्याप्त प्रोटीन और व्यायाम की; सोया, दालें और प्लांट प्रोटीन पाउडर इसे पूरा कर सकते हैं।",
      pa: "2021 ਦੇ ਇੱਕ ਟ੍ਰਾਇਲ ਵਿੱਚ ਪਾਇਆ ਗਿਆ ਕਿ ਜਦੋਂ ਪ੍ਰੋਟੀਨ ਬਰਾਬਰ ਸੀ, ਤਾਂ ਵੀਗਨ ਅਤੇ ਮੀਟ ਖਾਣ ਵਾਲੇ ਨੌਜਵਾਨ ਮਰਦਾਂ ਵਿੱਚ ਮਸਲ ਅਤੇ ਤਾਕਤ ਬਰਾਬਰ ਵਧੀ। ਲੋੜ ਹੈ ਕੁੱਲ ਕਾਫ਼ੀ ਪ੍ਰੋਟੀਨ ਅਤੇ ਕਸਰਤ ਦੀ; ਸੋਇਆ, ਦਾਲਾਂ ਅਤੇ ਪਲਾਂਟ ਪ੍ਰੋਟੀਨ ਪਾਊਡਰ ਇਹ ਪੂਰਾ ਕਰ ਸਕਦੇ ਹਨ।",
    },
    detail: "In that 12-week study, untrained young men on a high-protein vegan diet (mostly with soy protein supplement) gained the same muscle and strength as omnivores eating the same amount of protein. The study was small, so treat it as encouraging rather than final. Spreading protein across meals and eating enough total calories matter as much as the source.",
    tip: "Soya chunks, tofu, tempeh, seitan and a pea or soy protein shake are the densest plant proteins. PlantPath can count your protein powder scoops in your daily total.",
    next: { text: "If you use a protein powder, add it in the Protein guide so it counts, then check your plan reaches your protein target on training days.", href: "/nutrients/protein", label: "Add protein powder" },
    sources: ["gym", "protein"],
    links: [{ href: "/mens-health", label: "Men's health" }],
  },
  {
    id: "diabetes", cat: "body", verdict: "half true", confidence: "moderate",
    q: { en: "All that rice, roti and fruit will spike my blood sugar.", hi: "इतना चावल, रोटी और फल खाने से ब्लड शुगर बढ़ जाएगी।", pa: "ਇੰਨੇ ਚੌਲ, ਰੋਟੀ ਅਤੇ ਫਲ ਖਾਣ ਨਾਲ ਬਲੱਡ ਸ਼ੂਗਰ ਵਧ ਜਾਵੇਗੀ।" },
    short: {
      en: "The type of plant food matters. Diets built on whole grains, pulses, vegetables and fruit are linked to lower diabetes risk; diets heavy in white rice, maida, sugar and fried snacks are not.",
      hi: "प्लांट फ़ूड किस तरह का है, यह मायने रखता है। साबुत अनाज, दालें, सब्ज़ियाँ और फल वाले आहार डायबिटीज़ के कम खतरे से जुड़े हैं; ज़्यादा सफ़ेद चावल, मैदा, चीनी और तले स्नैक्स वाले आहार नहीं।",
      pa: "ਪਲਾਂਟ ਫ਼ੂਡ ਕਿਸ ਤਰ੍ਹਾਂ ਦਾ ਹੈ, ਇਹ ਮਾਇਨੇ ਰੱਖਦਾ ਹੈ। ਸਾਬਤ ਅਨਾਜ, ਦਾਲਾਂ, ਸਬਜ਼ੀਆਂ ਅਤੇ ਫਲਾਂ ਵਾਲੀਆਂ ਖ਼ੁਰਾਕਾਂ ਡਾਇਬਟੀਜ਼ ਦੇ ਘੱਟ ਖ਼ਤਰੇ ਨਾਲ ਜੁੜੀਆਂ ਹਨ; ਵੱਧ ਚਿੱਟੇ ਚੌਲ, ਮੈਦਾ, ਖੰਡ ਅਤੇ ਤਲੇ ਸਨੈਕਸ ਵਾਲੀਆਂ ਨਹੀਂ।",
    },
    detail: "A 2019 meta-analysis found plant-based dietary patterns were linked to lower type 2 diabetes risk, more strongly when they were built on healthy plant foods. That's important in India, where diabetes is common and many plates are already mostly refined carbohydrate. Pulses, vegetables and fibre slow the sugar rise from rice and roti. If you have diabetes or take medicines for it, changes to your diet can change your readings, so involve your doctor.",
    tip: "Fill half the plate with sabzi, a quarter with dal, chole or tofu, and a quarter with roti or rice. Mix millets (jowar, bajra, ragi) into atta and eat whole fruit rather than juice.",
    next: { text: "If you have diabetes or prediabetes, tell your doctor you're changing your diet before you start, and keep checking your sugar as advised.", href: "/plan", label: "Look at my plate in My Plan" },
    sources: ["diabetes", "icmr2024"],
  },
  {
    id: "supplements", cat: "beliefs", verdict: "half true", confidence: "moderate",
    q: { en: "If you need supplements, the diet isn't natural or complete.", hi: "अगर सप्लीमेंट लेने पड़ें, तो यह आहार प्राकृतिक या पूरा नहीं है।", pa: "ਜੇ ਸਪਲੀਮੈਂਟ ਲੈਣੇ ਪੈਣ, ਤਾਂ ਇਹ ਖ਼ੁਰਾਕ ਕੁਦਰਤੀ ਜਾਂ ਪੂਰੀ ਨਹੀਂ ਹੈ।" },
    short: {
      en: "It's true that vegans need B12 from a supplement or fortified food. But many people on every diet rely on fortification: iodised salt, fortified atta and oil, vitamin D. Needing one isn't a sign the whole diet is unhealthy.",
      hi: "यह सही है कि वीगन लोगों को B12 सप्लीमेंट या फ़ोर्टिफ़ाइड फ़ूड से चाहिए। पर हर तरह के आहार वाले कई लोग फ़ोर्टिफ़िकेशन पर निर्भर हैं: आयोडीन वाला नमक, फ़ोर्टिफ़ाइड आटा और तेल, विटामिन D। एक सप्लीमेंट की ज़रूरत का मतलब यह नहीं कि पूरा आहार खराब है।",
      pa: "ਇਹ ਸਹੀ ਹੈ ਕਿ ਵੀਗਨ ਲੋਕਾਂ ਨੂੰ B12 ਸਪਲੀਮੈਂਟ ਜਾਂ ਫ਼ੋਰਟੀਫ਼ਾਈਡ ਫ਼ੂਡ ਤੋਂ ਚਾਹੀਦਾ ਹੈ। ਪਰ ਹਰ ਤਰ੍ਹਾਂ ਦੀ ਖ਼ੁਰਾਕ ਵਾਲੇ ਕਈ ਲੋਕ ਫ਼ੋਰਟੀਫ਼ਿਕੇਸ਼ਨ ਉੱਤੇ ਨਿਰਭਰ ਹਨ: ਆਇਓਡੀਨ ਵਾਲਾ ਨਮਕ, ਫ਼ੋਰਟੀਫ਼ਾਈਡ ਆਟਾ ਅਤੇ ਤੇਲ, ਵਿਟਾਮਿਨ D। ਇੱਕ ਸਪਲੀਮੈਂਟ ਦੀ ਲੋੜ ਦਾ ਮਤਲਬ ਇਹ ਨਹੀਂ ਕਿ ਸਾਰੀ ਖ਼ੁਰਾਕ ਮਾੜੀ ਹੈ।",
    },
    detail: "Farm animals are often given B12 and other minerals in their feed, so meat-eaters get some supplements indirectly. B12 deficiency is also common among Indian vegetarians and older adults generally. Most health bodies see a B12 supplement as a simple, low-cost part of a planned vegan diet.",
    tip: "Keep it simple: one reliable B12 source and iodised salt. Anything more should come from a blood test and your doctor's advice, not from social media.",
    next: { text: "Set up your B12 source in the guide, so this question has a one-line answer.", href: "/nutrients/b12", label: "Set up my B12 source" },
    sources: ["b12", "dge2024", "icmr2024"],
  },
  {
    id: "restrictive", cat: "life", verdict: "fair point", confidence: "limited",
    q: { en: "Isn't veganism just another strict diet that makes people anxious about food?", hi: "क्या वीगन होना बस एक और सख़्त डाइट नहीं जो खाने को लेकर चिंता बढ़ाती है?", pa: "ਕੀ ਵੀਗਨ ਹੋਣਾ ਸਿਰਫ਼ ਇੱਕ ਹੋਰ ਸਖ਼ਤ ਡਾਇਟ ਨਹੀਂ ਜੋ ਖਾਣੇ ਬਾਰੇ ਚਿੰਤਾ ਵਧਾਉਂਦੀ ਹੈ?" },
    short: {
      en: "For most people it isn't. But for some, especially young people, food rules can turn into restrictive eating, and reviews do find a link. If eating feels like constant fear or guilt, that matters more than any diet.",
      hi: "ज़्यादातर लोगों के लिए नहीं। पर कुछ लोगों, ख़ासकर युवाओं में, खाने के नियम कम खाने की आदत में बदल सकते हैं, और अध्ययनों में इसका संबंध मिलता है। अगर खाना लगातार डर या अपराध-बोध जैसा लगे, तो यह किसी भी डाइट से ज़्यादा ज़रूरी है।",
      pa: "ਜ਼ਿਆਦਾਤਰ ਲੋਕਾਂ ਲਈ ਨਹੀਂ। ਪਰ ਕੁਝ ਲੋਕਾਂ, ਖ਼ਾਸ ਕਰਕੇ ਨੌਜਵਾਨਾਂ ਵਿੱਚ, ਖਾਣੇ ਦੇ ਨਿਯਮ ਘੱਟ ਖਾਣ ਦੀ ਆਦਤ ਵਿੱਚ ਬਦਲ ਸਕਦੇ ਹਨ, ਅਤੇ ਅਧਿਐਨਾਂ ਵਿੱਚ ਇਸਦਾ ਸੰਬੰਧ ਮਿਲਦਾ ਹੈ। ਜੇ ਖਾਣਾ ਲਗਾਤਾਰ ਡਰ ਜਾਂ ਦੋਸ਼-ਭਾਵਨਾ ਵਰਗਾ ਲੱਗੇ, ਤਾਂ ਇਹ ਕਿਸੇ ਵੀ ਡਾਇਟ ਤੋਂ ਵੱਧ ਜ਼ਰੂਰੀ ਹੈ।",
    },
    detail: "Systematic reviews find that vegetarian and vegan diets are associated with disordered eating in some groups, though it's unclear which comes first. Sometimes a restrictive diet is chosen because it hides restriction that already exists. Signs to watch: losing weight without meaning to, skipping meals, many extra food rules beyond 'no animal products' (no oil, raw only, fruit only), and anxiety around eating with others.",
    tip: "PlantPath is built to be flexible: no streaks, no scores, no 'cheat days'. Eating enough is part of doing this well.",
    next: { text: "If food is causing you fear, guilt or weight loss, please talk to a doctor or counsellor. Tele-MANAS (14416) is free and confidential.", href: "/progress", label: "Check I'm eating enough" },
    sources: ["ed1", "ed2"],
  },
  {
    id: "family", cat: "everyday", verdict: "fair point", confidence: "limited",
    q: { en: "My family thinks I'm rejecting their cooking, and every meal turns into an argument.", hi: "मेरे घरवालों को लगता है कि मैं उनके खाने को ठुकरा रहा/रही हूँ, और हर खाने पर बहस हो जाती है।", pa: "ਮੇਰੇ ਘਰ ਵਾਲਿਆਂ ਨੂੰ ਲੱਗਦਾ ਹੈ ਕਿ ਮੈਂ ਉਹਨਾਂ ਦੇ ਖਾਣੇ ਨੂੰ ਠੁਕਰਾ ਰਿਹਾ/ਰਹੀ ਹਾਂ, ਅਤੇ ਹਰ ਖਾਣੇ 'ਤੇ ਬਹਿਸ ਹੋ ਜਾਂਦੀ ਹੈ।" },
    short: {
      en: "This is one of the main reasons people give up, so it deserves care. In Indian homes food is love, so lead with that: thank the cook, keep eating together, and change one dish at a time.",
      hi: "यह छोड़ देने की बड़ी वजहों में से एक है, इसलिए इसे ध्यान से संभालें। भारतीय घरों में खाना प्यार है, तो इसी से शुरुआत करें: खाना बनाने वाले का शुक्रिया करें, साथ में खाते रहें, और एक बार में एक ही व्यंजन बदलें।",
      pa: "ਇਹ ਛੱਡ ਦੇਣ ਦੇ ਵੱਡੇ ਕਾਰਨਾਂ ਵਿੱਚੋਂ ਇੱਕ ਹੈ, ਇਸ ਲਈ ਇਸਨੂੰ ਧਿਆਨ ਨਾਲ ਸੰਭਾਲੋ। ਭਾਰਤੀ ਘਰਾਂ ਵਿੱਚ ਖਾਣਾ ਪਿਆਰ ਹੈ, ਤਾਂ ਇਸੇ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ: ਖਾਣਾ ਬਣਾਉਣ ਵਾਲੇ ਦਾ ਧੰਨਵਾਦ ਕਰੋ, ਇਕੱਠੇ ਖਾਂਦੇ ਰਹੋ, ਅਤੇ ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਹੀ ਪਕਵਾਨ ਬਦਲੋ।",
    },
    detail: "In surveys of people who stopped, social pressure and inconvenience together are about as common a reason as health. Worry from parents is usually about your health, so showing that you're eating well (and a normal blood test later) calms things more than arguments do. Most of the family meal is often already vegan; the friction is usually ghee in the tadka, curd on the side, or paneer on special days.",
    tip: "Offer to cook one family dish a week yourself, ask for your portion to be taken out before the ghee or cream goes in, and keep a plant milk in the fridge for your chai.",
    next: { text: "This week, cook one vegan dish your whole family already likes (chole, rajma or a sabzi) and serve it to everyone.", href: "/recipes", label: "Pick a family recipe" },
    sources: ["faunalytics"],
  },
  {
    id: "eating-out", cat: "everyday", verdict: "half true", confidence: "limited",
    q: { en: "What will you eat at weddings, dhabas and when travelling?", hi: "शादियों, ढाबों और सफ़र में क्या खाओगे?", pa: "ਵਿਆਹਾਂ, ਢਾਬਿਆਂ ਅਤੇ ਸਫ਼ਰ ਵਿੱਚ ਕੀ ਖਾਓਗੇ?" },
    short: {
      en: "It takes a bit of asking, but India is one of the easiest places to eat plant-based: chana, rajma, dal, sabzi, roti, rice, idli, dosa and poha are everywhere. The hidden items are ghee, butter, cream and curd.",
      hi: "थोड़ा पूछना पड़ता है, पर भारत प्लांट-आधारित खाने के लिए सबसे आसान जगहों में से है: चना, राजमा, दाल, सब्ज़ी, रोटी, चावल, इडली, डोसा और पोहा हर जगह मिलते हैं। छुपी चीज़ें हैं घी, मक्खन, क्रीम और दही।",
      pa: "ਥੋੜ੍ਹਾ ਪੁੱਛਣਾ ਪੈਂਦਾ ਹੈ, ਪਰ ਭਾਰਤ ਪਲਾਂਟ-ਆਧਾਰਿਤ ਖਾਣੇ ਲਈ ਸਭ ਤੋਂ ਆਸਾਨ ਥਾਵਾਂ ਵਿੱਚੋਂ ਹੈ: ਛੋਲੇ, ਰਾਜਮਾਂਹ, ਦਾਲ, ਸਬਜ਼ੀ, ਰੋਟੀ, ਚੌਲ, ਇਡਲੀ, ਡੋਸਾ ਅਤੇ ਪੋਹਾ ਹਰ ਥਾਂ ਮਿਲਦੇ ਹਨ। ਲੁਕੀਆਂ ਚੀਜ਼ਾਂ ਹਨ ਘਿਓ, ਮੱਖਣ, ਕਰੀਮ ਅਤੇ ਦਹੀਂ।",
    },
    detail: "Inconvenience is a common reason people stop, so it helps to have a plan rather than relying on willpower. At dhabas, ask for tadka in oil and 'bina makhan' roti. At weddings, the dal, chole and sabzi counters are often fine even if the paneer and desserts aren't. Being flexible at a family function is your call; it doesn't undo your week.",
    tip: "Useful phrases: 'ghee nahi, tel mein', 'makhan aur malai mat daalna', 'dahi alag se'. Carry roasted chana or peanuts for long journeys.",
    next: { text: "Before your next trip or function, use Eating out to find vegan-friendly places in your city.", href: "/products#eatout-h", label: "Find food near me" },
    sources: ["faunalytics"],
  },
  {
    id: "environment", cat: "beliefs", verdict: "myth", confidence: "strong",
    q: { en: "Soy and avocados destroy forests too, so vegan food isn't better for the planet.", hi: "सोया और एवोकाडो भी जंगल नष्ट करते हैं, तो वीगन खाना धरती के लिए बेहतर नहीं।", pa: "ਸੋਇਆ ਅਤੇ ਐਵੋਕਾਡੋ ਵੀ ਜੰਗਲ ਤਬਾਹ ਕਰਦੇ ਹਨ, ਤਾਂ ਵੀਗਨ ਖਾਣਾ ਧਰਤੀ ਲਈ ਬਿਹਤਰ ਨਹੀਂ।" },
    short: {
      en: "Most of the world's soy is fed to farm animals, not eaten as tofu. Across large studies, plant foods like pulses, grains and vegetables generally have a much smaller land and emissions footprint than meat and dairy.",
      hi: "दुनिया की ज़्यादातर सोया जानवरों को चारे के रूप में दी जाती है, टोफू के रूप में खाई नहीं जाती। बड़े अध्ययनों में दालें, अनाज और सब्ज़ियाँ जैसे प्लांट फ़ूड का ज़मीन और उत्सर्जन पर असर आमतौर पर मांस और दूध से काफ़ी कम पाया गया।",
      pa: "ਦੁਨੀਆ ਦੀ ਜ਼ਿਆਦਾਤਰ ਸੋਇਆ ਜਾਨਵਰਾਂ ਨੂੰ ਚਾਰੇ ਵਜੋਂ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ, ਟੋਫੂ ਵਜੋਂ ਖਾਧੀ ਨਹੀਂ ਜਾਂਦੀ। ਵੱਡੇ ਅਧਿਐਨਾਂ ਵਿੱਚ ਦਾਲਾਂ, ਅਨਾਜ ਅਤੇ ਸਬਜ਼ੀਆਂ ਵਰਗੇ ਪਲਾਂਟ ਫ਼ੂਡ ਦਾ ਜ਼ਮੀਨ ਅਤੇ ਨਿਕਾਸ ਉੱਤੇ ਅਸਰ ਆਮ ਤੌਰ 'ਤੇ ਮੀਟ ਅਤੇ ਦੁੱਧ ਨਾਲੋਂ ਕਾਫ਼ੀ ਘੱਟ ਪਾਇਆ ਗਿਆ।",
    },
    detail: "Some individual plant foods do have real environmental costs, such as imported avocados, almonds grown with heavy irrigation, or palm oil. Those are fair points about specific foods. But comparing whole diets, the largest food-system analysis found that the lowest-impact animal products still typically exceed the impact of plant proteins. Local Indian staples like dal, millets and seasonal sabzi are among the lowest-impact foods there are.",
    tip: "Lean on local staples: dal, chana, soya chunks, millets, seasonal vegetables. Imported superfoods aren't needed.",
    next: { text: "Build this week's grocery list mostly from local staples.", href: "/grocery", label: "Open grocery list" },
    sources: ["poore", "soyFeed"],
  },
  {
    id: "extreme", cat: "body", verdict: "fair point", confidence: "moderate",
    q: { en: "I've heard of raw vegans and fruitarians getting very sick.", hi: "मैंने सुना है कि कच्चा खाने वाले वीगन और सिर्फ़ फल खाने वाले बहुत बीमार पड़े।", pa: "ਮੈਂ ਸੁਣਿਆ ਹੈ ਕਿ ਕੱਚਾ ਖਾਣ ਵਾਲੇ ਵੀਗਨ ਅਤੇ ਸਿਰਫ਼ ਫਲ ਖਾਣ ਵਾਲੇ ਬਹੁਤ ਬਿਮਾਰ ਹੋਏ।" },
    short: {
      en: "That's a real risk, and it's about the extreme rules, not plant-based eating in general. Raw-only, fruit-only, no-oil or very-low-calorie versions make it hard to get enough energy, protein, B12 and more.",
      hi: "यह असली खतरा है, और यह सख़्त नियमों की वजह से है, प्लांट-आधारित खाने की वजह से नहीं। सिर्फ़ कच्चा, सिर्फ़ फल, बिना तेल या बहुत कम कैलोरी वाले तरीकों में पर्याप्त ऊर्जा, प्रोटीन, B12 वगैरह पाना मुश्किल होता है।",
      pa: "ਇਹ ਅਸਲੀ ਖ਼ਤਰਾ ਹੈ, ਅਤੇ ਇਹ ਸਖ਼ਤ ਨਿਯਮਾਂ ਕਾਰਨ ਹੈ, ਪਲਾਂਟ-ਆਧਾਰਿਤ ਖਾਣੇ ਕਾਰਨ ਨਹੀਂ। ਸਿਰਫ਼ ਕੱਚਾ, ਸਿਰਫ਼ ਫਲ, ਬਿਨਾਂ ਤੇਲ ਜਾਂ ਬਹੁਤ ਘੱਟ ਕੈਲੋਰੀ ਵਾਲੇ ਤਰੀਕਿਆਂ ਵਿੱਚ ਕਾਫ਼ੀ ਊਰਜਾ, ਪ੍ਰੋਟੀਨ, B12 ਆਦਿ ਲੈਣਾ ਔਖਾ ਹੁੰਦਾ ਹੈ।",
    },
    detail: "Health bodies that support vegan diets talk about well-planned diets with cooked pulses, grains, some fat, and a B12 source. Many of the worst stories online involve these extreme versions, often promoted by influencers. Cooking actually helps here: it makes pulses, grains and many vegetables easier to digest and their nutrients easier to absorb.",
    tip: "Ordinary Indian home cooking (dal, sabzi, roti, rice with a little oil) is a far safer base than raw or fruit-only plans.",
    next: { text: "If you're following extra rules like raw-only or no-oil, try one normal cooked dal-roti meal a day and see how your energy changes.", href: "/plan", label: "Open My Plan" },
    sources: ["and2016", "dge2024"],
  },
  {
    id: "most-quit", cat: "beliefs", verdict: "half true", confidence: "moderate",
    q: { en: "Most vegans give up anyway, so why bother?", hi: "ज़्यादातर वीगन लोग वैसे भी छोड़ देते हैं, तो क्यों परेशान हों?", pa: "ਜ਼ਿਆਦਾਤਰ ਵੀਗਨ ਲੋਕ ਉਂਝ ਵੀ ਛੱਡ ਦਿੰਦੇ ਹਨ, ਤਾਂ ਕਿਉਂ ਪਰੇਸ਼ਾਨ ਹੋਈਏ?" },
    short: {
      en: "A US survey found most people who tried a vegetarian or vegan diet later stopped. But the top reasons were food they didn't enjoy, health problems, social friction and inconvenience, which are mostly things planning can fix.",
      hi: "अमेरिका के एक सर्वे में पाया गया कि शाकाहारी या वीगन आहार आज़माने वाले ज़्यादातर लोगों ने बाद में छोड़ दिया। पर मुख्य वजहें थीं पसंद न आने वाला खाना, सेहत की दिक्कतें, सामाजिक तनाव और असुविधा, जिन्हें ज़्यादातर योजना से सुधारा जा सकता है।",
      pa: "ਅਮਰੀਕਾ ਦੇ ਇੱਕ ਸਰਵੇਖਣ ਵਿੱਚ ਪਾਇਆ ਗਿਆ ਕਿ ਸ਼ਾਕਾਹਾਰੀ ਜਾਂ ਵੀਗਨ ਖ਼ੁਰਾਕ ਅਜ਼ਮਾਉਣ ਵਾਲੇ ਜ਼ਿਆਦਾਤਰ ਲੋਕਾਂ ਨੇ ਬਾਅਦ ਵਿੱਚ ਛੱਡ ਦਿੱਤੀ। ਪਰ ਮੁੱਖ ਕਾਰਨ ਸਨ ਪਸੰਦ ਨਾ ਆਉਣ ਵਾਲਾ ਖਾਣਾ, ਸਿਹਤ ਦੀਆਂ ਦਿੱਕਤਾਂ, ਸਮਾਜਿਕ ਤਣਾਅ ਅਤੇ ਅਸੁਵਿਧਾ, ਜਿਹਨਾਂ ਨੂੰ ਜ਼ਿਆਦਾਤਰ ਯੋਜਨਾ ਨਾਲ ਸੁਧਾਰਿਆ ਜਾ ਸਕਦਾ ਹੈ।",
    },
    detail: "In Faunalytics' 2014 study of over 11,000 US adults, about 84% of people who had been vegetarian or vegan had stopped. Among them, food dissatisfaction (32%), health (26%), social issues (13%) and inconvenience (13%) were the main reasons. Many quit within the first year, often without planning their meals. The survey is American, so Indian numbers may differ, especially since much Indian food is already plant-based.",
    tip: "Make it easy on yourself: a weekly plan, a few go-to recipes you love, a B12 source, and a calm answer ready for questions. Going plant-based for most meals still counts.",
    next: { text: "Set up this week's plan so you're not deciding every meal from scratch.", href: "/plan", label: "Open My Plan" },
    sources: ["faunalytics"],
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
