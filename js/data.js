// ==========================================================================
// Flavor Land Food Solutions — Static & Initial Data Module (Vanilla JS)
// ==========================================================================

import { EXPANDED_MENU_CATALOG } from './menu-catalog.js';

export const IMAGES = {
  heroBuffet: '/src/assets/images/hero_catering_buffet_1796456511190.jpg',
  corporateDining: '/src/assets/images/service_corporate_dining_1796456512865.jpg',
  industrialCanteen: '/src/assets/images/service_industrial_canteen_1796458867211.jpg',
  weddingFeast: '/src/assets/images/service_wedding_feast_1796456514722.jpg',
  collegeCampus: '/src/assets/images/service_college_campus_1796458868757.jpg',
  birthdayParty: '/src/assets/images/service_birthday_party_1796458868013.jpg',
  outdoorLive: '/src/assets/images/service_outdoor_live_1796458868659.jpg',
  eventProofCorporate: '/src/assets/images/gallery_event_proof_corporate_1796458870525.jpg',
  eventProofBanquet: '/src/assets/images/gallery_event_proof_banquet_1796458871286.jpg',
  southIndianMeals: '/src/assets/images/gallery_south_indian_meals_1796456516016.jpg',
  northIndianBiryani: '/src/assets/images/gallery_north_indian_biryani_1796456515690.jpg',
  hygieneKitchen: '/src/assets/images/gallery_hygiene_kitchen_1796456515261.jpg',
  occasionHousewarming: '/src/assets/images/occasion_housewarming_feast_1796630751235.jpg',
  occasionFestival: '/src/assets/images/occasion_festival_sweets_1796630751962.jpg',
  occasionOnam: '/src/assets/images/occasion_onam_sadhya_1796630752890.jpg',
  occasionKidsParty: '/src/assets/images/occasion_kids_party_spread_1796630754241.jpg',
  occasionChristmasNewYear: '/src/assets/images/occasion_christmas_newyear_1796630754522.jpg',
  occasionFamily: '/src/assets/images/occasion_family_gettogether_1796630756080.jpg',
  occasionIftar: '/src/assets/images/occasion_iftar_ramadan_1796632250563.jpg',
  occasionBachelor: '/src/assets/images/occasion_bachelor_party_1796632252033.jpg',
  occasionEngagement: '/src/assets/images/occasion_engagement_buffet_1796632252028.jpg',
  occasionBabyShower: '/src/assets/images/occasion_baby_shower_1796632253091.jpg',
};

export const COMPANY_INFO = {
  brandShort: 'Flavor Land',
  brandFull: 'Flavor Land Food Solutions',
  tagline: 'Taste the Joy',
  addressLine1: 'Plot No. 17, Reliable Prime City, Chikkanamangala Road',
  addressLine2: 'Electronic City Phase 2, Bengaluru – 560099',
  fullAddress:
    'Plot No. 17, Reliable Prime City, Chikkanamangala Road, Electronic City Phase 2, Bengaluru – 560099',
  primaryWhatsappDigits: '919356077913',
};

export const HERO_SLIDES = [
  {
    image: IMAGES.heroBuffet,
    alt: 'Grand Indian and multi-cuisine catering buffet spread with gleaming chafing dishes',
    caption: 'Grand Multi-Cuisine Buffets & Corporate Galas',
  },
  {
    image: IMAGES.weddingFeast,
    alt: 'Traditional Indian wedding and outdoor garden reception banquet setup',
    caption: 'Wedding Feasts & Open-Air Garden Receptions',
  },
  {
    image: IMAGES.corporateDining,
    alt: 'Modern corporate IT park cafeteria dining service in Bengaluru',
    caption: 'Daily Corporate & IT Park Cafeteria Dining',
  },
  {
    image: IMAGES.outdoorLive,
    alt: 'Twilight outdoor live tandoor and dosa cooking counters with chefs',
    caption: 'Live Tandoor, Dosa & Chaat Chef Counters',
  },
  {
    image: IMAGES.southIndianMeals,
    alt: 'Authentic South Indian festive banana-leaf meal with dosa, idli, vada, and payasam',
    caption: 'Authentic South Indian Banana-Leaf Hospitality',
  },
  {
    image: IMAGES.northIndianBiryani,
    alt: 'Royal saffron Hyderabadi dum biryani, tandoori platters, and North Indian curries',
    caption: 'Royal Dum Biryani, Tandoor & Indo-Chinese Spreads',
  },
];

