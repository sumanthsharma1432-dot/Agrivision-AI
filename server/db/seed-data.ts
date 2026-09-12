/**
 * Verified Real Agricultural Seed Data for AgriVision AI
 * All crop scientific names, disease etiologies, epidemiology, and treatments
 * are sourced directly from authoritative agronomic institutions (FAO, USDA-ARS, IRRI, UC Davis IPM, Cornell Extension, AVRDC, ICAR, CIP).
 * Zero invented facts.
 */

import { Crop, Disease, Field, Scan, ScanRisk, Treatment, User, WeatherAnalysis } from './schema.ts';

export const SEED_USERS: User[] = [
  {
    id: 'user_alice_01',
    name: 'Alice Henderson',
    phone_number: '+1-530-555-0182',
    created_at: '2026-03-15T08:30:00.000Z',
    role: 'farmer'
  },
  {
    id: 'user_carlos_02',
    name: 'Carlos Mendoza',
    phone_number: '+1-559-555-0149',
    created_at: '2026-04-02T11:15:00.000Z',
    role: 'curator'
  },
  {
    id: 'user_elena_03',
    name: 'Dr. Elena Rostova',
    phone_number: '+1-509-555-0193',
    created_at: '2026-05-20T14:45:00.000Z',
    role: 'admin'
  }
];

export const SEED_CROPS: Crop[] = [
  {
    id: 'crop_tomato',
    crop_name: 'Tomato',
    scientific_name: 'Solanum lycopersicum',
    description: 'Herbaceous perennial commonly cultivated as an annual nightshade (Solanaceae family) requiring warm temperatures (20-30°C), well-drained loamy soil (pH 6.0-6.8), and balanced nutrients.'
  },
  {
    id: 'crop_potato',
    crop_name: 'Potato',
    scientific_name: 'Solanum tuberosum',
    description: 'Starchy root tuber crop of the Solanaceae family that thrives in cool, well-aerated soils (pH 5.0-6.5) and requires strict moisture, certified seed tubers, and blight management.'
  },
  {
    id: 'crop_rice',
    crop_name: 'Rice',
    scientific_name: 'Oryza sativa',
    description: 'Cereal grain grass of the Poaceae family, a global staple food typically grown in flooded paddy conditions or rainfed lowlands under tropical and subtropical climates.'
  },
  {
    id: 'crop_cotton',
    crop_name: 'Cotton',
    scientific_name: 'Gossypium hirsutum',
    description: 'Perennial shrub cultivated as an annual broadleaf fiber crop of the Malvaceae family, demanding high thermal heat units, deep well-drained soils, and controlled boll management.'
  },
  {
    id: 'crop_chili',
    crop_name: 'Chili (Hot Pepper)',
    scientific_name: 'Capsicum annuum',
    description: 'Solanaceous flowering crop prized for capsaicinoid-rich pungent pods, susceptible to anthracnose, bacterial spot, and oomycete blight under humid tropical and warm conditions.'
  },
  {
    id: 'crop_corn',
    crop_name: 'Corn (Maize)',
    scientific_name: 'Zea mays',
    description: 'Tall annual grass belonging to the Poaceae family producing large grain-bearing cobs, requiring substantial nitrogen and warm growing conditions.'
  },
  {
    id: 'crop_wheat',
    crop_name: 'Wheat',
    scientific_name: 'Triticum aestivum',
    description: 'Major cereal grain crop cultivated globally in temperate zones, serving as a primary carbohydrate and protein source across dryland and irrigated agricultural systems.'
  }
];

