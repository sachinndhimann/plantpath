/**
 * "Why plant-based?" journey page content (/why-vegan).
 *
 * A standalone, public page that explains what veganism is, what is happening on the ground,
 * and how PlantPath can help, through four guided paths a reader picks from.
 *
 * Content rules (keep these when editing):
 * - Invitational and non-judgmental. No guilt, no shock imagery, no "you should".
 * - Every number has a source and a date. Say what a figure covers; don't round up.
 * - Be honest where it cuts the other way (B12, planning, cost, livelihoods, cultural meaning).
 * - The compassion and non-duality paths are reflections, not science. Traditions are quoted,
 *   not claimed to agree with a vegan conclusion.
 * - Every path ends with small, practical next steps into PlantPath.
 *
 * Titles, taglines, step titles and questions carry Hindi and Punjabi (software-written, pending
 * native-speaker review). Body text is English for now; a missing translation falls back to English.
 * All content is pending review.
 */
import type { Lang } from "./i18n";

export type Text = { en: string; hi?: string; pa?: string };
export const pick = (t: Text, lang: Lang) => t[lang] || t.en;

export const SOURCES = {
  vegsoc: { title: "The Vegan Society: Definition of veganism", date: "1979, current wording", url: "https://www.vegansociety.com/go-vegan/definition-veganism" },
  eat2025: { title: "EAT–Lancet Commission on healthy, sustainable and just food systems", date: "Oct 2025", url: "https://www.pik-potsdam.de/en/news/latest-news/eat-lancet-report" },
  fao2023: { title: "FAO: Pathways towards lower emissions (livestock)", date: "Dec 2023", url: "https://www.fao.org/newsroom/detail/new-fao-report-maps-pathways-towards-lower-livestock-emissions/" },
  poore2018: { title: "Poore & Nemecek, Reducing food’s environmental impacts through producers and consumers, Science", date: "Jun 2018", url: "https://www.science.org/doi/10.1126/science.aaq0216" },
  owid2024: { title: "Our World in Data: More than 80 billion land animals are slaughtered for meat every year", date: "May 2024 (data for 2022)", url: "https://ourworldindata.org/data-insights/billions-of-chickens-ducks-and-pigs-are-slaughtered-for-meat-every-year" },
  bahs2024: { title: "Govt. of India, DAHD: Basic Animal Husbandry Statistics 2024 (as reported)", date: "Nov 2024 (data for 2023–24)", url: "https://www.business-standard.com/india-news/india-s-milk-output-up-by-4-to-239-30-mn-tonnes-in-2023-24-union-minister-124112600818_1.html" },
  icmr2024: { title: "ICMR-NIN: Dietary Guidelines for Indians", date: "May 2024", url: "https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf" },
  iarc2015: { title: "WHO/IARC: Carcinogenicity of red and processed meat (Q&A)", date: "Oct 2015", url: "https://www.who.int/news-room/questions-and-answers/item/cancer-carcinogenicity-of-the-consumption-of-red-meat-and-processed-meat" },
  and2016: { title: "Academy of Nutrition and Dietetics: Position on vegetarian diets", date: "Dec 2016", url: "https://pubmed.ncbi.nlm.nih.gov/27886704/" },
  amr2019: { title: "Van Boeckel et al., Global trends in antimicrobial resistance in animals, Science", date: "Sep 2019", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7766021" },
  unep2020: { title: "UNEP: Preventing the next pandemic, zoonotic diseases", date: "Jul 2020", url: "https://www.unep.org/resources/report/preventing-future-zoonotic-disease-outbreaks-protecting-environment-animals-and" },
  nyd2024: { title: "The New York Declaration on Animal Consciousness (report by Quanta Magazine)", date: "Apr 2024", url: "https://www.quantamagazine.org/insects-and-other-animals-have-consciousness-experts-declare-20240419/" },
  coi51a: { title: "Constitution of India, Part IVA, Article 51A(g)", date: "1976 amendment", url: "https://www.india.gov.in/sites/upload_files/npi/files/constitution/PartIVA.pdf" },
  piazza2015: { title: "Piazza et al., Rationalizing meat consumption. The 4Ns, Appetite", date: "2015", url: "https://pubmed.ncbi.nlm.nih.gov/25865663/" },
  slade2023: { title: "Slade & Alleyne, The psychological impact of slaughterhouse employment: a systematic review", date: "2023", url: "https://pubmed.ncbi.nlm.nih.gov/34231439/" },
} as const;
export type SourceId = keyof typeof SOURCES;

/** What veganism is, in plain words. */
export const WHAT_IS = {
  quote: "Veganism is a philosophy and way of living which seeks to exclude, as far as is possible and practicable, all forms of exploitation of, and cruelty to, animals for food, clothing or any other purpose.",
  source: "vegsoc" as SourceId,
  points: [
    "On the plate, that means no meat, fish or eggs, and also no dairy (milk, curd, paneer, ghee) and usually no honey.",
    "Much of everyday Indian food already fits: dal, chana, rajma, sabzi, roti, rice, poha, idli, dosa, peanuts and fruit. The main changes are dairy and ghee.",
    "“As far as is possible and practicable” matters. It’s a direction, not a purity test. Many people move one meal or one swap at a time.",
  ],
};

export type GroundFact = { value: string; label: string; source: SourceId; scope: "world" | "india" };

/** What is happening on the ground. Every figure says what it covers and when. */
export const GROUND: GroundFact[] = [
  { scope: "world", value: "~30%", label: "of global greenhouse gas emissions come from the food system.", source: "eat2025" },
  { scope: "world", value: "12%", label: "of all human-caused greenhouse gas emissions come from livestock (6.2 Gt CO₂-eq a year, 2015 base year).", source: "fao2023" },
  { scope: "world", value: "83%", label: "of farmland is used for meat, dairy, eggs and fish farming, which supply 18% of the world’s calories and 37% of its protein.", source: "poore2018" },
  { scope: "world", value: "83 billion", label: "land animals were slaughtered for meat in 2022, most of them chickens. This leaves out male chicks culled by the egg industry.", source: "owid2024" },
  { scope: "world", value: "73%", label: "of antimicrobials sold worldwide are used in animals raised for food, a driver of drug resistance.", source: "amr2019" },
  { scope: "world", value: "75%", label: "of emerging infectious diseases in people are zoonotic, meaning they come from animals.", source: "unep2020" },
  { scope: "india", value: "239.3 million t", label: "of milk was produced in India in 2023–24, the most of any country, up 3.8% in a year.", source: "bahs2024" },
  { scope: "india", value: "142.8 billion", label: "eggs and 10.25 million tonnes of meat were produced in India in the same year.", source: "bahs2024" },
  { scope: "india", value: "56.4%", label: "of India’s total disease burden is linked to unhealthy diets, according to ICMR-NIN.", source: "icmr2024" },
];

export type Choice = { label: string; reply: string };
export type Step = {
  title: Text;
  body: string[];
  fact?: { value: string; label: string; source: SourceId };
  quote?: { text: string; cite: string; source?: SourceId };
  ask?: { q: Text; choices: Choice[] };
  sources?: SourceId[];
};
export type NextStep = { href: string; label: string; icon: string; hint: string };
export type Path = {
  id: "think" | "earth" | "heart" | "one";
  icon: string;
  tone: "tint" | "warm" | "plain";
  title: Text;
  tagline: Text;
  note?: string;
  steps: Step[];
  closing: string;
  next: NextStep[];
};

export const PATHS: Path[] = [
  {
    id: "think",
    icon: "target",
    tone: "plain",
    title: { en: "Think it through", hi: "सोच-समझकर देखें", pa: "ਸੋਚ-ਸਮਝ ਕੇ ਵੇਖੋ" },
    tagline: { en: "Critical thinking: check whether the reasons hold up.", hi: "तार्किक सोच: क्या हमारे कारण टिकते हैं?", pa: "ਤਰਕਸ਼ੀਲ ਸੋਚ: ਕੀ ਸਾਡੇ ਕਾਰਨ ਟਿਕਦੇ ਹਨ?" },
    steps: [
      {
        title: { en: "Start with a question, not an answer", hi: "जवाब से नहीं, सवाल से शुरू करें", pa: "ਜਵਾਬ ਨਾਲ ਨਹੀਂ, ਸਵਾਲ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ" },
        body: [
          "Most of us didn’t choose how we eat. We inherited it from family, region and habit, and that’s completely normal.",
          "Critical thinking isn’t about reaching a fixed conclusion. It’s about noticing our reasons and checking whether they hold up when we look closely.",
        ],
        ask: {
          q: { en: "If someone asked why you eat the way you do, what would you say first?", hi: "अगर कोई पूछे कि आप ऐसा क्यों खाते हैं, तो आप पहले क्या कहेंगे?", pa: "ਜੇ ਕੋਈ ਪੁੱਛੇ ਕਿ ਤੁਸੀਂ ਇਸ ਤਰ੍ਹਾਂ ਕਿਉਂ ਖਾਂਦੇ ਹੋ, ਤਾਂ ਤੁਸੀਂ ਪਹਿਲਾਂ ਕੀ ਕਹੋਗੇ?" },
          choices: [
            { label: "It’s how I grew up", reply: "That’s the most common answer, and an honest one. Habits carry love and memory. The next steps just look at whether habit is the whole story." },
            { label: "I need it for my health", reply: "A fair concern. We’ll look at what the nutrition evidence says, including the parts that need planning." },
            { label: "I haven’t really thought about it", reply: "That’s exactly where this path starts. No pressure to land anywhere in particular." },
          ],
        },
      },
      {
        title: { en: "The four Ns", hi: "चार ‘N’", pa: "ਚਾਰ ‘N’" },
        body: [
          "Researchers who asked people to justify eating animal products found most reasons fell into four groups: it’s natural, normal, necessary, or nice (it tastes good).",
          "Each of these describes a habit well. The harder question is whether it also justifies it. Plenty of things are natural or normal and still worth rethinking, and plenty are fine. Each deserves its own look.",
        ],
        sources: ["piazza2015"],
        ask: {
          q: { en: "Which of the four feels most true for you?", hi: "इन चारों में से कौन सा आपके लिए सबसे सच लगता है?", pa: "ਇਨ੍ਹਾਂ ਚਾਰਾਂ ਵਿੱਚੋਂ ਕਿਹੜਾ ਤੁਹਾਨੂੰ ਸਭ ਤੋਂ ਸੱਚ ਲੱਗਦਾ ਹੈ?" },
          choices: [
            { label: "Natural", reply: "Humans have eaten many things through history. Our bodies can digest animal foods, and they also thrive on well-planned plant foods. ‘Can’ and ‘need to’ are different questions." },
            { label: "Normal", reply: "In India, vegetarianism is already normal for a large share of people, and norms keep shifting. What’s normal tells us where we are, not where we have to stay." },
            { label: "Necessary", reply: "That’s the one with an evidence answer, and it’s next." },
            { label: "Nice (taste)", reply: "Taste is real and it matters. The good news: Indian cooking is one of the richest plant-based cuisines in the world, and texture swaps like tofu and soya chunks cover a lot." },
          ],
        },
      },
      {
        title: { en: "Is it necessary?", hi: "क्या यह ज़रूरी है?", pa: "ਕੀ ਇਹ ਜ਼ਰੂਰੀ ਹੈ?" },
        body: [
          "Large dietetic bodies say appropriately planned vegetarian diets, including vegan diets, are healthful and nutritionally adequate, and suitable for all stages of life.",
          "Honest part: “appropriately planned” is doing real work. Vitamin B12 needs a supplement or fortified food. Iron, calcium, iodine, omega-3 and protein need some attention. None of this is hard, but it isn’t automatic.",
        ],
        sources: ["and2016"],
        ask: {
          q: { en: "Does that change how ‘necessary’ feels?", hi: "क्या इससे ‘ज़रूरी’ वाली बात बदलती है?", pa: "ਕੀ ਇਸ ਨਾਲ ‘ਜ਼ਰੂਰੀ’ ਵਾਲੀ ਗੱਲ ਬਦਲਦੀ ਹੈ?" },
          choices: [
            { label: "Yes, somewhat", reply: "Then the question shifts from ‘can I?’ to ‘how would I?’ That’s where PlantPath’s plans and nutrient guide come in." },
            { label: "I’d want to check my own needs", reply: "Very sensible. A doctor or dietitian can look at your situation, and PlantPath shows estimates so you know what to ask about." },
            { label: "Not really", reply: "That’s okay. You don’t have to agree with anything here. Keep the question open if it’s useful." },
          ],
        },
      },
      {
        title: { en: "Test for consistency", hi: "अपनी सोच की निरंतरता जाँचें", pa: "ਆਪਣੀ ਸੋਚ ਦੀ ਇਕਸਾਰਤਾ ਜਾਂਚੋ" },
        body: [
          "Most of us feel strongly that hurting a dog, or a cow, without need is wrong. Many of us also eat other animals without much thought.",
          "This isn’t a gotcha. It’s a gentle question worth sitting with: what is the difference that makes the difference?",
        ],
        ask: {
          q: { en: "What do you think decides which animals we protect?", hi: "आपके विचार से कौन तय करता है कि हम किन जानवरों की रक्षा करें?", pa: "ਤੁਹਾਡੇ ਵਿਚਾਰ ਵਿੱਚ ਕੌਣ ਤੈਅ ਕਰਦਾ ਹੈ ਕਿ ਅਸੀਂ ਕਿਹੜੇ ਜਾਨਵਰਾਂ ਦੀ ਰੱਖਿਆ ਕਰੀਏ?" },
          choices: [
            { label: "Whether they can suffer", reply: "Many philosophers land here too. If that’s the line, it’s worth knowing that scientists now see strong evidence of feeling in all mammals and birds." },
            { label: "Culture and custom", reply: "Honest answer. Culture is powerful, and it’s also something we shape together over time." },
            { label: "I’m not sure", reply: "Not knowing is a good place to think from. You can come back to this one." },
          ],
        },
      },
      {
        title: { en: "Hear the other side fairly", hi: "दूसरे पक्ष को भी ईमानदारी से सुनें", pa: "ਦੂਜੇ ਪੱਖ ਨੂੰ ਵੀ ਇਮਾਨਦਾਰੀ ਨਾਲ ਸੁਣੋ" },
        body: [
          "Good reasoning holds the strongest objections too. Plant-based eating can cost more effort at first. Food carries family meaning. Millions of Indian families earn a living from dairy and livestock, and any change should be fair to them. Some people have medical needs that make it harder.",
          "These are real. They argue for going at a pace that works and for fair transitions, rather than for ignoring the question.",
        ],
        ask: {
          q: { en: "What would be the biggest hurdle for you?", hi: "आपके लिए सबसे बड़ी रुकावट क्या होगी?", pa: "ਤੁਹਾਡੇ ਲਈ ਸਭ ਤੋਂ ਵੱਡੀ ਰੁਕਾਵਟ ਕੀ ਹੋਵੇਗੀ?" },
          choices: [
            { label: "Family and social meals", reply: "Very common. Start with meals you control, like breakfast or lunch at work. Myths & FAQ has calm answers for the dinner-table questions." },
            { label: "Nutrition worries", reply: "PlantPath plans your week around protein, iron, calcium and B12, and shows where you may need attention." },
            { label: "Cost or finding products", reply: "Dal, chana, soya chunks and peanuts are some of the cheapest proteins around. PlantPath also shows how to make plant milk and curd at home." },
            { label: "Missing favourite foods", reply: "Try plant versions of the dishes you love first: chai with soy or peanut milk, tofu bhurji, soya curd raita." },
          ],
        },
      },
    ],
    closing: "You don’t need to agree with every step. If any reason looked weaker than you expected, that’s worth a small experiment, not a big vow.",
    next: [
      { href: "/myths", label: "Myths & FAQ", icon: "chat", hint: "Check the evidence on protein, B12, soy and more." },
      { href: "/nutrients", label: "Nutrient guide", icon: "shield", hint: "See what a well-planned plant-based plate needs." },
      { href: "/plan", label: "Try a planned week", icon: "plan", hint: "Let PlantPath plan seven days for you." },
    ],
  },
  {
    id: "earth",
    icon: "leaf",
    tone: "tint",
    title: { en: "Planet and health", hi: "धरती और सेहत", pa: "ਧਰਤੀ ਅਤੇ ਸਿਹਤ" },
    tagline: { en: "Environment and health: why this matters now.", hi: "पर्यावरण और स्वास्थ्य: यह अभी क्यों मायने रखता है।", pa: "ਵਾਤਾਵਰਣ ਅਤੇ ਸਿਹਤ: ਇਹ ਹੁਣ ਕਿਉਂ ਮਾਇਨੇ ਰੱਖਦਾ ਹੈ।" },
    steps: [
      {
        title: { en: "Food is a climate issue", hi: "भोजन भी जलवायु का मुद्दा है", pa: "ਭੋਜਨ ਵੀ ਜਲਵਾਯੂ ਦਾ ਮੁੱਦਾ ਹੈ" },
        body: [
          "When we think of climate change we picture cars and power plants. Food is a big part of it too.",
          "The 2025 EAT–Lancet Commission found that a shift towards mostly plant-based diets could cut food-related emissions by more than half.",
        ],
        fact: { value: "~30%", label: "of global greenhouse gas emissions come from the food system", source: "eat2025" },
        ask: {
          q: { en: "Did you expect food to matter this much?", hi: "क्या आपको लगा था कि भोजन इतना मायने रखता है?", pa: "ਕੀ ਤੁਹਾਨੂੰ ਲੱਗਦਾ ਸੀ ਕਿ ਭੋਜਨ ਇੰਨਾ ਮਾਇਨੇ ਰੱਖਦਾ ਹੈ?" },
          choices: [
            { label: "No, that surprised me", reply: "It surprises most people. The upside: food is one of the few climate levers we each touch three times a day." },
            { label: "I had some idea", reply: "Then you already know the next part: where those emissions come from." },
          ],
        },
      },
      {
        title: { en: "Land, and what it feeds", hi: "ज़मीन, और वह किसे खिलाती है", pa: "ਜ਼ਮੀਨ, ਅਤੇ ਉਹ ਕਿਸਨੂੰ ਖੁਆਉਂਦੀ ਹੈ" },
        body: [
          "Animals eat crops before we eat animals, so animal foods take far more land per calorie and per gram of protein.",
          "Livestock alone produce about 12% of all human-caused greenhouse gases, according to the FAO.",
        ],
        fact: { value: "83%", label: "of farmland goes to animal foods, which give 18% of the world’s calories and 37% of its protein", source: "poore2018" },
        sources: ["fao2023"],
      },
      {
        title: { en: "Closer to home: India", hi: "घर के पास: भारत", pa: "ਘਰ ਦੇ ਨੇੜੇ: ਭਾਰਤ" },
        body: [
          "India produces more milk than any other country, and dairy is woven into culture and into the income of millions of rural families. Any change has to be fair to them.",
          "India also has a head start: dal, chana, rajma, millets, soy and peanuts are everyday staples already. For many Indian households, the move is mostly about dairy and ghee.",
        ],
        fact: { value: "239.3 million t", label: "of milk produced in India in 2023–24, plus 142.8 billion eggs and 10.25 million t of meat", source: "bahs2024" },
        ask: {
          q: { en: "Which dairy item would be hardest to replace for you?", hi: "आपके लिए कौन सी डेयरी चीज़ बदलना सबसे मुश्किल होगा?", pa: "ਤੁਹਾਡੇ ਲਈ ਕਿਹੜੀ ਡੇਅਰੀ ਚੀਜ਼ ਬਦਲਣਾ ਸਭ ਤੋਂ ਔਖਾ ਹੋਵੇਗਾ?" },
          choices: [
            { label: "Milk in chai", reply: "Soy milk works best in chai because it doesn’t split easily. Peanut and oat milk are cheaper options; PlantPath shows how to make them." },
            { label: "Curd and raita", reply: "Soya and peanut curd set well at home with a starter. The ‘Make it yourself’ guides walk through it." },
            { label: "Paneer", reply: "Firm tofu takes paneer’s place in bhurji, tikka and palak dishes." },
            { label: "Ghee", reply: "Cold-pressed mustard, groundnut or sesame oil carry a lot of flavour in tadka." },
          ],
        },
      },
      {
        title: { en: "Health: what the evidence says", hi: "सेहत: प्रमाण क्या कहते हैं", pa: "ਸਿਹਤ: ਸਬੂਤ ਕੀ ਕਹਿੰਦੇ ਹਨ" },
        body: [
          "The WHO’s cancer agency classes processed meat as carcinogenic to humans and red meat as probably carcinogenic, mainly for bowel cancer.",
          "Honest part: ‘plant-based’ only helps if it’s mostly whole foods. India has high rates of diabetes even among vegetarians, often from refined grains, sugar and fried snacks. Dal, vegetables, whole grains, nuts and seeds are what make the difference.",
        ],
        fact: { value: "56.4%", label: "of India’s total disease burden is linked to unhealthy diets", source: "icmr2024" },
        sources: ["iarc2015"],
      },
      {
        title: { en: "Antibiotics and new diseases", hi: "एंटीबायोटिक और नई बीमारियाँ", pa: "ਐਂਟੀਬਾਇਓਟਿਕ ਅਤੇ ਨਵੀਆਂ ਬਿਮਾਰੀਆਂ" },
        body: [
          "Most antimicrobials sold worldwide go to farm animals, which helps drug-resistant infections spread. And about three in four new infectious diseases in people come from animals.",
          "Eating fewer animal foods is one of several ways to ease these pressures, alongside better farming, hygiene and medicine.",
        ],
        fact: { value: "73%", label: "of antimicrobials sold worldwide are used in animals raised for food", source: "amr2019" },
        sources: ["unep2020"],
        ask: {
          q: { en: "Which reason matters most to you?", hi: "आपके लिए सबसे ज़रूरी कारण कौन सा है?", pa: "ਤੁਹਾਡੇ ਲਈ ਸਭ ਤੋਂ ਜ਼ਰੂਰੀ ਕਾਰਨ ਕਿਹੜਾ ਹੈ?" },
          choices: [
            { label: "Climate and the planet", reply: "Even a few plant-based days a week add up over a year. Start with the meals that are easiest to switch." },
            { label: "My own health", reply: "Then the quality of the plate matters as much as what’s left out. PlantPath plans around whole foods and flags nutrients to watch." },
            { label: "My children’s future", reply: "Kids pick up how a family eats. Shared plant-based meals that taste good do more than any lecture." },
          ],
        },
      },
    ],
    closing: "No single plate fixes the planet, and that isn’t the point. Food is one of the few big levers every one of us holds, every day.",
    next: [
      { href: "/plan", label: "Plan a plant-based week", icon: "plan", hint: "Balanced for protein, iron, calcium and B12." },
      { href: "/make", label: "Make plant milk and curd", icon: "pot", hint: "Cheap, simple swaps for chai and raita." },
      { href: "/recipes", label: "Browse recipes", icon: "recipes", hint: "Familiar Indian dishes, no dairy." },
    ],
  },
  {
    id: "heart",
    icon: "heart",
    tone: "warm",
    title: { en: "Love and compassion", hi: "प्रेम और करुणा", pa: "ਪਿਆਰ ਅਤੇ ਹਮਦਰਦੀ" },
    tagline: { en: "From a human heart: widening the circle of care.", hi: "इंसानी दिल से: देखभाल का दायरा बढ़ाना।", pa: "ਇਨਸਾਨੀ ਦਿਲ ਤੋਂ: ਦੇਖਭਾਲ ਦਾ ਘੇਰਾ ਵਧਾਉਣਾ।" },
    note: "This path is a reflection, not a lecture. It uses science where science has something to say, and leaves the rest to you.",
    steps: [
      {
        title: { en: "Compassion starts close to home", hi: "करुणा घर से शुरू होती है", pa: "ਹਮਦਰਦੀ ਘਰ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ" },
        body: [
          "Think of someone who looked after you when you were small, or an animal you have loved. That warmth is where this path begins.",
          "Compassion isn’t a rule. It’s a feeling we can let grow, from family, to strangers, to other creatures.",
        ],
        ask: {
          q: { en: "Who first taught you kindness?", hi: "आपको सबसे पहले दया किसने सिखाई?", pa: "ਤੁਹਾਨੂੰ ਸਭ ਤੋਂ ਪਹਿਲਾਂ ਦਇਆ ਕਿਸਨੇ ਸਿਖਾਈ?" },
          choices: [
            { label: "A parent or grandparent", reply: "Many of us learned it at someone’s kitchen table, which makes food a fitting place to practise it." },
            { label: "My faith or a teacher", reply: "Most traditions in India hold compassion for all living beings close. You may find it echoed here." },
            { label: "An animal in my life", reply: "Animals often teach us that feeling isn’t only human. Science is catching up with that." },
          ],
        },
      },
      {
        title: { en: "Animals feel", hi: "जानवर महसूस करते हैं", pa: "ਜਾਨਵਰ ਮਹਿਸੂਸ ਕਰਦੇ ਹਨ" },
        body: [
          "In 2024, a group of scientists and philosophers signed the New York Declaration on Animal Consciousness. It says there is strong scientific support for conscious experience in mammals and birds, and at least a realistic possibility in all vertebrates and many invertebrates.",
          "India’s own Constitution names “compassion for living creatures” as a fundamental duty of every citizen, in Article 51A(g).",
        ],
        sources: ["nyd2024", "coi51a"],
      },
      {
        title: { en: "What happens out of sight", hi: "जो नज़रों से दूर होता है", pa: "ਜੋ ਨਜ਼ਰਾਂ ਤੋਂ ਦੂਰ ਹੁੰਦਾ ਹੈ" },
        body: [
          "Most of us never see how food animals live. Worldwide, about 83 billion land animals were slaughtered for meat in 2022, most of them chickens raised in large sheds.",
          "In commercial dairy, cows are made pregnant regularly to keep producing milk, and calves are usually separated from their mothers early. Many families who love and revere cows have simply never been shown this part.",
          "You don’t need to look at distressing images to take this in. Knowing is enough to start asking what you want to support.",
        ],
        fact: { value: "83 billion", label: "land animals slaughtered for meat in 2022", source: "owid2024" },
        ask: {
          q: { en: "How does this sit with you?", hi: "यह आपको कैसा लगता है?", pa: "ਇਹ ਤੁਹਾਨੂੰ ਕਿਵੇਂ ਲੱਗਦਾ ਹੈ?" },
          choices: [
            { label: "It’s hard to hear", reply: "It is. Feeling that is a sign of care, not a reason for guilt. Let’s look at what care can look like in practice." },
            { label: "I knew some of it", reply: "Then you may already be asking what to do with it. Small, steady changes count." },
            { label: "I’d rather focus on other reasons", reply: "That’s completely fine. The other paths look at health, the planet and clear thinking." },
          ],
        },
      },
      {
        title: { en: "Compassion for people too", hi: "इंसानों के लिए भी करुणा", pa: "ਇਨਸਾਨਾਂ ਲਈ ਵੀ ਹਮਦਰਦੀ" },
        body: [
          "Compassion doesn’t stop at animals. Studies of slaughterhouse workers point to higher psychological distress, though the research is still limited. Dairy and livestock farmers deserve fair support in any change, not blame.",
          "And it includes you. Nobody changes everything overnight. Be as kind to yourself, and to family who eat differently, as you want to be to animals.",
        ],
        sources: ["slade2023"],
      },
      {
        title: { en: "Kindness at the dinner table", hi: "खाने की मेज़ पर दयालुता", pa: "ਖਾਣੇ ਦੀ ਮੇਜ਼ ’ਤੇ ਦਇਆ" },
        body: [
          "In India, food is love and hospitality. Turning down a dish can feel like turning down a person.",
          "A warm “I’m trying something new, and I’d love your dal” goes further than any argument. Cooking a plant-based dish for others is often the kindest way to share why.",
        ],
        ask: {
          q: { en: "Where could you show this kind of care first?", hi: "आप यह देखभाल सबसे पहले कहाँ दिखा सकते हैं?", pa: "ਤੁਸੀਂ ਇਹ ਦੇਖਭਾਲ ਸਭ ਤੋਂ ਪਹਿਲਾਂ ਕਿੱਥੇ ਦਿਖਾ ਸਕਦੇ ਹੋ?" },
          choices: [
            { label: "In my own meals", reply: "A quiet, steady start. Pick one meal a day to make fully plant-based." },
            { label: "Cooking for my family", reply: "Choose a dish they already love and make a plant-based version. Food first, conversation later." },
            { label: "In my chai", reply: "A small swap you repeat every day. Soy milk is the easiest place to start." },
          ],
        },
      },
    ],
    closing: "Compassion grows by practice, not perfection. Each meal is a small, private chance to act on care.",
    next: [
      { href: "/recipes", label: "Cook something to share", icon: "recipes", hint: "Plant-based versions of family favourites." },
      { href: "/myths", label: "Answer questions kindly", icon: "chat", hint: "Calm replies for the dinner table." },
      { href: "/make", label: "Make plant milk for chai", icon: "pot", hint: "A daily swap that adds up." },
    ],
  },
  {
    id: "one",
    icon: "sprout",
    tone: "plain",
    title: { en: "One life, many forms", hi: "एक जीवन, अनेक रूप", pa: "ਇੱਕ ਜੀਵਨ, ਅਨੇਕ ਰੂਪ" },
    tagline: { en: "Non-duality: if the other isn’t truly other, how do I eat?", hi: "अद्वैत: अगर दूसरा सच में दूसरा नहीं, तो मैं कैसे खाऊँ?", pa: "ਅਦਵੈਤ: ਜੇ ਦੂਜਾ ਸੱਚਮੁੱਚ ਦੂਜਾ ਨਹੀਂ, ਤਾਂ ਮੈਂ ਕਿਵੇਂ ਖਾਵਾਂ?" },
    note: "This is a philosophical reflection drawing on Indian and Buddhist traditions. It isn’t a scientific claim, and traditions themselves reach different conclusions about food.",
    steps: [
      {
        title: { en: "The wave and the ocean", hi: "लहर और सागर", pa: "ਲਹਿਰ ਅਤੇ ਸਾਗਰ" },
        body: [
          "Non-duality (advaita, ‘not two’) points to a simple idea: the sense of a separate self is real as an experience, but underneath, all life is one movement. A wave is not separate from the ocean.",
          "You don’t have to accept this as belief. You can just notice whether it rings true in moments of quiet.",
        ],
        ask: {
          q: { en: "Have you felt deeply connected to another being or to nature?", hi: "क्या आपने कभी किसी जीव या प्रकृति से गहरा जुड़ाव महसूस किया है?", pa: "ਕੀ ਤੁਸੀਂ ਕਦੇ ਕਿਸੇ ਜੀਵ ਜਾਂ ਕੁਦਰਤ ਨਾਲ ਡੂੰਘਾ ਜੁੜਾਅ ਮਹਿਸੂਸ ਕੀਤਾ ਹੈ?" },
          choices: [
            { label: "Yes, I know that feeling", reply: "Keep that moment in mind. This path just asks what it might mean at mealtimes." },
            { label: "Sometimes, briefly", reply: "Brief glimpses are how it shows up for most people. That’s enough to reflect from." },
            { label: "Not really", reply: "That’s fine. Treat the rest as an idea to consider rather than a feeling to find." },
          ],
        },
      },
      {
        title: { en: "Seeing the self in all beings", hi: "सब प्राणियों में स्वयं को देखना", pa: "ਸਭ ਜੀਵਾਂ ਵਿੱਚ ਆਪਣੇ ਆਪ ਨੂੰ ਵੇਖਣਾ" },
        body: [
          "The Isha Upanishad and the Bhagavad Gita both describe the same seeing: the self in all beings, and all beings in the self.",
          "If another creature’s fear and comfort are, in some sense, not other than mine, then causing it harm is a way of turning against life itself.",
        ],
        quote: { text: "One who sees all beings in the self, and the self in all beings, no longer turns away from anyone.", cite: "Isha Upanishad, verse 6 (paraphrased translation)" },
      },
      {
        title: { en: "Interbeing on your plate", hi: "आपकी थाली में परस्पर-अस्तित्व", pa: "ਤੁਹਾਡੀ ਥਾਲੀ ਵਿੱਚ ਪਰਸਪਰ-ਹੋਂਦ" },
        body: [
          "Jain teaching sums it up in four words from the Tattvartha Sutra: parasparopagraho jivanam, “souls render service to one another”. Its answer is ahimsa, non-harm.",
          "The Buddhist teacher Thich Nhat Hanh called it interbeing: a sheet of paper contains the cloud, the rain and the tree. Your meal contains sun, soil, rain, a farmer’s work, and sometimes an animal’s whole life.",
        ],
        quote: { text: "Parasparopagraho jivanam. Souls render service to one another.", cite: "Tattvartha Sutra 5.21" },
      },
      {
        title: { en: "An honest note: traditions differ", hi: "एक ईमानदार बात: परंपराएँ अलग हैं", pa: "ਇੱਕ ਇਮਾਨਦਾਰ ਗੱਲ: ਪਰੰਪਰਾਵਾਂ ਵੱਖਰੀਆਂ ਹਨ" },
        body: [
          "Many Hindu, Jain, Sikh and Buddhist people are vegetarian, and dairy is revered in much of Indian tradition. Others in the same traditions eat meat. Non-duality doesn’t hand down a menu.",
          "What it offers is a question you can carry into the kitchen: if the other isn’t truly other, how do I want to eat today?",
        ],
        ask: {
          q: { en: "What does that question stir in you?", hi: "यह सवाल आपके मन में क्या जगाता है?", pa: "ਇਹ ਸਵਾਲ ਤੁਹਾਡੇ ਮਨ ਵਿੱਚ ਕੀ ਜਗਾਉਂਦਾ ਹੈ?" },
          choices: [
            { label: "A wish to cause less harm", reply: "That wish is the heart of ahimsa. It can be practised gently, one meal at a time." },
            { label: "Gratitude for my food", reply: "Gratitude is a lovely doorway. The practice below builds on it." },
            { label: "Mostly questions", reply: "Good. Questions held with patience often lead further than quick answers." },
          ],
        },
      },
      {
        title: { en: "A practice: the mindful plate", hi: "एक अभ्यास: सजग थाली", pa: "ਇੱਕ ਅਭਿਆਸ: ਸੁਚੇਤ ਥਾਲੀ" },
        body: [
          "Before one meal today, pause for three breaths. Look at each item and trace it back: the field, the rain, the hands that harvested and cooked it.",
          "Notice, without judging, how it feels to trace a plant back to the soil, and how it feels to trace an animal food back to the animal.",
        ],
        ask: {
          q: { en: "Would you try this once?", hi: "क्या आप इसे एक बार आज़माएँगे?", pa: "ਕੀ ਤੁਸੀਂ ਇਸਨੂੰ ਇੱਕ ਵਾਰ ਅਜ਼ਮਾਓਗੇ?" },
          choices: [
            { label: "Yes, at my next meal", reply: "Lovely. There’s nothing to get right. Just notice." },
            { label: "Maybe later", reply: "It will keep. The question is patient." },
          ],
        },
      },
    ],
    closing: "Non-duality doesn’t ask you to follow a rule. It invites you to let what you already sense about life shape what reaches your plate.",
    next: [
      { href: "/cook", label: "Cook a simple plant meal", icon: "pot", hint: "Use what’s already in your kitchen." },
      { href: "/recipes", label: "Find a simple dish", icon: "recipes", hint: "Fresh, everyday plant-based cooking." },
      { href: "/plan", label: "Try a mindful week", icon: "plan", hint: "Seven planned days to practise with." },
    ],
  },
];

/** How PlantPath helps, once someone wants to try. */
export const HELPS: NextStep[] = [
  { href: "/plan", label: "A week planned for you", icon: "plan", hint: "Indian meals balanced for protein, iron, calcium and B12, sized to your needs." },
  { href: "/nutrients", label: "Nutrient guide", icon: "shield", hint: "What to watch on a plant-based diet, with sources, and nothing to diagnose." },
  { href: "/recipes", label: "Familiar recipes", icon: "recipes", hint: "Dal, sabzi, tofu bhurji, soya curd raita and more, all dairy-free." },
  { href: "/make", label: "Make it yourself", icon: "pot", hint: "Soy and peanut milk, plant curd, tofu and seitan at home." },
  { href: "/products", label: "Products near you", icon: "products", hint: "Real Indian plant milks, curds, tofu and mock meats, with where they deliver." },
  { href: "/myths", label: "Myths & FAQ", icon: "chat", hint: "Calm, sourced answers when people question your plate." },
];

/** Small first steps. Pick one; none is a test. */
export const FIRST_STEPS: string[] = [
  "Switch the milk in one chai a day to soy or peanut milk.",
  "Make one meal a day fully plant-based for a week.",
  "Swap paneer for tofu in a dish you already cook.",
  "Set up a vitamin B12 source. Ask a doctor if you’re unsure which.",
];