export const TEAM_MEMBERS = [
  {
    id: 'team-1',
    name: 'Aishwarya',
    designation: 'Director',
    phone: '+91-9356077913',
    whatsappDigits: '919356077913',
  },
  {
    id: 'team-2',
    name: 'Sk Hayath Basha',
    designation: 'General Manager (GM)',
    phone: '+91-8500557530',
    whatsappDigits: '918500557530',
  },
  {
    id: 'team-3',
    name: 'Ramkumar',
    designation: 'Operation Head',
    phone: '+91-6281407293',
    whatsappDigits: '916281407293',
  },
];

export const STRENGTHS = [
  {
    index: '01',
    title: 'Three-Stage Raw Material Sorting',
    detail:
      'Every batch of vegetables, fruits, dairy, and dry groceries passes dry sorting, primary inspection, and secondary sanitization before entering our cooking bays.',
  },
  {
    index: '02',
    title: '5-S Kitchen & Food-Safety Discipline',
    detail:
      'Structured stainless-steel preparation zones, dedicated Veg and Non-Veg cooking lines, temperature-checked storage, and uniformed chefs with hairnets and gloves.',
  },
  {
    index: '03',
    title: 'Menu Engineering & Nutrition Balance',
    detail:
      'Rotating weekly corporate menus and customizable wedding banquets designed to keep flavor authentic, oil balanced, and zero artificial preservatives.',
  },
  {
    index: '04',
    title: 'On-Time High-Volume Execution',
    detail:
      'Insulated food transport, calibrated shift scheduling, and experienced site supervisors ensure meals arrive piping hot across Electronic City and Bengaluru.',
  },
];

export const COMPLIANCE_STANDARDS = [
  { name: 'FSSAI Standards', note: 'Food Safety & Hygiene Compliance' },
  { name: 'ISO 22000 Practices', note: 'Food Safety Management Protocol' },
  { name: 'ISO 9001 Quality', note: 'Consistent Process Assurance' },
  { name: 'HACCP Controls', note: 'Hazard & Temperature Monitoring' },
];

export const HOSPITALITY_QUOTES = [
  'Good food is the foundation of genuine happiness—and sharing it turns every gathering into a cherished memory.',
  'Great catering is remembered long after the last plate is cleared—through warmth, freshness, and care in every serving.',
  'When authentic flavors meet spotless hospitality, every meal becomes a celebration worth remembering.',
];

export const CUISINES = [
  'South Indian',
  'North Indian',
  'Indian',
  'Chinese',
  'Continental',
];
export const MEAL_CATEGORIES = [
  'Breakfast',
  'Lunch',
  'Dinner',
  'Snacks',
  'Beverages',
  'Desserts',
];