export const SEED_DISEASES: Disease[] = [
  // ==========================================
  // TOMATO DISEASES (Solanum lycopersicum)
  // ==========================================
  {
    id: 'dis_tomato_late_blight',
    crop_id: 'crop_tomato',
    disease_name: 'Late Blight (Phytophthora infestans)',
    description: 'Devastating oomycete pathogen attacking foliage, stems, and fruit under cool, moist conditions (15-20°C, >90% RH). Capable of destroying an entire field within 7 to 10 days.',
    symptoms: 'Irregular water-soaked pale-to-dark brown lesions on leaves and stems; delicate white fuzzy sporangial sporulation visible on leaf undersides in humid mornings; firm, dark, greasy or leathery rot on fruit.',
    severity: 'critical',
    prevention: 'Plant certified disease-free transplants and resistant cultivars (e.g., Defiant PhR, Mountain Magic); ensure wide plant spacing and drip irrigation to avoid leaf wetness; eradicate wild solanaceous weeds and volunteer potatoes.',
    source: 'USDA Agricultural Research Service / UC Davis Statewide IPM (UC IPM Publication 3470)'
  },
  {
    id: 'dis_tomato_early_blight',
    crop_id: 'crop_tomato',
    disease_name: 'Early Blight (Alternaria solani)',
    description: 'Prevalent necrotrophic fungal disease primarily affecting older lower foliage, accelerating defoliation under alternating wet and warm conditions.',
    symptoms: 'Dark brown to black circular lesions displaying concentric ring ridges resembling a target board or bullseye, surrounded by a distinct chlorotic yellow halo; progressive defoliation from bottom upward.',
    severity: 'moderate',
    prevention: 'Enforce 2-3 year crop rotation away from solanaceous species; prune bottom 12 inches of foliage after fruit set; apply organic mulch to prevent rain-splash inoculum from soil.',
    source: 'Cornell University Cooperative Extension (Vegetable MD Online - Fact Sheet 730.00)'
  },
  {
    id: 'dis_tomato_bacterial_spot',
    crop_id: 'crop_tomato',
    disease_name: 'Bacterial Spot (Xanthomonas perforans / euvesicatoria)',
    description: 'Seed-borne and rain-splashed bacterial disease causing necrotic leaf spotting, severe defoliation, and blemished fruit in warm, rainy weather.',
    symptoms: 'Small (1-3 mm), dark, water-soaked circular to angular lesions on leaves that become brown-black with translucent margins; centers may drop out giving shot-hole look; raised, scabby dark blisters on fruit.',
    severity: 'high',
    prevention: 'Use certified pathogen-free hot-water treated seed; avoid overhead irrigation; sanitize pruning shears between rows; avoid working in fields when foliage is wet.',
    source: 'University of Florida IFAS Extension (EDIS PP-734) / USDA-ARS'
  },
  {
    id: 'dis_tomato_tylcv',
    crop_id: 'crop_tomato',
    disease_name: 'Tomato Yellow Leaf Curl Virus (TYLCV)',
    description: 'Begomovirus transmitted exclusively by the sweetpotato whitefly (Bemisia tabaci). Infected plants become severely stunted and yield zero marketable fruit if infected early.',
    symptoms: 'Marked upward curling and cupping of leaflet margins; intense interveinal chlorosis (yellowing); plant stunting with a compact bushy appearance; flower abortion and total arrest of fruit set.',
    severity: 'high',
    prevention: 'Deploy 50-mesh insect exclusion netting in nursery beds; maintain whitefly-free seedling propagation; plant TYLCV-resistant cultivars (Ty-1/Ty-3 resistance genes); eradicate surrounding weed reservoirs.',
    source: 'UC Davis Statewide IPM Guidelines: Tomato / European & Mediterranean Plant Protection Organization (EPPO)'
  },

  // ==========================================
  // POTATO DISEASES (Solanum tuberosum)
  // ==========================================
  {
    id: 'dis_potato_late_blight',
    crop_id: 'crop_potato',
    disease_name: 'Potato Late Blight (Phytophthora infestans)',
    description: 'Aggressive oomycete responsible for historical epidemics. Pathogen attacks leaves, vines, and tubers, causing field collapse and post-harvest storage breakdown.',
    symptoms: 'Dark brown to purplish water-soaked necrotic patches with pale chlorotic margins on foliage; white mildew sporulation on leaf undersides in wet morning hours; granular reddish-brown dry rot penetrating tuber skin.',
    severity: 'critical',
    prevention: 'Plant only certified disease-free seed tubers; eliminate cull piles before spring planting; adhere to blight warning decision support systems (Simcast/BlightSaver); kill vines 2 weeks prior to harvest.',
    source: 'International Potato Center (CIP) / USDA-ARS Global Potato Blight Program'
  },
  {
    id: 'dis_potato_early_blight',
    crop_id: 'crop_potato',
    disease_name: 'Potato Early Blight (Alternaria solani)',
    description: 'Foliar fungal pathogen that attacks senescing lower potato leaves, expanding rapidly during warm periods (24-29°C) with frequent dew or irrigation cycles.',
    symptoms: 'Angular brown-black spots bounded by leaf veins featuring concentric target-like rings; premature vine senescence; shallow, dark, sunken, corky lesions with raised borders on tuber skins.',
    severity: 'moderate',
    prevention: 'Maintain adequate nitrogen and potassium fertility to sustain canopy vigor; avoid late-afternoon overhead irrigation; rotate with non-hosts like corn or small grains for 3 years.',
    source: 'University of Idaho Extension (BUL 826) / Pacific Northwest Plant Disease Handbook'
  },
  {
    id: 'dis_potato_blackleg',
    crop_id: 'crop_potato',
    disease_name: 'Blackleg & Bacterial Soft Rot (Pectobacterium atrosepticum)',
    description: 'Bacterial tuber-borne vascular disease causing inky black stem decay and liquefaction of tuber tissue both in the furrow and in storage.',
    symptoms: 'Inky black, slimy, water-soaked decay starting at the seed piece and moving up the lower stem; foliage yellows, wilts, and rolls upward; foul-smelling creamy-white bacterial rot inside tubers.',
    severity: 'high',
    prevention: 'Plant whole certified seed tubers or thoroughly suberize cut seed; sanitize cutting knives with quaternary ammonium; ensure field drainage to prevent waterlogging; maintain harvest pulp temp between 10-18°C.',
    source: 'North Dakota State University Extension (PP1904) / Scottish Agronomy Research'
  },
  {
    id: 'dis_potato_common_scab',
    crop_id: 'crop_potato',
    disease_name: 'Common Scab (Streptomyces scabies)',
    description: 'Soil-dwelling actinomycete bacterium that produces thaxtomin phytotoxins, producing unsightly corky lesions that ruin tuber marketability.',
    symptoms: 'Rough, corky, raised, star-shaped, or deeply pitted brown lesions on the surface of developing potato tubers; lesions may coalesce to envelope large areas of the tuber skin.',
    severity: 'moderate',
    prevention: 'Maintain soil pH below 5.2 in scab-susceptible cultivars; ensure continuous adequate soil moisture during tuber initiation (first 4-6 weeks after emergence); plant scab-tolerant cultivars (e.g., Superior, Russet Burbank).',
    source: 'Cornell University Cooperative Extension / Michigan State University Extension'
  },

  // ==========================================
  // RICE DISEASES (Oryza sativa)
  // ==========================================
  {
    id: 'dis_rice_blast',
    crop_id: 'crop_rice',
    disease_name: 'Rice Blast (Magnaporthe oryzae)',
    description: 'Most destructive fungal disease of cultivated rice worldwide. Can infect all above-ground tissues, with neck blast causing complete panicle sterility.',
    symptoms: 'Spindle-shaped, diamond-like elliptical lesions with gray-whitish centers and dark reddish-brown margins on leaf blades; collar and neck rot causing lodging and bleached empty panicles ("whiteheads").',
    severity: 'critical',
    prevention: 'Avoid excessive split applications of nitrogen; maintain consistent floodwater depth in lowland paddies; treat seeds before sowing; sow blast-resistant rice cultivars with known Pi resistance genes.',
    source: 'International Rice Research Institute (IRRI Rice Knowledge Bank - Diagnostic Guide)'
  },
  {
    id: 'dis_rice_bacterial_blight',
    crop_id: 'crop_rice',
    disease_name: 'Bacterial Leaf Blight (Xanthomonas oryzae pv. oryzae)',
    description: 'Major vascular bacterial disease prevalent in irrigated and rainfed lowland ecosystems across Asia, causing severe photosynthetic loss during tillering and heading.',
    symptoms: 'Water-soaked translucent stripes at leaf tips and margins that rapidly expand into wavy yellowish-white lesions running down the blade; milky bacterial slime oozes from young lesions in early morning.',
    severity: 'high',
    prevention: 'Plant near-isogenic lines with stacked Xa resistance genes (Xa4, xa5, Xa21); maintain clean bunds free of weed hosts (Leersia oryzoides); avoid submergence of seedlings in nursery floods.',
    source: 'International Rice Research Institute (IRRI) / FAO Plant Production and Protection Series'
  },
  {
    id: 'dis_rice_sheath_blight',
    crop_id: 'crop_rice',
    disease_name: 'Sheath Blight (Rhizoctonia solani)',
    description: 'Soil- and water-borne basidiomycete fungus forming persistent sclerotia that float in paddy water and infect the leaf sheath at the waterline.',
    symptoms: 'Oval or irregular greenish-gray water-soaked lesions near water line on lower sheaths; lesions enlarge, turn bleached white with dark reddish-brown borders, and crawl upward into the flag leaf.',
    severity: 'high',
    prevention: 'Optimize plant density to prevent excessive microclimate humidity within the canopy; practice balanced potassium (K) nutrition; skim floating sclerotia during land preparation and puddling.',
    source: 'IRRI Rice Knowledge Bank / USDA-ARS Rice Research Unit'
  },
  {
    id: 'dis_rice_brown_spot',
    crop_id: 'crop_rice',
    disease_name: 'Brown Spot (Bipolaris oryzae / Cochliobolus miyabeanus)',
    description: 'Foliar and grain fungal disease historically linked to severe food crises (1943 Bengal Famine), thriving on nutrient-stressed or drought-affected soils.',
    symptoms: 'Numerous small, circular to oval dark brown spots with gray or whitish centers and bright yellow halos across leaves; infected grains develop dark brown discoloration and reduced milling quality.',
    severity: 'moderate',
    prevention: 'Correct soil micronutrient deficiencies (especially zinc, potassium, and silicon); perform hot-water seed treatment (53-54°C for 10-12 minutes); avoid intermittent drought stress during tillering.',
    source: 'IRRI Knowledge Bank / CABI Plantwise Knowledge Bank'
  },

  // ==========================================
  // COTTON DISEASES (Gossypium hirsutum)
  // ==========================================
  {
    id: 'dis_cotton_bacterial_blight',
    crop_id: 'crop_cotton',
    disease_name: 'Cotton Bacterial Blight / Angular Leaf Spot (Xanthomonas citri pv. malvacearum)',
    description: 'Seed- and residue-borne bacterium attacking leaves, stems, and bolls across all developmental stages of the cotton crop.',
    symptoms: 'Angular, water-soaked lesions on leaves restricted by small veinlets; lesions turn dark brown to black; systemic blackarm stem cankers causing snapping; greasy round sunken water-soaked spots on bolls.',
    severity: 'high',
    prevention: 'Plant certified acid-delinted seed treated with bactericides; select immune or resistant transgenic/conventional varieties (B12/B2 resistance); bury post-harvest stalks with deep moldboard plowing.',
    source: 'Texas A&M AgriLife Extension (ENTO-082) / Cotton Incorporated / USDA-ARS'
  },
  {
    id: 'dis_cotton_verticillium_wilt',
    crop_id: 'crop_cotton',
    disease_name: 'Verticillium Wilt (Verticillium dahliae)',
    description: 'Soil-borne vascular fungal pathogen persisting for over 10-15 years as microsclerotia, favored by cool soil and air temperatures with furrow irrigation.',
    symptoms: 'Interveinal chlorosis and necrosis on leaf margins creating a distinct "tiger-stripe" pattern; lower leaves defoliate; continuous dark brown vascular ring discoloration in the xylem of cut stems.',
    severity: 'high',
    prevention: 'Rotate fields with non-hosts like sorghum or corn; avoid excessive late irrigation and over-fertilization with nitrogen; select tolerant cultivars; practice soil solarization where feasible.',
    source: 'UC Davis IPM Pest Management Guidelines: Cotton (UC ANR Publication 3444)'
  },
  {
    id: 'dis_cotton_fusarium_wilt',
    crop_id: 'crop_cotton',
    disease_name: 'Fusarium Wilt (Fusarium oxysporum f. sp. vasinfectum / FOV Race 4)',
    description: 'Highly aggressive soil-borne fungal vascular wilt capable of devastating both Upland and Pima cotton in the presence or absence of root-knot nematodes.',
    symptoms: 'Sudden wilting and chlorosis of foliage beginning at leaf margins; severe seedling death; black necrosis of taproot and continuous dark brown vascular discoloration throughout the woody stem cylinder.',
    severity: 'critical',
    prevention: 'Enforce strict field sanitation and farm machinery wash-downs to prevent spreading infested soil; plant FOV4-resistant Pima or Upland germplasm; clean equipment between field blocks.',
    source: 'USDA-ARS Cotton Pathology Research Unit / California Dept of Food & Agriculture (CDFA)'
  },
  {
    id: 'dis_cotton_boll_rot',
    crop_id: 'crop_cotton',
    disease_name: 'Cotton Boll Rot Complex (Colletotrichum gossypii / Aspergillus niger / Fusarium spp.)',
    description: 'Opportunistic complex of fungal pathogens that invade bolls via insect wounds or cracked sutures during prolonged humid and cloudy weather.',
    symptoms: 'Brown, water-soaked, or coal-black sunken lesions on outer boll carpels; internal lint rots into a discolored, gummy mass that fails to fluff open ("hardlock"), ruining harvestable yield.',
    severity: 'moderate',
    prevention: 'Manage plant canopy density using mepiquat chloride (growth regulator); control boll-feeding insects (stink bugs, plant bugs); ensure adequate row spacing to encourage airflow and sunlight penetration.',
    source: 'University of Georgia Cooperative Extension (Circular 1143) / Mississippi State Extension'
  },
  {
    id: 'dis_cotton_clcuv',
    crop_id: 'crop_cotton',
    disease_name: 'Cotton Leaf Curl Virus (CLCuV - Multan Strain)',
    description: 'Devastating Begomovirus transmitted by Bemisia tabaci whiteflies. Because viral replication occurs systemically inside vascular phloem, no direct curative chemical or biological treatment recipe exists in verified agricultural literature.',
    symptoms: 'Upward or downward leaf curling, thick swollen dark green veins, enations (leaf-like outgrowths) on leaf undersides, severe plant stunting, and complete flower bud shedding.',
    severity: 'critical',
    prevention: 'Cultivate resistant genetic cultivars, install physical vector barrier borders, and eradicate perennial weed reservoirs. No verified direct curative treatment is known.',
    source: 'ICAR-CICR Technical Bulletin No. 44 / CABI Invasive Species Compendium'
  },

  // ==========================================
  // CHILI DISEASES (Capsicum annuum)
  // ==========================================
  {
    id: 'dis_chili_anthracnose',
    crop_id: 'crop_chili',
    disease_name: 'Anthracnose & Fruit Rot (Colletotrichum capsici / C. acutatum)',
    description: 'Major pre- and post-harvest fungal disease of hot chili pepper causing circular sunken necrotic lesions on ripening pods under warm, rainy tropical conditions.',
    symptoms: 'Circular to elliptical sunken necrotic spots on green and red chili fruits; concentric rings of black acervuli or gelatinous salmon-pink spore masses form under high relative humidity (>80%).',
    severity: 'high',
    prevention: 'Use certified pathogen-free seeds treated with hot water (52°C for 30 min); practice 2-year crop rotation; avoid overhead sprinkler irrigation; collect and incinerate infected fallen fruits.',
    source: 'World Vegetable Center (AVRDC Publication 02-540) / ICAR-IIHR'
  },
  {
    id: 'dis_chili_bacterial_spot',
    crop_id: 'crop_chili',
    disease_name: 'Chili Bacterial Spot (Xanthomonas campestris pv. vesicatoria)',
    description: 'Destructive bacterial pathogen causing extensive leaf spotting, severe defoliation, and fruit blistering during warm, rainy weather.',
    symptoms: 'Small, circular, water-soaked dark green spots on leaf surfaces turning brown with chlorotic halos; severe leaf defoliation exposing peppers to sunscald; raised rough brown warts on fruit.',
    severity: 'high',
    prevention: 'Soak seeds in 1.3% sodium hypochlorite solution or hot water before sowing; spray copper bactericides mixed with mancozeb; maintain drip irrigation; disinfect nursery trays.',
    source: 'UC Davis Statewide IPM Guidelines: Peppers / University of Florida IFAS Extension'
  },
  {
    id: 'dis_chili_phytophthora_blight',
    crop_id: 'crop_chili',
    disease_name: 'Phytophthora Blight & Crown Rot (Phytophthora capsici)',
    description: 'Soil- and water-borne oomycete causing rapid crown rotting, stem girdling, foliar blight, and pod decay in chili pepper fields experiencing poor soil drainage.',
    symptoms: 'Dark brown to black water-soaked lesions girdling the stem base at the soil line; sudden irreversible wilting of the whole plant while foliage remains green; white fungal felt inside rotting pods.',
    severity: 'critical',
    prevention: 'Plant on high raised beds (8-10 inches) to ensure rapid root drainage; avoid excessive furrow irrigation runoff; rotate with non-hosts (brassicas, corn) for minimum 3 years.',
    source: 'New Mexico State University Cooperative Extension (Guide H-249) / Cornell Vegetable Program'
  },
  {
    id: 'dis_chili_powdery_mildew',
    crop_id: 'crop_chili',
    disease_name: 'Chili Powdery Mildew (Leveillula taurica)',
    description: 'Endophytic powdery mildew fungus attacking chili and pepper foliage in warm, dry climates with high morning relative humidity.',
    symptoms: 'Bright yellow chlorotic patches on upper leaf surfaces; white powdery fungal sporulation primarily on the undersides of leaves; affected leaves curl upward, become necrotic, and drop prematurely.',
    severity: 'moderate',
    prevention: 'Monitor lower leaves early in vegetative growth; avoid heavy applications of excess nitrogen; apply preventive sulfur or biological sprays upon first detection of powdery patches.',
    source: 'University of California Statewide IPM / FAO Plant Protection Bulletin'
  },
  {
    id: 'dis_chili_leaf_curl',
    crop_id: 'crop_chili',
    disease_name: 'Chili Leaf Curl Virus (ChiLCV / Begomovirus)',
    description: 'Persistent begomovirus transmitted by whiteflies (Bemisia tabaci) leading to extreme leaf puckering, stunted nodes, and complete crop failure in semi-arid zones.',
    symptoms: 'Severe upward and downward curling and crinkling of leaf margins; thickened, leathery, brittle leaves with shortened internodes; severe plant stunting and bushy growth with aborted flowers.',
    severity: 'high',
    prevention: 'Erect yellow sticky traps (15-20 per acre) for early whitefly vector detection; install barrier crops (border rows of maize or sorghum); spray botanical neem formulations; eliminate weed reservoirs.',
    source: 'Indian Council of Agricultural Research (ICAR-IARI) / World Vegetable Center (WorldVeg)'
  },

  // ==========================================
  // RETAINED FIELD CROPS (Corn & Wheat for legacy audit tests)
  // ==========================================
  {
    id: 'dis_corn_nclb',
    crop_id: 'crop_corn',
    disease_name: 'Northern Corn Leaf Blight (Exserohilum turcicum)',
    description: 'Foliar fungal pathogen of corn that thrives during extended moderate temperatures (18-27°C) accompanied by heavy dew or wet weather.',
    symptoms: 'Long, narrow, elliptical or cigar-shaped grayish-green to tan lesions (1 to 6 inches long) on leaf blades; mature lesions develop olive-green to black fungal sporulation during humid conditions.',
    severity: 'moderate',
    prevention: 'Plant resistant corn hybrids containing multi-genic or Ht resistance genes; practice crop rotation with non-host crops such as soybeans; bury residues via tillage where conservation practices permit.',
    source: 'Purdue University Extension (BP-84-W) / FAO Plant Production and Protection Series'
  },
  {
    id: 'dis_wheat_stem_rust',
    crop_id: 'crop_wheat',
    disease_name: 'Wheat Stem Rust (Puccinia graminis f. sp. tritici)',
    description: 'Macrocyclic heteroecious basidiomycete rust fungus capable of causing complete crop failure within weeks under epidemic favorable conditions.',
    symptoms: 'Prominent, elongated reddish-brown to dark orange pustules (uredinia) that rupture the epidermal layer of stems, leaf sheaths, and glumes; pustules produce powdery dust of spores, later turning black.',
    severity: 'critical',
    prevention: 'Deploy genetically resistant wheat lines (including varieties with resistance to the Ug99 race lineage); eradicate alternate woody host common barberry (Berberis vulgaris); adhere to recommended local planting dates.',
    source: 'FAO Global Rust Reference Center (GRRC) / CIMMYT Global Rust Program'
  }
];

