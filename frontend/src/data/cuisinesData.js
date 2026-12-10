

/* =========================================================
   HALF LIGHT — CULINARY VOYAGE
   Centralized cuisine collection
   10 culinary traditions / 30 photographs
   ========================================================= */


/* =========================================================
   01 — SRI LANKAN PHOTOGRAPHY
   ========================================================= */

import sriLankanHero from "../assets/images/dining/cuisines/sri-lankan/hero 2.png";
import sriLankanSignature from "../assets/images/dining/cuisines/sri-lankan/signature-plate 2.png";
import sriLankanEditorial from "../assets/images/dining/cuisines/sri-lankan/editorial-detail 2.png";


/* =========================================================
   02 — INDIAN PHOTOGRAPHY
   ========================================================= */

import indianHero from "../assets/images/dining/cuisines/indian/hero 2.png";
import indianSignature from "../assets/images/dining/cuisines/indian/signature-plate 2.png";
import indianEditorial from "../assets/images/dining/cuisines/indian/editorial-detail 2.png";


/* =========================================================
   03 — CHINESE PHOTOGRAPHY
   ========================================================= */

import chineseHero from "../assets/images/dining/cuisines/chinese/hero 2.png";
import chineseSignature from "../assets/images/dining/cuisines/chinese/signature-plate 2.png";
import chineseEditorial from "../assets/images/dining/cuisines/chinese/editorial-detail 2.png";


/* =========================================================
   04 — ITALIAN PHOTOGRAPHY
   ========================================================= */

import italianHero from "../assets/images/dining/cuisines/italian/hero 2.png";
import italianSignature from "../assets/images/dining/cuisines/italian/signature-plate 2.png";
import italianEditorial from "../assets/images/dining/cuisines/italian/editorial-detail 2.png";


/* =========================================================
   05 — CONTINENTAL PHOTOGRAPHY
   ========================================================= */

import continentalHero from "../assets/images/dining/cuisines/continental/hero 2.png";
import continentalSignature from "../assets/images/dining/cuisines/continental/signature-plate 2.png";
import continentalEditorial from "../assets/images/dining/cuisines/continental/editorial-detail 2.png";


/* =========================================================
   06 — JAPANESE PHOTOGRAPHY
   ========================================================= */

import japaneseHero from "../assets/images/dining/cuisines/japanese/hero 2.png";
import japaneseSignature from "../assets/images/dining/cuisines/japanese/signature-plate 2.png";
import japaneseEditorial from "../assets/images/dining/cuisines/japanese/editorial-detail 2.png";


/* =========================================================
   07 — THAI PHOTOGRAPHY
   Note: Hero filename contains 02 instead of 2.
   ========================================================= */

import thaiHero from "../assets/images/dining/cuisines/thai/hero 2.png";
import thaiSignature from "../assets/images/dining/cuisines/thai/signature-plate 2.png";
import thaiEditorial from "../assets/images/dining/cuisines/thai/editorial-detail 2.png";


/* =========================================================
   08 — MEDITERRANEAN PHOTOGRAPHY
   Note: Hero filename contains 02 instead of 2.
   ========================================================= */

import mediterraneanHero from "../assets/images/dining/cuisines/mediterranean/hero 2.png";
import mediterraneanSignature from "../assets/images/dining/cuisines/mediterranean/signature-plate 2.png";
import mediterraneanEditorial from "../assets/images/dining/cuisines/mediterranean/editorial-detail 2.png";


/* =========================================================
   09 — MIDDLE EASTERN PHOTOGRAPHY
   ========================================================= */

import middleEasternHero from "../assets/images/dining/cuisines/middle-eastern/hero 2.png";
import middleEasternSignature from "../assets/images/dining/cuisines/middle-eastern/signature-plate 2.png";
import middleEasternEditorial from "../assets/images/dining/cuisines/middle-eastern/editorial-detail 2.png";


/* =========================================================
   10 — MEXICAN PHOTOGRAPHY
   ========================================================= */

import mexicanHero from "../assets/images/dining/cuisines/mexican/hero 2.png";
import mexicanSignature from "../assets/images/dining/cuisines/mexican/signature-plate 2.png";
import mexicanEditorial from "../assets/images/dining/cuisines/mexican/editorial-detail 2.png";


