/**
 * SAMPANN MENU — single source of truth.
 *
 * Transcribed from "Sampann_Menu_v26" (Chaul · Alibag). Dish names,
 * descriptions and prices are kept as printed; only capitalisation changes
 * (the printed menu is all caps). All prices are in ₹; 5% GST applies.
 *
 * This file seeds the database (prisma/seed.ts). The website reads menu data
 * from the database only — never import this file into UI components.
 *
 * Entries the restaurant should confirm are listed in MENU_REVIEW_NOTES below.
 */

/** "APS" on the printed menu — price depends on the size of the catch. */
export const AS_PER_SIZE = "As per size";

import type { AllergenCode } from "../content/allergens";

export type PriceOptionSource = { label: string; price?: number; priceNote?: string };

export type DishSource = {
  name: string;
  description?: string;
  price?: number;
  priceNote?: string;
  options?: PriceOptionSource[];
  /** Key into media.generated.json — only when the photo verifiably shows this dish. */
  image?: string;
  tags?: string[];
  /** Allergen codes printed beside the dish on the menu (see ALLERGEN_GUIDE). */
  allergens?: AllergenCode[];
  featured?: boolean;
};

export type CategorySource = {
  slug: string;
  name: string;
  description?: string;
  /** Illustrative category photo (may show a related dish from the same kitchen). */
  image?: string;
  dishes: DishSource[];
};

const vegChicken = (veg: number, chicken: number): PriceOptionSource[] => [
  { label: "Veg", price: veg },
  { label: "Chicken", price: chicken },
];
const halfFull = (half: number, full: number): PriceOptionSource[] => [
  { label: "Half", price: half },
  { label: "Full", price: full },
];
const catch3 = (prawns: number, pomfret: number, surmai: number): PriceOptionSource[] => [
  { label: "Prawns", price: prawns },
  { label: "Pomfret", price: pomfret },
  { label: "Surmai", price: surmai },
];

const VEG = ["veg"];
const NON_VEG = ["non-veg"];
const VEG_NON_VEG = ["veg", "non-veg"];
const SEAFOOD_NON_VEG = ["seafood", "non-veg"];