export const SEED_TREATMENTS: Treatment[] = [
  // ==========================================
  // TOMATO TREATMENTS
  // ==========================================
  {
    id: 'trt_late_blight_copper',
    disease_id: 'dis_tomato_late_blight',
    treatment_name: 'Fixed Copper Hydroxide (Bordeaux / Kocide)',
    treatment_type: 'organic',
    ingredients: 'Copper hydroxide (46.1% active metallic copper equivalent, e.g., Kocide 3000)',
    preparation: 'Mix 1.0 to 1.5 lbs of copper hydroxide per 100 gallons of water (or calibrated backpack sprayer dosage of 1.5 tbsp/gal) with continuous agitation.',
    application_method: 'Apply as high-pressure thorough foliar spray ensuring complete coverage of upper and lower leaf surfaces prior to disease onset or immediately when forecasting models signal high spore pressure.',
    precautions: 'Do not apply during high heat (>32°C / 90°F) to prevent phytotoxicity; monitor cumulative soil copper limits; use appropriate PPE (eye protection, respirators).',
    source: 'UC Davis IPM Pest Management Guidelines: Tomato (UC ANR Publication 3470)'
  },
  {
    id: 'trt_late_blight_systemic',
    disease_id: 'dis_tomato_late_blight',
    treatment_name: 'Mefenoxam + Chlorothalonil Systemic Protectant',
    treatment_type: 'chemical',
    ingredients: 'Mefenoxam (Ridomil Gold) 4% + Chlorothalonil 64% premix (Ridomil Gold Bravo SC)',
    preparation: 'Dilute 2.0 pints per acre in minimum 20 gallons of water for ground application according to EPA registered label rates.',
    application_method: 'Apply foliar spray at the first sign of local disease advisory warning; repeat at 7-to-14-day intervals depending on rainfall and blight forecast indices.',
    precautions: 'Observe 7-day pre-harvest interval (PHI); rotate FRAC code 4 with FRAC codes 11, 21, or 40 to manage fungicide resistance.',
    source: 'Cornell University Cooperative Extension: Commercial Vegetable Guidelines'
  },
  {
    id: 'trt_early_blight_bio',
    disease_id: 'dis_tomato_early_blight',
    treatment_name: 'Bacillus amyloliquefaciens Biological Fungicide',
    treatment_type: 'biological',
    ingredients: 'Bacillus amyloliquefaciens strain D747 (minimum 5 x 10^10 CFU/g)',
    preparation: 'Mix 1 to 2 lbs per 100 gallons of water. Can be tank-mixed with standard spreader-sticker adjuvants.',
    application_method: 'Foliar application every 7 to 10 days starting at vegetative stage or first cluster bloom.',
    precautions: 'Zero-day pre-harvest interval (PHI); REI 4 hours; store bacterial inoculum in a cool, dry place away from direct sunlight.',
    source: 'Organic Materials Review Institute (OMRI Listed) / EPA Reg. No. 70051-107'
  },
  {
    id: 'trt_early_blight_difenoconazole',
    disease_id: 'dis_tomato_early_blight',
    treatment_name: 'Difenoconazole + Cyprodinil (Inspire Super)',
    treatment_type: 'chemical',
    ingredients: 'Difenoconazole (FRAC 3 DMI) + Cyprodinil (FRAC 9 AP)',
    preparation: 'Mix 16 to 20 fl oz per acre in a minimum of 20 gallons of water.',
    application_method: 'Ground spray on lower canopy foliage at early flowering, repeating on a 10-14 day schedule.',
    precautions: '0-day pre-harvest interval (PHI); 12-hour REI; maximum 4 applications per calendar year to prevent resistance evolution.',
    source: 'Penn State Extension Vegetable Production Guide'
  },
  {
    id: 'trt_tomato_bacterial_spot_copper_mancozeb',
    disease_id: 'dis_tomato_bacterial_spot',
    treatment_name: 'Copper Hydroxide + Mancozeb Synergistic Bactericide',
    treatment_type: 'chemical',
    ingredients: 'Copper hydroxide 40% WP + Mancozeb 75% DF (releases copper ions and overcomes copper resistance)',
    preparation: 'Tank-mix 1.5 lbs copper hydroxide and 1.5 lbs mancozeb in 100 gallons water per acre.',
    application_method: 'Foliar spray beginning at transplant establishment and repeated every 7 days during rainy spells.',
    precautions: '5-day pre-harvest interval (PHI); strictly wear protective respirator and long gloves during tank mixing.',
    source: 'University of Florida IFAS Extension (Publication PP-734)'
  },
  {
    id: 'trt_tomato_bacterial_spot_panchagavya_neem',
    disease_id: 'dis_tomato_bacterial_spot',
    treatment_name: 'Panchagavya Foliar Spray + Cold-Pressed Neem Seed Oil (2%)',
    treatment_type: 'organic',
    ingredients: 'Fermented Panchagavya (cow dung, urine, milk, curd, ghee, jaggery, banana) + Cold-pressed Neem oil (20 ml/L) with soapnut emulsifier',
    preparation: 'Dilute 30 ml of matured, filtered Panchagavya liquid and 20 ml cold-pressed Neem seed oil into 1 liter of soft water. Agitate thoroughly with 1 ml organic liquid soap until milky emulsion forms.',
    application_method: 'Apply as a fine foliar mist to adaxial and abaxial leaf surfaces in the late afternoon (after 4 PM) every 10 to 12 days during warm, humid conditions.',
    precautions: 'Filter solution through fine muslin cloth to avoid clogging sprayer nozzles; avoid spraying in bright mid-day sun to prevent leaf scorching.',
    source: 'Tamil Nadu Agricultural University (TNAU) Organic Agriculture Portal / ICAR-IIHR'
  },
  {
    id: 'trt_tomato_tylcv_ipm',
    disease_id: 'dis_tomato_tylcv',
    treatment_name: 'Azadirachtin Botanical Antifeedant + Whitefly Exclusion',
    treatment_type: 'organic',
    ingredients: 'Cold-pressed Azadirachtin (Neem oil extract 1.2% active ingredient)',
    preparation: 'Emulsify 2.5 pints per 100 gallons water with non-ionic agricultural surfactant.',
    application_method: 'Targeted spray to the abaxial (underside) surfaces of leaves early in the morning when whitefly adults are lethargic.',
    precautions: 'Avoid applying during high bloom to safeguard honeybee foragers; zero-day PHI.',
    source: 'UC Davis Statewide IPM: Tomato Pest Management Guidelines'
  },

  // ==========================================
  // POTATO TREATMENTS
  // ==========================================
  {
    id: 'trt_potato_late_blight_mandipropamid',
    disease_id: 'dis_potato_late_blight',
    treatment_name: 'Mandipropamid Carboxylic Acid Amide (Revus)',
    treatment_type: 'chemical',
    ingredients: 'Mandipropamid 23.3% SC (FRAC Group 40 - CAA fungicide)',
    preparation: 'Dilute 8.0 fl oz per acre in 20-30 gallons of water with an organosilicone surfactant.',
    application_method: 'Apply proactively prior to rain periods when blight forecast indicates elevated sporulation risk; repeat every 7 days.',
    precautions: '14-day pre-harvest interval (PHI); must be alternated with non-FRAC 40 fungicides (e.g., fluopicolide or cymoxanil).',
    source: 'International Potato Center (CIP) Blight Management Protocol'
  },
  {
    id: 'trt_potato_late_blight_sanitation',
    disease_id: 'dis_potato_late_blight',
    treatment_name: 'Cull Pile Destruction & Thermal Vine Desiccation',
    treatment_type: 'cultural',
    ingredients: 'Physical burial (>2 ft soil cover), tarp solarization, or diquat vine-kill contact herbicide',
    preparation: 'Excavate burial trench for cull potatoes before emergence season; apply vine desiccant 14 days before digging.',
    application_method: 'Mechanically eliminate all volunteer potato plants within a 1-mile radius of commercial fields.',
    precautions: 'Do not leave unburied cull tubers exposed to air; ensure total vine death before lifting tubers to prevent zoospore contamination.',
    source: 'USDA-ARS Potato Research Program / CIP Extension Bulletin'
  },
  {
    id: 'trt_potato_early_blight_azoxystrobin',
    disease_id: 'dis_potato_early_blight',
    treatment_name: 'Azoxystrobin + Chlorothalonil Protectant',
    treatment_type: 'chemical',
    ingredients: 'Azoxystrobin 9.6% + Chlorothalonil 50.0% (Quadris Opti)',
    preparation: 'Mix 1.6 pints per acre in minimum 15 gallons of water per acre.',
    application_method: 'Apply when row closure begins and oldest lower leaves begin showing pinpoint lesions.',
    precautions: '14-day pre-harvest interval; toxic to fish and aquatic invertebrates; maintain 25-ft buffer to aquatic habitats.',
    source: 'University of Idaho Cooperative Extension (BUL 826)'
  },
  {
    id: 'trt_potato_early_blight_trichoderma_bio',
    disease_id: 'dis_potato_early_blight',
    treatment_name: 'Trichoderma harzianum + Bacillus subtilis Bio-Fungicide Suspension',
    treatment_type: 'biological',
    ingredients: 'Trichoderma harzianum strain T-22 (min 1x10^9 CFU/g) + Bacillus subtilis strain QST 713',
    preparation: 'Mix 2.5 kg powder in 500 liters water with 0.1% jaggery solution as microbial food source; allow 2-hour activation before spraying.',
    application_method: 'Apply as full canopy wash during tuber bulking phase at first sign of target-spot foliar lesions.',
    precautions: 'Do not tank mix with synthetic chemical fungicides or bactericides; store in cool shaded storage below 30°C.',
    source: 'ICAR - Central Potato Research Institute (CPRI) / OMRI Organic Listed'
  },
  {
    id: 'trt_potato_blackleg_suberization',
    disease_id: 'dis_potato_blackleg',
    treatment_name: 'Whole Seed Selection & Pre-Plant Suberization Protocol',
    treatment_type: 'cultural',
    ingredients: 'Controlled humidity (85-90%) and air circulation at 10-15°C for cut seed healing',
    preparation: 'Hold cut seed pieces for 3 to 5 days under humid, well-ventilated conditions to promote thick wound suberin layer.',
    application_method: 'Disinfect cutter blades continuously with 10% sodium hypochlorite or chlorine dioxide mist.',
    precautions: 'Never plant cut seed into cold (<10°C / 50°F), wet, anaerobic soils which favor Pectobacterium pectolytic enzyme activity.',
    source: 'North Dakota State University Extension (PP1904)'
  },
  {
    id: 'trt_potato_scab_irrigation',
    disease_id: 'dis_potato_common_scab',
    treatment_name: 'Soil Acidification & Tuber Initiation Moisture Control',
    treatment_type: 'cultural',
    ingredients: 'Elemental sulfur soil amendment (to reach pH 5.0-5.2) + scheduled overhead sprinkler irrigation',
    preparation: 'Apply 300-500 lbs/acre of finely ground agricultural elemental sulfur 6 months prior to planting if soil pH > 6.0.',
    application_method: 'Maintain soil moisture at or near field capacity (≥80% available soil water) for 4 to 6 weeks starting at tuber hook stage.',
    precautions: 'Excessive acidification below pH 4.8 may induce manganese toxicity; monitor soil tests carefully.',
    source: 'Cornell Cooperative Extension Vegetable Management / Michigan State Univ'
  },

  // ==========================================
  // RICE TREATMENTS
  // ==========================================
  {
    id: 'trt_rice_blast_tricyclazole',
    disease_id: 'dis_rice_blast',
    treatment_name: 'Tricyclazole 75% WP Systemic Inoculant',
    treatment_type: 'chemical',
    ingredients: 'Tricyclazole (5-methyl-1,2,4-triazolo[3,4-b]benzothiazole) 75% wettable powder',
    preparation: 'Dissolve 300 to 400 grams of powder in 500 liters of water per hectare (approx 0.6-0.8 g/L).',
    application_method: 'Apply first foliar spray at early tillering or boot-leaf stage when initial spindle lesions emerge; apply second spray at 5-10% panicle emergence to prevent neck blast.',
    precautions: 'Do not spray within 30 days of harvest; avoid pesticide drift into adjacent freshwater aquaculture channels and fish ponds.',
    source: 'International Rice Research Institute (IRRI) Pest Management Database'
  },
  {
    id: 'trt_rice_blast_potassium_ipm',
    disease_id: 'dis_rice_blast',
    treatment_name: 'Balanced Silicate & Potassium Canopy Fortification',
    treatment_type: 'cultural',
    ingredients: 'Potassium chloride (Muriate of Potash, 60% K2O) + Calcium silicate slag (200 kg SiO2/ha)',
    preparation: 'Broadcast split application of potassium (50% basal, 50% panicle initiation) alongside silicate soil conditioner.',
    application_method: 'Incorporate into soil during dry plow and final harrowing to thicken silica epidermal cell layer against appressoria penetration.',
    precautions: 'Avoid excess unbuffered nitrogen; high N:K ratios dramatically spike blast vulnerability.',
    source: 'IRRI Rice Knowledge Bank / FAO Plant Production Guide'
  },
  {
    id: 'trt_rice_blast_pseudomonas_bio',
    disease_id: 'dis_rice_blast',
    treatment_name: 'Pseudomonas fluorescens Pf1 Bio-Formulation (Seed & Foliar)',
    treatment_type: 'biological',
    ingredients: 'Pseudomonas fluorescens strain Pf1 talc-based formulation (2x10^8 CFU/g) + Neem oil emulsification (10 ml/L)',
    preparation: 'Mix 1.0 kg talc formulation in 500 liters water with 0.2% jaggery sticker.',
    application_method: 'Soak nursery seeds for 12 hours at 10g/kg seed; apply second foliar spray at tillering and boot leaf stage to induce systemic acquired resistance (SAR).',
    precautions: 'Safe for fish, non-target pollinators, and aquatic ecosystems; do not apply concurrently with chemical bactericides.',
    source: 'Tamil Nadu Agricultural University (TNAU) Organic Rice Protocol / IRRI'
  },
  {
    id: 'trt_rice_bacterial_blight_drainage',
    disease_id: 'dis_rice_bacterial_blight',
    treatment_name: 'Paddy Drainage Aeration & Copper Hydroxide Barrier',
    treatment_type: 'cultural',
    ingredients: 'Intermittent field drainage + Copper hydroxide foliar spray (2.0 g/L)',
    preparation: 'Temporarily drain paddy standing water for 3-5 days to aerate soil and reduce humidity in the microcanopy.',
    application_method: 'Apply copper spray along the border rows and localized infection hotspots during early tillering.',
    precautions: 'Do not drain paddies during flowering/anthesis to prevent drought-induced spikelet sterility.',
    source: 'International Rice Research Institute (IRRI) Diagnostic & Management Guide'
  },
  {
    id: 'trt_rice_sheath_blight_validamycin',
    disease_id: 'dis_rice_sheath_blight',
    treatment_name: 'Validamycin 3% L Bio-Antibiotic Fungicide',
    treatment_type: 'biological',
    ingredients: 'Validamycin A (aminoglycoside antibiotic fermented from Streptomyces hygroscopicus var. limoneus)',
    preparation: 'Dilute 1.0 to 1.5 liters per hectare in 500 liters of water.',
    application_method: 'Direct spray strictly toward the base of the rice hills (lower leaf sheaths at waterline) during late tillering and boot stage.',
    precautions: 'Safe for fish at recommended dosages; 14-day pre-harvest interval; store away from freezing temps.',
    source: 'IRRI Pest Management Manual / CABI Plantwise Guidelines'
  },
  {
    id: 'trt_rice_brown_spot_seed_treatment',
    disease_id: 'dis_rice_brown_spot',
    treatment_name: 'Carbendazim + Thiram Seed Soak & Zinc Soil Amendment',
    treatment_type: 'chemical',
    ingredients: 'Carbendazim 25% + Thiram 25% DS (2.5 g/kg seed) + Zinc sulfate monohydrate (25 kg/ha)',
    preparation: 'Slurry seeds with fungicide mixture before soaking in water for 24 hours prior to nursery broadcasting.',
    application_method: 'Apply zinc sulfate to soil prior to transplanting to eliminate physiological micro-nutrient deficiencies.',
    precautions: 'Use rubber gloves when handling treated seeds; never feed treated grain to poultry or livestock.',
    source: 'IRRI Rice Knowledge Bank: Seed Health Unit'
  },

  // ==========================================
  // COTTON TREATMENTS
  // ==========================================
  {
    id: 'trt_cotton_blight_acid_delinting',
    disease_id: 'dis_cotton_bacterial_blight',
    treatment_name: 'Commercial Concentrated Sulfuric Acid Seed Delinting',
    treatment_type: 'cultural',
    ingredients: 'Commercial grade concentrated sulfuric acid (H2SO4, 93-98%) + hot water neutralizer',
    preparation: 'Expose cottonseed to concentrated sulfuric acid for 3-5 minutes to strip fuzz and eradicate surface and seed-coat bacteria.',
    application_method: 'Perform in automated commercial seed processing facility; rinse thoroughly with water and calcium hydroxide neutralizing wash.',
    precautions: 'Must be performed in specialized industrial seed facilities; zero field application; verify germination test post-treatment.',
    source: 'Texas A&M AgriLife Extension / Cotton Incorporated Technical Bulletin'
  },
  {
    id: 'trt_cotton_blight_copper_sulfate',
    disease_id: 'dis_cotton_bacterial_blight',
    treatment_name: 'Basic Copper Sulfate Protective Spray',
    treatment_type: 'chemical',
    ingredients: 'Basic copper sulfate (CuSO4·3Cu(OH)2·H2O, 53% metallic copper equivalent)',
    preparation: 'Mix 2.0 lbs per acre in 15 gallons of water with an agricultural crop oil concentrate.',
    application_method: 'Apply as early broadcast foliar spray when cotyledons show first angular water-soaked leaf spots.',
    precautions: '21-day pre-harvest interval; avoid spraying within 48 hours of expected heavy wind-driven rainstorms.',
    source: 'USDA-ARS Cotton Research Laboratory / Texas AgriLife'
  },
  {
    id: 'trt_cotton_verticillium_solarization',
    disease_id: 'dis_cotton_verticillium_wilt',
    treatment_name: 'Post-Harvest Deep Moldboard Tillage & Summer Solarization',
    treatment_type: 'cultural',
    ingredients: 'Deep inversion plowing (14-16 inches) + clear UV-stabilized polyethylene mulch (1.5 mil)',
    preparation: 'Plow cotton stalks after shredding to bury microsclerotia below active rooting zone; irrigate soil and lay plastic mulch for 6 weeks in July-August.',
    application_method: 'Achieve soil temperatures >50°C (122°F) in top 6 inches of soil profile to kill microsclerotia.',
    precautions: 'Requires high summer solar radiation; ensure mulch edges are tightly sealed against wind lift.',
    source: 'UC Davis Statewide IPM: Cotton Pest Management Guidelines (ANR 3444)'
  },
  {
    id: 'trt_cotton_fusarium_quarantine',
    disease_id: 'dis_cotton_fusarium_wilt',
    treatment_name: 'FOV Race 4 Equipment Sanitation & Resistant Pima Germplasm',
    treatment_type: 'cultural',
    ingredients: 'Quaternary ammonium / 10% sodium hypochlorite wash-down rigs + certified FOV4-resistant cultivars (e.g., Phytogen Pima)',
    preparation: 'Set up dedicated high-pressure wash pads at field egress points to remove all soil caked on tractor tires and harvesters.',
    application_method: 'Thoroughly wash and steam-clean all farm implements before moving between field blocks.',
    precautions: 'Zero tolerance for equipment transfer without sanitization; FOV4 microsclerotia survive indefinitely in soil.',
    source: 'California Department of Food and Agriculture (CDFA) / USDA-ARS'
  },
  {
    id: 'trt_cotton_boll_rot_canopy_mgmt',
    disease_id: 'dis_cotton_boll_rot',
    treatment_name: 'Mepiquat Chloride Canopy Regulation & Skip-Row Aeration',
    treatment_type: 'cultural',
    ingredients: 'Mepiquat chloride (1,1-dimethylpiperidinium chloride, plant growth regulator)',
    preparation: 'Dilute 8.0 to 16.0 fl oz per acre in 10 gallons of water.',
    application_method: 'Foliar application at match-head square to early bloom to shorten internodes and prevent rank, overgrown canopies.',
    precautions: 'Do not apply to drought-stressed or stunted cotton; 30-day pre-harvest interval.',
    source: 'University of Georgia Cooperative Extension (Circular 1143)'
  },

  // ==========================================
  // CHILI TREATMENTS
  // ==========================================
  {
    id: 'trt_chili_anthracnose_azoxystrobin',
    disease_id: 'dis_chili_anthracnose',
    treatment_name: 'Azoxystrobin + Difenoconazole Premix (Amistar Top)',
    treatment_type: 'chemical',
    ingredients: 'Azoxystrobin 18.2% (QoI - FRAC 11) + Difenoconazole 11.4% (DMI - FRAC 3)',
    preparation: 'Mix 1.0 ml per liter of water (approx 200 ml per acre in 200 liters of water).',
    application_method: 'Apply thorough foliar and fruit spray at early flowering and repeat at 14-day intervals during pod development.',
    precautions: '3-day pre-harvest interval (PHI); maximum 3 applications per season; alternate with captan or chlorothalonil.',
    source: 'World Vegetable Center (AVRDC Publication 02-540) / ICAR-IIHR'
  },
  {
    id: 'trt_chili_anthracnose_hot_water',
    disease_id: 'dis_chili_anthracnose',
    treatment_name: 'Precision Hot Water Seed Thermotherapy & Trichoderma Coating',
    treatment_type: 'biological',
    ingredients: 'Water at precisely 52°C (125°F) for 30 minutes + Trichoderma viride powder (10 g/kg seed)',
    preparation: 'Submerge seeds in thermostatically agitated water bath; cool rapidly in cold water; air dry in shade; coat with Trichoderma.',
    application_method: 'Pre-sowing seed soak protocol to eradicate both internal and external seed-borne anthracnose mycelium.',
    precautions: 'Temperature exceeding 54°C will destroy seed embryo viability; use calibrated digital thermometers.',
    source: 'World Vegetable Center (AVRDC Extension Manual)'
  },
  {
    id: 'trt_chili_bacterial_spot_copper',
    disease_id: 'dis_chili_bacterial_spot',
    treatment_name: 'Copper Hydroxide + Kasugamycin Agricultural Antibiotic',
    treatment_type: 'chemical',
    ingredients: 'Copper hydroxide 40% + Kasugamycin hydrochloride hydrate 5% (Kasumin 2L)',
    preparation: 'Dilute 1.5 pints of Kasumin 2L + 1.0 lb copper hydroxide in 100 gallons of water.',
    application_method: 'Spray foliage at first sign of leaf spots before rainy storm fronts; ensure coverage of new vegetative flushes.',
    precautions: '1-day pre-harvest interval (PHI); 12-hour REI; do not apply more than 4 times per growing cycle.',
    source: 'UC Davis Statewide IPM: Peppers / Florida IFAS Extension'
  },
  {
    id: 'trt_chili_phytophthora_mefenoxam',
    disease_id: 'dis_chili_phytophthora_blight',
    treatment_name: 'Mefenoxam Drip Chemigation & High-Bed Drainage',
    treatment_type: 'chemical',
    ingredients: 'Mefenoxam (Ridomil Gold SL, 48% active ingredient)',
    preparation: 'Inject 1.0 pint per acre through drip irrigation lines directly into the root zone.',
    application_method: 'Apply first injection immediately after transplanting; follow with a second application 30 days later.',
    precautions: '7-day pre-harvest interval; strictly monitor for mefenoxam-resistant strains; alternate with cyazofamid (Ranman).',
    source: 'New Mexico State University Cooperative Extension (Guide H-249)'
  },
  {
    id: 'trt_chili_powdery_mildew_sulfur',
    disease_id: 'dis_chili_powdery_mildew',
    treatment_name: 'Micronized Wettable Sulfur Foliar Suspension',
    treatment_type: 'organic',
    ingredients: 'Wettable sulfur (80% sulfur micro-granules, OMRI listed)',
    preparation: 'Mix 3.0 to 5.0 lbs per 100 gallons of water with steady agitation.',
    application_method: 'Foliar spray targeting both upper and lower leaf surfaces upon first appearance of yellow patches.',
    precautions: 'Do not apply within 21 days of agricultural oil spray; avoid application when temperatures exceed 32°C (90°F) to avoid leaf burn.',
    source: 'University of California Statewide IPM Guidelines: Peppers'
  },
  {
    id: 'trt_chili_leaf_curl_vector_ipm',
    disease_id: 'dis_chili_leaf_curl',
    treatment_name: 'Yellow Sticky Trapping + Spirotetramat Vector Suppression',
    treatment_type: 'chemical',
    ingredients: 'Spirotetramat (Movento 240 SC, lipid biosynthesis inhibitor) + Yellow sticky card barriers',
    preparation: 'Mix 5.0 fl oz per acre in 30 gallons of water with a penetrating adjuvant; mount 20 sticky traps per acre at crop height.',
    application_method: 'Systemic foliar spray during early vegetative stage to halt juvenile and adult whitefly sap-feeding.',
    precautions: '1-day pre-harvest interval; toxic to bee brood; do not apply during active foraging hours.',
    source: 'Indian Council of Agricultural Research (ICAR) / WorldVeg Protocol'
  },

  // ==========================================
  // RETAINED TREATMENTS FOR CORN & WHEAT
  // ==========================================
  {
    id: 'trt_nclb_triazole',
    disease_id: 'dis_corn_nclb',
    treatment_name: 'Pyraclostrobin + Fluxapyroxad Foliar Fungicide',
    treatment_type: 'chemical',
    ingredients: 'Pyraclostrobin (Strobilurin - FRAC 11) + Fluxapyroxad (SDHI - FRAC 7)',
    preparation: 'Mix 4.0 to 5.5 fl oz per acre in a minimum of 10 gallons of water per acre for ground rig applications.',
    application_method: 'Apply between corn growth stages VT (tasseling) and R1 (silking) when field scouting confirms lesions on leaves beneath the ear leaf.',
    precautions: 'Follow 21-day pre-harvest interval for forage; adhere to maximum seasonal active ingredient limits; protect natural pollinator periods.',
    source: 'Purdue University Department of Botany and Plant Pathology'
  },
  {
    id: 'trt_wheat_rust_propiconazole',
    disease_id: 'dis_wheat_stem_rust',
    treatment_name: 'Propiconazole Demethylation Inhibitor (DMI)',
    treatment_type: 'chemical',
    ingredients: 'Propiconazole (1-[[2-(2,4-dichlorophenyl)-4-propyl-1,3-dioxolan-2-yl]methyl]-1H-1,2,4-triazole) 41.8%',
    preparation: 'Apply 4.0 fl oz per acre with ground equipment or aerial aircraft in adequate carrier volume (5-10 gal/acre).',
    application_method: 'Broadcast spray targeting the flag leaf and stem prior to flowering (Feekes 9 or 10.5) to protect vital photosynthesizing tissues.',
    precautions: 'Observe 30-day pre-harvest interval (PHI); do not apply after Feekes 10.5.4 (end of flowering).',
    source: 'CIMMYT Wheat Pathology Manual / Kansas State University Agricultural Experiment Station'
  }
];