export const INITIAL_SERVICES = [
  {
    id: 'srv-corporate',
    code: '01',
    title: 'Corporate & IT Sector Catering',
    shortTag: 'Daily Cafeterias & Executive Dining',
    description:
      'End-to-end daily meal programs, rotating multi-cuisine menus, executive boardroom lunches, and team celebration buffets designed for IT parks and corporate campuses across Electronic City and Bengaluru.',
    capacity: '100 to 5,000+ employees daily',
    highlights: [
      'Weekly rotating South Indian, North Indian, and Chinese menus',
      'Dedicated on-site serving crew in food-grade uniforms',
      'Strict punctuality for breakfast, lunch, and evening tea shifts',
    ],
    image: IMAGES.corporateDining,
    active: true,
  },
  {
    id: 'srv-industrial',
    code: '02',
    title: 'Industrial & Manufacturing Catering',
    shortTag: 'Round-the-Clock Factory Canteens',
    description:
      'High-volume, energy-balanced canteen meals built for manufacturing units, warehouses, and logistics hubs with rigorous multi-shift hygiene protocols.',
    capacity: '250 to 4,000+ meals per shift',
    highlights: [
      'Multi-shift breakfast, lunch, dinner, and night-shift supper coverage',
      'Nutritious, hearty portions prepared in bulk stainless-steel kitchens',
      '5-S kitchen organization and full food-safety traceability',
    ],
    image: IMAGES.industrialCanteen,
    active: true,
  },
  {
    id: 'srv-wedding',
    code: '03',
    title: 'Wedding & Reception Catering',
    shortTag: 'Traditional Feasts & Grand Receptions',
    description:
      'Memorable culinary hospitality for engagements, muhurthams, and grand evening receptions—from banana-leaf feasts to lavish multi-cuisine buffets.',
    capacity: '200 to 3,000+ wedding guests',
    highlights: [
      'Authentic banana-leaf wedding sadhya and royal North Indian spreads',
      'Live dosa, chaat, tandoor, and dessert counters',
      'Coordinated buffet linen styling and uniformed hospitality stewards',
    ],
    image: IMAGES.weddingFeast,
    active: true,
  },
  {
    id: 'srv-events',
    code: '04',
    title: 'Events & Social Gatherings',
    shortTag: 'Housewarmings, Anniversaries & Galas',
    description:
      'Tailored menus and seamless buffet styling for housewarmings, naming ceremonies, milestone anniversaries, festival dinners, and corporate annual days.',
    capacity: '50 to 1,500+ guests',
    highlights: [
      'Flexible veg and non-veg menu customization for every budget',
      'Complete crockery, chafing dishes, buffet tables, and clean-up',
      'Dedicated event captain from setup to wrap-up',
    ],
    image: IMAGES.heroBuffet,
    active: true,
  },
  {
    id: 'srv-birthday',
    code: '05',
    title: 'Birthday Parties & Celebrations',
    shortTag: 'Family Buffets & Live Snack Bars',
    description:
      'Crowd-pleasing menus crafted for children and adults alike—combining crispy Indo-Chinese starters, chaat counters, comforting Indian mains, and desserts.',
    capacity: '40 to 500 guests',
    highlights: [
      'Kid-friendly snacks, noodles, mini dosas, and mocktail counters',
      'Hygienic home, apartment clubhouse, or banquet hall service',
      'Timely hot-box delivery or full-service staffed buffet',
    ],
    image: IMAGES.birthdayParty,
    active: true,
  },
  {
    id: 'srv-education',
    code: '06',
    title: 'School, College & University Catering',
    shortTag: 'Campus Dining & Hostel Mess Operations',
    description:
      'Balanced, wholesome, student-friendly dining programs for schools, engineering colleges, and residential university campuses with transparent sourcing.',
    capacity: '300 to 3,500+ students daily',
    highlights: [
      'Nutritionist-guided menus rich in protein, fresh produce, and grains',
      'Zero artificial preservatives and strict oil-reuse controls',
      'Special festive menus for campus events and convocations',
    ],
    image: IMAGES.collegeCampus,
    active: true,
  },
  {
    id: 'srv-outdoor',
    code: '07',
    title: 'Outdoor & Live Counter Catering',
    shortTag: 'Open-Air Venues & Live Chef Stations',
    description:
      'Self-sufficient outdoor catering equipped for farmhouses, lawns, exhibitions, and open grounds—bringing hot, freshly grilled and griddled dishes live.',
    capacity: '100 to 2,500+ guests',
    highlights: [
      'Insulated food transport and on-site live cooking stations',
      'Freshly grilled tandoor, hot dosa, pav bhaji, and chaat stalls',
      'Complete water, handwash, and waste-disposal management',
    ],
    image: IMAGES.outdoorLive,
    active: true,
  },
  {
    id: 'srv-cafeteria',
    code: '08',
    title: 'Cafeteria & Pantry Management',
    shortTag: 'Turnkey Kitchen Setup & Operations',
    description:
      'Complete kitchen operations and pantry management for commercial campuses, covering 3-stage produce sorting, compliance audits, and staff training.',
    capacity: 'Dedicated site teams across Bengaluru',
    highlights: [
      '3-stage raw material sorting (dry, primary, and secondary)',
      'Temperature-logged dairy, produce, and cooked food handling',
      'Transparent monthly billing and daily quality audits',
    ],
    image: IMAGES.hygieneKitchen,
    active: true,
  },
];

