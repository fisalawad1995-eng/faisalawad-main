// --- NOODLE RECIPES / STYLES ---
export interface NoodleRecipe {
  name: string;
  emoji: string;
  subtitle: string;
  description: string;
  noodleColor: string;
  noodleRoughness: number;
  noodleMetalness: number;
  brothColor: string;
  brothOpacity: number;
  bowlColor: string;
  bowlRimColor: string;
  bgGlow: string;
}

export const NOODLE_RECIPES = {
  tokyoRamen: {
    name: "Tokyo Shoyu Ramen",
    emoji: "🍜",
    subtitle: "Soy & Dashi Broth",
    description: "Classic springy golden wavy egg noodles in a rich amber soy broth with braised chashu and soft egg.",
    noodleColor: "#f6c358",
    noodleRoughness: 0.28,
    noodleMetalness: 0.08,
    brothColor: "#58260d",
    brothOpacity: 0.94,
    bowlColor: "#18181b",
    bowlRimColor: "#ef4444",
    bgGlow: "rgba(245, 158, 11, 0.16)"
  },
  tonkotsuUdon: {
    name: "Creamy Tonkotsu Udon",
    emoji: "🍲",
    subtitle: "Silky Pork Bone Broth",
    description: "Thick, chewy white noodles submerged in a rich milky white pork marrow broth with chashu.",
    noodleColor: "#fef3c7",
    noodleRoughness: 0.22,
    noodleMetalness: 0.04,
    brothColor: "#e8dcce",
    brothOpacity: 0.96,
    bowlColor: "#27272a",
    bowlRimColor: "#06b6d4",
    bgGlow: "rgba(254, 243, 199, 0.16)"
  },
  spicyDanDan: {
    name: "Spicy Chili Dan Dan",
    emoji: "🌶️",
    subtitle: "Fiery Szechuan Chili Oil",
    description: "Springy noodles glistening in a fiery red chili oil broth with toasted sesame and scallions.",
    noodleColor: "#fba338",
    noodleRoughness: 0.18,
    noodleMetalness: 0.12,
    brothColor: "#881337",
    brothOpacity: 0.95,
    bowlColor: "#1c1917",
    bowlRimColor: "#f97316",
    bgGlow: "rgba(225, 29, 72, 0.18)"
  },
  pastaMarinara: {
    name: "Italian Spaghetti",
    emoji: "🍝",
    subtitle: "San Marzano Pomodoro",
    description: "Silky tangled strands of al dente spaghetti coated in a rich, glossy tomato reduction.",
    noodleColor: "#fcd34d",
    noodleRoughness: 0.30,
    noodleMetalness: 0.06,
    brothColor: "#991b1b",
    brothOpacity: 0.92,
    bowlColor: "#f8fafc",
    bowlRimColor: "#16a34a",
    bgGlow: "rgba(220, 38, 38, 0.14)"
  }
} satisfies Record<string, NoodleRecipe>;

export type RecipeKey = keyof typeof NOODLE_RECIPES;

export const RECIPE_KEYS = Object.keys(NOODLE_RECIPES) as RecipeKey[];

export interface EdibleNoodlesConfig {
  recipe: RecipeKey;
  liftAmount: number; // 0.0 (rest on rim) to 1.0 (high lift)
  noodleThickness: number;
  jiggleSpeed: number;
  steamIntensity: number;
  autoRotate: boolean;
  showChopsticks: boolean;
  showEgg: boolean;
  showChashu: boolean;
  showNori: boolean;
  showNaruto: boolean;
  showScallions: boolean;
}