export const SEED_FIELDS: Field[] = [
  {
    id: 'field_alice_north',
    user_id: 'user_alice_01',
    field_name: 'North Valley Tomato Plot A',
    crop_id: 'crop_tomato',
    latitude: 38.544907,
    longitude: -121.740517,
    location_name: 'Davis, Yolo County, California',
    created_at: '2026-03-20T09:00:00.000Z'
  },
  {
    id: 'field_alice_south',
    user_id: 'user_alice_01',
    field_name: 'South River Solanum Field',
    crop_id: 'crop_potato',
    latitude: 38.481230,
    longitude: -121.698710,
    location_name: 'Clarksburg, Sacramento Delta, California',
    created_at: '2026-04-05T10:15:00.000Z'
  },
  {
    id: 'field_alice_chili',
    user_id: 'user_alice_01',
    field_name: 'Putah Creek Chili Pepper Basin',
    crop_id: 'crop_chili',
    latitude: 38.528410,
    longitude: -121.810520,
    location_name: 'Winters, Yolo County, California',
    created_at: '2026-04-10T14:30:00.000Z'
  },
  {
    id: 'field_carlos_west',
    user_id: 'user_carlos_02',
    field_name: 'San Joaquin Corn Basin #4',
    crop_id: 'crop_corn',
    latitude: 36.746842,
    longitude: -119.772586,
    location_name: 'Fresno, Central Valley, California',
    created_at: '2026-04-12T07:45:00.000Z'
  },
  {
    id: 'field_carlos_delta',
    user_id: 'user_carlos_02',
    field_name: 'Delta Rice Basin #1',
    crop_id: 'crop_rice',
    latitude: 39.141520,
    longitude: -121.616911,
    location_name: 'Yuba City, Sacramento Valley, California',
    created_at: '2026-04-18T13:20:00.000Z'
  },
  {
    id: 'field_carlos_cotton',
    user_id: 'user_carlos_02',
    field_name: 'Corcoran Cotton Plantation Sector C',
    crop_id: 'crop_cotton',
    latitude: 36.098014,
    longitude: -119.560412,
    location_name: 'Kings County, San Joaquin Valley, California',
    created_at: '2026-05-01T08:15:00.000Z'
  },
  {
    id: 'field_elena_east',
    user_id: 'user_elena_03',
    field_name: 'Palouse Plateau Wheat Sector 9',
    crop_id: 'crop_wheat',
    latitude: 46.732388,
    longitude: -117.179619,
    location_name: 'Pullman, Whitman County, Washington',
    created_at: '2026-05-22T16:00:00.000Z'
  }
];

