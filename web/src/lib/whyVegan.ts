/**
 * "Why plant-based?" journey page content (/why-vegan).
 *
 * A standalone, public page: what veganism is, what is happening on the ground, and four guided
 * paths of self-inquiry, ending in a small, concrete first step into PlantPath.
 *
 * Voice: direct, short, questioning. It asks the reader to look at who is eating and why, treats
 * compassion as human nature rather than a profit-and-loss sum, sees diet as a consequence of
 * self-understanding, and treats environmental damage as a symptom of how we consume.
 * All wording is original. Don't quote or name any living teacher or book. One exception, asked for
 * by Sachin (2026-12-13): the SINGER section below names Peter Singer and his books, summarises
 * his argument in our own words and quotes only one short, well-known line (Bentham's, which
 * Singer builds on). Keep it that way: no long excerpts from his books.
 *
 * Content rules (keep these when editing):
 * - Pointed questions are fine; contempt is not. Never call the reader foolish, cruel or dishonest.
 * - No shock imagery or graphic description.
 * - Every number has a source and a date. Say what a figure covers; don't round up.
 * - Be honest where it cuts the other way (B12, planning, cost, livelihoods, traditions differ).
 * - Reflections on self, compassion and non-duality are philosophy, not science. Say so.
 * - Every path ends with a small, practical next step into PlantPath.
 *
 * Titles, questions and short lines carry Hindi and Punjabi (software-written, pending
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
  owidsec: { title: "Our World in Data: Every second, 10 cows, 47 pigs and 2,400 chickens are slaughtered for meat", date: "Dec 2024 (data for 2022)", url: "https://ourworldindata.org/data-insights/every-second-10-cows-47-pigs-and-2400-chickens-are-slaughtered-for-meat" },
  bahs2024: { title: "Govt. of India, DAHD: Basic Animal Husbandry Statistics 2024 (as reported)", date: "Nov 2024 (data for 2023–24)", url: "https://www.business-standard.com/india-news/india-s-milk-output-up-by-4-to-239-30-mn-tonnes-in-2023-24-union-minister-124112600818_1.html" },
  stray2022: { title: "PIB, Ministry of Fisheries, Animal Husbandry & Dairying: stray cattle (20th Livestock Census, 2019)", date: "Apr 2022", url: "https://pib.gov.in/PressReleasePage.aspx?PRID=1813802" },
  apeda: { title: "APEDA: Buffalo meat exports (DGCIS data)", date: "2022–23", url: "https://apeda.gov.in/apedawebsite/SubHead_Products/Buffalo_Meat.htm" },
  oecd2025: { title: "OECD-FAO Agricultural Outlook 2025–2034: animal-source food demand", date: "Jul 2025", url: "https://www.oecd.org/en/about/news/press-releases/2025/07/emerging-economies-expected-to-drive-growth-in-animal-source-food-consumption-and-production-over-the-coming-decade-according-to-oecd-fao-agricultural-outlook-2025-2034.html" },
  icmr2024: { title: "ICMR-NIN: Dietary Guidelines for Indians", date: "May 2024", url: "https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf" },
  iarc2015: { title: "WHO/IARC: Carcinogenicity of red and processed meat (Q&A)", date: "Oct 2015", url: "https://www.who.int/news-room/questions-and-answers/item/cancer-carcinogenicity-of-the-consumption-of-red-meat-and-processed-meat" },
  and2016: { title: "Academy of Nutrition and Dietetics: Position on vegetarian diets", date: "Dec 2016", url: "https://pubmed.ncbi.nlm.nih.gov/27886704/" },
  amr2019: { title: "Van Boeckel et al., Global trends in antimicrobial resistance in animals, Science", date: "Sep 2019", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7766021" },
  unep2020: { title: "UNEP: Preventing the next pandemic, zoonotic diseases", date: "Jul 2020", url: "https://www.unep.org/resources/report/preventing-future-zoonotic-disease-outbreaks-protecting-environment-animals-and" },
  nyd2024: { title: "The New York Declaration on Animal Consciousness (report by Quanta Magazine)", date: "Apr 2024", url: "https://www.quantamagazine.org/insects-and-other-animals-have-consciousness-experts-declare-20240419/" },
  coi51a: { title: "Constitution of India, Part IVA, Article 51A(g)", date: "1976 amendment", url: "https://www.india.gov.in/sites/upload_files/npi/files/constitution/PartIVA.pdf" },
  wikiAL: { title: "Wikipedia: Animal Liberation (book)", date: "accessed Dec 2026", url: "https://en.wikipedia.org/wiki/Animal_Liberation_(book)" },
  princeton2023: { title: "Princeton Humanities: Peter Singer on “Animal Liberation Now”", date: "May 2023", url: "https://humanities.princeton.edu/2023/05/12/faculty-author-qa-peter-singer-on-animal-liberation-now/" },
  sepAnimals: { title: "Stanford Encyclopedia of Philosophy: The Moral Status of Animals", date: "accessed Dec 2026", url: "https://plato.stanford.edu/entries/moral-animal/" },
  bentham1789: { title: "Jeremy Bentham, An Introduction to the Principles of Morals and Legislation, ch. 17", date: "1789", url: "https://en.wikipedia.org/wiki/An_Introduction_to_the_Principles_of_Morals_and_Legislation" },
  tlycs: { title: "The Life You Can Save (Singer’s book and charity)", date: "book 2009, accessed Dec 2026", url: "https://www.thelifeyoucansave.org/" },
  slade2023: { title: "Slade & Alleyne, The psychological impact of slaughterhouse employment: a systematic review", date: "2023", url: "https://pubmed.ncbi.nlm.nih.gov/34231439/" },
} as const;
export type SourceId = keyof typeof SOURCES;

/** The questions the hero cycles through. */
export const HERO_QUESTIONS: Text[] = [
  { en: "Who is eating?", hi: "खा कौन रहा है?", pa: "ਖਾ ਕੌਣ ਰਿਹਾ ਹੈ?" },
  { en: "What is food, really?", hi: "भोजन असल में है क्या?", pa: "ਭੋਜਨ ਅਸਲ ਵਿੱਚ ਹੈ ਕੀ?" },
  { en: "Why do I want what I want?", hi: "मैं जो चाहता हूँ, वो क्यों चाहता हूँ?", pa: "ਮੈਂ ਜੋ ਚਾਹੁੰਦਾ ਹਾਂ, ਉਹ ਕਿਉਂ ਚਾਹੁੰਦਾ ਹਾਂ?" },
  { en: "Whose life is on my plate?", hi: "मेरी थाली में किसका जीवन है?", pa: "ਮੇਰੀ ਥਾਲੀ ਵਿੱਚ ਕਿਸਦਾ ਜੀਵਨ ਹੈ?" },
];