const SIGNATURE_MENU_ITEMS = [
  // BREAKFAST
  { id: 'm-01', name: 'Soft Mallige Idli & Medu Vada', cuisine: 'South Indian', category: 'Breakfast', dietary: 'Veg', description: 'Steamed jasmine-soft idlis paired with crispy urad dal vada, tiffin sambar, and fresh coconut chutney.', available: true, signature: true },
  { id: 'm-02', name: 'Crispy Masala Dosa (Live Counter)', cuisine: 'South Indian', category: 'Breakfast', dietary: 'Veg', description: 'Golden fermented crepe filled with tempered potato-onion palya, served hot with red garlic and coconut chutneys.', available: true, signature: true },
  { id: 'm-03', name: 'Ghee Ven Pongal & Kesari Bath', cuisine: 'South Indian', category: 'Breakfast', dietary: 'Veg', description: 'Pepper-cumin cashew khara pongal paired with saffron-infused pineapple rava kesari.', available: true },
  { id: 'm-04', name: 'Poori with Potato Saagu', cuisine: 'South Indian', category: 'Breakfast', dietary: 'Veg', description: 'Puffed golden wheat pooris accompanied by aromatic Karnataka-style vegetable saagu.', available: true },
  { id: 'm-05', name: 'Rava Upma & Thatte Idli Combo', cuisine: 'South Indian', category: 'Breakfast', dietary: 'Veg', description: 'Traditional roasted semolina upma and signature Bengaluru flat idlis with spiced podi and ghee.', available: true },
  { id: 'm-06', name: 'Aloo & Paneer Paratha with Curd', cuisine: 'North Indian', category: 'Breakfast', dietary: 'Veg', description: 'Stuffed whole-wheat griddled parathas served with thick curd, white butter, and mango pickle.', available: true },
  { id: 'm-07', name: 'Chole Bhature', cuisine: 'North Indian', category: 'Breakfast', dietary: 'Veg', description: 'Fluffy bhaturas paired with slow-simmered Amritsari chickpea curry and pickled onions.', available: true },
  { id: 'm-08', name: 'Kanda Poha & Veg Cutlet', cuisine: 'Indian', category: 'Breakfast', dietary: 'Veg', description: 'Light flattened rice tempered with curry leaves, peanuts, and lemon, paired with crisp vegetable cutlets.', available: true },
  { id: 'm-09', name: 'Masala Omelette & Egg Bhurji Toast', cuisine: 'Indian', category: 'Breakfast', dietary: 'Non-Veg', description: 'Freshly whisked spiced Indian masala omelette and street-style egg bhurji served with toasted bread.', available: true },
  { id: 'm-10', name: 'Chicken Keema Paratha', cuisine: 'North Indian', category: 'Breakfast', dietary: 'Non-Veg', description: 'Flaky whole-wheat flatbread stuffed with mildly spiced minced chicken, served with mint raita.', available: true },
  // LUNCH
  { id: 'm-11', name: 'Traditional South Indian Banana Leaf Meals', cuisine: 'South Indian', category: 'Lunch', dietary: 'Veg', description: 'Steamed sona masoori rice, sambar, rasam, two seasonal poriyals, kootu, kosambari, papadam, curd, and payasam.', available: true, signature: true },
  { id: 'm-12', name: 'Karnataka Bisibele Bath & Boondi', cuisine: 'South Indian', category: 'Lunch', dietary: 'Veg', description: 'Slow-cooked rice, toor dal, tamarind, and freshly roasted masala topped with ghee and spiced khara boondi.', available: true },
  { id: 'm-13', name: 'Chettinad Chicken Curry with Steamed Rice', cuisine: 'South Indian', category: 'Lunch', dietary: 'Non-Veg', description: 'Aromatic stone-ground black pepper, fennel, and coconut masala simmered with tender bone-in chicken.', available: true, signature: true },
  { id: 'm-14', name: 'Andhra Style Chicken Dum Biryani', cuisine: 'South Indian', category: 'Lunch', dietary: 'Non-Veg', description: 'Fragrant basmati rice layered with spicy marinated chicken, fried onions, and mint, served with mirchi ka salan and raita.', available: true, signature: true },
  { id: 'm-15', name: 'Tawa Seer Fish Fry & Malabar Curry', cuisine: 'South Indian', category: 'Lunch', dietary: 'Non-Veg', description: 'Coastal spice-crusted fish fillet seared on a tawa alongside tangy coconut-curry leaf fish gravy.', available: true },
  { id: 'm-16', name: 'Paneer Butter Masala & Butter Naan', cuisine: 'North Indian', category: 'Lunch', dietary: 'Veg', description: 'Cottage cheese cubes folded into a velvety tomato-cashew makhani gravy with clay-oven butter naan.', available: true, signature: true },
  { id: 'm-17', name: 'Dal Makhani & Jeera Pulao', cuisine: 'North Indian', category: 'Lunch', dietary: 'Veg', description: 'Overnight slow-simmered black urad lentils finished with cream and butter, paired with cumin-tempered basmati.', available: true },
  { id: 'm-18', name: 'Veg Subz Dum Biryani', cuisine: 'Indian', category: 'Lunch', dietary: 'Veg', description: 'Saffron-infused basmati rice dum-cooked with garden vegetables, paneer, and whole garam masala.', available: true },
  { id: 'm-19', name: 'Old Delhi Butter Chicken', cuisine: 'North Indian', category: 'Lunch', dietary: 'Non-Veg', description: 'Char-grilled tandoori chicken tikka simmered in rich fenugreek-scented tomato butter gravy.', available: true, signature: true },
  { id: 'm-20', name: 'Hyderabadi Mutton Dum Biryani', cuisine: 'Indian', category: 'Lunch', dietary: 'Non-Veg', description: 'Royal saffron basmati layered over tender slow-cooked spiced mutton, sealed and steamed in traditional handis.', available: true, signature: true },
  { id: 'm-21', name: 'Veg Schezwan Fried Rice & Manchurian Gravy', cuisine: 'Chinese', category: 'Lunch', dietary: 'Veg', description: 'Wok-tossed aromatic rice with crunchy spring vegetables served alongside savoury vegetable Manchurian gravy.', available: true },
  { id: 'm-22', name: 'Chicken Hakka Noodles & Chilli Chicken Gravy', cuisine: 'Chinese', category: 'Lunch', dietary: 'Non-Veg', description: 'Smoky stir-fried noodles tossed with shredded chicken and bell peppers, paired with classic chilli chicken.', available: true },
  // DINNER
  { id: 'm-23', name: 'Kadai Paneer & Assorted Indian Breads', cuisine: 'North Indian', category: 'Dinner', dietary: 'Veg', description: 'Paneer and crisp capsicum tossed in freshly pounded coriander-red chilli masala, served with phulka, roti, and garlic naan.', available: true },
  { id: 'm-24', name: 'Palak Paneer & Dal Tadka', cuisine: 'North Indian', category: 'Dinner', dietary: 'Veg', description: 'Vibrant iron-rich spinach gravy with soft paneer paired with garlic-tempered yellow toor dal.', available: true },
  { id: 'm-25', name: 'Malabar Parotta & Veg Kurma', cuisine: 'South Indian', category: 'Dinner', dietary: 'Veg', description: 'Flaky layered South Indian parottas served with rich coconut-cashew vegetable kurma.', available: true },
  { id: 'm-26', name: 'Kashmiri Mutton Rogan Josh', cuisine: 'North Indian', category: 'Dinner', dietary: 'Non-Veg', description: 'Slow-braised lamb pieces in fragrant Kashmiri chilli, cardamom, and browned onion gravy.', available: true, signature: true },
  { id: 'm-27', name: 'Nattu Kozhi Pepper Roast & Kal Dosa', cuisine: 'South Indian', category: 'Dinner', dietary: 'Non-Veg', description: 'Country-style cracked black pepper chicken roast paired with soft thick griddled kal dosas.', available: true },
  { id: 'm-28', name: 'Tandoori Chicken & Mutton Seekh Platter', cuisine: 'North Indian', category: 'Dinner', dietary: 'Non-Veg', description: 'Yogurt-marinated clay oven chicken and hand-skewered spiced mutton seekh kebabs with mint chutney.', available: true, signature: true },
  { id: 'm-29', name: 'Egg Masala & Ghee Rice', cuisine: 'Indian', category: 'Dinner', dietary: 'Non-Veg', description: 'Aromatic cashew-raisin ghee rice served with rich onion-tomato roasted egg curry.', available: true },
  { id: 'm-30', name: 'Burnt Garlic Veg Fried Rice & Paneer Chilli', cuisine: 'Chinese', category: 'Dinner', dietary: 'Veg', description: 'Fragrant wok-tossed burnt garlic rice accompanied by glossy soy-chilli cottage cheese.', available: true },
  { id: 'm-31', name: 'Szechuan Pepper Chicken & Egg Fried Rice', cuisine: 'Chinese', category: 'Dinner', dietary: 'Non-Veg', description: 'Crispy tossed chicken glazed in aromatic Szechuan pepper sauce with fluffy wok egg fried rice.', available: true },
  // SNACKS
  { id: 'm-32', name: 'Punjabi Samosa & Kachori Chaat', cuisine: 'North Indian', category: 'Snacks', dietary: 'Veg', description: 'Crisp flaky pastry stuffed with spiced potatoes and peas, served with tamarind and mint chutneys.', available: true },
  { id: 'm-33', name: 'Live Pani Puri & Masala Puri Counter', cuisine: 'Indian', category: 'Snacks', dietary: 'Veg', description: 'Hygienic live street-chaat station serving crisp puris with chilled mint-coriander water, sweet saunth, and warm ragda.', available: true, signature: true },
  { id: 'm-34', name: 'Smoky Paneer Tikka Skewers', cuisine: 'North Indian', category: 'Snacks', dietary: 'Veg', description: 'Char-grilled cubes of marinated cottage cheese, onion petals, and bell peppers dusted with chaat masala.', available: true },
  { id: 'm-35', name: 'Mangalore Bajji & Onion Pakoda', cuisine: 'South Indian', category: 'Snacks', dietary: 'Veg', description: 'Golden crisp evening tea-time fritters served hot with coconut chutney and green chilli.', available: true },
  { id: 'm-36', name: 'Crispy Gobi Manchurian & Baby Corn Chilli', cuisine: 'Chinese', category: 'Snacks', dietary: 'Veg', description: 'Double-fried cauliflower florets and golden baby corn tossed in tangy Indo-Chinese garlic sauce.', available: true, signature: true },
  { id: 'm-37', name: 'Veg Spring Rolls with Sweet Chilli Dip', cuisine: 'Chinese', category: 'Snacks', dietary: 'Veg', description: 'Thin crackling pastry rolls packed with seasoned julienned cabbage, carrots, and glass noodles.', available: true },
  { id: 'm-38', name: 'South Indian Chicken 65', cuisine: 'South Indian', category: 'Snacks', dietary: 'Non-Veg', description: 'Bite-sized crispy spiced chicken tempered with crackling curry leaves and green chillies.', available: true, signature: true },
  { id: 'm-39', name: 'Drums of Heaven (Chicken Lollipop)', cuisine: 'Chinese', category: 'Snacks', dietary: 'Non-Veg', description: 'Frenched chicken winglets glazed in sweet-spicy Schezwan garlic reduction.', available: true },
  { id: 'm-40', name: 'Murgh Malai Tikka', cuisine: 'North Indian', category: 'Snacks', dietary: 'Non-Veg', description: 'Melt-in-mouth boneless chicken marinated in cream cheese, cardamom, and white pepper, roasted in clay oven.', available: true },
  // BEVERAGES
  { id: 'm-41', name: 'Authentic South Indian Filter Coffee', cuisine: 'South Indian', category: 'Beverages', dietary: 'Veg', description: 'Freshly brewed Chikmagalur chicory-coffee decoction frothed with rich farm milk in traditional brass davara.', available: true, signature: true },
  { id: 'm-42', name: 'Ginger Cardamom Masala Chai', cuisine: 'Indian', category: 'Beverages', dietary: 'Veg', description: 'Strong Assam CTC tea brewed slowly with crushed ginger, green cardamom, and full-cream milk.', available: true },
  { id: 'm-43', name: 'Chilled Badam Milk & Kesar Pista Lassi', cuisine: 'North Indian', category: 'Beverages', dietary: 'Veg', description: 'Saffron-almond chilled milk and thick churned Punjabi sweet lassi garnished with pistachio slivers.', available: true },
  { id: 'm-44', name: 'Fresh Mint Lime Cooler & Welcome Mocktails', cuisine: 'Indian', category: 'Beverages', dietary: 'Veg', description: 'Refreshing event welcome drinks including virgin mojito, watermelon cooler, and spiced jeera buttermilk.', available: true },
  { id: 'm-45', name: 'Sweet Corn & Hot-and-Sour Soup Station', cuisine: 'Chinese', category: 'Beverages', dietary: 'Veg', description: 'Steaming Chinese starter soups served with crispy fried noodles, chilli vinegar, and soy condiments.', available: true },
  { id: 'm-46', name: 'Chicken Manchow Soup', cuisine: 'Chinese', category: 'Beverages', dietary: 'Non-Veg', description: 'Peppery ginger-garlic chicken broth topped with golden fried noodles and spring onions.', available: true },
  // DESSERTS
  { id: 'm-47', name: 'Warm Khoya Gulab Jamun', cuisine: 'North Indian', category: 'Desserts', dietary: 'Veg', description: 'Golden milk-solid dumplings steeped in rose-cardamom sugar syrup, served warm.', available: true, signature: true },
  { id: 'm-48', name: 'Ghee Mysore Pak', cuisine: 'South Indian', category: 'Desserts', dietary: 'Veg', description: 'Iconic Karnataka melt-in-the-mouth gram flour and pure cow-ghee sweet cut into neat squares.', available: true, signature: true },
  { id: 'm-49', name: 'Elaneer & Semiya Payasam', cuisine: 'South Indian', category: 'Desserts', dietary: 'Veg', description: 'Chilled tender coconut pudding or warm roasted vermicelli kheer studded with ghee-fried cashews and raisins.', available: true },
  { id: 'm-50', name: 'Saffron Rasmalai', cuisine: 'North Indian', category: 'Desserts', dietary: 'Veg', description: 'Delicate cottage cheese patties soaked in chilled saffron-cardamom rabri with sliced almonds.', available: true },
  { id: 'm-51', name: 'Gajar Ka Halwa & Moong Dal Halwa', cuisine: 'North Indian', category: 'Desserts', dietary: 'Veg', description: 'Slow-cooked winter carrot and roasted lentil halwas rich with khoya, ghee, and roasted nuts.', available: true },
  { id: 'm-52', name: 'Live Ice Cream & Hot Brownie Counter', cuisine: 'Indian', category: 'Desserts', dietary: 'Veg', description: 'Assorted premium scoops (vanilla, butterscotch, tender coconut, chocolate) with warm fudge sauce and nuts.', available: true },
];