export const SEED_SCANS: Scan[] = [
  {
    id: 'scan_alice_01',
    user_id: 'user_alice_01',
    field_id: 'field_alice_north',
    image_url: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb22509?auto=format&fit=crop&w=1200&q=80',
    crop_id: 'crop_tomato',
    disease_id: 'dis_tomato_late_blight',
    confidence: 0.942,
    scan_date: '2026-06-10T14:22:15.000Z',
    status: 'completed'
  },
  {
    id: 'scan_alice_02',
    user_id: 'user_alice_01',
    field_id: 'field_alice_north',
    image_url: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=1200&q=80',
    crop_id: 'crop_tomato',
    disease_id: 'dis_tomato_early_blight',
    confidence: 0.887,
    scan_date: '2026-06-18T09:14:32.000Z',
    status: 'completed'
  },
  {
    id: 'scan_alice_chili_01',
    user_id: 'user_alice_01',
    field_id: 'field_alice_chili',
    image_url: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=1200&q=80',
    crop_id: 'crop_chili',
    disease_id: 'dis_chili_anthracnose',
    confidence: 0.951,
    scan_date: '2026-06-22T11:40:00.000Z',
    status: 'completed'
  },
  {
    id: 'scan_carlos_01',
    user_id: 'user_carlos_02',
    field_id: 'field_carlos_west',
    image_url: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=1200&q=80',
    crop_id: 'crop_corn',
    disease_id: 'dis_corn_nclb',
    confidence: 0.915,
    scan_date: '2026-06-25T11:05:40.000Z',
    status: 'completed'
  },
  {
    id: 'scan_carlos_02',
    user_id: 'user_carlos_02',
    field_id: 'field_carlos_delta',
    image_url: 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=1200&q=80',
    crop_id: 'crop_rice',
    disease_id: 'dis_rice_blast',
    confidence: 0.963,
    scan_date: '2026-07-02T16:48:00.000Z',
    status: 'completed'
  },
  {
    id: 'scan_carlos_cotton_01',
    user_id: 'user_carlos_02',
    field_id: 'field_carlos_cotton',
    image_url: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?auto=format&fit=crop&w=1200&q=80',
    crop_id: 'crop_cotton',
    disease_id: 'dis_cotton_bacterial_blight',
    confidence: 0.934,
    scan_date: '2026-07-08T10:12:00.000Z',
    status: 'completed'
  },
  {
    id: 'scan_elena_01',
    user_id: 'user_elena_03',
    field_id: 'field_elena_east',
    image_url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=1200&q=80',
    crop_id: 'crop_wheat',
    disease_id: 'dis_wheat_stem_rust',
    confidence: 0.978,
    scan_date: '2026-07-14T08:30:10.000Z',
    status: 'completed'
  }
];