/** A 30-second opening: three honest yes/no questions. */
export const HOOK: { q: Text; yes: string; no: string }[] = [
  {
    q: { en: "Is there at least one animal you have loved?", hi: "क्या कोई एक जानवर है जिससे आपने प्यार किया है?", pa: "ਕੀ ਕੋਈ ਇੱਕ ਜਾਨਵਰ ਹੈ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਪਿਆਰ ਕੀਤਾ ਹੈ?" },
    yes: "Hold that face in your mind for a moment.",
    no: "That’s honest. Think of any creature you’d never want to see hurt.",
  },
  {
    q: { en: "Would you hurt that animal for ten minutes of taste?", hi: "क्या आप दस मिनट के स्वाद के लिए उसे चोट पहुँचाएँगे?", pa: "ਕੀ ਤੁਸੀਂ ਦਸ ਮਿੰਟ ਦੇ ਸੁਆਦ ਲਈ ਉਸਨੂੰ ਸੱਟ ਪਹੁੰਚਾਓਗੇ?" },
    yes: "Thank you for being honest. Stay with the question a little longer.",
    no: "Almost nobody would. Notice that. It says something about who you are.",
  },
  {
    q: { en: "If you could live well without causing that harm, would you want to?", hi: "अगर आप वह नुकसान किए बिना अच्छे से जी सकें, तो क्या आप चाहेंगे?", pa: "ਜੇ ਤੁਸੀਂ ਉਹ ਨੁਕਸਾਨ ਕੀਤੇ ਬਿਨਾਂ ਚੰਗੀ ਤਰ੍ਹਾਂ ਜੀ ਸਕੋ, ਤਾਂ ਕੀ ਤੁਸੀਂ ਚਾਹੋਗੇ?" },
    yes: "Then the heart of this page is already yours. The rest is only the how.",
    no: "Fair. Then let’s look at the reasons together, honestly, and you decide.",
  },
];

/** What veganism is, plainly. */
export const WHAT_IS = {
  quote: "Veganism is a philosophy and way of living which seeks to exclude, as far as is possible and practicable, all forms of exploitation of, and cruelty to, animals for food, clothing or any other purpose.",
  source: "vegsoc" as SourceId,
  lead: { en: "It isn’t a diet first. It’s a way of seeing.", hi: "यह पहले कोई डाइट नहीं है। यह देखने का एक तरीका है।", pa: "ਇਹ ਪਹਿਲਾਂ ਕੋਈ ਡਾਇਟ ਨਹੀਂ ਹੈ। ਇਹ ਵੇਖਣ ਦਾ ਇੱਕ ਤਰੀਕਾ ਹੈ।" } as Text,
  points: [
    "On the plate: no meat, fish or eggs, and also no dairy (milk, curd, paneer, ghee) and usually no honey.",
    "Most everyday Indian food already fits: dal, chana, rajma, sabzi, roti, rice, poha, idli, dosa. For most homes, the real change is dairy and ghee.",
    "“As far as is possible and practicable.” It’s a direction you walk in, not a test you pass or fail.",
  ],
};

export type GroundFact = { icon: string; n: number; decimals?: number; prefix?: string; suffix: string; label: string; source: SourceId; scope: "world" | "india" };

/** What is happening on the ground. Every figure says what it covers and when. */
export const GROUND: GroundFact[] = [
  { scope: "india", icon: "bottle", n: 239.3, decimals: 1, suffix: " million", label: "tonnes of milk produced in India in 2023–24, the most of any country.", source: "bahs2024" },
  { scope: "india", icon: "products", n: 142.8, decimals: 1, suffix: " billion", label: "eggs, plus 10.25 million tonnes of meat, produced in India the same year.", source: "bahs2024" },
  { scope: "india", icon: "cow", n: 50, suffix: " lakh", label: "stray cattle counted on India’s streets in the 2019 Livestock Census.", source: "stray2022" },
  { scope: "india", icon: "globe", n: 11.8, decimals: 1, suffix: " lakh", label: "tonnes of buffalo meat exported from India in 2022–23. Most of India’s buffaloes are raised for milk.", source: "apeda" },
  { scope: "world", icon: "cow", n: 83, suffix: " billion", label: "land animals slaughtered for meat in 2022, most of them chickens.", source: "owid2024" },
  { scope: "world", icon: "cloud", n: 30, prefix: "~", suffix: "%", label: "of global greenhouse gas emissions come from the food system.", source: "eat2025" },
  { scope: "world", icon: "leaf", n: 83, suffix: "%", label: "of farmland feeds animals for food, which give 18% of the world’s calories and 37% of its protein.", source: "poore2018" },
  { scope: "world", icon: "pill", n: 73, suffix: "%", label: "of antimicrobials sold worldwide are used on animals raised for food.", source: "amr2019" },
];

/** Global slaughter rate per second (2022), for the live counter. */
export const PER_SECOND = { chickens: 2400, pigs: 47, cows: 10, source: "owidsec" as SourceId };

/** The dairy chain, step by step. Factual, not graphic. */
export const DAIRY_CHAIN: { title: Text; text: string }[] = [
  { title: { en: "A calf is born", hi: "एक बछड़ा पैदा होता है", pa: "ਇੱਕ ਵੱਛਾ ਪੈਦਾ ਹੁੰਦਾ ਹੈ" }, text: "A cow or buffalo gives milk only after giving birth, so in commercial dairy she is made pregnant again and again." },
  { title: { en: "The milk goes elsewhere", hi: "दूध कहीं और जाता है", pa: "ਦੁੱਧ ਕਿਤੇ ਹੋਰ ਜਾਂਦਾ ਹੈ" }, text: "The milk meant for the calf is sold. Calves are usually separated early. Male calves have little use to a dairy." },
  { title: { en: "The milk slows down", hi: "दूध कम हो जाता है", pa: "ਦੁੱਧ ਘੱਟ ਜਾਂਦਾ ਹੈ" }, text: "After a few years, yield falls. Feeding an animal that no longer pays for itself is a cost few farms can carry." },
  { title: { en: "Then where does she go?", hi: "फिर वह कहाँ जाती है?", pa: "ਫਿਰ ਉਹ ਕਿੱਥੇ ਜਾਂਦੀ ਹੈ?" }, text: "Some live out their lives in gaushalas. Many cows are left on the streets. Buffaloes, and many male calves, go to slaughter." },
];

export type Choice = { label: string; reply: string };
export type Step = {
  title: Text;
  body: string[];
  insight?: Text;
  fact?: { value: string; label: string; source: SourceId };
  quote?: { text: string; cite: string };
  ask?: { q: Text; choices: Choice[] };
  sources?: SourceId[];
};
export type NextStep = { href: string; label: string; icon: string; hint: string };
export type Path = {
  id: "think" | "earth" | "heart" | "one";
  icon: string;
  title: Text;
  /** Who the path suits, shown on its card. */
  audience: Text;
  tagline: Text;
  note?: string;
  steps: Step[];
  closing: Text;
  next: NextStep[];
};