// Merge signature catering combos with the complete 1,340-item categorized catalog
// while preventing duplicate dish names.
const seenDishNames = new Set(
  SIGNATURE_MENU_ITEMS.map((item) => item.name.trim().toLowerCase())
);

export const INITIAL_MENU_ITEMS = [
  ...SIGNATURE_MENU_ITEMS,
  ...EXPANDED_MENU_CATALOG.filter((item) => {
    const key = item.name.trim().toLowerCase();
    if (seenDishNames.has(key)) return false;
    seenDishNames.add(key);
    return true;
  }),
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'IT Park Annual Lunch & Corporate Buffet',
    category: 'Event Proof',
    eventMeta: '1,200+ Guests · Electronic City Campus',
    caption: 'Live buffet execution for a Bengaluru tech park gathering with uniformed stewards serving aromatic biryani, curries, and Indian breads.',
    image: IMAGES.eventProofCorporate,
  },
  {
    id: 'gal-2',
    title: 'Traditional South Indian Wedding Banana-Leaf Feast',
    category: 'Event Proof',
    eventMeta: '950 Guests · Banquet Hall Muhurtham',
    caption: 'Attentive sit-down banana-leaf hospitality with coordinated stewards serving hot sambar, rasam, poriyals, and payasam across full halls.',
    image: IMAGES.eventProofBanquet,
  },
  {
    id: 'gal-3',
    title: 'Outdoor Twilight Live Tandoor & Dosa Counters',
    category: 'Event Proof',
    eventMeta: '600 Guests · Open-Air Garden Reception',
    caption: 'Freshly grilled tandoori skewers and sizzling live masala dosas prepared right in front of guests under warm garden lighting.',
    image: IMAGES.outdoorLive,
  },
  {
    id: 'gal-4',
    title: 'Manufacturing Plant Multi-Shift Canteen Operations',
    category: 'Event Proof',
    eventMeta: '850 Daily Meals · Industrial Corridor',
    caption: 'Spotless high-throughput stainless-steel serving lines delivering balanced hot thalis on time across factory shifts.',
    image: IMAGES.industrialCanteen,
  },
  {
    id: 'gal-5',
    title: 'College & University Campus Dining Rollout',
    category: 'Event Proof',
    eventMeta: '1,500+ Students · Campus Cafeteria',
    caption: 'Nutritious daily breakfast and lunch counters serving fresh idli, dosa, rice meals, and seasonal fruit bowls.',
    image: IMAGES.collegeCampus,
  },
  {
    id: 'gal-6',
    title: 'Birthday Celebration & Live Chaat Spread',
    category: 'Event Proof',
    eventMeta: '180 Guests · Family Celebration',
    caption: 'Festive tabletop catering featuring Indo-Chinese starters, dahi puri chaat cups, welcome coolers, warm gulab jamun, and pastries.',
    image: IMAGES.birthdayParty,
  },
  {
    id: 'gal-7',
    title: 'Authentic South Indian Festive Platter',
    category: 'Food & Cuisine',
    eventMeta: 'Pure Veg · Breakfast & Traditional Meals',
    caption: 'Crisp masala dosa, soft idlis, medu vada, chutneys, steamed rice, vegetable poriyal, and creamy cashew payasam on fresh banana leaf.',
    image: IMAGES.southIndianMeals,
  },
  {
    id: 'gal-8',
    title: 'Royal Dum Biryani, Tandoor & Indo-Chinese Feast',
    category: 'Food & Cuisine',
    eventMeta: 'Veg & Non-Veg · Lunch & Dinner Buffets',
    caption: 'Copper-handi saffron dum biryani, smoky clay-oven kebabs, paneer butter masala, garlic naan, and crispy Manchurian starters.',
    image: IMAGES.northIndianBiryani,
  },
  {
    id: 'gal-9',
    title: '5-S Hygienic Central Kitchen Standards',
    category: 'Kitchen & Hygiene',
    eventMeta: 'ISO 22000 & FSSAI Practices · Central Kitchen',
    caption: 'Spotless stainless-steel preparation stations, sorted fresh produce, and uniformed chefs maintaining strict food-safety discipline.',
    image: IMAGES.hygieneKitchen,
  },
];

