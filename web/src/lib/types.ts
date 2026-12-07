export type NutrientCode = "energy" | "protein" | "carbs" | "fat" | "fibre" | "iron" | "calcium" | "zinc" | "b12" | "vitd" | "ala";
export type Nutrients = Partial<Record<NutrientCode, number>>;
export type Slot = "breakfast" | "lunch" | "snack" | "dinner";
export type Target = { value: number; unit: string; source: string };
export type Targets = Record<NutrientCode, Target>;
export type DishArt = "dal" | "curry" | "green" | "rice" | "flat" | "porridge" | "bowl" | "balls" | "stew";

export interface RecipeCard {
  id: string; title: string; art: DishArt; hue: string; cuisine: string; slots: Slot[]; tags: string[];
  minutes: number; difficulty: string; perServing: Nutrients; costPerServing: number; allergens: string[];
  allergyConflicts: string[]; incomplete: NutrientCode[]; confidence: "high" | "medium" | "low";
  saved: boolean; rating: number | null; userCreated: boolean;
}

export interface IngredientRow {
  id: string; name: string; amount: number; unit: string; optional: boolean; substitutedFrom: string | null;
  allergens: string[]; category: string; subs: string[]; cost: number | null; missing: NutrientCode[]; pantry?: string | null;
}

export interface RecipeDetail extends Omit<RecipeCard, "minutes"> {
  servings: number; baseServings: number; prepMin: number; cookMin: number; equipment: string[];
  ingredients: IngredientRow[]; steps: { text: string; timerMin?: number }[]; source: string;
  sources: string[]; cost: number; costPerServing: number; priceDate: string; cooked: number;
  subsApplied: Record<string, string>;
}

export interface Meal {
  id: number; date: string; slot: Slot; recipeId: string | null; servings: number;
  status: "planned" | "eaten" | "partial" | "skipped" | "other"; portion: number; swapReason: string | null;
  /** Suggested servings for you, sized to your protein and energy estimates. */
  planPortion: number;
  recipe: RecipeCard | null;
}

export interface Profile {
  name: string; diet: string; pace: string; goals: string[]; ageRange: string; refGroup: "woman" | "man";
  heightCm?: number | null; weightKg?: number | null; activity: string; mealsPerDay: 3 | 4; cookTime: string;
  weeklyBudget: number; household: number; cuisines: string[]; dislikes: string[]; allergies: string[];
  iodizedSalt: string; consentAt?: string; consentVersion?: string;
}

export interface Me { account: { email: string; name: string | null; picture: string | null } | null; profile: Profile | null; settings: { notifications?: boolean; weightTracking?: boolean; city?: string; remindersTime?: string; weeklyRecap?: boolean; tz?: string }; planStart: string | null; planAcceptedAt: string | null; plan: "free" | "pro"; privacy?: { version: string; acceptedVersion: string | null; contact: string | null } }

export interface Product {
  id: string; brand: string; name: string; category: string; packSize: number | null; packUnit: string; price: number;
  mrp: number | null; servingSize: number | null; per100: Nutrients; claims: string[]; ingredients: string; allergens: string;
  veganLabelChecked: boolean; storage: string | null; checkedAt: string; retailer: string; url: string; imageUrl: string | null; affiliate: boolean;
  where: { name: string; url?: string; affiliate?: boolean }[]; sponsored?: boolean;
  notes: { author: string; text: string }[]; hue: string; proteinPerServing: number | null; proteinPer100Rs: number | null;
  saved: boolean; supplementNote?: string; recipes?: { id: string; title: string; art: DishArt; hue: string }[];
  allergyConflicts?: string[];
  delivery: Delivery; guides?: { id: string; title: string }[];
  /** Where label-read values came from: nutrient -> "page-text" | "pack-label-image". Seller-stated values are not listed. */
  per100Source?: Record<string, string>; labelReadAt?: string;
}

/** How a product's primary listing reaches a city. `fit` is null until a city is chosen. */
export interface Delivery {
  scope: "pan-india" | "cities" | "check"; cities: string[]; note: string; source: string | null;
  fit: "ships" | "local" | "elsewhere" | "check" | null; label: string;
}

export interface City { name: string; state: string; region: string; lat: number; lon: number }

export interface StapleCard {
  id: string; title: string; tagline: string; group: string; category: string; hue: string; yields: string;
  activeMin: number; waitNote: string; difficulty: string; allergens: string[];
}
export interface Staple extends StapleCard {
  ingredients: { name: string; amount: string; note?: string }[]; equipment: string[]; steps: string[]; safety: string[];
  storage: string; tips: string[]; troubleshooting: { problem: string; fix: string }[];
  buy: { label: string; products: Product[] }[]; recipes: { id: string; title: string; art: DishArt; hue: string }[];
  relatedGuides: StapleCard[]; sources: { title: string; url: string }[]; city: string | null;
}

export interface Ingredient { id: string; name: string; category: string; unit: string; allergens: string[] }

export type Edu = { code: string; label: string; priority?: boolean; tracked: boolean; why: string; foods: string[]; app: string; caution: string };
export type NutrientInfo = { education: Edu[]; references: { title: string; url: string }[]; safetyNote: string };

export interface Billing {
  plan: "free" | "pro"; complimentary: boolean; proUntil: string | null; subscriptionStatus: string | null;
  cancelAtPeriodEnd: boolean; trial: { days: number; available: boolean; active: boolean; until: string | null };
  limits: { historyDays: number; ownRecipes: number | null };
  checkoutEnabled: boolean; keyId: string | null; signedIn: boolean;
  offers: { interval: "monthly" | "yearly"; amount: number; currency: string }[];
  features: { key: string; label: string; free: string; pro: string }[];
}

export interface PrivacyNotice {
  version: string; contact: string | null; minAge: number;
  collect: { what: string; detail: string }[]; why: string[]; notDoing: string[];
  processors: { name: string; role: string }[]; keep: string; rights: string[]; health: string; children: string;
}

export interface CookNow {
  slot: Slot; slotLabel: string; yourPlan: Meal | null;
  have: { id: string; name: string; fromPantry: boolean }[];
  suggestions: { recipe: RecipeCard; slotMatch: boolean; coverage: number; haveCount: number; needCount: number;
    missing: { id: string; name: string }[]; canCookNow: boolean }[];
  staplesAssumed: string;
}