export const PATHS: Path[] = [
  {
    id: "think",
    icon: "target",
    title: { en: "Question everything", hi: "हर बात पर सवाल", pa: "ਹਰ ਗੱਲ ’ਤੇ ਸਵਾਲ" },
    audience: { en: "For the curious and sceptical", hi: "जिज्ञासु और संशयी लोगों के लिए", pa: "ਜਿਗਿਆਸੂ ਅਤੇ ਸ਼ੱਕੀ ਲੋਕਾਂ ਲਈ" },
    tagline: { en: "Critical thinking. Look at the reasons, not the habits.", hi: "तार्किक सोच। आदतों को नहीं, कारणों को देखें।", pa: "ਤਰਕਸ਼ੀਲ ਸੋਚ। ਆਦਤਾਂ ਨੂੰ ਨਹੀਂ, ਕਾਰਨਾਂ ਨੂੰ ਵੇਖੋ।" },
    steps: [
      {
        title: { en: "What is violence?", hi: "हिंसा क्या है?", pa: "ਹਿੰਸਾ ਕੀ ਹੈ?" },
        body: [
          "We picture violence as blood and anger. But most violence is quiet. It’s treating a living being as only a thing, useful for my pleasure, without really seeing it.",
          "By that measure, violence isn’t only in the slaughterhouse. It begins wherever seeing stops.",
        ],
        insight: { en: "Violence begins where seeing ends.", hi: "हिंसा वहाँ शुरू होती है जहाँ देखना खत्म होता है।", pa: "ਹਿੰਸਾ ਉੱਥੇ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ ਜਿੱਥੇ ਵੇਖਣਾ ਖਤਮ ਹੁੰਦਾ ਹੈ।" },
        ask: {
          q: { en: "When you eat, how often do you think about where it came from?", hi: "खाते समय आप कितनी बार सोचते हैं कि यह कहाँ से आया?", pa: "ਖਾਂਦੇ ਸਮੇਂ ਤੁਸੀਂ ਕਿੰਨੀ ਵਾਰ ਸੋਚਦੇ ਹੋ ਕਿ ਇਹ ਕਿੱਥੋਂ ਆਇਆ?" },
          choices: [
            { label: "Often", reply: "Then you already practise the first step: seeing. This path will just look a little further." },
            { label: "Sometimes", reply: "That’s most of us. The moments you do look are worth trusting." },
            { label: "Almost never", reply: "Honest answer. Busy lives make it easy not to look. This page is a few minutes of looking." },
          ],
        },
      },
      {
        title: { en: "Why do we kill animals?", hi: "हम जानवरों को क्यों मारते हैं?", pa: "ਅਸੀਂ ਜਾਨਵਰਾਂ ਨੂੰ ਕਿਉਂ ਮਾਰਦੇ ਹਾਂ?" },
        body: [
          "For most of us, it isn’t hunger. India has dal, chana, rajma, soy, peanuts, millets. We eat animals for taste, habit, convenience, or because everyone around us does.",
          "None of those is a crime. But none of them is a need either. It helps to call a reason by its real name.",
        ],
        ask: {
          q: { en: "Honestly, what’s the main reason animal foods are on your plate?", hi: "ईमानदारी से, आपकी थाली में पशु-आहार की मुख्य वजह क्या है?", pa: "ਇਮਾਨਦਾਰੀ ਨਾਲ, ਤੁਹਾਡੀ ਥਾਲੀ ਵਿੱਚ ਪਸ਼ੂ-ਭੋਜਨ ਦੀ ਮੁੱਖ ਵਜ੍ਹਾ ਕੀ ਹੈ?" },
          choices: [
            { label: "Taste", reply: "Taste is real. It’s also trained. Most people find their taste shifts within a few weeks of eating differently." },
            { label: "Habit and family", reply: "Habits were given to us before we could choose. Now you can choose, and that’s a kind of freedom." },
            { label: "I think I need it", reply: "That one has an evidence answer. It’s two steps ahead." },
            { label: "Only dairy, no meat", reply: "Then the question about milk, in the compassion path, may be the most useful one for you." },
          ],
        },
      },
      {
        title: { en: "Isn’t nature violent?", hi: "क्या प्रकृति हिंसक नहीं है?", pa: "ਕੀ ਕੁਦਰਤ ਹਿੰਸਕ ਨਹੀਂ ਹੈ?" },
        body: [
          "A tiger hunts. True. A tiger has no choice, no dal, no kitchen, and no way to stop and ask whether it should.",
          "You are reading this page. You can reflect, compare, and choose. That capacity is exactly what makes us human, and it’s strange to set it aside only at mealtimes.",
        ],
        insight: { en: "The tiger has no other option. You have a kitchen full of them.", hi: "बाघ के पास कोई और विकल्प नहीं। आपकी रसोई विकल्पों से भरी है।", pa: "ਸ਼ੇਰ ਕੋਲ ਕੋਈ ਹੋਰ ਵਿਕਲਪ ਨਹੀਂ। ਤੁਹਾਡੀ ਰਸੋਈ ਵਿਕਲਪਾਂ ਨਾਲ ਭਰੀ ਹੈ।" },
      },
      {
        title: { en: "Can plants give full nutrition?", hi: "क्या पौधे पूरा पोषण दे सकते हैं?", pa: "ਕੀ ਪੌਦੇ ਪੂਰਾ ਪੋਸ਼ਣ ਦੇ ਸਕਦੇ ਹਨ?" },
        body: [
          "Yes, with a little planning. Large dietetic bodies say well-planned vegetarian and vegan diets are healthy and nutritionally adequate at every stage of life.",
          "The honest part: vitamin B12 needs a supplement or fortified food. Iron, calcium, iodine, omega-3 and protein deserve some attention. PlantPath plans all of this for you.",
        ],
        sources: ["and2016"],
        ask: {
          q: { en: "Does that change how ‘necessary’ feels?", hi: "क्या इससे ‘ज़रूरी’ वाली बात बदलती है?", pa: "ਕੀ ਇਸ ਨਾਲ ‘ਜ਼ਰੂਰੀ’ ਵਾਲੀ ਗੱਲ ਬਦਲਦੀ ਹੈ?" },
          choices: [
            { label: "Yes", reply: "Then the question is no longer ‘can I?’ but ‘how?’ That’s the easy part." },
            { label: "I’d want to check my own needs", reply: "Wise. A doctor or dietitian can look at your situation. PlantPath shows estimates so you know what to ask." },
            { label: "Not yet", reply: "That’s fine. Keep the question open. Doubts are part of thinking." },
          ],
        },
      },
      {
        title: { en: "Who decided what you crave?", hi: "आपकी चाह किसने तय की?", pa: "ਤੁਹਾਡੀ ਚਾਹਤ ਕਿਸਨੇ ਤੈਅ ਕੀਤੀ?" },
        body: [
          "Look at the ads around you: protein as manhood, chicken as celebration, dairy as purity. Companies earn more when we eat more animal products, and global demand for them is projected to keep rising as incomes grow.",
          "None of that is a conspiracy. It’s a market doing what markets do. The question is whether your plate is your choice, or someone else’s sales target.",
        ],
        insight: { en: "Every advertisement is a question someone else answered for you.", hi: "हर विज्ञापन एक ऐसा सवाल है जिसका जवाब किसी और ने आपके लिए दे दिया।", pa: "ਹਰ ਇਸ਼ਤਿਹਾਰ ਇੱਕ ਅਜਿਹਾ ਸਵਾਲ ਹੈ ਜਿਸਦਾ ਜਵਾਬ ਕਿਸੇ ਹੋਰ ਨੇ ਤੁਹਾਡੇ ਲਈ ਦੇ ਦਿੱਤਾ।" },
        sources: ["oecd2025"],
        ask: {
          q: { en: "Which food habit did you pick up from ads or trends?", hi: "कौन सी खाने की आदत आपने विज्ञापनों या ट्रेंड से अपनाई?", pa: "ਕਿਹੜੀ ਖਾਣ ਦੀ ਆਦਤ ਤੁਸੀਂ ਇਸ਼ਤਿਹਾਰਾਂ ਜਾਂ ਟ੍ਰੈਂਡ ਤੋਂ ਅਪਣਾਈ?" },
          choices: [
            { label: "Protein = meat or whey", reply: "Dal, soya chunks, tofu, peanuts and chana carry plenty. PlantPath plans protein to your needs." },
            { label: "Fast food and takeaway", reply: "Convenience is real. ‘What to cook now’ turns what’s already at home into a quick plant meal." },
            { label: "Milk for strength", reply: "Calcium comes from ragi, sesame, calcium-set tofu and fortified plant milks too." },
            { label: "None that I know of", reply: "That’s the tricky thing about influence: it rarely announces itself. Worth watching for a week." },
          ],
        },
      },
    ],
    closing: { en: "Thinking clearly doesn’t demand a vow. It asks for one honest experiment.", hi: "साफ़ सोच कोई कसम नहीं माँगती। बस एक ईमानदार प्रयोग।", pa: "ਸਾਫ਼ ਸੋਚ ਕੋਈ ਕਸਮ ਨਹੀਂ ਮੰਗਦੀ। ਬੱਸ ਇੱਕ ਇਮਾਨਦਾਰ ਪ੍ਰਯੋਗ।" },
    next: [
      { href: "/myths", label: "Myths & FAQ", icon: "chat", hint: "Check the evidence on protein, B12, soy and more." },
      { href: "/nutrients", label: "Nutrient guide", icon: "shield", hint: "What a well-planned plant-based plate needs." },
      { href: "/plan", label: "Try a planned week", icon: "plan", hint: "Let PlantPath plan seven days for you." },
    ],
  },
  {
    id: "earth",
    icon: "leaf",
    title: { en: "The root, not the symptom", hi: "जड़, लक्षण नहीं", pa: "ਜੜ੍ਹ, ਲੱਛਣ ਨਹੀਂ" },
    audience: { en: "For practical, evidence-minded people", hi: "व्यावहारिक, प्रमाण चाहने वालों के लिए", pa: "ਵਿਹਾਰਕ, ਸਬੂਤ ਚਾਹੁਣ ਵਾਲਿਆਂ ਲਈ" },
    tagline: { en: "Planet and health. Why the damage outside starts inside.", hi: "धरती और सेहत। बाहर का नुकसान भीतर से क्यों शुरू होता है।", pa: "ਧਰਤੀ ਅਤੇ ਸਿਹਤ। ਬਾਹਰ ਦਾ ਨੁਕਸਾਨ ਅੰਦਰੋਂ ਕਿਉਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ।" },
    steps: [
      {
        title: { en: "The planet is a mirror", hi: "धरती एक आईना है", pa: "ਧਰਤੀ ਇੱਕ ਸ਼ੀਸ਼ਾ ਹੈ" },
        body: [
          "Heatwaves, floods, dying rivers. We treat them as separate problems. They are symptoms of one thing: wanting more than we need, and taking it.",
          "Food is one of the biggest places this shows. Shifting to mostly plant-based diets could cut food-related emissions by more than half.",
        ],
        fact: { value: "~30%", label: "of global greenhouse gas emissions come from the food system", source: "eat2025" },
        insight: { en: "We try to fix the planet without fixing the wanting.", hi: "हम चाहत को ठीक किए बिना धरती को ठीक करना चाहते हैं।", pa: "ਅਸੀਂ ਚਾਹਤ ਨੂੰ ਠੀਕ ਕੀਤੇ ਬਿਨਾਂ ਧਰਤੀ ਨੂੰ ਠੀਕ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹਾਂ।" },
      },
      {
        title: { en: "Land, and what it feeds", hi: "ज़मीन, और वह किसे खिलाती है", pa: "ਜ਼ਮੀਨ, ਅਤੇ ਉਹ ਕਿਸਨੂੰ ਖੁਆਉਂਦੀ ਹੈ" },
        body: [
          "Animals eat crops before we eat animals. So animal foods need far more land, water and feed for every calorie they give back.",
          "Livestock alone produce about 12% of all human-caused greenhouse gases, according to the FAO.",
        ],
        fact: { value: "83%", label: "of farmland goes to animal foods, which give 18% of the world’s calories and 37% of its protein", source: "poore2018" },
        sources: ["fao2023"],
        ask: {
          q: { en: "Did you expect the gap to be that big?", hi: "क्या आपको लगा था कि यह अंतर इतना बड़ा है?", pa: "ਕੀ ਤੁਹਾਨੂੰ ਲੱਗਦਾ ਸੀ ਕਿ ਇਹ ਫ਼ਰਕ ਇੰਨਾ ਵੱਡਾ ਹੈ?" },
          choices: [
            { label: "No, that surprised me", reply: "It surprises most people. The good news: it’s one of the few big levers each of us holds three times a day." },
            { label: "I had some idea", reply: "Then you already see it. The next step is what to do with that seeing." },
          ],
        },
      },
      {
        title: { en: "What the pandemic asked us", hi: "महामारी ने हमसे क्या पूछा", pa: "ਮਹਾਂਮਾਰੀ ਨੇ ਸਾਡੇ ਤੋਂ ਕੀ ਪੁੱਛਿਆ" },
        body: [
          "About three in four new infectious diseases in people come from animals. The more we crowd, trade and farm animals, and push into forests, the more chances we give them.",
          "Most antimicrobials sold in the world go to farm animals, which helps drug-resistant infections spread. Whatever the origin of any one outbreak, the pattern is worth listening to.",
        ],
        fact: { value: "75%", label: "of emerging infectious diseases in people are zoonotic, meaning they come from animals", source: "unep2020" },
        sources: ["amr2019"],
      },
      {
        title: { en: "Your body is nature too", hi: "आपका शरीर भी प्रकृति है", pa: "ਤੁਹਾਡਾ ਸਰੀਰ ਵੀ ਕੁਦਰਤ ਹੈ" },
        body: [
          "The WHO’s cancer agency classes processed meat as carcinogenic and red meat as probably carcinogenic, mainly for bowel cancer.",
          "Honest part: plant-based only helps if it’s mostly whole food. India has high diabetes even among vegetarians, often from refined flour, sugar and fried snacks. Dal, sabzi, whole grains, nuts and seeds are what heal.",
        ],
        fact: { value: "56.4%", label: "of India’s total disease burden is linked to unhealthy diets", source: "icmr2024" },
        sources: ["iarc2015"],
      },
      {
        title: { en: "Less, by choice", hi: "कम, अपनी मर्ज़ी से", pa: "ਘੱਟ, ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ" },
        body: [
          "No one plate will save the planet. That isn’t the point. The same restless wanting that empties forests also fills our plates, and we can watch it in ourselves.",
          "Choosing less, freely, isn’t a loss. It’s one of the few places where what’s good for the earth, your body and your mind is the same thing.",
        ],
        ask: {
          q: { en: "Which reason matters most to you?", hi: "आपके लिए सबसे ज़रूरी कारण कौन सा है?", pa: "ਤੁਹਾਡੇ ਲਈ ਸਭ ਤੋਂ ਜ਼ਰੂਰੀ ਕਾਰਨ ਕਿਹੜਾ ਹੈ?" },
          choices: [
            { label: "The planet", reply: "Even a few plant-based days a week add up over a year. Start where it’s easiest." },
            { label: "My health", reply: "Then quality matters as much as what’s left out. PlantPath plans around whole foods and flags what to watch." },
            { label: "My children’s future", reply: "Children learn from how a family eats, more than from what it says." },
          ],
        },
      },
    ],
    closing: { en: "Heal the root, and many symptoms quiet down on their own.", hi: "जड़ ठीक करो, तो कई लक्षण अपने आप शांत हो जाते हैं।", pa: "ਜੜ੍ਹ ਠੀਕ ਕਰੋ, ਤਾਂ ਕਈ ਲੱਛਣ ਆਪਣੇ ਆਪ ਸ਼ਾਂਤ ਹੋ ਜਾਂਦੇ ਹਨ।" },
    next: [
      { href: "/plan", label: "Plan a plant-based week", icon: "plan", hint: "Balanced for protein, iron, calcium and B12." },
      { href: "/make", label: "Make plant milk and curd", icon: "pot", hint: "Cheap, simple swaps for chai and raita." },
      { href: "/recipes", label: "Browse recipes", icon: "recipes", hint: "Familiar Indian dishes, no dairy." },
    ],
  },
  {
    id: "heart",
    icon: "heart",
    title: { en: "Compassion is your nature", hi: "करुणा आपका स्वभाव है", pa: "ਹਮਦਰਦੀ ਤੁਹਾਡਾ ਸੁਭਾਅ ਹੈ" },
    audience: { en: "For people moved by kindness", hi: "दया से प्रेरित लोगों के लिए", pa: "ਦਇਆ ਤੋਂ ਪ੍ਰੇਰਿਤ ਲੋਕਾਂ ਲਈ" },
    tagline: { en: "Love, from a human heart. Not a calculation, a recognition.", hi: "इंसानी दिल से प्रेम। कोई हिसाब नहीं, एक पहचान।", pa: "ਇਨਸਾਨੀ ਦਿਲ ਤੋਂ ਪਿਆਰ। ਕੋਈ ਹਿਸਾਬ ਨਹੀਂ, ਇੱਕ ਪਛਾਣ।" },
    note: "This path is a reflection, not a lecture. It uses science where science has something to say, and leaves the rest to you.",
    steps: [
      {
        title: { en: "Not a deal", hi: "कोई सौदा नहीं", pa: "ਕੋਈ ਸੌਦਾ ਨਹੀਂ" },
        body: [
          "We’re taught to ask: what do I gain, what do I lose? Compassion doesn’t work like that. It isn’t a trade you make for a reward.",
          "It’s simpler. When you don’t cause harm, there is a quiet ease inside. That ease is the whole reward.",
        ],
        insight: { en: "Compassion isn’t something you add. It’s what remains when nothing is in the way.", hi: "करुणा कुछ जोड़ी नहीं जाती। जब बीच में कुछ न हो, तो वही बचती है।", pa: "ਹਮਦਰਦੀ ਕੁਝ ਜੋੜੀ ਨਹੀਂ ਜਾਂਦੀ। ਜਦੋਂ ਵਿਚਕਾਰ ਕੁਝ ਨਾ ਹੋਵੇ, ਤਾਂ ਉਹੀ ਬਚਦੀ ਹੈ।" },
        ask: {
          q: { en: "When you see an animal in pain, what happens in you?", hi: "जब आप किसी जानवर को दर्द में देखते हैं, तो आपके भीतर क्या होता है?", pa: "ਜਦੋਂ ਤੁਸੀਂ ਕਿਸੇ ਜਾਨਵਰ ਨੂੰ ਦਰਦ ਵਿੱਚ ਵੇਖਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੇ ਅੰਦਰ ਕੀ ਹੁੰਦਾ ਹੈ?" },
          choices: [
            { label: "Something hurts", reply: "That ache is not weakness. It’s you, recognising life in another." },
            { label: "I look away", reply: "Most of us do. Looking away is how we protect ourselves. This path asks what it costs us." },
            { label: "Not much", reply: "Honest. Notice it without judging. Feeling can be dulled by habit, and it can also return." },
          ],
        },
      },
      {
        title: { en: "Harm that turns inward", hi: "जो चोट भीतर लौटती है", pa: "ਜੋ ਸੱਟ ਅੰਦਰ ਮੁੜਦੀ ਹੈ" },
        body: [
          "To eat what we could never kill ourselves, we have to stop feeling a little. We learn not to connect the meat with the animal, the milk with the calf.",
          "That dulling doesn’t stay on the plate. Studies of slaughterhouse workers point to higher psychological distress, though the research is still limited. Something similar, smaller, may happen in all of us.",
        ],
        insight: { en: "Every time we look away, we become a little smaller.", hi: "हर बार जब हम नज़र फेरते हैं, हम थोड़े छोटे हो जाते हैं।", pa: "ਹਰ ਵਾਰ ਜਦੋਂ ਅਸੀਂ ਨਜ਼ਰ ਫੇਰਦੇ ਹਾਂ, ਅਸੀਂ ਥੋੜ੍ਹੇ ਛੋਟੇ ਹੋ ਜਾਂਦੇ ਹਾਂ।" },
        sources: ["slade2023"],
      },
      {
        title: { en: "Animals feel", hi: "जानवर महसूस करते हैं", pa: "ਜਾਨਵਰ ਮਹਿਸੂਸ ਕਰਦੇ ਹਨ" },
        body: [
          "In 2024, scientists and philosophers signed the New York Declaration on Animal Consciousness: there is strong scientific support for conscious experience in mammals and birds, and a realistic possibility in all vertebrates and many invertebrates.",
          "India’s Constitution already asks every citizen to have “compassion for living creatures”, in Article 51A(g). The heart knew first; science is catching up.",
        ],
        sources: ["nyd2024", "coi51a"],
      },
      {
        title: { en: "The question about milk", hi: "दूध का सवाल", pa: "ਦੁੱਧ ਦਾ ਸਵਾਲ" },
        body: [
          "Many of us who would never eat meat drink milk every day, with love and even reverence for the cow. So it’s worth asking gently: where do cows and buffaloes go when the milk stops?",
          "The milk chain on this page shows it step by step. This isn’t about blaming farmers, who work hard in a tough system. It’s about what our daily demand quietly pays for.",
        ],
        fact: { value: "50 lakh", label: "stray cattle were counted in India in 2019", source: "stray2022" },
        sources: ["apeda"],
        ask: {
          q: { en: "Had you thought about this part before?", hi: "क्या आपने पहले इस हिस्से के बारे में सोचा था?", pa: "ਕੀ ਤੁਸੀਂ ਪਹਿਲਾਂ ਇਸ ਹਿੱਸੇ ਬਾਰੇ ਸੋਚਿਆ ਸੀ?" },
          choices: [
            { label: "No, never", reply: "Most families haven’t. It isn’t hidden on purpose; it’s just out of sight. Now it isn’t." },
            { label: "A little", reply: "Then you may already feel the pull to try plant milk in your chai. It’s the gentlest first step." },
            { label: "Yes, it’s why I’m here", reply: "Then PlantPath’s ‘Make it yourself’ guides and plant milk list will help you act on it." },
          ],
        },
      },
      {
        title: { en: "Children already know", hi: "बच्चे पहले से जानते हैं", pa: "ਬੱਚੇ ਪਹਿਲਾਂ ਤੋਂ ਜਾਣਦੇ ਹਨ" },
        body: [
          "Watch a small child with a puppy or a calf. Nobody teaches them to love animals. What we teach them, slowly, is which animals not to think about.",
          "You don’t need to lecture children. Cook plant-based food they love, let them meet animals, answer their questions truthfully. They’ll do the rest.",
        ],
        ask: {
          q: { en: "Where could you begin practising this care?", hi: "आप इस देखभाल का अभ्यास कहाँ से शुरू कर सकते हैं?", pa: "ਤੁਸੀਂ ਇਸ ਦੇਖਭਾਲ ਦਾ ਅਭਿਆਸ ਕਿੱਥੋਂ ਸ਼ੁਰੂ ਕਰ ਸਕਦੇ ਹੋ?" },
          choices: [
            { label: "In my chai", reply: "A small swap you repeat every day. Soy milk is the easiest place to start." },
            { label: "In my own meals", reply: "Quiet and steady. Pick one meal a day to make fully plant-based." },
            { label: "Cooking for my family", reply: "Choose a dish they already love and make a plant-based version. Food first, conversation later." },
          ],
        },
      },
    ],
    closing: { en: "You don’t have to become compassionate. You only have to stop looking away.", hi: "आपको करुणावान बनना नहीं है। बस नज़र फेरना बंद करना है।", pa: "ਤੁਹਾਨੂੰ ਹਮਦਰਦ ਬਣਨਾ ਨਹੀਂ ਹੈ। ਬੱਸ ਨਜ਼ਰ ਫੇਰਨਾ ਬੰਦ ਕਰਨਾ ਹੈ।" },
    next: [
      { href: "/make", label: "Make plant milk for chai", icon: "pot", hint: "A daily swap that adds up." },
      { href: "/recipes", label: "Cook something to share", icon: "recipes", hint: "Plant-based versions of family favourites." },
      { href: "/myths", label: "Answer questions kindly", icon: "chat", hint: "Calm replies for the dinner table." },
    ],
  },
  {
    id: "one",
    icon: "sprout",
    title: { en: "Who is eating?", hi: "खा कौन रहा है?", pa: "ਖਾ ਕੌਣ ਰਿਹਾ ਹੈ?" },
    audience: { en: "A reflection, not science", hi: "एक चिंतन, विज्ञान नहीं", pa: "ਇੱਕ ਚਿੰਤਨ, ਵਿਗਿਆਨ ਨਹੀਂ" },
    tagline: { en: "Non-duality. Know yourself, and the plate follows.", hi: "अद्वैत। स्वयं को जानो, थाली अपने आप बदलेगी।", pa: "ਅਦਵੈਤ। ਆਪਣੇ ਆਪ ਨੂੰ ਜਾਣੋ, ਥਾਲੀ ਆਪਣੇ ਆਪ ਬਦਲੇਗੀ।" },
    note: "This is a philosophical reflection rooted in Vedanta and other Indian traditions. It isn’t a scientific claim, and traditions themselves reach different conclusions about food.",
    steps: [
      {
        title: { en: "Who am I?", hi: "मैं कौन हूँ?", pa: "ਮੈਂ ਕੌਣ ਹਾਂ?" },
        body: [
          "Before asking what to eat, ask who is eating. The body? The habits it was given? The cravings that come and go? The one who notices all of these?",
          "You don’t need an answer today. Just notice that most of what we call ‘my choice’ was handed to us: by family, by culture, by the market.",
        ],
        ask: {
          q: { en: "Who usually decides what you eat?", hi: "आमतौर पर कौन तय करता है कि आप क्या खाएँ?", pa: "ਆਮ ਤੌਰ ’ਤੇ ਕੌਣ ਤੈਅ ਕਰਦਾ ਹੈ ਕਿ ਤੁਸੀਂ ਕੀ ਖਾਓ?" },
          choices: [
            { label: "Habit", reply: "Habit is the past deciding for the present. Seeing that is already the start of freedom." },
            { label: "Craving", reply: "Cravings feel like ‘me’, but they come and go. The one who sees them come and go is closer to you." },
            { label: "I do, consciously", reply: "Then this path is a chance to check that the choosing is really yours." },
          ],
        },
      },
      {
        title: { en: "What is food, really?", hi: "भोजन असल में क्या है?", pa: "ਭੋਜਨ ਅਸਲ ਵਿੱਚ ਕੀ ਹੈ?" },
        body: [
          "Food is whatever we take in to sustain ourselves. In that sense we eat all day: through the mouth, the eyes, the phone, the shopping cart.",
          "Much of that consuming isn’t hunger. It’s an inner sense of lack, looking for something to fill it. The stomach gets full. That other emptiness never does, however much it takes.",
        ],
        insight: { en: "The stomach’s hunger ends. The hunger of a restless self never does.", hi: "पेट की भूख मिट जाती है। बेचैन मन की भूख कभी नहीं मिटती।", pa: "ਪੇਟ ਦੀ ਭੁੱਖ ਮਿਟ ਜਾਂਦੀ ਹੈ। ਬੇਚੈਨ ਮਨ ਦੀ ਭੁੱਖ ਕਦੇ ਨਹੀਂ ਮਿਟਦੀ।" },
      },
      {
        title: { en: "Seeing yourself in all", hi: "सब में स्वयं को देखना", pa: "ਸਭ ਵਿੱਚ ਆਪਣੇ ਆਪ ਨੂੰ ਵੇਖਣਾ" },
        body: [
          "The Upanishads point to one seeing: the same life in every being. A wave isn’t separate from the ocean.",
          "If another creature’s fear and comfort are, in some deep sense, not other than mine, then harming it is a way of turning against life itself.",
        ],
        quote: { text: "One who sees all beings in the self, and the self in all beings, no longer turns away from anyone.", cite: "Isha Upanishad, verse 6 (paraphrased translation)" },
      },
      {
        title: { en: "Habit isn’t understanding", hi: "आदत समझ नहीं है", pa: "ਆਦਤ ਸਮਝ ਨਹੀਂ ਹੈ" },
        body: [
          "Many of us are vegetarian because we were born into it. That’s a gift, but it’s still a habit. Habits break under pressure; understanding doesn’t.",
          "Seen from here, diet isn’t the goal. It’s a consequence. When you see clearly who you are and what you’re consuming, the plate changes by itself, with no force and no guilt.",
          "Honest note: people within the same traditions eat very differently, and dairy is revered in much of India. Non-duality doesn’t hand down a menu. It hands you a question.",
        ],
        insight: { en: "Diet is not the root. Clarity is. The plate follows.", hi: "आहार जड़ नहीं है। स्पष्टता जड़ है। थाली उसके पीछे चलती है।", pa: "ਆਹਾਰ ਜੜ੍ਹ ਨਹੀਂ ਹੈ। ਸਪਸ਼ਟਤਾ ਜੜ੍ਹ ਹੈ। ਥਾਲੀ ਉਸਦੇ ਪਿੱਛੇ ਚੱਲਦੀ ਹੈ।" },
        ask: {
          q: { en: "What does that question stir in you?", hi: "यह सवाल आपके भीतर क्या जगाता है?", pa: "ਇਹ ਸਵਾਲ ਤੁਹਾਡੇ ਅੰਦਰ ਕੀ ਜਗਾਉਂਦਾ ਹੈ?" },
          choices: [
            { label: "A wish to cause less harm", reply: "That wish is ahimsa, alive. Let it act, one meal at a time." },
            { label: "Curiosity about myself", reply: "Good. Self-inquiry is the root. Food is just the place it shows first." },
            { label: "Mostly questions", reply: "Questions held patiently go further than quick answers." },
          ],
        },
      },
      {
        title: { en: "A practice: the honest plate", hi: "एक अभ्यास: ईमानदार थाली", pa: "ਇੱਕ ਅਭਿਆਸ: ਇਮਾਨਦਾਰ ਥਾਲੀ" },
        body: [
          "Before one meal today, pause for three breaths. Look at each item and trace it back: the soil, the rain, the hands that grew and cooked it.",
          "Notice, without judging, how it feels to trace a grain back to a field, and how it feels to trace milk or meat back to an animal. Then eat, and let the noticing do its work.",
        ],
        ask: {
          q: { en: "Will you try it once?", hi: "क्या आप इसे एक बार आज़माएँगे?", pa: "ਕੀ ਤੁਸੀਂ ਇਸਨੂੰ ਇੱਕ ਵਾਰ ਅਜ਼ਮਾਓਗੇ?" },
          choices: [
            { label: "Yes, at my next meal", reply: "There’s nothing to get right. Just look." },
            { label: "Maybe later", reply: "The question is patient. It will wait for you." },
          ],
        },
      },
    ],
    closing: { en: "Know who is eating, and you will know what to eat.", hi: "जानो कि खा कौन रहा है, तो जान जाओगे कि क्या खाना है।", pa: "ਜਾਣੋ ਕਿ ਖਾ ਕੌਣ ਰਿਹਾ ਹੈ, ਤਾਂ ਜਾਣ ਜਾਓਗੇ ਕਿ ਕੀ ਖਾਣਾ ਹੈ।" },
    next: [
      { href: "/cook", label: "Cook a simple plant meal", icon: "pot", hint: "Use what’s already in your kitchen." },
      { href: "/recipes", label: "Find a simple dish", icon: "recipes", hint: "Fresh, everyday plant-based cooking." },
      { href: "/plan", label: "Try a mindful week", icon: "plan", hint: "Seven planned days to practise with." },
    ],
  },
];

