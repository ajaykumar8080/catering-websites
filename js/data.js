// ==========================================================================
// Flavor Land Food Solutions — Corporate & Catering Data Module (Vanilla JS)
// ==========================================================================

export const IMAGES = {
  heroBuffet: '/src/assets/images/hero_catering_buffet_1796456511190.jpg',
  corporateDining: '/src/assets/images/service_corporate_dining_1796456512865.jpg',
  industrialCanteen: '/src/assets/images/service_industrial_canteen_1796458867211.jpg',
  weddingFeast: '/src/assets/images/service_wedding_feast_1796456514722.jpg',
  collegeCampus: '/src/assets/images/service_college_campus_1796458868757.jpg',
  outdoorLive: '/src/assets/images/service_outdoor_live_1796458868659.jpg',
  eventProofCorporate: '/src/assets/images/gallery_event_proof_corporate_1796458870525.jpg',
  eventProofBanquet: '/src/assets/images/gallery_event_proof_banquet_1796458871286.jpg',
  southIndianMeals: '/src/assets/images/gallery_south_indian_meals_1796456516016.jpg',
  northIndianBiryani: '/src/assets/images/gallery_north_indian_biryani_1796456515690.jpg',
  hygieneKitchen: '/src/assets/images/gallery_hygiene_kitchen_1796456515261.jpg',
  freshProduce: '/src/assets/images/fresh_produce_sourcing_1796654326129.jpg',
  freshFruits: '/src/assets/images/fresh_fruits_dairy_prep_1796654324636.jpg',
  culinaryTeam: '/src/assets/images/culinary_team_chefs_1796654327294.jpg',
  kitchenPpe: '/src/assets/images/kitchen_ppe_safety_1796654326607.jpg',
  fiveSKitchen: '/src/assets/images/five_s_kitchen_floor_1796654330365.jpg',
  facilityPantry: '/src/assets/images/facility_pantry_management_1796654330794.jpg',
  liveDosaCounter: '/src/assets/images/live_dosa_counter_1796901208334.jpg',
  indoChineseWok: '/src/assets/images/indo_chinese_wok_1796901223185.jpg',
  tandoorKebabs: '/src/assets/images/tandoor_kebabs_spread_1796901208718.jpg',
  kitchenTrainingAudit: '/src/assets/images/kitchen_training_audit_1796901209198.jpg',
  insulatedDispatch: '/src/assets/images/insulated_meal_dispatch_1796901213151.jpg',
  cateringWorkflow: '/src/assets/images/catering_workflow_steps_1796913693372.jpg',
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

export const NAV_STRUCTURE = {
  profile: [
    { id: 'about', label: 'About Us', href: '/about-us.html' },
    { id: 'our-team', label: 'Our Team', href: '/our-team.html' },
    { id: 'cooking-methods', label: 'Cooking Methods', href: '/cooking-methods.html' },
    { id: 'health-and-safety', label: 'Health and Safety', href: '/health-and-safety.html' },
    { id: 'protective-equipments', label: 'Protective Equipments', href: '/protective-equipments.html' },
    { id: 'training', label: 'Training', href: '/training.html' },
    { id: 'policy', label: 'Policy', href: '/policy.html' },
  ],
  services: [
    {
      id: 'school-college-catering',
      label: 'School, Institutions, College, Universities',
      href: '/school-college-catering.html',
    },
    {
      id: 'manufacturing-industries',
      label: 'Manufacturing Industries',
      href: '/manufacturing-industries.html',
    },
    {
      id: 'facility-management',
      label: 'Facility Management',
      href: '/facility-management.html',
    },
    {
      id: 'outdoor-caterings',
      label: 'Outdoor Caterings',
      href: '/outdoor-caterings.html',
    },
    {
      id: 'it-sectors',
      label: 'IT Sectors',
      href: '/it-sectors.html',
    },
  ],
};

export const NEWS_EVENTS_SLIDES = [
  {
    category: 'Our Mission',
    date: 'Core Hospitality Commitment',
    quote:
      'To consistently deliver wholesome, hygienic, and flavourful dining experiences rooted in culinary discipline, respectful teamwork, and dependable on-time hospitality across every campus and workplace we serve.',
    attribution: 'Our Mission · Flavor Land Food Solutions',
    thumb: IMAGES.freshProduce,
    thumbAlt: 'Fresh farm vegetables in sanitized stainless baskets',
  },
  {
    category: 'Corporate Event Highlight',
    date: 'Electronic City Tech Corridor',
    quote:
      'Successfully hosted an annual multi-cuisine corporate buffet for 1,200+ IT park professionals in Electronic City Phase 2 featuring live dosa, tandoor, and regional South & North Indian counters with zero queue delays.',
    attribution: 'Recent Event · IT Park Annual Lunch Showcase',
    thumb: IMAGES.eventProofCorporate,
    thumbAlt: 'Corporate buffet service at Bengaluru IT Park',
  },
  {
    category: 'Operations & Quality Notice',
    date: 'Central Kitchen Upgrade',
    quote:
      'Our Electronic City Phase 2 central kitchen now operates enhanced 5-S floor zoning, calibrated digital probe temperature logging across every shift, and segregated Veg & Non-Veg stainless preparation bays.',
    attribution: 'Site Operations Notice · 5-S & HACCP Protocol',
    thumb: IMAGES.fiveSKitchen,
    thumbAlt: '5-S zoned stainless-steel central kitchen floor',
  },
  {
    category: 'Booking Notice',
    date: 'Now Open for 2026–27 Contracts',
    quote:
      'Annual institutional dining contracts for IT parks, manufacturing plants, schools, colleges, and universities—along with outdoor wedding & celebration bookings—are now open with complimentary site tasting consultations.',
    attribution: 'Service Announcement · Annual Contracts & Events',
    thumb: IMAGES.facilityPantry,
    thumbAlt: 'Corporate cafeteria and pantry operations',
  },
];

export const TEAM_MEMBERS = [
  {
    id: 'team-1',
    name: 'Aishwarya',
    designation: 'Director',
    phone: '+91-9356077913',
    whatsappDigits: '919356077913',
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-03_at_9.18.27_PM_5467eca2.jpeg',
  },
  {
    id: 'team-2',
    name: 'Sk Hayath Basha',
    designation: 'GM',
    phone: '+91-8500557530',
    whatsappDigits: '918500557530',
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-03_at_9.18.27_PM__1__fe52878c.jpeg',
  },
  {
    id: 'team-3',
    name: 'Ramkumar',
    designation: 'Operation Head',
    phone: '+91-6281407293',
    whatsappDigits: '916281407293',
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-03_at_9.18.27_PM__2__5732f3ab.jpeg',
  },
];

export const HOSPITALITY_QUOTES = [
  'Good food is the foundation of genuine happiness—and sharing it turns every gathering into a cherished memory.',
  'Great catering is remembered long after the last plate is cleared—through warmth, freshness, and care in every serving.',
  'When authentic flavors meet spotless hospitality, every meal becomes a celebration worth remembering.',
];

export const INITIAL_SERVICES = [
  {
    id: 'srv-it',
    code: '01',
    title: 'IT Sectors',
    href: '/it-sectors.html',
    shortTag: 'Daily Cafeterias & Executive Dining',
    description:
      'End-to-end daily meal programs, rotating multi-cuisine spreads, executive boardroom lunches, and team celebration buffets designed for IT parks and corporate campuses across Electronic City and Bengaluru.',
    capacity: '100 to 5,000+ employees daily',
    highlights: [
      'Weekly rotating South Indian, North Indian, and Chinese dining schedules',
      'Dedicated on-site serving crew in food-grade uniforms',
      'Strict punctuality for breakfast, lunch, and evening tea shifts',
    ],
    image: IMAGES.corporateDining,
    active: true,
  },
  {
    id: 'srv-manufacturing',
    code: '02',
    title: 'Manufacturing Industries',
    href: '/manufacturing-industries.html',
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
    id: 'srv-education',
    code: '03',
    title: 'School, Institutions, College, Universities',
    href: '/school-college-catering.html',
    shortTag: 'Campus Dining & Hostel Mess Operations',
    description:
      'Balanced, wholesome, student-friendly dining programs for schools, engineering colleges, and residential university campuses with transparent sourcing.',
    capacity: '300 to 3,500+ students daily',
    highlights: [
      'Nutritionist-guided meals rich in protein, fresh produce, and grains',
      'Zero artificial preservatives and strict oil-reuse controls',
      'Special festive arrangements for campus events and convocations',
    ],
    image: IMAGES.collegeCampus,
    active: true,
  },
  {
    id: 'srv-facility',
    code: '04',
    title: 'Facility Management',
    href: '/facility-management.html',
    shortTag: 'Turnkey Kitchen, Cafeteria & Pantry Operations',
    description:
      'Complete kitchen operations, dining hall upkeep, beverage pantry staffing, and vendor management for commercial campuses and corporate facilities.',
    capacity: 'Dedicated site teams across Bengaluru',
    highlights: [
      '3-stage raw material sorting and daily kitchen sanitation audits',
      'Executive pantry tea/coffee counters and boardroom hospitality',
      'Transparent monthly billing, waste segregation, and compliance reporting',
    ],
    image: IMAGES.facilityPantry,
    active: true,
  },
  {
    id: 'srv-outdoor',
    code: '05',
    title: 'Outdoor Caterings',
    href: '/outdoor-caterings.html',
    shortTag: 'Weddings, Open-Air Venues & Live Counters',
    description:
      'Self-sufficient outdoor catering equipped for weddings, corporate outings, farmhouses, lawns, and social celebrations—bringing hot, freshly grilled and griddled dishes live.',
    capacity: '100 to 3,000+ guests',
    highlights: [
      'Insulated food transport and on-site live dosa, tandoor, and chaat stations',
      'Authentic banana-leaf wedding feasts and grand evening buffets',
      'Complete crockery, uniformed stewards, water, and post-event cleanup',
    ],
    image: IMAGES.outdoorLive,
    active: true,
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'IT Park Annual Lunch & Corporate Buffet',
    category: 'Event Proof',
    eventMeta: '1,200+ Guests · Electronic City Campus',
    caption:
      'Live buffet execution for a Bengaluru tech park gathering with uniformed stewards serving aromatic biryani, curries, and Indian breads.',
    image: IMAGES.eventProofCorporate,
  },
  {
    id: 'gal-2',
    title: 'Traditional South Indian Wedding Banana-Leaf Feast',
    category: 'Event Proof',
    eventMeta: '950 Guests · Banquet Hall Muhurtham',
    caption:
      'Attentive sit-down banana-leaf hospitality with coordinated stewards serving hot sambar, rasam, poriyals, and payasam across full halls.',
    image: IMAGES.eventProofBanquet,
  },
  {
    id: 'gal-3',
    title: 'Outdoor Twilight Live Tandoor & Dosa Counters',
    category: 'Event Proof',
    eventMeta: '600 Guests · Open-Air Garden Reception',
    caption:
      'Freshly grilled tandoori skewers and sizzling live masala dosas prepared right in front of guests under warm garden lighting.',
    image: IMAGES.outdoorLive,
  },
  {
    id: 'gal-4',
    title: 'Manufacturing Plant Multi-Shift Canteen Operations',
    category: 'Event Proof',
    eventMeta: '850 Daily Meals · Industrial Corridor',
    caption:
      'Spotless high-throughput stainless-steel serving lines delivering balanced hot thalis on time across factory shifts.',
    image: IMAGES.industrialCanteen,
  },
  {
    id: 'gal-5',
    title: 'College & University Campus Dining Rollout',
    category: 'Event Proof',
    eventMeta: '1,500+ Students · Campus Cafeteria',
    caption:
      'Nutritious daily breakfast and lunch counters serving fresh idli, dosa, rice meals, and seasonal fruit bowls.',
    image: IMAGES.collegeCampus,
  },
  {
    id: 'gal-6',
    title: 'Corporate Executive Cafeteria & Pantry Lounge',
    category: 'Event Proof',
    eventMeta: 'Turnkey Facility Dining · Bengaluru Tech Park',
    caption:
      'Modern managed cafeteria lounge with dedicated coffee baristas, hot meal counters, and spotless guest seating.',
    image: IMAGES.facilityPantry,
  },
  {
    id: 'gal-7',
    title: 'Authentic South Indian Festive Platter',
    category: 'Food & Cuisine',
    eventMeta: 'Pure Veg · Breakfast & Traditional Meals',
    caption:
      'Crisp masala dosa, soft idlis, medu vada, chutneys, steamed rice, vegetable poriyal, and creamy cashew payasam on fresh banana leaf.',
    image: IMAGES.southIndianMeals,
  },
  {
    id: 'gal-8',
    title: 'Royal Dum Biryani, Tandoor & Indo-Chinese Feast',
    category: 'Food & Cuisine',
    eventMeta: 'Veg & Non-Veg · Lunch & Dinner Buffets',
    caption:
      'Copper-handi saffron dum biryani, smoky clay-oven kebabs, paneer butter masala, garlic naan, and crispy Manchurian starters.',
    image: IMAGES.northIndianBiryani,
  },
  {
    id: 'gal-9',
    title: '5-S Zoned Commercial Kitchen Operations',
    category: 'Kitchen & Hygiene',
    eventMeta: 'ISO 22000 & 5-S Standards · Central Kitchen',
    caption:
      'Marked yellow floor zones, color-coded storage crates, overhead stainless ventilation hoods, and disciplined culinary workflows.',
    image: IMAGES.fiveSKitchen,
  },
  {
    id: 'gal-10',
    title: 'HACCP Temperature Check & Full PPE Compliance',
    category: 'Kitchen & Hygiene',
    eventMeta: 'Digital Probe Audits · Every Batch',
    caption:
      'Trained food-safety staff wearing hairnets, masks, and food-grade gloves verifying cooking core temperatures before dispatch.',
    image: IMAGES.kitchenPpe,
  },
  {
    id: 'gal-11',
    title: 'Live Masala Dosa & South Indian Tawa Counter',
    category: 'Food & Cuisine',
    eventMeta: 'Live Chef Counter · Corporate & Wedding Events',
    caption:
      'Uniformed chef preparing crisp golden dosas on a gleaming stainless tawa accompanied by freshly ground coconut chutney and aromatic sambar.',
    image: IMAGES.liveDosaCounter,
  },
  {
    id: 'gal-12',
    title: 'Clay-Oven Tandoor & Copper Handi North Indian Spread',
    category: 'Food & Cuisine',
    eventMeta: 'Buffet Showcase · Tandoor & Curries',
    caption:
      'Char-grilled paneer tikka skewers, warm butter garlic naan, and copper handis of signature North Indian gravies prepared fresh for buffets.',
    image: IMAGES.tandoorKebabs,
  },
  {
    id: 'gal-13',
    title: 'Indo-Chinese Live Wok & Hakka Noodle Station',
    category: 'Food & Cuisine',
    eventMeta: 'Multi-Cuisine Kitchen · Live Wok Tossing',
    caption:
      'Executive chefs tossing crisp seasonal vegetables and aromatic hakka noodles at high heat inside our stainless commercial kitchen.',
    image: IMAGES.indoChineseWok,
  },
  {
    id: 'gal-14',
    title: 'Daily Staff Hygiene Briefing & Quality Training',
    category: 'Kitchen & Hygiene',
    eventMeta: 'Pre-Shift QA Audit · Electronic City Kitchen',
    caption:
      'Morning supervisor checklist briefing covering PPE readiness, food-safety logging, and guest service standards before every shift.',
    image: IMAGES.kitchenTrainingAudit,
  },
  {
    id: 'gal-15',
    title: 'Insulated Thermal Dispatch & Gastronorm Packing Bay',
    category: 'Kitchen & Hygiene',
    eventMeta: 'On-Time Logistics · Electronic City & Bengaluru',
    caption:
      'Sanitized stainless gastronorm pans and thermal cambro boxes loaded on schedule so meals reach campuses piping hot.',
    image: IMAGES.insulatedDispatch,
  },
];

export const INITIAL_ENQUIRIES = [
  {
    id: 'ENQ-1041',
    name: 'Pradeep Nair',
    phone: '+91-9845123490',
    email: 'pradeep.nair@techpark-ecity.in',
    serviceType: 'IT Sectors',
    eventDate: '2026-12-18',
    guestCount: '450',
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
    serviceType: 'Outdoor Caterings',
    eventDate: '2027-01-22',
    guestCount: '800',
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
    serviceType: 'Manufacturing Industries',
    eventDate: '2026-12-15',
    guestCount: '600',
    message:
      'Interested in three-shift industrial canteen operations for our Bommasandra / Electronic City plant.',
    status: 'Confirmed',
    createdAt: '2026-12-02 11:20',
  },
];