/* =========================================================
   CULINARY COLLECTION
   ========================================================= */

export const cuisines = [

  /* =======================================================
     01 — SRI LANKAN
     ======================================================= */

  {
    id: "sri-lankan",
    number: "01",

    name: "Sri Lankan",
    label: "Sri Lankan cuisine",

    title: "The Island Table",

    subtitle:
      "Where our story begins.",

    region: "Sri Lanka",
    origin: "Our island, our home",

    introduction:
      "A celebration of the island we call home. Fragrant spices, fresh coconut, coastal seafood and generous family-style preparations bring the warmth of Sri Lankan hospitality to the table.",

    description:
      "From delicate morning hoppers to deeply aromatic curries, discover the familiar comforts and remarkable diversity of Sri Lankan cooking.",

    characteristics: [
      "Island spices",
      "Fresh coconut",
      "Coastal ingredients",
    ],

    highlights: [
      "Rice and curry",
      "Egg hoppers",
      "Pol sambol",
      "Traditional crab curry",
      "Sri Lankan seafood preparations",
    ],

    hero: {
      image: sriLankanHero,

      alt:
        "Traditional Sri Lankan rice, curries and hoppers arranged on a sunlit tropical dining terrace",

      caption:
        "An island of flavours, brought together.",

      position: "50% 50%",
    },

    signature: {
      title: "The Morning Ritual",

      dish: "Sri Lankan Hoppers",

      localName: "Appa",

      image: sriLankanSignature,

      alt:
        "Traditional egg and plain Sri Lankan hoppers served with coconut sambol, lunu miris and coconut milk gravy",

      description:
        "Delicately crisp edges meet a soft, tender centre in this beloved Sri Lankan preparation. Egg and plain hoppers are accompanied by the warmth of lunu miris, fresh coconut sambol and comforting kiri hodi.",

      ingredients: [
        "Fermented rice batter",
        "Coconut milk",
        "Egg",
        "Coconut sambol",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "The Coastal Catch",

      dish: "Sri Lankan Crab Curry",

      image: sriLankanEditorial,

      alt:
        "Sri Lankan mud crab curry in a traditional terracotta cooking vessel with aromatic spices",

      description:
        "A rich coastal tradition shaped by fresh crab, fragrant curry leaves, coconut and carefully balanced island spices.",

      detail:
        "The fragrance of the island.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#EDE5D4",
        surface: "#F7F1E5",
        text: "#263D30",
        muted: "#536454",
        accent: "#874B36",
      },

      dark: {
        background: "#192A24",
        surface: "#23382E",
        text: "#F7ECD9",
        muted: "#C4C8AF",
        accent: "#E2B27B",
      },

      accent: "#A66B44",
      decorative: "#647C57",
    },

    layout: "heritage",

    homepageFeatured: true,
  },


  /* =======================================================
     02 — INDIAN
     ======================================================= */

  {
    id: "indian",
    number: "02",

    name: "Indian",
    label: "Indian cuisine",

    title: "The Spice Trail",

    subtitle:
      "Many regions. Endless expressions.",

    region: "India",
    origin: "From north to south",

    introduction:
      "A journey through India's extraordinary regional diversity, from richly spiced northern preparations to the comforting rice, coconut and aromatic traditions of the south.",

    description:
      "Slow-cooked curries, fragrant rice, traditional breads and thoughtful vegetarian preparations reveal a cuisine defined by balance, depth and regional identity.",

    characteristics: [
      "Regional spices",
      "Slow cooking",
      "Generous traditions",
    ],

    highlights: [
      "Hyderabadi dum biryani",
      "Butter chicken",
      "Masala dosa",
      "Tamil banana-leaf meals",
      "Chettinad chicken curry",
      "Kerala fish curry",
    ],

    hero: {
      image: indianHero,

      alt:
        "A generous collection of North and South Indian dishes including biryani, curries, naan and traditional dosas",

      caption:
        "A subcontinent of culinary traditions.",

      position: "50% 50%",
    },

    signature: {
      title: "A Tamil Feast",

      dish: "Traditional Banana Leaf Virundhu",

      localName: "Virundhu",

      image: indianSignature,

      alt:
        "Traditional Tamil vegetarian feast with rice, sambar, vegetable preparations, appalam and payasam served on a banana leaf",

      description:
        "A generous expression of Tamil hospitality. Rice, lentils, seasonal vegetables, carefully balanced curries and sweet payasam come together in the traditional banana-leaf serving ritual.",

      ingredients: [
        "Rice",
        "Lentils",
        "Seasonal vegetables",
        "Traditional spices",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "The Secrets of Chettinad",

      dish: "Chettinad Chicken Curry",

      image: indianEditorial,

      alt:
        "Traditional Chettinad chicken curry with a stone mortar and aromatic whole spices",

      description:
        "Black pepper, fennel, dried chillies and carefully roasted spices reveal the remarkable aromatic depth of Chettinad cooking.",

      detail:
        "Spices, layered with intention.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#EFE1D7",
        surface: "#F8EFE6",
        text: "#49292B",
        muted: "#795952",
        accent: "#8D403D",
      },

      dark: {
        background: "#302023",
        surface: "#40292D",
        text: "#F8E9D4",
        muted: "#D6B9A8",
        accent: "#D7AA65",
      },

      accent: "#A45B43",
      decorative: "#815052",
    },

    layout: "layered",

    homepageFeatured: true,
  },


  /* =======================================================
     03 — CHINESE
     ======================================================= */

  {
    id: "chinese",
    number: "03",

    name: "Chinese",
    label: "Chinese cuisine",

    title: "Beyond the Wok",

    subtitle:
      "Balance, technique and tradition.",

    region: "China",
    origin: "Regional Chinese traditions",

    introduction:
      "Discover the delicate balance of flavour, texture and technique that defines China's diverse regional cooking traditions. From carefully steamed delicacies to the expressive heat of the wok.",

    description:
      "Fresh ingredients, aromatic sauces and generations of culinary craftsmanship come together through dishes intended to be enjoyed and shared.",

    characteristics: [
      "Balanced flavours",
      "Precise techniques",
      "Shared dining",
    ],

    highlights: [
      "Cantonese steamed fish",
      "Kung pao chicken",
      "Mapo tofu",
      "Traditional dim sum",
      "Peking duck",
      "Xiaolongbao",
    ],

    hero: {
      image: chineseHero,

      alt:
        "Traditional Chinese steamed fish, dim sum, stir-fried dishes, noodles and fried rice in a refined jade-accented restaurant",

      caption:
        "Many traditions, beautifully balanced.",

      position: "50% 50%",
    },

    signature: {
      title: "The Art of Peking Duck",

      dish: "Peking Duck",

      localName: "Beijing Kaoya",

      image: chineseSignature,

      alt:
        "Traditional carved Peking duck with thin Mandarin pancakes, cucumber, spring onion and sweet bean sauce",

      description:
        "Delicately crisp roasted skin and tender duck are paired with thin Mandarin pancakes, cucumber, spring onion and sweet bean sauce in a celebrated Beijing dining tradition.",

      ingredients: [
        "Roasted duck",
        "Mandarin pancakes",
        "Cucumber",
        "Sweet bean sauce",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "The Art of the Fold",

      dish: "Xiaolongbao",

      image: chineseEditorial,

      alt:
        "An opened Chinese soup dumpling revealing its filling and broth beside a bamboo steamer",

      description:
        "Each delicate fold holds a small world of flavour. The craftsmanship of soup dumplings is revealed through their thin wrappers, savoury filling and carefully enclosed broth.",

      detail:
        "Patience in every fold.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#E0E8E0",
        surface: "#F0F3EA",
        text: "#203F38",
        muted: "#526D62",
        accent: "#356859",
      },

      dark: {
        background: "#172B28",
        surface: "#213C35",
        text: "#ECF2E7",
        muted: "#B7CABD",
        accent: "#94C2AB",
      },

      accent: "#568675",
      decorative: "#97554B",
    },

    layout: "precision",

    homepageFeatured: true,
  },


  /* =======================================================
     04 — ITALIAN
     ======================================================= */

  {
    id: "italian",
    number: "04",

    name: "Italian",
    label: "Italian cuisine",

    title: "From the Italian Table",

    subtitle:
      "Good ingredients. Beautiful simplicity.",

    region: "Italy",
    origin: "The Italian kitchen",

    introduction:
      "An appreciation of simple ingredients prepared with care. Italian cooking celebrates seasonality, regional character and the pleasure of gathering around a well-prepared table.",

    description:
      "Discover traditional handmade pasta, beautifully baked pizza, coastal seafood and timeless desserts, brought together through the warmth of Italian hospitality.",

    characteristics: [
      "Seasonal ingredients",
      "Handmade preparations",
      "Simple pleasures",
    ],

    highlights: [
      "Pizza Margherita",
      "Tagliatelle al ragù",
      "Risotto alla Milanese",
      "Linguine alle vongole",
      "Burrata",
      "Tiramisù",
    ],

    hero: {
      image: italianHero,

      alt:
        "Traditional Italian pizza, pasta, risotto, burrata and desserts arranged in a refined travertine dining environment",

      caption:
        "The beauty of keeping things simple.",

      position: "50% 50%",
    },

    signature: {
      title: "The Taste of the Coast",

      dish: "Linguine alle Vongole",

      localName: "Linguine alle Vongole in Bianco",

      image: italianSignature,

      alt:
        "Traditional Italian linguine with clams, garlic, olive oil and fresh parsley",

      description:
        "Fresh clams, fragrant garlic, olive oil and parsley complement delicate linguine in a preparation that celebrates the simplicity of the Italian coast.",

      ingredients: [
        "Linguine",
        "Fresh clams",
        "Olive oil",
        "Garlic and parsley",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "Layers of Indulgence",

      dish: "Traditional Tiramisù",

      image: italianEditorial,

      alt:
        "A traditional Italian tiramisu slice revealing layers of coffee-soaked ladyfingers and mascarpone",

      description:
        "Coffee-soaked savoiardi, delicate mascarpone and a fine dusting of cocoa reveal the familiar pleasures of a timeless Italian dessert.",

      detail:
        "Indulgence, one delicate layer at a time.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#EEE9DB",
        surface: "#F8F4E9",
        text: "#3D4330",
        muted: "#686C56",
        accent: "#66794D",
      },

      dark: {
        background: "#252B20",
        surface: "#323B2A",
        text: "#F3EFDD",
        muted: "#C5CCAE",
        accent: "#B5C68B",
      },

      accent: "#82936A",
      decorative: "#B99B76",
    },

    layout: "airy",

    homepageFeatured: true,
  },


  /* =======================================================
     05 — CONTINENTAL
     ======================================================= */

  {
    id: "continental",
    number: "05",

    name: "Continental",
    label: "Continental cuisine",

    title: "The European Table",

    subtitle:
      "Classic techniques. Considered elegance.",

    region: "Europe",
    origin: "French, British and Central European influences",

    introduction:
      "An exploration of classic European dining, where carefully developed sauces, precise cooking techniques and thoughtful presentation celebrate the character of each ingredient.",

    description:
      "Inspired by French, British and Central European culinary traditions, discover refined preparations that feel both familiar and quietly exceptional.",

    characteristics: [
      "Classic techniques",
      "Refined sauces",
      "Elegant presentation",
    ],

    highlights: [
      "Beef filet mignon",
      "Duck confit",
      "Wiener schnitzel",
      "Beef Wellington",
      "Gratin dauphinois",
      "Crème brûlée",
    ],

    hero: {
      image: continentalHero,

      alt:
        "Refined European dishes individually plated in an elegant champagne-toned restaurant setting",

      caption:
        "Familiar classics, thoughtfully prepared.",

      position: "50% 50%",
    },

    signature: {
      title: "The Art of Wellington",

      dish: "Beef Wellington",

      localName: "Classic Beef Wellington",

      image: continentalSignature,

      alt:
        "Sliced Beef Wellington revealing tender beef, mushroom duxelles and golden puff pastry",

      description:
        "Tender beef, savoury mushroom duxelles and delicate golden pastry come together in a preparation that celebrates precision, timing and thoughtful culinary craftsmanship.",

      ingredients: [
        "Beef tenderloin",
        "Mushroom duxelles",
        "Puff pastry",
        "Red-wine jus",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "Beneath the Caramel",

      dish: "Crème Brûlée",

      image: continentalEditorial,

      alt:
        "Classic French crème brûlée with a delicately cracked caramel surface revealing vanilla custard",

      description:
        "A delicate caramel crust gives way to smooth vanilla custard, revealing the timeless pleasure of contrasting textures.",

      detail:
        "A small moment of indulgence.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#ECE7E0",
        surface: "#F7F3EC",
        text: "#433B32",
        muted: "#75695D",
        accent: "#856541",
      },

      dark: {
        background: "#2C2925",
        surface: "#39342F",
        text: "#F6EBDA",
        muted: "#D0C1AE",
        accent: "#D9B47C",
      },

      accent: "#B39A76",
      decorative: "#8A9291",
    },

    layout: "classic",

    homepageFeatured: false,
  },


  /* =======================================================
     06 — JAPANESE
     ======================================================= */

  {
    id: "japanese",
    number: "06",

    name: "Japanese",
    label: "Japanese cuisine",

    title: "The Art of Simplicity",

    subtitle:
      "Quiet precision in every detail.",

    region: "Japan",
    origin: "The Japanese table",

    introduction:
      "An appreciation of balance, seasonality and quiet culinary precision. Japanese cooking celebrates the natural character of ingredients through techniques that are both delicate and deeply considered.",

    description:
      "From carefully prepared sushi to delicately crisp tempura and traditional grilled eel, discover the elegance of restraint and thoughtful preparation.",

    characteristics: [
      "Seasonality",
      "Delicate precision",
      "Natural flavours",
    ],

    highlights: [
      "Traditional nigiri",
      "Sashimi",
      "Ebi tempura",
      "Miso-glazed fish",
      "Unajū",
      "Zaru soba",
    ],

    hero: {
      image: japaneseHero,

      alt:
        "Traditional Japanese sushi, sashimi, tempura and seasonal preparations in a refined timber and shoji-screen dining environment",

      caption:
        "Where simplicity becomes an art.",

      position: "50% 50%",
    },

    signature: {
      title: "The Art of Kabayaki",

      dish: "Unajū",

      localName: "Unajū",

      image: japaneseSignature,

      alt:
        "Traditional Japanese glazed grilled freshwater eel over rice in a black lacquered serving box",

      description:
        "Tender grilled freshwater eel is carefully glazed with a savoury-sweet kabayaki sauce and served over steamed rice in a traditional lacquered box.",

      ingredients: [
        "Freshwater eel",
        "Japanese rice",
        "Kabayaki glaze",
        "Sansho",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "The Delicate Crisp",

      dish: "Traditional Tempura",

      image: japaneseEditorial,

      alt:
        "Delicately battered Japanese prawn and vegetable tempura served on traditional stoneware",

      description:
        "A remarkably light batter preserves the natural character of prawns and seasonal vegetables, creating a delicate contrast between crispness and tenderness.",

      detail:
        "Lightness, achieved through precision.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#E9E8E0",
        surface: "#F5F3EB",
        text: "#343D36",
        muted: "#666F64",
        accent: "#6F533D",
      },

      dark: {
        background: "#202622",
        surface: "#2B342D",
        text: "#F1EFE4",
        muted: "#C5CBBE",
        accent: "#C5AB86",
      },

      accent: "#89947B",
      decorative: "#A78D74",
    },

    layout: "minimal",

    homepageFeatured: true,
  },


  /* =======================================================
     07 — THAI
     ======================================================= */

  {
    id: "thai",
    number: "07",

    name: "Thai",
    label: "Thai cuisine",

    title: "A Balance of Flavours",

    subtitle:
      "Aromatic, vibrant and beautifully balanced.",

    region: "Thailand",
    origin: "Northern and central Thai traditions",

    introduction:
      "A celebration of the remarkable balance between sweet, sour, salty and spicy. Fresh herbs, fragrant aromatics and coconut-based preparations bring depth and brightness to the Thai table.",

    description:
      "Discover familiar favourites alongside regional specialities, from aromatic soups and curries to the comforting warmth of northern Thai noodles.",

    characteristics: [
      "Fresh aromatics",
      "Balanced flavours",
      "Tropical ingredients",
    ],

    highlights: [
      "Tom yum goong",
      "Pad Thai",
      "Thai green curry",
      "Massaman curry",
      "Khao soi gai",
      "Mango sticky rice",
    ],

    hero: {
      image: thaiHero,

      alt:
        "Traditional Thai soups, curries, noodles, grilled dishes and fresh salads in a warm terracotta and teak restaurant",

      caption:
        "An expressive harmony of flavours.",

      position: "50% 50%",
    },

    signature: {
      title: "The Northern Bowl",

      dish: "Khao Soi Gai",

      localName: "Khao Soi Gai",

      image: thaiSignature,

      alt:
        "Northern Thai coconut curry chicken noodle soup with crispy egg noodles, lime and pickled mustard greens",

      description:
        "A comforting Northern Thai preparation combining aromatic coconut curry broth, tender chicken, soft egg noodles and a delicate crown of crispy noodles.",

      ingredients: [
        "Coconut curry broth",
        "Chicken",
        "Egg noodles",
        "Traditional accompaniments",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "Golden Sweetness",

      dish: "Mango Sticky Rice",

      image: thaiEditorial,

      alt:
        "Ripe golden Thai mango with coconut-infused sticky rice and a delicate coconut cream topping",

      description:
        "Fresh golden mango meets fragrant coconut-infused glutinous rice in a beautifully simple expression of Thailand's tropical dessert traditions.",

      detail:
        "The sweetness of the tropics.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#F0E2CF",
        surface: "#FAF0DE",
        text: "#47382A",
        muted: "#77644E",
        accent: "#A05C36",
      },

      dark: {
        background: "#302820",
        surface: "#433327",
        text: "#FFF0D7",
        muted: "#D7C0A3",
        accent: "#E5B46B",
      },

      accent: "#C58C42",
      decorative: "#477F7D",
    },

    layout: "expressive",

    homepageFeatured: false,
  },


  /* =======================================================
     08 — MEDITERRANEAN
     ======================================================= */

  {
    id: "mediterranean",
    number: "08",

    name: "Mediterranean",
    label: "Mediterranean cuisine",

    title: "The Sunlit Table",

    subtitle:
      "Inspired by life beside the sea.",

    region: "Mediterranean Europe",
    origin: "Greece, Spain and Southern France",

    introduction:
      "Sun-ripened ingredients, fresh seafood and the unmistakable warmth of coastal dining. Discover Mediterranean traditions shaped by the sea, seasonal produce and the generosity of shared tables.",

    description:
      "Greek, Spanish and Provençal preparations come together through natural ingredients, fragrant olive oil and the pleasure of unhurried dining.",

    characteristics: [
      "Coastal seafood",
      "Extra-virgin olive oil",
      "Seasonal produce",
    ],

    highlights: [
      "Seafood paella",
      "Greek grilled octopus",
      "Horiatiki salad",
      "Moussaka",
      "Marseille-style bouillabaisse",
      "Provençal ratatouille",
    ],

    hero: {
      image: mediterraneanHero,

      alt:
        "Mediterranean seafood paella, grilled octopus and regional dishes in a sunlit coastal limestone dining loggia",

      caption:
        "The warmth of a Mediterranean afternoon.",

      position: "50% 50%",
    },

    signature: {
      title: "Treasures of the Sea",

      dish: "Marseille-style Bouillabaisse",

      localName: "Bouillabaisse",

      image: mediterraneanSignature,

      alt:
        "Traditional Marseille-style cooked fish and potatoes served with saffron fish broth, rouille and toasted bread",

      description:
        "A celebrated Provençal tradition bringing together delicate Mediterranean fish, aromatic saffron broth, toasted bread and traditional rouille.",

      ingredients: [
        "Mediterranean fish",
        "Saffron broth",
        "Garlic-rubbed bread",
        "Rouille",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "Liquid Gold",

      dish: "Mediterranean Olive Oil",

      image: mediterraneanEditorial,

      alt:
        "Golden extra-virgin olive oil with freshly torn artisan bread and Mediterranean olives on a sunlit stone surface",

      description:
        "A quiet appreciation of extra-virgin olive oil, freshly torn country bread and olives. Simple ingredients that express the timeless character of Mediterranean cooking.",

      detail:
        "The beauty of essential ingredients.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#E3E9E8",
        surface: "#F3F5EE",
        text: "#284652",
        muted: "#5B7177",
        accent: "#426F86",
      },

      dark: {
        background: "#20323B",
        surface: "#2B434C",
        text: "#F0F2E9",
        muted: "#B9CCD0",
        accent: "#9BC5CF",
      },

      accent: "#7297A6",
      decorative: "#C5A16D",
    },

    layout: "coastal",

    homepageFeatured: false,
  },


  /* =======================================================
     09 — MIDDLE EASTERN
     ======================================================= */

  {
    id: "middle-eastern",
    number: "09",

    name: "Middle Eastern",
    label: "Middle Eastern cuisine",

    title: "The Art of Sharing",

    subtitle:
      "Hospitality in its most generous form.",

    region: "The Middle East",
    origin: "Levantine and Arabian traditions",

    introduction:
      "A generous table shaped by aromatic rice, fragrant spices, freshly prepared mezze and the pleasure of sharing. Discover culinary traditions in which hospitality is an essential part of the experience.",

    description:
      "From Levantine charcoal grills and mezze to Arabian rice preparations and delicate traditional desserts, explore the warmth of Middle Eastern dining.",

    characteristics: [
      "Shared dining",
      "Aromatic spices",
      "Traditional mezze",
    ],

    highlights: [
      "Saudi lamb kabsa",
      "Shish tawook",
      "Traditional hummus",
      "Muhammara",
      "Jordanian mansaf",
      "Traditional knafeh",
    ],

    hero: {
      image: middleEasternHero,

      alt:
        "Middle Eastern lamb kabsa, charcoal-grilled meats and traditional mezze in a refined contemporary restaurant",

      caption:
        "A generous table is an invitation.",

      position: "50% 50%",
    },

    signature: {
      title: "The Jordanian Feast",

      dish: "Traditional Mansaf",

      localName: "Mansaf",

      image: middleEasternSignature,

      alt:
        "Traditional Jordanian mansaf with tender lamb, rice, shrak bread, toasted nuts and jameed yoghurt sauce",

      description:
        "Tender lamb, delicately prepared rice, thin shrak bread and distinctive fermented jameed sauce come together in a cherished expression of Jordanian hospitality.",

      ingredients: [
        "Tender lamb",
        "Jameed sauce",
        "Rice",
        "Shrak bread",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "Threads of Gold",

      dish: "Knafeh Khishneh",

      image: middleEasternEditorial,

      alt:
        "Golden shredded kataifi pastry with soft white cheese and crushed pistachios served on burgundy ceramic",

      description:
        "Delicate golden pastry strands surround warm, soft cheese, finished with fragrant syrup and a scattering of crushed pistachios.",

      detail:
        "A delicate tradition, woven in gold.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#EDE1D5",
        surface: "#F7EEE4",
        text: "#47343E",
        muted: "#77616A",
        accent: "#82594F",
      },

      dark: {
        background: "#30252D",
        surface: "#42313D",
        text: "#F6E9D9",
        muted: "#D6BFB5",
        accent: "#D6AF79",
      },

      accent: "#A47A57",
      decorative: "#765060",
    },

    layout: "communal",

    homepageFeatured: false,
  },


  /* =======================================================
     10 — MEXICAN
     ======================================================= */

  {
    id: "mexican",
    number: "10",

    name: "Mexican",
    label: "Mexican cuisine",

    title: "Colours of the Earth",

    subtitle:
      "An expression of heritage and craftsmanship.",

    region: "Mexico",
    origin: "Regional Mexican culinary traditions",

    introduction:
      "A vibrant culinary heritage rooted in maize, regional chillies, traditional cooking techniques and beautifully expressive natural ingredients. Mexican cooking celebrates both complexity and everyday simplicity.",

    description:
      "Discover traditional mole, handmade corn tortillas, regional slow-cooked preparations and the distinctive flavours of a cuisine shaped by generations of craftsmanship.",

    characteristics: [
      "Native maize",
      "Regional chillies",
      "Traditional craftsmanship",
    ],

    highlights: [
      "Mole poblano",
      "Tacos al pastor",
      "Cochinita pibil",
      "Pozole rojo",
      "Chiles en Nogada",
      "Handmade corn tortillas",
    ],

    hero: {
      image: mexicanHero,

      alt:
        "Traditional Mexican mole poblano, tacos al pastor, pozole, tamales and regional dishes in a contemporary Mexican restaurant",

      caption:
        "A celebration of colour, earth and heritage.",

      position: "50% 50%",
    },

    signature: {
      title: "The Colours of Puebla",

      dish: "Chiles en Nogada",

      localName: "Chiles en Nogada",

      image: mexicanSignature,

      alt:
        "Traditional stuffed poblano chilli with creamy walnut sauce, fresh pomegranate and parsley on a Talavera-inspired ceramic plate",

      description:
        "A traditional Puebla preparation where roasted poblano, savoury meat-and-fruit picadillo, delicate walnut sauce and ruby-red pomegranate create a beautifully distinctive culinary experience.",

      ingredients: [
        "Poblano chilli",
        "Traditional picadillo",
        "Fresh walnut sauce",
        "Pomegranate",
      ],

      position: "50% 50%",
    },

    editorial: {
      title: "From Earth to Masa",

      dish: "Handmade Corn Tortillas",

      image: mexicanEditorial,

      alt:
        "Traditional wooden tortilla press with freshly flattened corn masa, yellow and blue corn tortillas, and dried maize kernels",

      description:
        "From maize to masa and finally to the handmade tortilla, this fundamental preparation reveals the enduring relationship between authentic ingredients, traditional tools and culinary craftsmanship.",

      detail:
        "Every memorable dish begins somewhere.",

      position: "50% 50%",
    },

    palette: {
      light: {
        background: "#EEDFD6",
        surface: "#FAEEE5",
        text: "#4D332D",
        muted: "#805F53",
        accent: "#A04D3C",
      },

      dark: {
        background: "#352722",
        surface: "#49342B",
        text: "#F8E8D7",
        muted: "#D9BBA7",
        accent: "#E1A47C",
      },

      accent: "#BA765A",
      decorative: "#496E87",
    },

    layout: "artisan",

    homepageFeatured: false,
  },

];