/** "Find your first food swap": pick something you consume often, get one simple step. */
export const SWAPS: { id: string; label: Text; title: string; hint: string; href: string }[] = [
  { id: "chai", label: { en: "Chai / tea with milk", hi: "दूध वाली चाय", pa: "ਦੁੱਧ ਵਾਲੀ ਚਾਹ" }, title: "Try one cup with soy, oat or peanut milk.", hint: "Start with one cup a day. Keep the rest of your chai routine the same. Soy milk splits least.", href: "/make" },
  { id: "paneer", label: { en: "Paneer", hi: "पनीर", pa: "ਪਨੀਰ" }, title: "Swap paneer for firm tofu in one dish.", hint: "Press it, cube it, and cook it the way you cook paneer: bhurji, tikka, palak.", href: "/recipes" },
  { id: "curd", label: { en: "Curd / dahi", hi: "दही", pa: "ਦਹੀਂ" }, title: "Set soya or peanut curd at home.", hint: "A spoon of plant curd or a vegan starter sets it overnight, just like dahi.", href: "/make" },
  { id: "ghee", label: { en: "Ghee", hi: "घी", pa: "ਘਿਓ" }, title: "Temper with cold-pressed oil.", hint: "Mustard, groundnut or sesame oil carry plenty of flavour in a tadka.", href: "/recipes" },
  { id: "sweets", label: { en: "Milk-based sweets", hi: "दूध से बनी मिठाई", pa: "ਦੁੱਧ ਤੋਂ ਬਣੀ ਮਿਠਾਈ" }, title: "Reach for jaggery and nut sweets.", hint: "Chikki, dates, besan laddoo made with oil, or kheer with plant milk.", href: "/recipes" },
];