export const MENU: CategorySource[] = [
  /* ── Flavours of Alibag ── */
  {
    slug: "coastal-appetizers",
    name: "Coastal Appetizers",
    description: "Seafood Starters",
    image: "pomfret-green-masala",
    dishes: [
      { name: "Bharlele Chimbori", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["C"], description: "Crab stuffed with spicy Konkani masala" },
      { name: "Bharlele Pomfret", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["F"], description: "Pomfret stuffed with green masala, tawa-fried" },
      { name: "Pomfret Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["F", "D"], description: "Pomfret in Konkani masala, tawa-fried" },
      { name: "Surmai Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["F", "D"], description: "Kingfish in Konkani masala, tawa-fried" },
      { name: "Jhinga Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["C"], description: "Prawns in Konkani masala, tawa-fried" },
      { name: "Bombil Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["F", "D"], description: "Bombay duck, rava-coated & tawa-fried" },
      { name: "Bangda Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["F"], description: "Mackerel in Konkani masala, tawa-fried" },
      { name: "Seafood Platter", price: 1850, tags: SEAFOOD_NON_VEG, allergens: ["Mo", "F", "C"], description: "1 pomfret, 1 surmai, 2 bombils, 4 prawns, 6 mandelis, 1 bangda, 1 bharlele chimbori" },
    ],
  },
  {
    slug: "flavours-of-the-konkan",
    name: "Flavours of the Konkan",
    description: "Traditional Curry & Sukha",
    image: "kitchen-curry-ladle",
    dishes: [
      { name: "Chimbori Cha Rassa", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["C"], description: "Crab simmered in a spicy Konkani coconut curry" },
      { name: "Malvani Curry", options: catch3(599, 799, 649), tags: SEAFOOD_NON_VEG, allergens: ["F", "C"], description: "Coconut-rich Malvani masala curry" },
      { name: "Aagri Curry", options: catch3(599, 799, 649), tags: SEAFOOD_NON_VEG, allergens: ["F", "C"], description: "Fiery Aagri-style masala curry" },
      { name: "Kalave Cha Sukha", price: 499, tags: SEAFOOD_NON_VEG, allergens: ["Mo"], description: "Oysters tossed in dry Konkani masala" },
      { name: "Squid Masala", price: 449, tags: SEAFOOD_NON_VEG, allergens: ["Mo"], description: "Squid tossed in spicy Konkani masala" },
    ],
  },
  {
    slug: "sampann-special-thalis",
    name: "Sampann Special Thalis",
    description: "The Art of a Complete Meal",
    image: "seafood-thali",
    dishes: [
      { name: "Veg Thali", price: 399, image: "veg-thali", tags: VEG, allergens: ["D", "G"], description: "Sol kadhi, appetizer, two types of sabzi, lentils, rice, bread, desserts" },
      { name: "Prawns Thali", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["D", "G", "C", "M", "N"], description: "Sol kadhi, appetizer, prawns fry & curry, rice, bread, desserts" },
      { name: "Pomfret Thali", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["F", "D", "G", "M", "N"], description: "Sol kadhi, appetizer, pomfret fry & curry, rice, bread, desserts" },
      { name: "Surmai Thali", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["F", "D", "G", "M", "N"], description: "Sol kadhi, appetizer, surmai fry & curry, rice, bread, desserts" },
      { name: "Mutton Thali", price: 649, tags: NON_VEG, allergens: ["E", "D", "G", "M", "N"], description: "Sol kadhi, appetizer, mutton dry & curry, egg, rice, bread, desserts" },
      { name: "Chicken Thali", price: 499, tags: NON_VEG, allergens: ["E", "D", "G", "M", "N"], description: "Sol kadhi, appetizer, dry kheema & chicken curry, egg, rice, bread, desserts" },
      { name: "Kombadi Vade", price: 449, image: "kombadi-vade", tags: NON_VEG, allergens: ["D", "G", "M", "N"], description: "Authentic Maharashtrian cuisine with a seven types mixture of herbs with curry & rice" },
      { name: "Mutton Vade", price: 549, tags: NON_VEG, allergens: ["D", "G", "M", "N"], description: "Malvani mutton curry served with fluffy vade" },
    ],
  },
  {
    slug: "breakfast",
    name: "Breakfast",
    description: "The Morning Table",
    dishes: [
      { name: "Idli", price: 89, tags: VEG, allergens: ["D", "M"], description: "2 pc rice cake served with lentils based stew and coconut chutney" },
      { name: "Medu Vada", price: 119, tags: VEG, allergens: ["D", "M"], description: "2 pc deep fried doughnut made from a batter of black gram with lentils based stew and coconut chutney" },
      { name: "Plain Dosa", price: 99, tags: VEG, allergens: ["D", "M"], description: "A thin savory crepe made from fermented batter of rice and lentils, served with lentil based stew and coconut chutney" },
      { name: "Butter Dosa", price: 119, tags: VEG, allergens: ["D", "M"], description: "A thin savory crepe made from fermented batter of brown rice and lentil based stew and coconut chutney with butter" },
      { name: "Masala Dosa", price: 129, tags: VEG, allergens: ["D", "M"], description: "A thin savory crepe filled with spiced potato masala, served with lentil based stew and coconut chutney" },
      { name: "Plain Cheese Dosa", price: 119, tags: VEG, allergens: ["D", "M"], description: "A thin savory crepe made from fermented batter of brown rice and lentil based stew and coconut chutney with cheese" },
      { name: "Masala Cheese Dosa", price: 159, tags: VEG, allergens: ["D", "M"], description: "A thin savory crepe made from fermented batter of brown rice and lentil based stew and coconut chutney with cheese" },
      { name: "Gini Dosa", price: 149, tags: VEG, allergens: ["D", "M"], description: "A thin savory crepe made from fermented batter of brown rice and lentil based stew and coconut chutney" },
      { name: "Podi Dosa", price: 149, tags: VEG, allergens: ["D", "M"], description: "A thin savory crepe made from a fermented batter of ground rice and lentils based stew and coconut chutney" },
      { name: "Plain Uttapam", price: 129, tags: VEG, allergens: ["D", "M"], description: "Soft, thick rice & lentil pancake" },
      { name: "Poha", price: 99, tags: VEG, allergens: ["M", "N"], description: "Flattened rice that is steam cooked with onions, spices and herbs" },
      { name: "Upma", price: 99, tags: VEG, allergens: ["D", "G", "M", "N"], description: "A dish of thick porridge from dry roasted semolina" },
      { name: "Sheera", price: 119, tags: VEG, allergens: ["D", "G", "N"], description: "A traditional Indian pudding made with semolina, clarified butter and nuts" },
      { name: "Sabudana Vada", price: 99, tags: VEG, allergens: ["D", "N"], description: "2 pc traditional deep fried fritters made with sago" },
      { name: "Sabudana Khichdi", price: 129, tags: VEG, allergens: ["D", "N"], description: "A traditional Maharashtrian flavour made with sago" },
      { name: "Tawa Aloo Paratha", price: 129, tags: VEG, allergens: ["D", "G"], description: "A layer flat bread stuffed with potato, made from wheat flour, accompanied with yogurt and pickle" },
      { name: "Tawa Paneer Paratha", price: 149, tags: VEG, allergens: ["D", "G"], description: "A layer flat bread stuffed with paneer, made from wheat flour, accompanied with yogurt and pickle" },
      { name: "Matka Misal Pav", price: 129, tags: VEG, allergens: ["D", "G"], description: "A traditional curry made from sprouted legumes and a tangy gravy, served in an earthen pot" },
      { name: "Bread Butter", price: 59, tags: VEG, allergens: ["D", "G"], description: "4 pc bread slices served with jam" },
      { name: "Toast Butter", price: 79, tags: VEG, allergens: ["D", "G"], description: "4 pc toasted bread slices served with jam" },
    ],
  },
  {
    slug: "indian-appetizer",
    name: "Indian Appetizer",
    description: "Indian Beginnings",
    dishes: [
      { name: "Roasted Papad", price: 29, tags: VEG, description: "Flame-roasted lentil crisp" },
      { name: "Fried Papad", price: 49, tags: VEG, description: "Crisp deep-fried lentil wafer" },
      { name: "Masala Papad", price: 69, tags: VEG, description: "Papad topped with onion, tomato & masala" },
      { name: "Roomali Papad", price: 119, tags: VEG, description: "Large thin papad, crisp & light" },
      { name: "Masala Roomali Papad", price: 179, tags: VEG, description: "Roomali papad loaded with fresh masala" },
      { name: "Hara Bhara Kabab", price: 349, tags: VEG, description: "Chopped vegetable, cottage cheese, crispy deep fried" },
      { name: "Fresh Corn Tikki", price: 349, tags: VEG, description: "Crispy golden patty made with sweet corn and mashed potatoes seasoned with traditional spices" },
      { name: "Kothmir Vadi", price: 199, tags: VEG, description: "Fresh coriander and dry kaju with chickpea flour" },
    ],
  },
  {
    slug: "salad",
    name: "Salad",
    description: "The Garden Collection",
    image: "waldorf-salad",
    dishes: [
      { name: "Green Salad", price: 149, tags: VEG, description: "Beetroot, tomato, cucumber, carrot, lemon slices, green chilly" },
      { name: "Cucumber Salad", price: 119, tags: VEG, description: "Freshly sliced cucumber" },
      { name: "Caesar Salad", options: vegChicken(249, 299), tags: VEG_NON_VEG, allergens: ["D", "G"], description: "Green salad typically featuring romaine lettuce and croutons tossed with a creamy mayonnaise tangy dressing" },
      { name: "Greek Salad", price: 349, tags: VEG, allergens: ["D"], description: "Farm vegetables with feta cheese & lemon pepper dressing" },
      { name: "Waldorf Salad", price: 349, image: "waldorf-salad", tags: VEG, allergens: ["N", "Ce"], description: "Apple and walnuts salad, tangy crème mayonnaise dressing coats apples, celery & walnuts" },
      { name: "Quinoa Salad", price: 399, tags: VEG, allergens: ["M", "N"], description: "Mixture of farm vegetables with avocado slices" },
      { name: "Fresh Fruit Platter", price: 349, tags: VEG, description: "Fresh seasonal fruit" },
    ],
  },
  {
    slug: "hot-beverages",
    name: "Hot Beverages",
    description: "Comfort in a Cup",
    dishes: [
      { name: "Tea", price: 49, allergens: ["D"], description: "Hot masala chai brewed with milk" },
      { name: "Coffee", price: 59, allergens: ["D"], description: "Hot milky coffee" },
      { name: "Black Coffee", price: 49, allergens: ["D", "Co"], description: "Strong coffee without milk" },
      { name: "Milk", price: 69, allergens: ["D"], description: "Glass of hot or cold milk" },
    ],
  },
  {
    slug: "cold-beverages",
    name: "Cold Beverages",
    description: "Refreshing Moments",
    dishes: [
      { name: "Mineral Water", price: 29, description: "Packaged drinking water" },
      { name: "Cold Drinks", price: 69, description: "Chilled soft drink of your choice" },
      { name: "Fresh Lime Soda", price: 89, description: "Fresh lime with soda, sweet or salted" },
      { name: "Fresh Lime Water", price: 49, description: "Fresh lime juice with chilled water" },
      { name: "Solkadhi", price: 99, description: "Kokum & coconut milk Konkan cooler" },
    ],
  },
  {
    slug: "soup",
    name: "Soup",
    description: "Bowls of Comfort",
    image: "khao-suey",
    dishes: [
      { name: "Manchow Soup", options: vegChicken(249, 289), tags: VEG_NON_VEG, allergens: ["S", "G"], description: "Soya based spicy soup with fried noodles" },
      { name: "Lemon Coriander Soup", options: vegChicken(249, 329), tags: VEG_NON_VEG, allergens: ["S", "G"], description: "Exotic vegetables with Asian lemon flavour" },
      { name: "Hot & Sour Soup", options: vegChicken(249, 289), tags: VEG_NON_VEG, allergens: ["S", "G"], description: "Mushroom and bamboo shoot with sour flavour" },
      { name: "Tom Yum Soup", options: vegChicken(249, 289), tags: VEG_NON_VEG, allergens: ["S", "G", "N"], description: "Thai flavoured spicy soup" },
      { name: "Cream of Mushroom Soup", price: 299, tags: VEG, allergens: ["D", "G"], description: "Fresh mushroom with creamy flavour" },
      { name: "Tomato Basil Soup", price: 279, tags: VEG, allergens: ["D"], description: "Tomato purée with a fresh basil flavour" },
      { name: "Burmese Khao Suey Soup", options: vegChicken(349, 399), image: "khao-suey", tags: VEG_NON_VEG, allergens: ["P", "G"], description: "Exotic vegetables, coconut milk powder, crispy noodles, boiled noodles with Indonesian flavoured accompaniment" },
      { name: "Noodles Clear Soup", options: vegChicken(249, 289), tags: VEG_NON_VEG, allergens: ["S", "G", "Se"], description: "Light clear broth with noodles & veggies" },
      { name: "Minestrone Soup", price: 299, tags: VEG, allergens: ["D", "G", "N"], description: "Vegetables based with basil, parmesan cheese & macaroni" },
      { name: "Malaysian Laksa", options: vegChicken(299, 329), tags: VEG_NON_VEG, allergens: ["G"], description: "Exotic vegetables, coconut milk based with noodles" },
      { name: "Seafood Soup", price: 399, tags: SEAFOOD_NON_VEG, allergens: ["D", "C"], description: "Prawn bisque, shrimps & asparagus tartare, fennel seeds" },
    ],
  },
  {
    slug: "pizza",
    name: "Pizza",
    description: "The Italian Oven",
    image: "pizza-slice",
    dishes: [
      { name: "Margherita Pizza", price: 349, tags: VEG, allergens: ["D", "G"], description: "Basil leaf base pizza" },
      { name: "Mexican Pizza", options: vegChicken(399, 449), tags: VEG_NON_VEG, allergens: ["D", "G"], description: "Peppers, corn, jalapeño & salsa" },
      { name: "Pollo Pesto Pizza", price: 449, tags: NON_VEG, allergens: ["D", "G"], description: "Dough topped with tomato sauce, mozzarella cheese, spicy chicken, cherry tomato & parmesan cheese" },
      { name: "Messina Pizza", price: 499, image: "messina-pizza", featured: true, tags: SEAFOOD_NON_VEG, allergens: ["D", "G", "C"], description: "Dough topped with tomato sauce & mozzarella cheese, prawns, garlic, fresh chilli & lettuce" },
      { name: "Ortolana Pizza", price: 499, tags: VEG, allergens: ["D", "G"], description: "Dough topped with tomato sauce & mozzarella cheese, market vegetables" },
      { name: "Four Cheese Pizza", options: vegChicken(449, 449), tags: VEG_NON_VEG, allergens: ["D", "G"], description: "Dough topped with cream sauce & mozzarella cheese, parmesan, ricotta, cream cheese" },
      { name: "Truffle Oil Funghi Pizza", price: 549, tags: VEG, allergens: ["D", "G"], description: "Dough topped with tomato sauce & mozzarella cheese, market mushroom & truffle oil" },
    ],
  },
  {
    slug: "sandwich-and-burgers",
    name: "Sandwich & Burgers",
    description: "All items served with fries.",
    dishes: [
      { name: "Veg Cheese Grill Sandwich", price: 199, tags: VEG, allergens: ["D", "G"], description: "Grilled vegetables with melted cheese" },
      { name: "Chicken Sandwich", price: 299, tags: NON_VEG, allergens: ["D", "G"], description: "Creamy chicken filling, grilled" },
      { name: "Chicken Tikka Sandwich", price: 349, tags: NON_VEG, allergens: ["D", "G", "M"], description: "Tandoori chicken tikka with mint mayo" },
      { name: "Burger", options: vegChicken(219, 270), tags: VEG_NON_VEG, allergens: ["E", "D", "G"], description: "Crisp patty with lettuce, cheese & sauce" },
    ],
  },
  {
    slug: "continental-starter",
    name: "Continental Starter",
    description: "European Beginnings",
    image: "chimichurri-prawns",
    dishes: [
      { name: "French Fries", price: 199, tags: VEG, description: "Classic salted golden fries" },
      { name: "Garlic Herbs French Fries", price: 239, tags: VEG, allergens: ["D"], description: "Fries tossed in garlic butter & herbs" },
      { name: "French Fries Peri Peri", price: 239, tags: VEG, description: "Fries dusted with spicy peri peri" },
      { name: "Crispy Fish Finger", price: 399, tags: SEAFOOD_NON_VEG, allergens: ["E", "D", "G"], description: "Boneless fish marinated with herbs & coated with crumbs, with tartare sauce" },
      { name: "Chicken Milanese", price: 499, tags: NON_VEG, allergens: ["E", "D", "G", "N"], description: "Crumb chicken with green lettuce salad on the side with spicy dip" },
      { name: "Cheese Corn Ball", price: 399, tags: VEG, allergens: ["E", "D", "G", "N"], description: "Fresh sweet corn, mashed potato with spicy dip" },
      { name: "Chimichurri Prawns", price: 599, image: "chimichurri-prawns", featured: true, tags: SEAFOOD_NON_VEG, allergens: ["D"], description: "Herbs marinated prawns with sautéed vegetables" },
      { name: "Cheese Garlic Bread", price: 249, tags: VEG, allergens: ["D", "G"], description: "Toasted garlic bread with melted cheese" },
    ],
  },
  {
    slug: "continental-main-course",
    name: "Continental Main Course",
    description: "Continental Classics",
    image: "pasta-parmesan",
    dishes: [
      { name: "Penne Arrabbiata Pasta", options: vegChicken(399, 449), tags: VEG_NON_VEG, allergens: ["D", "G"], description: "Served with garlic bread" },
      { name: "Penne Alfredo Pasta", options: vegChicken(399, 449), tags: VEG_NON_VEG, allergens: ["D", "G"], description: "Served with garlic bread" },
      { name: "Rigatoni al Pesto Sauce", options: vegChicken(399, 449), tags: VEG_NON_VEG, allergens: ["D", "G"], description: "Served with garlic bread" },
      { name: "Fettuccine Chicken Bolognese", price: 449, tags: NON_VEG, allergens: ["D", "G"], description: "Fettuccine pasta with minced chicken bolognese sauce" },
      { name: "Spaghetti Aglio Olio", options: vegChicken(399, 449), tags: VEG_NON_VEG, allergens: ["D", "G"], description: "Sliced garlic, chilli, parsley, olive garlic breadcrumbs" },
      { name: "Spicy Diavola Grilled Chicken", price: 449, tags: NON_VEG, allergens: ["D", "M"], description: "Herbs marinated chicken with mashed potatoes, sautéed vegetables & jus sauce" },
      { name: "Grilled Fish", price: 599, tags: SEAFOOD_NON_VEG, allergens: ["F", "D", "M"], description: "Herbs marinated boneless fish with baby potatoes, spinach purée and lemon cream butter sauce" },
      { name: "Skewers BBQ Cottage Cheese", price: 399, tags: VEG, allergens: ["D"], description: "Herbs marinated cottage cheese with skewer vegetables & sautéed vegetables with BBQ sauce" },
    ],
  },
  {
    slug: "tandoor-temptation",
    name: "Tandoor Temptation",
    description: "A Taste of the Flames",
    image: "murg-tandoori",
    dishes: [
      { name: "Mushroom Tikka", price: 349, tags: VEG, allergens: ["D", "M"], description: "Spiced mushrooms charred in the tandoor" },
      { name: "Stuffed Tandoori Mushroom", price: 399, tags: VEG, allergens: ["D", "M"], description: "Mushrooms stuffed with cheese, char-grilled" },
      { name: "Paneer Tikka", price: 399, tags: VEG, allergens: ["D", "M"], description: "Cottage cheese in spicy tandoori marinade" },
      { name: "Paneer Malai Tikka", price: 399, tags: VEG, allergens: ["D", "M"], description: "Paneer in creamy cheese marinade" },
      { name: "Paneer Pahadi Tikka", price: 399, tags: VEG, allergens: ["D", "M"], description: "Paneer in mint & coriander marinade" },
      { name: "Paneer Multani", price: 399, tags: VEG, allergens: ["D", "M"], description: "Paneer in rich Multani spice marinade" },
      { name: "Veg Seekh Kabab", price: 349, tags: VEG, allergens: ["D", "M"], description: "Minced vegetable kababs on skewers" },
      { name: "Paneer Seekh Kabab", price: 399, tags: VEG, allergens: ["D", "M"], description: "Spiced paneer mince on skewers" },
      { name: "Paneer Dum Kabab", price: 399, tags: VEG, allergens: ["D", "M"], description: "Paneer in rich spiced marinade, slow-cooked dum style" },
      { name: "Chicken Seekh Kabab", price: 349, tags: NON_VEG, allergens: ["D"], description: "Spiced chicken mince on skewers" },
      { name: "Chicken Malai Tikka", price: 429, tags: NON_VEG, allergens: ["D", "G", "N"], description: "Chicken in creamy cheese marinade" },
      { name: "Chicken Kalimiri Tikka", price: 429, tags: NON_VEG, allergens: ["S", "D", "G"], description: "Chicken with crushed black pepper" },
      { name: "Chicken Pahadi Kabab", price: 429, tags: NON_VEG, allergens: ["D", "G"], description: "Chicken in mint & coriander marinade" },
      { name: "Murg Tandoori", options: halfFull(399, 749), image: "murg-tandoori", featured: true, tags: NON_VEG, allergens: ["D", "M"], description: "Classic whole chicken, tandoor roasted" },
      { name: "Murg Tang Talwar", price: 399, tags: NON_VEG, allergens: ["D", "M", "N"], description: "Tandoori chicken leg, house special" },
      { name: "Murg Dum Kabab", price: 389, tags: NON_VEG, allergens: ["D", "M", "N"], description: "Slow-cooked spiced chicken kabab" },
      { name: "Murg Rozali Kabab", price: 419, tags: NON_VEG, allergens: ["D", "M", "N"], description: "Chicken in saffron & cream marinade" },
      { name: "Murg Nawabi Kabab", price: 439, tags: NON_VEG, allergens: ["D", "M", "N"], description: "Royal nut & cream chicken kabab" },
      { name: "Tandoori Jhinga", price: 599, tags: SEAFOOD_NON_VEG, allergens: ["D", "M"], description: "Prawns in tandoori spice, char-grilled" },
      { name: "Tandoori Pomfret", priceNote: AS_PER_SIZE, tags: SEAFOOD_NON_VEG, allergens: ["D", "M"], description: "Whole pomfret in tandoori masala" },
    ],
  },
  {
    slug: "indian-main-course",
    name: "Indian Main Course",
    description: "Numaish Flavours of India",
    image: "kitchen-curry-ladle",
    dishes: [
      { name: "Sabji Banjara", price: 349, tags: VEG, allergens: ["D", "N"], description: "Shallow fried vegetables, green & yellow combination with yogurt and nuts" },
      { name: "Sabji Diwani Handi", price: 349, tags: VEG, allergens: ["D", "N"], description: "7 types of vegetables in spinach base" },
      { name: "Sabji Sham Savera", price: 399, tags: VEG, allergens: ["D", "N"], description: "Two types of kofta with rich brown and greenish gravy" },
      { name: "Sabji Khasta", price: 399, tags: VEG, allergens: ["D", "N"], description: "Golden touch of nuts, combination of vegetables tossed in clarified butter" },
      { name: "Sabji Maharaja", price: 399, tags: VEG, allergens: ["D", "N"], description: "Vegetable balls with crushed cashew in rich radish gravy" },
      { name: "Mushroom Masala", price: 349, tags: VEG, allergens: ["D"], description: "Classic masala gravy" },
      { name: "Mushroom Laziz", price: 349, tags: VEG, allergens: ["D"], description: "A rich & creamy north Indian dish simmered in a fragrant tomato and onion gravy infused with aromatic Indian spices" },
      { name: "Punjabi Paneer Chop Masala", price: 349, tags: VEG, allergens: ["D", "N"], description: "Cube pcs of cottage cheese, touch of yogurt in radish, rich cumin flavour" },
      { name: "Paneer Pasanda", price: 399, tags: VEG, allergens: ["D", "N"], description: "Soft stuffed paneer filled with aromatic nuts, topped with rich luxurious gravy" },
      { name: "Paneer Lababdar", price: 349, tags: VEG, allergens: ["D", "N"], description: "Cottage cheese cooked in a silky smooth rich tomatoes & nuts gravy" },
      { name: "Paneer Lazeez", price: 349, tags: VEG, allergens: ["D", "N"], description: "A rich & creamy north Indian dish simmered in a fragrant tomato and onion gravy infused with aromatic Indian spices" },
      { name: "Paneer De Tukda", price: 349, tags: VEG, allergens: ["D"], description: "Traditional texture of Punjab with cumin & onion base" },
      { name: "Lasooni Palak", price: 299, tags: VEG, description: "Spinach tossed in flavour of garlic in north Indian style" },
      { name: "Murg Rara", price: 399, tags: NON_VEG, allergens: ["D", "N"], description: "Bone chicken with mince in Indian herbs" },
      { name: "Murg Patiala", price: 399, tags: NON_VEG, allergens: ["E", "D", "N"], description: "Shredded chicken in egg wrap in Indian herbs" },
      { name: "Murg Mussallam", options: halfFull(449, 889), tags: NON_VEG, allergens: ["E", "D", "N"], description: "Whole chicken roasted, egg, minced chicken & pulao rice flavoured in Indian herbs" },
      { name: "Murg Banjara", price: 349, tags: NON_VEG, allergens: ["D", "N"], description: "Boneless chicken with ancient texture of cream cheese in Indian herbs" },
      { name: "Murg Maharaja", options: halfFull(449, 849), tags: NON_VEG, allergens: ["D", "N"], description: "Tandoori chicken with minced chicken in rich texture in Indian herbs" },
      { name: "Butter Chicken", price: 499, tags: NON_VEG, allergens: ["D"], description: "Tandoori chicken in creamy tomato gravy" },
      { name: "Murg Nawabi", price: 449, tags: NON_VEG, allergens: ["D", "N"], description: "Boneless chicken in aromatic curry mix of yogurt, cream, cashew paste with royal flavours in Indian herbs" },
      { name: "Murg Bagicha", price: 349, tags: NON_VEG, allergens: ["D", "N"], description: "Chicken simmered in a blend of fresh herbs like mint, coriander, green chilly, yogurt in Indian spices" },
      { name: "Murgh Peshawari", price: 449, tags: NON_VEG, description: "Chicken in a rich Peshawari-style gravy" },
      { name: "Murgh Aagri / Malvani Sukha", price: 349, tags: NON_VEG, allergens: ["D", "M"], description: "Dry chicken in Aagri or Malvani masala" },
      { name: "Ghosh Nawabi", price: 599, tags: NON_VEG, allergens: ["D", "N"], description: "With bone mutton in a rich aromatic curry mix of yogurt, cream, cashew paste with royal flavour in Indian herbs" },
      { name: "Ghosh Rogan Josh", price: 549, tags: NON_VEG, allergens: ["D", "M"], description: "Kashmiri-style mutton curry" },
      { name: "Ghosh Rara", price: 549, tags: NON_VEG, allergens: ["D", "N"], description: "Bone mutton with mince in Indian herbs" },
      { name: "Ghosh Aagri / Malvani Sukha", price: 499, tags: NON_VEG, allergens: ["D", "M"], description: "Dry mutton in Aagri or Malvani masala" },
      { name: "Mangalorean Curry", options: catch3(649, 799, 699), tags: SEAFOOD_NON_VEG, allergens: ["F", "C"], description: "Coconut & red chilli curry, Mangalore style" },
      { name: "Goan Curry", options: catch3(649, 799, 699), tags: SEAFOOD_NON_VEG, allergens: ["F", "C"], description: "Tangy coconut curry, Goan style" },
    ],
  },
  {
    slug: "indian-breads",
    name: "Indian Breads",
    description: "Breads from Our Roots",
    image: "kitchen-dough",
    dishes: [
      { name: "Chapati", price: 24, tags: VEG, allergens: ["D", "G"], description: "Soft whole wheat flatbread" },
      { name: "Bhakari", price: 39, tags: VEG, description: "Traditional rustic Maharashtrian flatbread" },
      { name: "Roti", price: 39, tags: VEG, allergens: ["D", "G"], description: "Whole wheat bread from the tandoor" },
      { name: "Butter Roti", price: 49, tags: VEG, allergens: ["D", "G"], description: "Tandoori roti brushed with butter" },
      { name: "Laccha Paratha", price: 79, tags: VEG, allergens: ["D", "G"], description: "Flaky layered whole wheat paratha" },
      { name: "Naan", price: 79, tags: VEG, allergens: ["D", "G"], description: "Soft leavened tandoori bread" },
      { name: "Butter Naan", price: 99, tags: VEG, allergens: ["D", "G"], description: "Tandoori naan brushed with butter" },
      { name: "Cheese Naan", price: 119, tags: VEG, allergens: ["D", "G"], description: "Naan stuffed with melted cheese" },
      { name: "Cheese Garlic Naan", price: 139, tags: VEG, allergens: ["D", "G"], description: "Cheese-stuffed naan with garlic" },
      { name: "Garlic Naan", price: 119, tags: VEG, allergens: ["D", "G"], description: "Naan topped with chopped garlic" },
      { name: "Chura Paratha", price: 79, tags: VEG, allergens: ["D", "G"], description: "Crushed, crisp layered paratha" },
      { name: "Roomali Roti", price: 79, tags: VEG, allergens: ["E", "D", "G"], description: "Paper-thin handkerchief bread" },
      { name: "Murg Kheema Paratha", price: 179, tags: NON_VEG, allergens: ["D", "G"], description: "Paratha stuffed with spiced chicken mince" },
    ],
  },
  {
    slug: "oriental-starter",
    name: "Oriental Starter",
    description: "Asian Beginnings",
    image: "chongqing-mala-chicken",
    dishes: [
      { name: "Veg Crispy", price: 349, tags: VEG, description: "Crisp vegetables tossed in tangy sauce" },
      { name: "Veg Manchurian", price: 299, tags: VEG, allergens: ["S", "G"], description: "Veg dumplings in Manchurian sauce" },
      { name: "Paneer Chilly", price: 399, tags: VEG, allergens: ["S", "G", "Se"], description: "Paneer tossed with peppers & chilli" },
      { name: "Chicken Chilly", price: 399, tags: NON_VEG, description: "Chicken tossed with peppers & chilli" },
      { name: "Lollypop", price: 399, tags: NON_VEG, allergens: ["E", "G", "Ce"], description: "Crisp fried chicken wings, Schezwan dip" },
      { name: "Honey Chilli Lotus Stem", price: 449, image: "honey-chilli-lotus-stem", featured: true, tags: VEG, allergens: ["S", "G", "Se"], description: "Crispy fried lotus stem with sesame seeds" },
      { name: "Beijing Style Cottage Cheese", price: 399, tags: VEG, allergens: ["S", "D", "G", "Se"], description: "Schezwan pepper corn, dry chilly, sesame seeds & three types of bell pepper" },
      { name: "Chongqing Mala Chicken", price: 499, image: "chongqing-mala-chicken", featured: true, tags: NON_VEG, allergens: ["E", "S", "G", "Se"], description: "Boneless chicken with Sichuan pepper corn, dry red chilly & three types of bell pepper" },
      { name: "Prawns Salt & Pepper", price: 499, tags: SEAFOOD_NON_VEG, allergens: ["Mo", "E", "G"], description: "Spicy black pepper with three types of bell pepper" },
      { name: "Chicken Salt & Pepper", price: 399, tags: NON_VEG, allergens: ["S", "G", "Se"], description: "Spicy black pepper with three types of bell pepper" },
    ],
  },
  {
    slug: "dim-sums-and-momos",
    name: "Dim Sums & Momos",
    description: "Momos & dim sum served with sesame dip / black bean dip / celery dip.",
    image: "dim-sum-steam",
    dishes: [
      { name: "Momos", options: vegChicken(349, 449), tags: VEG_NON_VEG, allergens: ["G"], description: "Steamed dumplings with dips" },
      { name: "Dim Sum (Crystal Veg)", price: 399, tags: VEG, description: "Delicate steamed dumplings" },
      { name: "Sea Momos", price: 549, tags: SEAFOOD_NON_VEG, allergens: ["Mo"], description: "A popular Nepali and Indo-Tibetan dish made by tossing steamed or fried momos in a spicy, tangy chilli sauce with onions, capsicum, and garlic" },
    ],
  },
  {
    slug: "oriental-main-course",
    name: "Oriental Main Course",
    description: "Oriental Mains",
    image: "kitchen-wok",
    dishes: [
      { name: "Fried Rice", options: vegChicken(329, 379), tags: VEG_NON_VEG, allergens: ["S", "D", "G", "Se"], description: "Wok-tossed rice with vegetables" },
      { name: "Burnt Garlic Rice", options: vegChicken(349, 399), tags: VEG_NON_VEG, allergens: ["S", "G"], description: "Fried rice with smoky burnt garlic" },
      { name: "Hakka Noodles", options: vegChicken(329, 399), tags: VEG_NON_VEG, allergens: ["S", "G", "Se"], description: "Wok-tossed noodles with vegetables" },
      { name: "Stir Fried Noodles", options: vegChicken(349, 399), tags: VEG_NON_VEG, allergens: ["S", "G", "Se"], description: "Noodles stir-fried with veggies & sauces" },
      { name: "Pan Fried Noodles", options: vegChicken(319, 369), tags: VEG_NON_VEG, allergens: ["S", "G", "Se"], description: "Exotic vegetables with white garlic sauce" },
      { name: "Pad Thai Noodles", options: vegChicken(349, 449), tags: VEG_NON_VEG, allergens: ["S", "G", "N"], description: "Rice stick noodles with sweet tangy sauce" },
      { name: "Mongolian Rice Noodles", options: vegChicken(349, 449), tags: VEG_NON_VEG, allergens: ["S", "G", "Se"], description: "Juicy rice and noodles combination with exotic vegetables" },
      { name: "Kung Pao Chicken", price: 429, tags: NON_VEG, allergens: ["E", "S", "G", "N", "Se"], description: "Boneless chicken in dry red chilli with nuts" },
      { name: "Thai Curry", options: [...vegChicken(449, 499), { label: "Prawns", price: 599 }], description: "Options of green or red curry served with steamed rice" },
      { name: "Thupka", price: 349, tags: VEG, allergens: ["S", "G"], description: "Tibetan noodle soup with vegetables" },
    ],
  },
  {
    slug: "rice-and-biryani",
    name: "Rice & Biryani",
    description: "The Royal Grain Collection",
    image: "matka-biryani",
    dishes: [
      { name: "Steamed Rice", price: 179, tags: VEG, description: "Plain steamed basmati rice" },
      { name: "Jeera Rice", price: 219, tags: VEG, description: "Basmati rice tempered with cumin" },
      { name: "Veg Pulao", price: 299, tags: VEG, description: "Fragrant rice with mixed vegetables" },
      { name: "Dal Khichdi", price: 249, tags: VEG, description: "Comforting rice & lentil khichdi" },
      { name: "Matka Dum Biryani", options: [...vegChicken(399, 449), { label: "Mutton", price: 549 }], description: "Fragrant biryani slow-cooked in a clay pot" },
      { name: "Biryani Rice", price: 229, tags: VEG, description: "Flavoured biryani-style rice" },
      { name: "Curd Rice", price: 349, tags: VEG, allergens: ["D", "M"], description: "Rice in tempered curd with curry leaves" },
    ],
  },
  {
    slug: "dal",
    name: "Dal",
    description: "The Comforting Lentils",
    dishes: [
      { name: "Dal Fry", price: 229, tags: VEG, description: "Yellow lentils with onion & tomato" },
      { name: "Dal Tadka", price: 249, tags: VEG, description: "Yellow lentils with ghee & garlic tadka" },
      { name: "Dal Makhani", price: 299, tags: VEG, allergens: ["D"], description: "Slow-cooked black lentils with butter" },
      { name: "Sampanna Special Dal Handi Ghotala", price: 349, tags: VEG, allergens: ["D"], description: "House-special mixed dal in a handi" },
    ],
  },
  {
    slug: "mocktail",
    name: "Mocktail",
    description: "The Art of Mixology",
    image: "virgin-mojito",
    dishes: [
      { name: "Guava Spice", price: 249, description: "Guava juice with chilli & lime" },
      { name: "Fruit Punch", price: 249, allergens: ["D", "N", "Co"], description: "A vibrant drink featuring a blend of multiple fruit juices, often with a hint of fizz" },
      { name: "Strawberry Delight", price: 249, description: "The lush fruity flavour of strawberries with a cool, fizzy finish" },
      { name: "Virgin Mojito", price: 199, image: "virgin-mojito", description: "Tangy flavours of lime and mint" },
      { name: "Blue Lagoon", price: 249, description: "Blue curaçao syrup, lime & soda" },
    ],
  },
  {
    slug: "milkshake",
    name: "Milkshake",
    description: "The Creamy Collection",
    dishes: [
      { name: "Chocolate Milkshake", price: 249, allergens: ["S", "D"], description: "Rich chocolate blended with milk" },
      { name: "Mango Milkshake", price: 249, allergens: ["D", "N"], description: "Ripe mango blended with milk" },
      { name: "Strawberry Milkshake", price: 249, allergens: ["S", "D"], description: "Strawberry blended with milk" },
      { name: "Dry Fruits Milkshake", price: 299, allergens: ["D", "Co"], description: "Milk blended with mixed dry fruits" },
      { name: "Lassi", price: 129, allergens: ["D", "N"], description: "Sweet churned curd drink" },
      { name: "Butter Milk", price: 89, allergens: ["D"], description: "Spiced chaas with cumin & coriander" },
    ],
  },
  {
    slug: "desserts",
    name: "Desserts",
    description: "Sweet Endings",
    image: "sizzling-brownie",
    dishes: [
      { name: "Gulab Jamun (2 pc)", price: 99, tags: VEG, allergens: ["D", "N"], description: "Soft milk dumplings in rose syrup" },
      { name: "Ukadiche Modak (3 pc)", price: 199, image: "ukadiche-modak-still", tags: VEG, allergens: ["D", "N"], description: "Steamed rice dumplings with coconut & jaggery" },
      { name: "Sizzling Brownie", price: 299, image: "sizzling-brownie", featured: true, tags: VEG, allergens: ["D", "N"], description: "Hot brownie, ice cream & chocolate sauce" },
      { name: "Elaneer Payasam", price: 229, tags: VEG, allergens: ["D", "N"], description: "Tender coconut milk pudding" },
      { name: "Ice Cream", price: 149, tags: VEG, allergens: ["D", "N"], description: "Scoop of your favourite flavour" },
    ],
  },
];

/**
 * Entries that look like print errors or are ambiguous. Shown nowhere on the
 * site; listed so the restaurant can confirm them.
 */
export const MENU_REVIEW_NOTES: { dish: string; note: string }[] = [
  { dish: "Masala Cheese Dosa", note: "Description is identical to Plain Cheese Dosa's and doesn't mention the masala. Kept as printed." },
  { dish: "Sabji Maharaja / Punjabi Paneer Chop Masala", note: "\"radish gravy\" / \"in radish\" may mean \"reddish\". Kept as printed." },
  { dish: "Four Cheese Pizza", note: "Veg and Chicken are both ₹449. Kept as printed." },
  { dish: "Burger", note: "Chicken is ₹270, the only price on the menu not ending in 9. Kept as printed." },
  { dish: "Sea Momos", note: "Description is of chilli momos tossed in sauce; it doesn't mention seafood. Kept as printed." },
  { dish: "Thupka", note: "Spelt \"Thupka\" (usually \"Thukpa\"). Kept as printed." },
  { dish: "Coastal appetizers, Chimbori Cha Rassa, Prawns / Pomfret / Surmai Thali, Tandoori Pomfret", note: "Printed as \"APS\"; shown as \"As per size\"." },
];