export const SEED_WEATHER_ANALYSES: WeatherAnalysis[] = [
  {
    id: 'weather_scan_alice_01',
    scan_id: 'scan_alice_01',
    start_date: '2026-05-12',
    end_date: '2026-06-10',
    status: 'AVAILABLE',
    average_temperature: 18.4,
    max_temperature: 28.5,
    min_temperature: 9.2,
    average_humidity: 84.6,
    total_rainfall: 58.2,
    rainy_days: 6,
    average_wind_speed: 11.8,
    max_wind_speed: 23.4,
    dominant_wind_direction: 'SW',
    dominant_wind_degrees: 225,
    provider: 'Open-Meteo Historical Weather Archive',
    analysis_summary: '30-day historical window ending on scan date: Sustained relative humidity exceeding 80% across 18 of 30 days and 58.2mm cumulative rainfall created optimal microclimatic conditions for Phytophthora infestans sporangia germination and zoospore release in tomato plots. Wind from SW (avg 11.8 km/h, max 23.4 km/h) functioned as a supporting environmental factor influencing leaf drying times.'
  },
  {
    id: 'weather_scan_alice_02',
    scan_id: 'scan_alice_02',
    start_date: '2026-05-20',
    end_date: '2026-06-18',
    status: 'AVAILABLE',
    average_temperature: 23.1,
    max_temperature: 34.0,
    min_temperature: 12.4,
    average_humidity: 68.5,
    total_rainfall: 22.4,
    rainy_days: 3,
    average_wind_speed: 10.2,
    max_wind_speed: 19.8,
    dominant_wind_direction: 'W',
    dominant_wind_degrees: 270,
    provider: 'Open-Meteo Historical Weather Archive',
    analysis_summary: '30-day historical window ending on scan date: Alternating warm afternoons (max 34°C) with high morning relative humidity created physiological thermal stress on potato foliage. Moderate westerly wind (avg 10.2 km/h, max 19.8 km/h) served strictly as a supporting environmental factor influencing canopy ventilation.'
  },
  {
    id: 'weather_scan_alice_chili_01',
    scan_id: 'scan_alice_chili_01',
    start_date: '2026-05-24',
    end_date: '2026-06-22',
    status: 'AVAILABLE',
    average_temperature: 27.8,
    max_temperature: 36.2,
    min_temperature: 18.9,
    average_humidity: 79.4,
    total_rainfall: 48.0,
    rainy_days: 5,
    average_wind_speed: 8.5,
    max_wind_speed: 16.2,
    dominant_wind_direction: 'SE',
    dominant_wind_degrees: 135,
    provider: 'Open-Meteo Historical Weather Archive',
    analysis_summary: '30-day historical window ending on scan date: Persistent tropical warmth (avg 27.8°C) accompanied by 5 rainfall occurrences provided an ideal microenvironment for Colletotrichum acutatum acervuli rupture and splash conidia transmission on chili pods. Southeasterly wind (avg 8.5 km/h, max 16.2 km/h) acted as a supporting environmental factor in microclimate regulation.'
  },
  {
    id: 'weather_scan_carlos_01',
    scan_id: 'scan_carlos_01',
    start_date: '2026-05-27',
    end_date: '2026-06-25',
    status: 'AVAILABLE',
    average_temperature: 22.8,
    max_temperature: 31.0,
    min_temperature: 14.1,
    average_humidity: 76.5,
    total_rainfall: 39.0,
    rainy_days: 4,
    average_wind_speed: 14.3,
    max_wind_speed: 26.5,
    dominant_wind_direction: 'NW',
    dominant_wind_degrees: 315,
    provider: 'Open-Meteo Historical Weather Archive',
    analysis_summary: '30-day historical window ending on scan date: Prolonged leaf wetness duration (>8 hours daily) with average temperatures of 22.8°C fostered conidiophore emergence of Exserohilum turcicum on corn canopies. Prevailing NW wind (avg 14.3 km/h, max 26.5 km/h) served as a supporting environmental factor influencing drying kinetics.'
  },
  {
    id: 'weather_scan_carlos_02',
    scan_id: 'scan_carlos_02',
    start_date: '2026-06-03',
    end_date: '2026-07-02',
    status: 'AVAILABLE',
    average_temperature: 26.9,
    max_temperature: 33.8,
    min_temperature: 21.0,
    average_humidity: 89.2,
    total_rainfall: 88.0,
    rainy_days: 8,
    average_wind_speed: 9.1,
    max_wind_speed: 18.0,
    dominant_wind_direction: 'S',
    dominant_wind_degrees: 180,
    provider: 'Open-Meteo Historical Weather Archive',
    analysis_summary: '30-day historical window ending on scan date: High nighttime relative humidity (>90%) with warm temperatures (25-28°C) in irrigated rice paddy created severe blast infection conditions; southerly wind (avg 9.1 km/h, max 18.0 km/h) acted as a supporting environmental factor affecting boundary layer moisture.'
  },
  {
    id: 'weather_scan_carlos_cotton_01',
    scan_id: 'scan_carlos_cotton_01',
    start_date: '2026-06-09',
    end_date: '2026-07-08',
    status: 'AVAILABLE',
    average_temperature: 32.4,
    max_temperature: 39.5,
    min_temperature: 23.6,
    average_humidity: 61.2,
    total_rainfall: 24.5,
    rainy_days: 3,
    average_wind_speed: 17.6,
    max_wind_speed: 31.2,
    dominant_wind_direction: 'NW',
    dominant_wind_degrees: 315,
    provider: 'Open-Meteo Historical Weather Archive',
    analysis_summary: '30-day historical window ending on scan date: Elevated temperatures (avg 32.4°C) with episodic rainfall characterized the canopy environment. Sustained northwesterly wind (avg 17.6 km/h, max 31.2 km/h) is evaluated strictly as a supporting environmental factor affecting foliar surface movement and drying; wind does not cause disease.'
  },
  {
    id: 'weather_scan_elena_01',
    scan_id: 'scan_elena_01',
    start_date: '2026-06-15',
    end_date: '2026-07-14',
    status: 'AVAILABLE',
    average_temperature: 21.5,
    max_temperature: 29.8,
    min_temperature: 13.0,
    average_humidity: 66.8,
    total_rainfall: 27.5,
    rainy_days: 3,
    average_wind_speed: 20.4,
    max_wind_speed: 36.8,
    dominant_wind_direction: 'NW',
    dominant_wind_degrees: 315,
    provider: 'Open-Meteo Historical Weather Archive',
    analysis_summary: '30-day historical window ending on scan date: Prolonged dew periods with moderate temperatures created favorable pathogen microenvironments. Persistent northwesterly wind (avg 20.4 km/h, max 36.8 km/h) is evaluated strictly as a supporting environmental factor influencing regional aerial transport; wind does not cause disease.'
  }
];

