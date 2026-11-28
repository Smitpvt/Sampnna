/**
 * SAMPANN MENU — single source of truth.
 *
 * Transcribed from "Sampann_Menu_v8.pdf" (Chaul · Alibag). Dish names,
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

const SEAFOOD = ["seafood"];

export const MENU: CategorySource[] = [
  /* ── Flavours of Alibag ── */
  {
    slug: "coastal-appetizers",
    name: "Coastal Appetizers",
    description: "Seafood Starters",
    image: "pomfret-green-masala",
    dishes: [
      { name: "Bharlele Chimbori", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Crab stuffed with spicy Konkani masala" },
      { name: "Bharlele Pomfret", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Pomfret stuffed with green masala, tawa-fried" },
      { name: "Pomfret Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Pomfret in Konkani masala, tawa-fried" },
      { name: "Surmai Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Kingfish in Konkani masala, tawa-fried" },
      { name: "Jhinga Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Prawns in Konkani masala, tawa-fried" },
      { name: "Bombil Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Bombay duck, rava-coated & tawa-fried" },
      { name: "Bangda Tawa Fry", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Mackerel in Konkani masala, tawa-fried" },
      { name: "Seafood Platter", price: 1850, tags: SEAFOOD, description: "1 pomfret, 1 surmai, 2 bombils, 4 prawns, 6 mandelis, 1 bangda, 1 bharlele chimbori" },
    ],
  },
  {
    slug: "flavours-of-the-konkan",
    name: "Flavours of the Konkan",
    description: "Traditional Curry & Sukha",
    image: "kitchen-curry-ladle",
    dishes: [
      { name: "Chimbori Cha Rassa", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Crab simmered in a spicy Konkani coconut curry" },
      { name: "Malvani Curry", options: catch3(599, 799, 649), tags: SEAFOOD, description: "Coconut-rich Malvani masala curry" },
      { name: "Aagri Curry", options: catch3(599, 799, 649), tags: SEAFOOD, description: "Fiery Aagri-style masala curry" },
      { name: "Kalave Cha Sukha", price: 499, tags: SEAFOOD, description: "Oysters tossed in dry Konkani masala" },
      { name: "Squid Masala", price: 449, tags: SEAFOOD, description: "Squid tossed in spicy Konkani masala" },
    ],
  },
  {
    slug: "sampann-special-thalis",
    name: "Sampann Special Thalis",
    description: "The Art of a Complete Meal",
    image: "seafood-thali",
    dishes: [
      { name: "Veg Thali", price: 399, image: "veg-thali", description: "Sol kadhi, appetizer, two types of sabzi, lentils, rice, bread, desserts" },
      { name: "Prawns Thali", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Sol kadhi, appetizer, prawns fry & curry, rice, bread, desserts" },
      { name: "Pomfret Thali", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Sol kadhi, appetizer, pomfret fry & curry, rice, bread, desserts" },
      { name: "Surmai Thali", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Sol kadhi, appetizer, surmai fry & curry, rice, bread, desserts" },
      { name: "Mutton Thali", price: 649, description: "Sol kadhi, appetizer, mutton dry & curry, egg, rice, bread, desserts" },
      { name: "Chicken Thali", price: 499, description: "Sol kadhi, appetizer, dry kheema & chicken curry, egg, rice, bread, desserts" },
      { name: "Kombadi Vade", price: 449, image: "kombadi-vade", description: "Authentic Maharashtrian cuisine with a seven types mixture of herbs with curry & rice" },
      { name: "Mutton Vade", price: 549, description: "Malvani mutton curry served with fluffy vade" },
    ],
  },
  {
    slug: "breakfast",
    name: "Breakfast",
    description: "The Morning Table",
    dishes: [
      { name: "Idli", price: 89, description: "2 pc rice cake served with lentils based stew and coconut chutney" },
      { name: "Medu Vada", price: 119, description: "2 pc deep fried doughnut made from a batter of black gram with lentils based stew and coconut chutney" },
      { name: "Plain Dosa", price: 99, description: "A thin savory crepe made from fermented batter of rice and lentils, served with lentil based stew and coconut chutney" },
      { name: "Butter Dosa", price: 119, description: "A thin savory crepe made from fermented batter of brown rice and lentil based stew and coconut chutney with butter" },
      { name: "Masala Dosa", price: 129, description: "A thin savory crepe filled with spiced potato masala, served with lentil based stew and coconut chutney" },
      { name: "Plain Cheese Dosa", price: 119, description: "A thin savory crepe made from fermented batter of brown rice and lentil based stew and coconut chutney with cheese" },
      { name: "Masala Cheese Dosa", price: 159, description: "A thin savory crepe made from fermented batter of brown rice and lentil based stew and coconut chutney with cheese" },
      { name: "Gini Dosa", price: 149, description: "A thin savory crepe made from fermented batter of brown rice and lentil based stew and coconut chutney" },
      { name: "Podi Dosa", price: 149, description: "A thin savory crepe made from a fermented batter of ground rice and lentils based stew and coconut chutney" },
      { name: "Plain Uttapam", price: 129, description: "Soft, thick rice & lentil pancake" },
      { name: "Poha", price: 99, description: "Flattened rice that is steam cooked with onions, spices and herbs" },
      { name: "Upma", price: 99, description: "A dish of thick porridge from dry roasted semolina" },
      { name: "Sheera", price: 119, description: "A traditional Indian pudding made with semolina, clarified butter and nuts" },
      { name: "Sabudana Vada", price: 99, description: "2 pc traditional deep fried fritters made with sago" },
      { name: "Sabudana Khichdi", price: 129, description: "A traditional Maharashtrian flavour made with sago" },
      { name: "Tawa Aloo Paratha", price: 129, description: "A layer flat bread stuffed with potato, made from wheat flour, accompanied with yogurt and pickle" },
      { name: "Tawa Paneer Paratha", price: 149, description: "A layer flat bread stuffed with paneer, made from wheat flour, accompanied with yogurt and pickle" },
      { name: "Matka Misal Pav", price: 129, description: "A traditional curry made from sprouted legumes and a tangy gravy, served in an earthen pot" },
      { name: "Bread Butter", price: 59, description: "4 pc bread slices served with jam" },
      { name: "Toast Butter", price: 79, description: "4 pc toasted bread slices served with jam" },
    ],
  },
  {
    slug: "indian-appetizer",
    name: "Indian Appetizer",
    description: "Indian Beginnings",
    dishes: [
      { name: "Roasted Papad", price: 29, description: "Flame-roasted lentil crisp" },
      { name: "Fried Papad", price: 49, description: "Crisp deep-fried lentil wafer" },
      { name: "Masala Papad", price: 69, description: "Papad topped with onion, tomato & masala" },
      { name: "Roomali Papad", price: 119, description: "Large thin papad, crisp & light" },
      { name: "Masala Roomali Papad", price: 179, description: "Roomali papad loaded with fresh masala" },
      { name: "Hara Bhara Kabab", price: 349, description: "Chopped vegetable, cottage cheese, crispy deep fried" },
      { name: "Fresh Corn Tikki", price: 349, description: "Crispy golden patty made with sweet corn and mashed potatoes seasoned with traditional spices" },
      { name: "Kothmir Vadi", price: 199, description: "Fresh coriander and dry kaju with chickpea flour" },
    ],
  },
  {
    slug: "salad",
    name: "Salad",
    description: "The Garden Collection",
    image: "waldorf-salad",
    dishes: [
      { name: "Green Salad", price: 149, description: "Beetroot, tomato, cucumber, carrot, lemon slices, green chilly" },
      { name: "Cucumber Salad", price: 119, description: "Freshly sliced cucumber" },
      { name: "Caesar Salad", options: vegChicken(249, 299), description: "Green salad typically featuring romaine lettuce and croutons tossed with a creamy mayonnaise tangy dressing" },
      { name: "Greek Salad", price: 349, description: "Farm vegetables with feta cheese & lemon pepper dressing" },
      { name: "Waldorf Salad", price: 349, image: "waldorf-salad", description: "Apple and walnuts salad, tangy crème mayonnaise dressing coats apples, celery & walnuts" },
      { name: "Quinoa Salad", price: 399, description: "Mixture of farm vegetables with avocado slices" },
      { name: "Fresh Fruit Platter", price: 349, description: "Fresh seasonal fruit" },
    ],
  },
  {
    slug: "hot-beverages",
    name: "Hot Beverages",
    description: "Comfort in a Cup",
    dishes: [
      { name: "Tea", price: 49, description: "Hot masala chai brewed with milk" },
      { name: "Coffee", price: 59, description: "Hot milky coffee" },
      { name: "Black Coffee", price: 49, description: "Strong coffee without milk" },
      { name: "Milk", price: 69, description: "Glass of hot or cold milk" },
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
      { name: "Manchow Soup", options: vegChicken(249, 289), description: "Soya based spicy soup with fried noodles" },
      { name: "Lemon Coriander Soup", options: vegChicken(249, 329), description: "Exotic vegetables with Asian lemon flavour" },
      { name: "Hot & Sour Soup", options: vegChicken(249, 289), description: "Mushroom and bamboo shoot with sour flavour" },
      { name: "Tom Yum Soup", options: vegChicken(249, 289), description: "Thai flavoured spicy soup" },
      { name: "Cream of Mushroom Soup", price: 299, description: "Fresh mushroom with creamy flavour" },
      { name: "Tomato Basil Soup", price: 279, description: "Tomato purée with a fresh basil flavour" },
      { name: "Burmese Khao Suey Soup", options: vegChicken(349, 399), image: "khao-suey", description: "Exotic vegetables, coconut milk powder, crispy noodles, boiled noodles with Indonesian flavoured accompaniment" },
      { name: "Noodles Clear Soup", options: vegChicken(249, 289), description: "Light clear broth with noodles & veggies" },
      { name: "Minestrone Soup", price: 299, description: "Vegetables based with basil, parmesan cheese & macaroni" },
      { name: "Malaysian Laksa", options: vegChicken(299, 329), description: "Exotic vegetables, coconut milk based with noodles" },
      { name: "Seafood Soup", price: 399, tags: SEAFOOD, description: "Prawn bisque, shrimps & asparagus tartare, fennel seeds" },
    ],
  },
  {
    slug: "pizza",
    name: "Pizza",
    description: "The Italian Oven",
    image: "pizza-slice",
    dishes: [
      { name: "Margherita Pizza", price: 349, description: "Basil leaf base pizza" },
      { name: "Mexican Pizza", options: vegChicken(399, 449), description: "Peppers, corn, jalapeño & salsa" },
      { name: "Pollo Pesto Pizza", price: 449, description: "Dough topped with tomato sauce, mozzarella cheese, spicy chicken, cherry tomato & parmesan cheese" },
      { name: "Messina Pizza", price: 499, image: "messina-pizza", tags: SEAFOOD, featured: true, description: "Dough topped with tomato sauce & mozzarella cheese, prawns, garlic, fresh chilli & lettuce" },
      { name: "Ortolana Pizza", price: 499, description: "Dough topped with tomato sauce & mozzarella cheese, market vegetables" },
      { name: "Four Cheese Pizza", options: vegChicken(449, 449), description: "Dough topped with cream sauce & mozzarella cheese, parmesan, ricotta, cream cheese" },
      { name: "Truffle Oil Funghi Pizza", price: 549, description: "Dough topped with tomato sauce & mozzarella cheese, market mushroom & truffle oil" },
    ],
  },
  {
    slug: "sandwich-and-burgers",
    name: "Sandwich & Burgers",
    description: "All items served with fries.",
    dishes: [
      { name: "Veg Cheese Grill Sandwich", price: 199, description: "Grilled vegetables with melted cheese" },
      { name: "Chicken Sandwich", price: 299, description: "Creamy chicken filling, grilled" },
      { name: "Chicken Tikka Sandwich", price: 349, description: "Tandoori chicken tikka with mint mayo" },
      { name: "Burger", options: vegChicken(219, 270), description: "Crisp patty with lettuce, cheese & sauce" },
    ],
  },
  {
    slug: "continental-starter",
    name: "Continental Starter",
    description: "European Beginnings",
    image: "chimichurri-prawns",
    dishes: [
      { name: "French Fries", price: 199, description: "Classic salted golden fries" },
      { name: "Garlic Herbs French Fries", price: 239, description: "Fries tossed in garlic butter & herbs" },
      { name: "French Fries Peri Peri", price: 239, description: "Fries dusted with spicy peri peri" },
      { name: "Crispy Fish Finger", price: 399, tags: SEAFOOD, description: "Boneless fish marinated with herbs & coated with crumbs, with tartare sauce" },
      { name: "Chicken Milanese", price: 499, description: "Crumb chicken with green lettuce salad on the side with spicy dip" },
      { name: "Cheese Corn Ball", price: 399, description: "Fresh sweet corn, mashed potato with spicy dip" },
      { name: "Chimichurri Prawns", price: 599, image: "chimichurri-prawns", tags: SEAFOOD, featured: true, description: "Herbs marinated prawns with sautéed vegetables" },
      { name: "Cheese Garlic Bread", price: 249, description: "Toasted garlic bread with melted cheese" },
    ],
  },
  {
    slug: "continental-main-course",
    name: "Continental Main Course",
    description: "Continental Classics",
    image: "pasta-parmesan",
    dishes: [
      { name: "Penne Arrabbiata Pasta", options: vegChicken(399, 449), description: "Served with garlic bread" },
      { name: "Penne Alfredo Pasta", options: vegChicken(399, 449), description: "Served with garlic bread" },
      { name: "Rigatoni al Pesto Sauce", options: vegChicken(399, 449), description: "Served with garlic bread" },
      { name: "Fettuccine Chicken Bolognese", price: 449, description: "Fettuccine pasta with minced chicken bolognese sauce" },
      { name: "Spaghetti Aglio Olio", options: vegChicken(399, 449), description: "Sliced garlic, chilli, parsley, olive garlic breadcrumbs" },
      { name: "Spicy Diavola Grilled Chicken", price: 449, description: "Herbs marinated chicken with mashed potatoes, sautéed vegetables & jus sauce" },
      { name: "Grilled Fish", price: 599, tags: SEAFOOD, description: "Herbs marinated boneless fish with baby potatoes, spinach purée and lemon cream butter sauce" },
      { name: "Skewers BBQ Cottage Cheese", price: 399, description: "Herbs marinated cottage cheese with skewer vegetables & sautéed vegetables with BBQ sauce" },
    ],
  },
  {
    slug: "tandoor-temptation",
    name: "Tandoor Temptation",
    description: "A Taste of the Flames",
    image: "murg-tandoori",
    dishes: [
      { name: "Mushroom Tikka", price: 349, description: "Spiced mushrooms charred in the tandoor" },
      { name: "Stuffed Tandoori Mushroom", price: 399, description: "Mushrooms stuffed with cheese, char-grilled" },
      { name: "Paneer Tikka", price: 399, description: "Cottage cheese in spicy tandoori marinade" },
      { name: "Paneer Malai Tikka", price: 399, description: "Paneer in creamy cheese marinade" },
      { name: "Paneer Pahadi Tikka", price: 399, description: "Paneer in mint & coriander marinade" },
      { name: "Paneer Multani", price: 399, description: "Paneer in rich Multani spice marinade" },
      { name: "Veg Seekh Kabab", price: 349, description: "Minced vegetable kababs on skewers" },
      { name: "Paneer Seekh Kabab", price: 399, description: "Spiced paneer mince on skewers" },
      { name: "Paneer Dum Kabab", price: 399, description: "Paneer in rich spiced marinade, slow-cooked dum style" },
      { name: "Chicken Seekh Kabab", price: 349, description: "Spiced chicken mince on skewers" },
      { name: "Chicken Malai Tikka", price: 429, description: "Chicken in creamy cheese marinade" },
      { name: "Chicken Kalimiri Tikka", price: 429, description: "Chicken with crushed black pepper" },
      { name: "Chicken Pahadi Kabab", price: 429, description: "Chicken in mint & coriander marinade" },
      { name: "Murg Tandoori", options: halfFull(399, 749), image: "murg-tandoori", featured: true, description: "Classic whole chicken, tandoor roasted" },
      { name: "Murg Tang Talwar", price: 399, description: "Tandoori chicken leg, house special" },
      { name: "Murg Dum Kabab", price: 389, description: "Slow-cooked spiced chicken kabab" },
      { name: "Murg Rozali Kabab", price: 419, description: "Chicken in saffron & cream marinade" },
      { name: "Murg Nawabi Kabab", price: 439, description: "Royal nut & cream chicken kabab" },
      { name: "Tandoori Jhinga", price: 599, tags: SEAFOOD, description: "Prawns in tandoori spice, char-grilled" },
      { name: "Tandoori Pomfret", priceNote: AS_PER_SIZE, tags: SEAFOOD, description: "Whole pomfret in tandoori masala" },
    ],
  },
  {
    slug: "indian-main-course",
    name: "Indian Main Course",
    description: "Numaish Flavours of India",
    image: "kitchen-curry-ladle",
    dishes: [
      { name: "Sabji Banjara", price: 349, description: "Shallow fried vegetables, green & yellow combination with yogurt and nuts" },
      { name: "Sabji Diwani Handi", price: 349, description: "7 types of vegetables in spinach base" },
      { name: "Sabji Sham Savera", price: 399, description: "Two types of kofta with rich brown and greenish gravy" },
      { name: "Sabji Khasta", price: 399, description: "Golden touch of nuts, combination of vegetables tossed in clarified butter" },
      { name: "Sabji Maharaja", price: 399, description: "Vegetable balls with crushed cashew in rich radish gravy" },
      { name: "Mushroom Masala", price: 349, description: "Classic masala gravy" },
      { name: "Mushroom Laziz", price: 349, description: "A rich & creamy north Indian dish simmered in a fragrant tomato and onion gravy infused with aromatic Indian spices" },
      { name: "Punjabi Paneer Chop Masala", price: 349, description: "Cube pcs of cottage cheese, touch of yogurt in radish, rich cumin flavour" },
      { name: "Paneer Pasanda", price: 399, description: "Soft stuffed paneer filled with aromatic nuts, topped with rich luxurious gravy" },
      { name: "Paneer Lababdar", price: 349, description: "Cottage cheese cooked in a silky smooth rich tomatoes & nuts gravy" },
      { name: "Paneer Lazeez", price: 349, description: "A rich & creamy north Indian dish simmered in a fragrant tomato and onion gravy infused with aromatic Indian spices" },
      { name: "Paneer De Tukda", price: 349, description: "Traditional texture of Punjab with cumin & onion base" },
      { name: "Lasooni Palak", price: 299, description: "Spinach tossed in flavour of garlic in north Indian style" },
      { name: "Murg Rara", price: 399, description: "Bone chicken with mince in Indian herbs" },
      { name: "Murg Patiala", price: 399, description: "Shredded chicken in egg wrap in Indian herbs" },
      { name: "Murg Mussallam", options: halfFull(449, 889), description: "Whole chicken roasted, egg, minced chicken & pulao rice flavoured in Indian herbs" },
      { name: "Murg Banjara", price: 349, description: "Boneless chicken with ancient texture of cream cheese in Indian herbs" },
      { name: "Murg Maharaja", options: halfFull(449, 849), description: "Tandoori chicken with minced chicken in rich texture in Indian herbs" },
      { name: "Butter Chicken", price: 499, description: "Tandoori chicken in creamy tomato gravy" },
      { name: "Murg Nawabi", price: 449, description: "Boneless chicken in aromatic curry mix of yogurt, cream, cashew paste with royal flavours in Indian herbs" },
      { name: "Murg Bagicha", price: 349, description: "Chicken simmered in a blend of fresh herbs like mint, coriander, green chilly, yogurt in Indian spices" },
      { name: "Murgh Peshawari", price: 449, description: "Chicken in a rich Peshawari-style gravy" },
      { name: "Murgh Aagri / Malvani Sukha", price: 349, description: "Dry chicken in Aagri or Malvani masala" },
      { name: "Ghosh Nawabi", price: 599, description: "With bone mutton in a rich aromatic curry mix of yogurt, cream, cashew paste with royal flavour in Indian herbs" },
      { name: "Ghosh Rogan Josh", price: 549, description: "Kashmiri-style mutton curry" },
      { name: "Ghosh Rara", price: 549, description: "Bone mutton with mince in Indian herbs" },
      { name: "Ghosh Aagri / Malvani Sukha", price: 499, description: "Dry mutton in Aagri or Malvani masala" },
      { name: "Mangalorean Curry", options: catch3(649, 799, 699), tags: SEAFOOD, description: "Coconut & red chilli curry, Mangalore style" },
      { name: "Goan Curry", options: catch3(649, 799, 699), tags: SEAFOOD, description: "Tangy coconut curry, Goan style" },
    ],
  },
  {
    slug: "indian-breads",
    name: "Indian Breads",
    description: "Breads from Our Roots",
    image: "kitchen-dough",
    dishes: [
      { name: "Chapati", price: 24, description: "Soft whole wheat flatbread" },
      { name: "Bhakari", price: 39, description: "Traditional rustic Maharashtrian flatbread" },
      { name: "Roti", price: 39, description: "Whole wheat bread from the tandoor" },
      { name: "Butter Roti", price: 49, description: "Tandoori roti brushed with butter" },
      { name: "Laccha Paratha", price: 79, description: "Flaky layered whole wheat paratha" },
      { name: "Naan", price: 79, description: "Soft leavened tandoori bread" },
      { name: "Butter Naan", price: 99, description: "Tandoori naan brushed with butter" },
      { name: "Cheese Naan", price: 119, description: "Naan stuffed with melted cheese" },
      { name: "Cheese Garlic Naan", price: 139, description: "Cheese-stuffed naan with garlic" },
      { name: "Garlic Naan", price: 119, description: "Naan topped with chopped garlic" },
      { name: "Chura Paratha", price: 79, description: "Crushed, crisp layered paratha" },
      { name: "Roomali Roti", price: 79, description: "Paper-thin handkerchief bread" },
      { name: "Murg Kheema Paratha", price: 179, description: "Paratha stuffed with spiced chicken mince" },
    ],
  },
  {
    slug: "oriental-starter",
    name: "Oriental Starter",
    description: "Asian Beginnings",
    image: "chongqing-mala-chicken",
    dishes: [
      { name: "Veg Crispy", price: 349, description: "Crisp vegetables tossed in tangy sauce" },
      { name: "Veg Manchurian", price: 299, description: "Veg dumplings in Manchurian sauce" },
      { name: "Paneer Chilly", price: 399, description: "Paneer tossed with peppers & chilli" },
      { name: "Chicken Chilly", price: 399, description: "Chicken tossed with peppers & chilli" },
      { name: "Lollypop", price: 399, description: "Crisp fried chicken wings, Schezwan dip" },
      { name: "Honey Chilli Lotus Stem", price: 449, image: "honey-chilli-lotus-stem", featured: true, description: "Crispy fried lotus stem with sesame seeds" },
      { name: "Beijing Style Cottage Cheese", price: 399, description: "Schezwan pepper corn, dry chilly, sesame seeds & three types of bell pepper" },
      { name: "Chongqing Mala Chicken", price: 499, image: "chongqing-mala-chicken", featured: true, description: "Boneless chicken with Sichuan pepper corn, dry red chilly & three types of bell pepper" },
      { name: "Prawns Salt & Pepper", price: 499, tags: SEAFOOD, description: "Spicy black pepper with three types of bell pepper" },
      { name: "Chicken Salt & Pepper", price: 399, description: "Spicy black pepper with three types of bell pepper" },
    ],
  },
  {
    slug: "dim-sums-and-momos",
    name: "Dim Sums & Momos",
    description: "Momos & dim sum served with sesame dip / black bean dip / celery dip.",
    image: "dim-sum-steam",
    dishes: [
      { name: "Momos", options: vegChicken(349, 449), description: "Steamed dumplings with dips" },
      { name: "Dim Sum (Crystal Veg)", price: 399, description: "Delicate steamed dumplings" },
      { name: "Sea Momos", price: 549, tags: SEAFOOD, description: "A popular Nepali and Indo-Tibetan dish made by tossing steamed or fried momos in a spicy, tangy chilli sauce with onions, capsicum, and garlic" },
    ],
  },
  {
    slug: "oriental-main-course",
    name: "Oriental Main Course",
    description: "Oriental Mains",
    image: "kitchen-wok",
    dishes: [
      { name: "Fried Rice", options: vegChicken(329, 379), description: "Wok-tossed rice with vegetables" },
      { name: "Burnt Garlic Rice", options: vegChicken(349, 399), description: "Fried rice with smoky burnt garlic" },
      { name: "Hakka Noodles", options: vegChicken(329, 399), description: "Wok-tossed noodles with vegetables" },
      { name: "Stir Fried Noodles", options: vegChicken(349, 399), description: "Noodles stir-fried with veggies & sauces" },
      { name: "Pan Fried Noodles", options: vegChicken(319, 369), description: "Exotic vegetables with white garlic sauce" },
      { name: "Pad Thai Noodles", options: vegChicken(349, 449), description: "Rice stick noodles with sweet tangy sauce" },
      { name: "Mongolian Rice Noodles", options: vegChicken(349, 449), description: "Juicy rice and noodles combination with exotic vegetables" },
      { name: "Kung Pao Chicken", price: 429, description: "Boneless chicken in dry red chilli with nuts" },
      { name: "Thai Curry", options: [...vegChicken(449, 499), { label: "Prawns", price: 599 }], description: "Options of green or red curry served with steamed rice" },
      { name: "Thupka", price: 349, description: "Tibetan noodle soup with vegetables" },
    ],
  },
  {
    slug: "rice-and-biryani",
    name: "Rice & Biryani",
    description: "The Royal Grain Collection",
    image: "matka-biryani",
    dishes: [
      { name: "Steamed Rice", price: 179, description: "Plain steamed basmati rice" },
      { name: "Jeera Rice", price: 219, description: "Basmati rice tempered with cumin" },
      { name: "Veg Pulao", price: 299, description: "Fragrant rice with mixed vegetables" },
      { name: "Dal Khichdi", price: 249, description: "Comforting rice & lentil khichdi" },
      { name: "Matka Dum Biryani", options: [...vegChicken(399, 449), { label: "Mutton", price: 549 }], description: "Fragrant biryani slow-cooked in a clay pot" },
      { name: "Biryani Rice", price: 229, description: "Flavoured biryani-style rice" },
      { name: "Curd Rice", price: 349, description: "Rice in tempered curd with curry leaves" },
    ],
  },
  {
    slug: "dal",
    name: "Dal",
    description: "The Comforting Lentils",
    dishes: [
      { name: "Dal Fry", price: 229, description: "Yellow lentils with onion & tomato" },
      { name: "Dal Tadka", price: 249, description: "Yellow lentils with ghee & garlic tadka" },
      { name: "Dal Makhani", price: 299, description: "Slow-cooked black lentils with butter" },
      { name: "Sampanna Special Dal Handi Ghotala", price: 349, description: "House-special mixed dal in a handi" },
    ],
  },
  {
    slug: "mocktail",
    name: "Mocktail",
    description: "The Art of Mixology",
    image: "virgin-mojito",
    dishes: [
      { name: "Guava Spice", price: 249, description: "Guava juice with chilli & lime" },
      { name: "Fruit Punch", price: 249, description: "A vibrant drink featuring a blend of multiple fruit juices, often with a hint of fizz" },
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
      { name: "Chocolate Milkshake", price: 249, description: "Rich chocolate blended with milk" },
      { name: "Mango Milkshake", price: 249, description: "Ripe mango blended with milk" },
      { name: "Strawberry Milkshake", price: 249, description: "Strawberry blended with milk" },
      { name: "Dry Fruits Milkshake", price: 299, description: "Milk blended with mixed dry fruits" },
      { name: "Lassi", price: 129, description: "Sweet churned curd drink" },
      { name: "Butter Milk", price: 89, description: "Spiced chaas with cumin & coriander" },
    ],
  },
  {
    slug: "desserts",
    name: "Desserts",
    description: "Sweet Endings",
    image: "sizzling-brownie",
    dishes: [
      { name: "Gulab Jamun (2 pc)", price: 99, description: "Soft milk dumplings in rose syrup" },
      { name: "Ukadiche Modak (3 pc)", price: 199, image: "ukadiche-modak-still", description: "Steamed rice dumplings with coconut & jaggery" },
      { name: "Sizzling Brownie", price: 299, image: "sizzling-brownie", featured: true, description: "Hot brownie, ice cream & chocolate sauce" },
      { name: "Elaneer Payasam", price: 229, description: "Tender coconut milk pudding" },
      { name: "Ice Cream", price: 149, description: "Scoop of your favourite flavour" },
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