/** The three promises under the hero. */
export const PROMISES: { icon: string; title: Text; hint: Text }[] = [
  { icon: "leaf", title: { en: "Familiar food", hi: "जाना-पहचाना खाना", pa: "ਜਾਣਿਆ-ਪਛਾਣਿਆ ਖਾਣਾ" }, hint: { en: "Build on what you already enjoy", hi: "जो पसंद है, उसी से शुरू करें", pa: "ਜੋ ਪਸੰਦ ਹੈ, ਉਸੇ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ" } },
  { icon: "heart", title: { en: "Real impact", hi: "असली असर", pa: "ਅਸਲੀ ਅਸਰ" }, hint: { en: "For animals, the planet and your health", hi: "जानवरों, धरती और आपकी सेहत के लिए", pa: "ਜਾਨਵਰਾਂ, ਧਰਤੀ ਅਤੇ ਤੁਹਾਡੀ ਸਿਹਤ ਲਈ" } },
  { icon: "sprout", title: { en: "At your pace", hi: "अपनी रफ़्तार से", pa: "ਆਪਣੀ ਰਫ਼ਤਾਰ ਨਾਲ" }, hint: { en: "Small, steady changes add up", hi: "छोटे, लगातार बदलाव जुड़ते जाते हैं", pa: "ਛੋਟੇ, ਲਗਾਤਾਰ ਬਦਲਾਅ ਜੁੜਦੇ ਜਾਂਦੇ ਹਨ" } },
];