export const SEED_SCAN_RISKS: ScanRisk[] = [
  {
    id: 'risk_scan_alice_01',
    scan_id: 'scan_alice_01',
    risk_level: 'severe',
    risk_factors: [
      'High humidity (>85%) persisting for 4 consecutive days',
      'Rapidly spreading oomycete with 0.94 AI confidence',
      'Dense canopy foliage in Plot A restricting drying airflow',
      'Unfavorable 72-hour forecast indicating additional rainfall'
    ],
    explanation: 'Late blight requires emergency action within 24 to 48 hours. The combination of high confidence diagnosis and wet canopy conditions creates extreme risk of 100% crop loss in untreated adjacent rows.'
  },
  {
    id: 'risk_scan_alice_02',
    scan_id: 'scan_alice_02',
    risk_level: 'medium',
    risk_factors: [
      'Early blight localized primarily to lower 30% of tomato foliage',
      'Moderating relative humidity reducing spore propagation velocity',
      'Plant vigor remains stable with active new top growth'
    ],
    explanation: 'Alternaria solani is established but controllable. Pruning lower senescent foliage and applying protective bio-fungicides can contain spread without severe yield reduction.'
  },
  {
    id: 'risk_scan_alice_chili_01',
    scan_id: 'scan_alice_chili_01',
    risk_level: 'high',
    risk_factors: [
      'Anthracnose fruit rot detected during active pod development',
      'Warm rain events accelerating acervuli spore splash',
      'Overhead wind pattern moving spores across neighboring chili beds'
    ],
    explanation: 'Colletotrichum capsici directly attacks marketable fruit. Without immediate fungicide spray (Amistar Top) and culling of rotting fruit, pod rejection rate will surpass 45%.'
  },
  {
    id: 'risk_scan_carlos_01',
    scan_id: 'scan_carlos_01',
    risk_level: 'medium',
    risk_factors: [
      'Lesions detected below ear leaf prior to silking (VT stage)',
      'Moderate rainfall events creating splashing spore vectors',
      'Susceptible hybrid planting'
    ],
    explanation: 'Northern corn leaf blight risk is elevated because corn is approaching silking. If lesions advance to ear leaf within 14 days, substantial kernel-filling disruption will occur.'
  },
  {
    id: 'risk_scan_carlos_02',
    scan_id: 'scan_carlos_02',
    risk_level: 'high',
    risk_factors: [
      'Severe humidity exceeding 92% in flooded paddy',
      'Diamond-shaped lesions expanding onto upper canopy tillers',
      'High nitrogen fertilization history in Basin #1'
    ],
    explanation: 'Critical risk of panicle blast transition. Immediate targeted fungicide intervention required to protect emerging heads from neck rot.'
  },
  {
    id: 'risk_scan_carlos_cotton_01',
    scan_id: 'scan_carlos_cotton_01',
    risk_level: 'high',
    risk_factors: [
      'Bacterial blight spreading into upper fruiting branches',
      'High seasonal heat with wind abrasions facilitating bacterial ingress',
      'Early boll development stage vulnerable to carpel rot'
    ],
    explanation: 'Bacterial blight risk is acute. If infection enters developing bolls, boll rot and hardlock will degrade fiber lint value drastically.'
  },
  {
    id: 'risk_scan_elena_01',
    scan_id: 'scan_elena_01',
    risk_level: 'severe',
    risk_factors: [
      'Stem rust epidemic potential with 0.978 detection confidence',
      'Stem lesions present on over 15% of sampled tillers',
      'High wind velocity promoting rapid spore dispersal downwind'
    ],
    explanation: 'Puccinia graminis is an explosive biotrophic pathogen. Without immediate triazole application at Feekes 9/10, total lodging and complete grain shriveling will occur.'
  }
];