/* =========================================================
   COLLECTION METADATA
   ========================================================= */

export const culinaryVoyage = {
  title: "Culinary Voyage",

  eyebrow: "The Half Light Table",

  headline: "Ten traditions. One table.",

  accent: "A world worth discovering.",

  description:
    "From the island we call home to kitchens across the world, discover ten distinctive culinary traditions through the ingredients, techniques and stories that make each one remarkable.",

  closingTitle:
    "Every flavour has a story.",

  closingDescription:
    "Different ingredients, different traditions, one shared pleasure: the experience of gathering around a thoughtfully prepared table.",

  venueId: "ember-dining",

  sectionId: "culinary-traditions",

  totalCuisines: cuisines.length,

  totalPhotographs: cuisines.length * 3,
};


/* =========================================================
   DERIVED COLLECTIONS
   ========================================================= */

/*
   Used by Ember Dining to display the complete list
   without maintaining duplicate cuisine names.
*/

export const cuisineHighlights = cuisines.map(
  (cuisine) => cuisine.label
);


/*
   Used by the homepage for a curated preview
   instead of displaying all ten cuisines.
*/

export const featuredCuisines = cuisines.filter(
  (cuisine) => cuisine.homepageFeatured
);


/*
   Lightweight directory information for navigation.
*/

export const cuisineDirectory = cuisines.map(
  (cuisine) => ({
    id: cuisine.id,
    number: cuisine.number,
    name: cuisine.name,
    title: cuisine.title,
    region: cuisine.region,
  })
);


/* =========================================================
   COLLECTION HELPERS
   ========================================================= */

export function getCuisine(id) {
  return cuisines.find(
    (cuisine) => cuisine.id === id
  );
}


export function getNextCuisine(id) {
  const index = cuisines.findIndex(
    (cuisine) => cuisine.id === id
  );

  if (
    index === -1 ||
    index === cuisines.length - 1
  ) {
    return null;
  }

  return cuisines[index + 1];
}


export function getPreviousCuisine(id) {
  const index = cuisines.findIndex(
    (cuisine) => cuisine.id === id
  );

  if (index <= 0) {
    return null;
  }

  return cuisines[index - 1];
}


/* =========================================================
   DEFAULT EXPORT
   ========================================================= */

export default cuisines;