export const INITIAL_ENQUIRIES = [
  {
    id: 'ENQ-1041',
    name: 'Pradeep Nair',
    phone: '+91-9845123490',
    email: 'pradeep.nair@techpark-ecity.in',
    serviceType: 'Corporate & IT Sector Catering',
    eventDate: '2026-12-18',
    guestCount: '450',
    selectedDishes: [
      'Soft Mallige Idli & Medu Vada',
      'Traditional South Indian Banana Leaf Meals',
      'Paneer Butter Masala & Butter Naan',
      'Authentic South Indian Filter Coffee',
    ],
    message:
      'Looking for daily office lunch and breakfast catering contract for our Electronic City Phase 2 campus starting next month.',
    status: 'New',
    createdAt: '2026-12-04 10:15',
  },
  {
    id: 'ENQ-1040',
    name: 'Meenakshi Sundaram',
    phone: '+91-9900456712',
    email: 'meenakshi.s@gmail.com',
    serviceType: 'Wedding & Reception Catering',
    eventDate: '2027-01-22',
    guestCount: '800',
    selectedDishes: [
      'Traditional South Indian Banana Leaf Meals',
      'Crispy Masala Dosa (Live Counter)',
      'Ghee Mysore Pak',
      'Elaneer & Semiya Payasam',
    ],
    message:
      'Need full vegetarian wedding muhurtham lunch and evening reception buffet with live chaat and dosa counters.',
    status: 'Contacted',
    createdAt: '2026-12-03 16:40',
  },
  {
    id: 'ENQ-1039',
    name: 'Suresh Gowda',
    phone: '+91-9741289034',
    email: 'suresh.gowda@precisionmfg.co.in',
    serviceType: 'Industrial & Manufacturing Catering',
    eventDate: '2026-12-15',
    guestCount: '600',
    selectedDishes: [
      'Karnataka Bisibele Bath & Boondi',
      'Dal Makhani & Jeera Pulao',
      'Andhra Style Chicken Dum Biryani',
    ],
    message:
      'Interested in three-shift industrial canteen operations for our Bommasandra / Electronic City plant.',
    status: 'Confirmed',
    createdAt: '2026-12-02 11:20',
  },
];