/** "Worth a shot": what a 7-day experiment costs and what it may give. */
export const TRIAL = {
  costs: [
    "Nothing you can’t take back. If it doesn’t suit you, you simply return.",
    "A few new recipes, and a little attention to B12 and protein.",
  ],
  gains: [
    "Meals that feel lighter, and the dal and sabzi you already love, done new ways.",
    "A plate that matches what you feel about animals.",
    "Your week planned and your nutrients tracked, so you can see it working.",
  ],
};

/** First steps for the commitment card. Pick one; none is a test. */
export const FIRST_STEPS: { id: string; text: Text; href: string }[] = [
  { id: "chai", text: { en: "Plant milk in my chai, every day this week", hi: "इस हफ़्ते रोज़ चाय में पौधा-आधारित दूध", pa: "ਇਸ ਹਫ਼ਤੇ ਹਰ ਰੋਜ਼ ਚਾਹ ਵਿੱਚ ਪੌਦਾ-ਅਧਾਰਿਤ ਦੁੱਧ" }, href: "/make" },
  { id: "meal", text: { en: "One fully plant-based meal a day for 7 days", hi: "7 दिन तक रोज़ एक पूरा पौधा-आधारित भोजन", pa: "7 ਦਿਨ ਤੱਕ ਹਰ ਰੋਜ਼ ਇੱਕ ਪੂਰਾ ਪੌਦਾ-ਅਧਾਰਿਤ ਭੋਜਨ" }, href: "/plan" },
  { id: "week", text: { en: "A full plant-based week, planned for me", hi: "मेरे लिए तैयार एक पूरा पौधा-आधारित हफ़्ता", pa: "ਮੇਰੇ ਲਈ ਤਿਆਰ ਇੱਕ ਪੂਰਾ ਪੌਦਾ-ਅਧਾਰਿਤ ਹਫ਼ਤਾ" }, href: "/plan" },
  { id: "paneer", text: { en: "Tofu instead of paneer in a dish I already cook", hi: "जो डिश मैं बनाता हूँ, उसमें पनीर की जगह टोफू", pa: "ਜੋ ਡਿਸ਼ ਮੈਂ ਬਣਾਉਂਦਾ ਹਾਂ, ਉਸ ਵਿੱਚ ਪਨੀਰ ਦੀ ਥਾਂ ਟੋਫੂ" }, href: "/recipes" },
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

/**
 * Peter Singer and animal liberation: one section of the article, in our own words.
 * Balanced on purpose: his argument, then where other thinkers push back.
 */
export const SINGER = {
  eyebrow: { en: "A philosopher’s argument", hi: "एक दार्शनिक का तर्क", pa: "ਇੱਕ ਦਾਰਸ਼ਨਿਕ ਦੀ ਦਲੀਲ" } as Text,
  title: { en: "Peter Singer and Animal Liberation", hi: "पीटर सिंगर और पशु मुक्ति", pa: "ਪੀਟਰ ਸਿੰਗਰ ਅਤੇ ਪਸ਼ੂ ਮੁਕਤੀ" } as Text,
  lead: "Peter Singer is an Australian philosopher, born in 1946, who has taught for decades at Princeton University. In 1975 he published Animal Liberation, a book many people see as the starting point of the modern animal movement. He revised it in 2023 as Animal Liberation Now. Its case does not rest on love for animals. It rests on a simple question about fairness.",
  origin: "It began over lunch. In 1970, as a graduate student at Oxford, Singer asked a fellow student why he had skipped the meat. The answer, and the reading that followed, changed his diet and his work.",
  quote: { text: "The question is not, Can they reason? nor, Can they talk? but, Can they suffer?", cite: "Jeremy Bentham, 1789. Singer builds his argument on this line." },
  ideas: [
    {
      icon: "heart",
      title: { en: "Sentience draws the line", hi: "संवेदना ही रेखा है", pa: "ਸੰਵੇਦਨਾ ਹੀ ਰੇਖਾ ਹੈ" } as Text,
      text: "What matters morally is whether a being can feel pain and pleasure. A stone has no interests. A hen, a pig or a buffalo calf does: it has an interest in not suffering.",
    },
    {
      icon: "scale",
      title: { en: "Equal consideration of interests", hi: "हितों पर बराबर विचार", pa: "ਹਿਤਾਂ ਉੱਤੇ ਬਰਾਬਰ ਵਿਚਾਰ" } as Text,
      text: "Similar suffering should count the same, whoever feels it. This is not equal treatment: a pig has no use for a vote. It means a pig’s pain is not worth less just because it is a pig’s.",
    },
    {
      icon: "alert",
      title: { en: "Speciesism", hi: "प्रजातिवाद", pa: "ਪ੍ਰਜਾਤੀਵਾਦ" } as Text,
      text: "Singer popularised this word (first used by the psychologist Richard Ryder in 1970) for giving less weight to a being’s interests only because of its species. He compares it to racism and sexism: a line drawn by group, not by what someone can feel.",
    },
    {
      icon: "target",
      title: { en: "A utilitarian basis", hi: "उपयोगितावादी आधार", pa: "ਉਪਯੋਗਤਾਵਾਦੀ ਆਧਾਰ" } as Text,
      text: "Singer is a utilitarian: he asks which choice leads to less suffering and more well-being overall. He does not need the idea of “animal rights” to make his case, though he uses the word loosely.",
    },
    {
      icon: "flame",
      title: { en: "Factory farms and laboratories", hi: "फैक्ट्री फार्म और प्रयोगशालाएँ", pa: "ਫੈਕਟਰੀ ਫਾਰਮ ਅਤੇ ਪ੍ਰਯੋਗਸ਼ਾਲਾਵਾਂ" } as Text,
      text: "The book’s two long case studies are animal experiments and intensive farming. His point: most of this suffering exists for convenience, habit and price, not need. For most readers, he concludes, the practical answer is to stop buying its products.",
    },
    {
      icon: "globe",
      title: { en: "From ideas to action", hi: "विचार से कर्म तक", pa: "ਵਿਚਾਰ ਤੋਂ ਕਰਮ ਤੱਕ" } as Text,
      text: "The same logic runs through his later work: Practical Ethics (1979), The Life You Can Save (2009) on giving to fight extreme poverty, and The Most Good You Can Do (2015). He is often named as an inspiration of effective altruism, which asks how to do the most good with the time and money we have.",
    },
  ],
  timeline: [
    { year: "1970", text: "An Oxford lunch makes him rethink meat." },
    { year: "1975", text: "Animal Liberation is published." },
    { year: "1979", text: "Practical Ethics widens the argument." },
    { year: "2009", text: "The Life You Can Save, on global poverty." },
    { year: "2023", text: "Animal Liberation Now, fully revised." },
  ],
  test: {
    q: { en: "If a dog were kept the way most broiler chickens are, would that be acceptable?", hi: "अगर किसी कुत्ते को वैसे रखा जाए जैसे ज़्यादातर ब्रॉयलर मुर्गियों को रखा जाता है, तो क्या यह ठीक होगा?", pa: "ਜੇ ਕਿਸੇ ਕੁੱਤੇ ਨੂੰ ਉਵੇਂ ਰੱਖਿਆ ਜਾਵੇ ਜਿਵੇਂ ਜ਼ਿਆਦਾਤਰ ਬ੍ਰਾਇਲਰ ਮੁਰਗੀਆਂ ਨੂੰ, ਤਾਂ ਕੀ ਇਹ ਠੀਕ ਹੋਵੇਗਾ?" } as Text,
    choices: [
      { label: "No, that would be cruel", reply: "Then Singer’s question follows: what makes it acceptable for the chicken? If both can suffer, the species alone is not a reason." },
      { label: "Yes, if it’s legal and normal", reply: "That’s honest. Notice the rule you used is custom, not suffering. Singer asks whether custom is ever enough on its own." },
      { label: "Dogs are different", reply: "In some ways they are, and Singer agrees differences can matter. His question is narrower: do they change how much the pain itself counts?" },
      { label: "I’m not sure", reply: "That’s a good place to think from. You don’t have to settle it today. Just notice where your line is, and why it is there." },
    ],
  },
  pushback: [
    { who: "Rights theorists", text: "Tom Regan and others say each animal has value of its own that must not be traded away, even for a greater total good. They reach a stricter conclusion than Singer, by a different road." },
    { who: "Abolitionists", text: "Some vegan thinkers, such as Gary Francione, say supporting bigger cages and gentler slaughter makes people comfortable with using animals at all." },
    { who: "Critics of utilitarianism", text: "Philosophers like Martha Nussbaum, and conservatives like Roger Scruton, reject weighing pains and pleasures as the core of ethics, for quite different reasons." },
    { who: "Disability advocates", text: "Some of Singer’s views in Practical Ethics, on severely disabled newborns, are strongly contested and have drawn protests. You can accept his case for animals without accepting these." },
  ],
  india: "Singer reaches his conclusion through argument. Indian traditions of ahimsa, in Jain, Buddhist and Hindu thought, reached a similar place centuries earlier through non-harm and compassion. Both roads ask the same thing of the plate.",
  sources: ["wikiAL", "princeton2023", "sepAnimals", "bentham1789", "tlycs"] as SourceId[],
};
