import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext();

const initialMsdsList = [
  {
    id: 'MSDS-001',
    chemicalName: 'Acetone',
    casNumber: '67-64-1',
    unNumber: 'UN 1090',
    revisionNumber: 'Rev 4.1',
    version: '2.0',
    manufacturer: 'Sigma-Aldrich Chemical Corp',
    revisionDate: '2025-05-12',
    expiryDate: '2028-05-12',
    departmentName: 'Organic Chemistry Research',
    status: 'Approved',
    riskLevel: 'High',
    storageLocation: 'Chemical Storage Flammable Room A',
    formula: 'C3H6O',
    hazardClassification: ['Flammable Liquid (Cat 2)', 'Eye Irritation (Cat 2A)', 'STOT SE (Cat 3)'],
    description: 'Clear, colorless liquid with a sweetish odor. Highly volatile and flammable. Used primarily as a solvent.',
    precautions: 'Keep away from heat, sparks, open flames, and hot surfaces. No smoking. Keep container tightly closed. Ground/bond container and receiving equipment. Wear protective gloves/eye protection.',
    firstAid: 'Inhalation: Remove victim to fresh air and keep at rest in a position comfortable for breathing. Skin Contact: Wash with plenty of soap and water. Eye Contact: Rinse cautiously with water for several minutes. Remove contact lenses.',
    storageInstructions: 'Store in a cool, well-ventilated, secure flammable cabinet. Store away from oxidizing agents and strong acids. Keep container tightly locked.',
    nfpaRating: { health: 1, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flame', 'exclamation'],
    // Extended properties for details page
    synonyms: 'Dimethyl ketone, 2-Propanone, Beta-ketopropane, Pyroacetic ether',
    appearance: 'Clear, colorless, volatile liquid with a sweet, pungent, characteristic odor.',
    boilingPoint: '56.05 °C (132.89 °F)',
    meltingPoint: '-94.7 °C (-138.5 °F)',
    density: '0.784 g/cm³ at 25 °C',
    flashPoint: '-20.0 °C (-4.0 °F) Closed Cup',
    environmentalHazards: 'Low toxicity to aquatic life. Highly volatile and degrades rapidly in atmosphere. Biodegradability is high.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Strong oxidizing agents, strong bases, strong acids, halogenated hydrocarbons, chloroform.',
    shelfLife: '36 Months (Unopened container)',
    fireFighting: 'Use alcohol-resistant foam, dry chemical, carbon dioxide, or water spray. Cool closed containers with water spray. Do not release fire runoff into water drains.',
    accidentalRelease: 'Evacuate area. Eliminate all ignition sources. Avoid breathing vapors, mist or gas. Wear protective respirator masks and chemical splash suits.',
    spillCleanup: 'Absorb with non-combustible sand, vermiculite or soil. Place in secure flammables waste drums. Use non-sparking copper tools for recovery.',
    requiredPpe: ['Splash Goggles', 'Nitrile Gloves', 'Respirator Mask', 'Lab Coat / Apron'],
    transportInfo: {
      class: 'Class 3 (Flammable Liquid)',
      packingGroup: 'Packing Group II',
      shippingName: 'ACETONE'
    },
    disposalInstructions: 'Neutralize and dispose of via licensed industrial safety contractor. Do not discharge into environment. RCRA Code: U002.',
    approvalHistory: [
      { date: '2025-05-10', user: 'Rohan Deshmukh', action: 'Compliance Audit Verify' },
      { date: '2025-05-12', user: 'Arjun Mehta', action: 'Approved for General Research Use' }
    ],
    versionHistory: [
      { version: 'Ver 1.0', date: '2023-04-10', author: 'Fisher Scientific', changes: 'Initial OSHA GHS template mapping' },
      { version: 'Ver 2.0', date: '2025-05-12', author: 'Sigma-Aldrich', changes: 'Updated biological exposure indices' }
    ],
    comments: [
      { id: 1, user: 'Dr. Aadhya Sharma', date: '2026-06-01', text: 'Hood ventilation rates verified. Ensure static straps are grounded before dispensing solvent.' }
    ],
    attachments: [
      { name: 'acetone_spec_sheet.pdf', size: '1.4 MB' },
      { name: 'disposal_manifest_rcra.docx', size: '320 KB' }
    ]
  },
  {
    id: 'MSDS-002',
    chemicalName: 'Sulfuric Acid, 98%',
    casNumber: '7664-93-9',
    unNumber: 'UN 1830',
    revisionNumber: 'Rev 3.0',
    version: '1.5',
    manufacturer: 'Fisher Scientific LLC',
    revisionDate: '2026-02-18',
    expiryDate: '2029-02-18',
    departmentName: 'Materials Characterization Lab',
    status: 'Approved',
    riskLevel: 'Extreme',
    storageLocation: 'Chemical Storage Acid Locker B',
    formula: 'H2SO4',
    hazardClassification: ['Corrosive to Metals (Cat 1)', 'Skin Corrosion (Cat 1A)', 'Serious Eye Damage (Cat 1)', 'Carcinogenicity (Cat 1A)'],
    description: 'Colorless, oily, odorless, extremely corrosive liquid. Reacts violently with water releasing high heat.',
    precautions: 'Do not breathe dusts or mists. Wash thoroughly after handling. Wear protective gloves/protective clothing/eye protection/face protection. Keep only in original container.',
    firstAid: 'If swallowed: Rinse mouth. Do NOT induce vomiting. If on skin/hair: Take off immediately all contaminated clothing. Rinse skin with water. If in eyes: Rinse cautiously with water for several minutes.',
    storageInstructions: 'Store in corrosive storage area. Never add water to this product. Keep separate from combustible materials, organic chemicals, and strong bases.',
    nfpaRating: { health: 3, flammability: 0, instability: 2, special: 'W' },
    ghsPictograms: ['corrosive', 'health'],
    // Extended properties
    synonyms: 'Oil of vitriol, Hydrogen sulfate, Dihydrogen sulfate, Battery acid',
    appearance: 'Clear, colorless, dense, oily, odorless liquid.',
    boilingPoint: '337 °C (639 °F)',
    meltingPoint: '10.31 °C (50.56 °F)',
    density: '1.84 g/cm³',
    flashPoint: 'Non-flammable',
    environmentalHazards: 'Highly toxic to aquatic life due to sudden pH change. Does not bioaccumulate but causes heavy soil damage.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Water, organic substances, strong bases, active metals (zinc, aluminum), chlorates, carbides.',
    shelfLife: '24 Months',
    fireFighting: 'Use dry chemical, carbon dioxide or sand. Do NOT use water directly on pools, as it causes explosive steam spattering.',
    accidentalRelease: 'Evacuate. Wear complete Level-A acid splash suits. Prevent entry into sewers or water tables.',
    spillCleanup: 'Carefully dilute with cold water, neutralize slowly with soda ash (sodium carbonate) or lime, absorb with dry sand and place in chemical waste bins.',
    requiredPpe: ['Chemical Goggles & Face Shield', 'Butyl Gloves (Heavy Duty)', 'Corrosive Acid Apron', 'Fumehood Exhaust Hood'],
    transportInfo: {
      class: 'Class 8 (Corrosive Substance)',
      packingGroup: 'Packing Group II',
      shippingName: 'SULFURIC ACID'
    },
    disposalInstructions: 'Corrosive waste manifest. Neutralize before shipping. RCRA Code: D002.',
    approvalHistory: [
      { date: '2026-02-15', user: 'Rohan Deshmukh', action: 'Spill neutrality validation completed' },
      { date: '2026-02-18', user: 'Arjun Mehta', action: 'Approved for Materials lab research' }
    ],
    versionHistory: [
      { version: 'Ver 1.0', date: '2022-01-15', author: 'Merck Group', changes: 'Initial GHS template release' },
      { version: 'Ver 1.5', date: '2026-02-18', author: 'Fisher Scientific', changes: 'Updated special instability definitions' }
    ],
    comments: [
      { id: 1, user: 'Prof. Vihaan Patel', date: '2026-06-15', text: 'Checked storage cabinet safety. Ensure neutralizing powder is active in Locker B.' }
    ],
    attachments: [
      { name: 'sulfuric_acid_sds.pdf', size: '2.4 MB' },
      { name: 'acid_segregation_checklist.pdf', size: '150 KB' }
    ]
  },
  {
    id: 'MSDS-003',
    chemicalName: 'Sodium Hydroxide, Solid',
    casNumber: '1310-73-2',
    unNumber: 'UN 1823',
    revisionNumber: 'Rev 2.1',
    version: '1.1',
    manufacturer: 'Merck Group Ltd',
    revisionDate: '2024-11-05',
    expiryDate: '2027-11-05',
    departmentName: 'Materials Characterization Lab',
    status: 'Approved',
    riskLevel: 'High',
    storageLocation: 'Chemical Storage Solid Shelf C',
    formula: 'NaOH',
    hazardClassification: ['Corrosive to Metals (Cat 1)', 'Skin Corrosion (Cat 1A)', 'Serious Eye Damage (Cat 1)'],
    description: 'White solid pellets, odorless. Absorbs water rapidly from air (hygroscopic). Dissolves exothermically in water.',
    precautions: 'Do not breathe dusts or mists. Wear protective gloves, protective clothing, eye protection, face protection. Avoid contact with moisture.',
    firstAid: 'If on skin: Immediately wash with plenty of water. Remove contaminated clothing. Seek medical attention immediately.',
    storageInstructions: 'Store in a dry, dry-vented environment. Store in corrosion-resistant containers. Keep separate from strong acids and metals (aluminum, zinc).',
    nfpaRating: { health: 3, flammability: 0, instability: 1, special: '' },
    ghsPictograms: ['corrosive'],
    // Extended properties
    synonyms: 'Caustic soda, Lye, Sodium hydrate, Soda lye',
    appearance: 'White solid pellets or flakes, odorless.',
    boilingPoint: '1,388 °C (2,530 °F)',
    meltingPoint: '318 °C (604 °F)',
    density: '2.13 g/cm³',
    flashPoint: 'Non-flammable',
    environmentalHazards: 'High toxicity to aquatic environments due to rapid basic pH change. Degradable in water.',
    storageTemp: '15 °C to 30 °C (59 °F to 86 °F)',
    incompatibleChemicals: 'Strong acids, water, active metals (aluminum, tin, zinc), organic nitro compounds.',
    shelfLife: '36 Months (Keep away from atmospheric moisture)',
    fireFighting: 'Product itself does not burn. Use extinguishing agent suitable for surrounding fire. Cool drums with water spray.',
    accidentalRelease: 'Sweep up solid pellets cleanly using dustpans. Avoid creating dust. Wear heavy gloves.',
    spillCleanup: 'Neutralize residues cautiously with citric acid or highly dilute HCl, wash down with water.',
    requiredPpe: ['Safety Glasses with Side Shields', 'Nitrile Gloves', 'Lab Apron', 'Dust Respirator Mask'],
    transportInfo: {
      class: 'Class 8 (Corrosive Solid)',
      packingGroup: 'Packing Group II',
      shippingName: 'SODIUM HYDROXIDE, SOLID'
    },
    disposalInstructions: 'Dispose as caustic chemical solid. Keep isolated. RCRA Code: D002.',
    approvalHistory: [{ date: '2024-11-05', user: 'Arjun Mehta', action: 'Approved solid shelf use' }],
    versionHistory: [{ version: 'Ver 1.1', date: '2024-11-05', author: 'Merck Group', changes: 'Updated basic pH cautions' }],
    comments: [],
    attachments: [{ name: 'caustic_soda_spec.pdf', size: '820 KB' }]
  },
  {
    id: 'MSDS-004',
    chemicalName: 'Formaldehyde Solution, 37%',
    casNumber: '50-00-0',
    unNumber: 'UN 1198',
    revisionNumber: 'Rev 5.0',
    version: '2.4',
    manufacturer: 'Alfa Aesar Corp',
    revisionDate: '2025-09-30',
    expiryDate: '2028-09-30',
    departmentName: 'Pathology & Histology Studies',
    status: 'Approved',
    riskLevel: 'Extreme',
    storageLocation: 'Histology Pathology Lab 102 Locker',
    formula: 'CH2O',
    hazardClassification: ['Acute Toxicity Oral (Cat 3)', 'Skin Corrosion (Cat 1B)', 'Skin Sensitization (Cat 1)', 'Carcinogenicity (Cat 1B)', 'Mutagenicity (Cat 2)'],
    description: 'Colorless liquid with a pungent, suffocating odor. Contains 10-15% methanol stabilizer. Carcinogenic agent.',
    precautions: 'Obtain special instructions before use. Wear respiratory protection. Use only outdoors or in a well-ventilated fume hood. Avoid release to the environment.',
    firstAid: 'If inhaled: Remove person to fresh air and keep comfortable for breathing. If swallowed: Immediately call a POISON CENTER or doctor.',
    storageInstructions: 'Store locked up in a dedicated toxin safety cabinet. Ideal temperature: 15-25°C. Ventilate workspace continuously.',
    nfpaRating: { health: 3, flammability: 2, instability: 2, special: '' },
    ghsPictograms: ['toxic', 'corrosive', 'health'],
    // Extended properties
    synonyms: 'Formalin, Methanal, Methyl aldehyde, Methylene oxide',
    appearance: 'Colorless liquid with a strong, choking, pungent, irritating smell.',
    boilingPoint: '96 °C (205 °F)',
    meltingPoint: '-15 °C (5 °F)',
    density: '1.09 g/cm³',
    flashPoint: '64.0 °C (147.2 °F) Closed Cup',
    environmentalHazards: 'Highly toxic to aquatic life. Readily biodegradable. Low bioaccumulation potential.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Strong oxidizing agents, strong acids, strong bases, anilines, phenols, active metals.',
    shelfLife: '12 Months',
    fireFighting: 'Use alcohol-resistant foam, dry chemical, carbon dioxide. Water spray can cool containers but may dilute toxic vapors.',
    accidentalRelease: 'Evacuate. Wear complete organic vapor respirators and safety splash shields.',
    spillCleanup: 'Absorb with inert materials. Neutralize formaldehydes using specific formal-neutralizers or sodium bisulfite powders.',
    requiredPpe: ['Full Face Shield', 'Nitrile Gloves (Double)', 'Respirator Mask (HEPA/Charcoal)', 'Toxin Apron'],
    transportInfo: {
      class: 'Class 3 (Flammable Liquid) / Class 8 (Corrosive)',
      packingGroup: 'Packing Group III',
      shippingName: 'FORMALDEHYDE SOLUTION, FLAMMABLE'
    },
    disposalInstructions: 'Regulated toxic carcinogen waste. RCRA Code: U122.',
    approvalHistory: [{ date: '2025-09-30', user: 'Arjun Mehta', action: 'Approved for pathology tissue locks' }],
    versionHistory: [{ version: 'Ver 2.4', date: '2025-09-30', author: 'Alfa Aesar', changes: 'Revised inhalation toxicity index' }],
    comments: [],
    attachments: [{ name: 'formalin_pathology_logs.pdf', size: '1.1 MB' }]
  },
  {
    id: 'MSDS-005',
    chemicalName: 'Ethanol, Denatured',
    casNumber: '64-17-5',
    unNumber: 'UN 1170',
    revisionNumber: 'Rev 3.2',
    version: '1.2',
    manufacturer: 'Pharmco-Aaper Inc',
    revisionDate: '2026-01-10',
    expiryDate: '2029-01-10',
    departmentName: 'Organic Chemistry Research',
    status: 'Approved',
    riskLevel: 'High',
    storageLocation: 'Chemical Storage Flammable Room A',
    formula: 'C2H6O',
    hazardClassification: ['Flammable Liquid (Cat 2)', 'Eye Irritation (Cat 2B)', 'Carcinogenicity (Cat 1A)'],
    description: 'Clear, colorless liquid with characteristic alcohol odor. Highly flammable. May affect central nervous system.',
    precautions: 'Keep container tightly closed. Ground/bond container. Use explosion-proof electrical/ventilating/lighting equipment. Wash hands thoroughly after handling.',
    firstAid: 'If in eyes: Rinse cautiously with water for several minutes. Remove contact lenses if present. If irritation persists, get medical attention.',
    storageInstructions: 'Store in cool, dry flammables storage room. Separate from oxidizing agents, acids, and alkalis.',
    nfpaRating: { health: 2, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flame', 'health'],
    // Extended properties
    synonyms: 'Ethyl alcohol, Grain alcohol, Denatured alcohol',
    appearance: 'Clear, colorless liquid with typical alcohol smell.',
    boilingPoint: '78.5 °C (173.3 °F)',
    meltingPoint: '-114.1 °C (-173.4 °F)',
    density: '0.789 g/cm³',
    flashPoint: '13.0 °C (55.4 °F) Closed Cup',
    environmentalHazards: 'Rapidly degradable. Low risk to fish and aquatic matrices.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Strong oxidizing agents, alkali metals, ammonia, peroxides.',
    shelfLife: '36 Months',
    fireFighting: 'Dry chemical, CO2, water spray or alcohol-resistant foam.',
    accidentalRelease: 'Remove ignition sources, ventilate well, absorb spilled liquids.',
    spillCleanup: 'Wash down with water streams after sweeping using sand barriers.',
    requiredPpe: ['Safety Glasses', 'Nitrile Gloves', 'Fume Hood', 'Lab Coat'],
    transportInfo: {
      class: 'Class 3 (Flammable Liquid)',
      packingGroup: 'Packing Group II',
      shippingName: 'ETHANOL'
    },
    disposalInstructions: 'Incinerate in licensed chemical combustion facilities.',
    approvalHistory: [],
    versionHistory: [],
    comments: [],
    attachments: []
  },
  {
    id: 'MSDS-006',
    chemicalName: 'Benzene',
    casNumber: '71-43-2',
    unNumber: 'UN 1114',
    revisionNumber: 'Rev 4.2',
    version: '2.1',
    manufacturer: 'Sigma-Aldrich Chemical Corp',
    revisionDate: '2025-10-15',
    expiryDate: '2028-10-15',
    departmentName: 'Materials Characterization Lab',
    status: 'Approved',
    riskLevel: 'Extreme',
    storageLocation: 'Toxin Storage Safe D',
    formula: 'C6H6',
    hazardClassification: ['Flammable Liquid (Cat 2)', 'Aspiration Hazard (Cat 1)', 'Skin Irritation (Cat 2)', 'Germ Cell Mutagenicity (Cat 1B)', 'Carcinogenicity (Cat 1A)', 'STOT RE (Cat 1)'],
    description: 'Colorless liquid with an aromatic odor. Highly toxic carcinogen. Known to cause leukemia on prolonged exposure.',
    precautions: 'Obtain special instructions before use. Keep away from heat/sparks/open flames. Wear protective gloves/clothing/eye protection. Do not eat, drink or smoke when using.',
    firstAid: 'If swallowed: Immediately call a poison control center or physician. Do NOT induce vomiting. If on skin: Wash with plenty of soap and water.',
    storageInstructions: 'Store locked up in a regulated carcinogen safety locker. High ventilation area. Restrict access to authorized safety personnel.',
    nfpaRating: { health: 2, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flame', 'health', 'toxic', 'exclamation'],
    // Extended properties
    synonyms: 'Benzol, Benzene ring, Cyclohexatriene',
    appearance: 'Clear, colorless liquid with a sweet, aromatic odor.',
    boilingPoint: '80.1 °C (176.2 °F)',
    meltingPoint: '5.5 °C (41.9 °F)',
    density: '0.876 g/cm³',
    flashPoint: '-11.1 °C (12.0 °F) Closed Cup',
    environmentalHazards: 'Highly toxic to aquatic life. Accumulates in food chains slightly.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Strong oxidizing agents, halogens, nitric acid, ozone.',
    shelfLife: '36 Months',
    fireFighting: 'Use carbon dioxide, dry chemical, or water spray. Cool containers.',
    accidentalRelease: 'Restrict access. Evacuate. Complete self-contained breathing equipment required.',
    spillCleanup: 'Cover with activated charcoal, sweep cleanly into safety disposal steel bins.',
    requiredPpe: ['Goggles & Face Shield', 'Viton Gloves (Heavy)', 'Organic Vapor Respirator', 'Butyl Apron'],
    transportInfo: {
      class: 'Class 3 (Flammable Liquid) / Class 6.1 (Toxic)',
      packingGroup: 'Packing Group II',
      shippingName: 'BENZENE'
    },
    disposalInstructions: 'Highly regulated carcinogenic waste. RCRA Code: U019.',
    approvalHistory: [],
    versionHistory: [],
    comments: [],
    attachments: []
  },
  {
    id: 'MSDS-007',
    chemicalName: 'Tetrahydrofuran (THF)',
    casNumber: '109-99-9',
    unNumber: 'UN 2056',
    revisionNumber: 'Rev 2.3',
    version: '1.0',
    manufacturer: 'Fisher Scientific LLC',
    revisionDate: '2025-12-05',
    expiryDate: '2026-06-01',
    departmentName: 'Organic Chemistry Research',
    status: 'Approved',
    riskLevel: 'High',
    storageLocation: 'Organic Chemistry Lab 204 Fumehood',
    formula: 'C4H8O',
    hazardClassification: ['Flammable Liquid (Cat 2)', 'Acute Toxicity Oral (Cat 4)', 'Eye Irritation (Cat 2A)', 'Carcinogenicity (Cat 2)', 'STOT SE (Cat 3)'],
    description: 'Colorless, water-miscible organic liquid with an ether-like odor. Peroxide former. Dangerously flammable.',
    precautions: 'Keep away from heat and open flames. Ground container. Wear eye protection and gloves. Regularly test container for peroxide formation.',
    firstAid: 'If in eyes: Rinse cautiously with water. If inhaled: Remove person to fresh air. If skin irritation occurs: Get medical advice.',
    storageInstructions: 'Store in cool flammables cabinet. Avoid exposure to light and air. Never store beyond 12 months without testing for peroxide hazards.',
    nfpaRating: { health: 2, flammability: 3, instability: 1, special: '' },
    ghsPictograms: ['flame', 'exclamation', 'health'],
    // Extended properties
    synonyms: 'THF, Diethylene oxide, Tetramethylene oxide, Butylene oxide',
    appearance: 'Clear, colorless liquid with ether-like smell.',
    boilingPoint: '66 °C (151 °F)',
    meltingPoint: '-108.4 °C (-163.1 °F)',
    density: '0.889 g/cm³',
    flashPoint: '-14.5 °C (5.9 °F) Closed Cup',
    environmentalHazards: 'Low bioaccumulation. Biodegrades slowly.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Oxygen, strong oxidizers, strong acids, halogens.',
    shelfLife: '12 Months (Must check peroxide counts)',
    fireFighting: 'Alcohol-resistant foam, dry chemical, CO2.',
    accidentalRelease: 'Ventilate. Prevent spark creation. Collect using vermiculite.',
    spillCleanup: 'Sweep with dry inert matrices, discard in sealed bins. Treat with peroxide reducers if needed.',
    requiredPpe: ['Splash Goggles', 'Nitrile Gloves', 'Respirator Mask', 'Lab Coat'],
    transportInfo: {
      class: 'Class 3 (Flammable Liquid)',
      packingGroup: 'Packing Group II',
      shippingName: 'TETRAHYDROFURAN'
    },
    disposalInstructions: 'Flammable waste. Check for peroxides before incinerating. RCRA Code: U213.',
    approvalHistory: [],
    versionHistory: [],
    comments: [],
    attachments: []
  },
  {
    id: 'MSDS-008',
    chemicalName: 'Hydrochloric Acid, 37%',
    casNumber: '7647-01-0',
    unNumber: 'UN 1789',
    revisionNumber: 'Rev 3.1',
    version: '1.4',
    manufacturer: 'Merck Group Ltd',
    revisionDate: '2026-03-01',
    expiryDate: '2029-03-01',
    departmentName: 'Materials Characterization Lab',
    status: 'Approved',
    riskLevel: 'High',
    storageLocation: 'Chemical Storage Acid Locker B',
    formula: 'HCl',
    hazardClassification: ['Corrosive to Metals (Cat 1)', 'Skin Corrosion (Cat 1B)', 'Serious Eye Damage (Cat 1)', 'STOT SE (Cat 3)'],
    description: 'Clear, colorless to light yellow liquid with a sharp, choking, irritating odor. Highly corrosive acid.',
    precautions: 'Use only outdoors or in a well-ventilated fume hood. Wear chemical-resistant gloves, protective clothing, and splash goggles.',
    firstAid: 'If inhaled: Remove person to fresh air. If swallowed: Rinse mouth. Do not induce vomiting. Call a physician immediately.',
    storageInstructions: 'Store in corrosive safety cabinet. Separated from base substances, active metals, cyanides, and sulfides.',
    nfpaRating: { health: 3, flammability: 0, instability: 1, special: '' },
    ghsPictograms: ['corrosive', 'exclamation'],
    // Extended properties
    synonyms: 'Muriatic acid, Hydrogen chloride aqueous, Chlorohydric acid',
    appearance: 'Clear, colorless liquid with sharp, choking odor.',
    boilingPoint: '108.5 °C (227.3 °F) for 20% solution',
    meltingPoint: '-30 °C (-22 °F)',
    density: '1.19 g/cm³',
    flashPoint: 'Non-flammable',
    environmentalHazards: 'High toxicity to aquatic environments. Neutralize before disposal.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Strong bases, metals, cyanides, sulfides, bleach.',
    shelfLife: '36 Months',
    fireFighting: 'Product itself does not burn. Use extinguishing agent suitable for surrounding fire.',
    accidentalRelease: 'Dilute with water. Neutralize with sodium bicarbonate. Sweep and discard.',
    spillCleanup: 'Absorb neutralized slurry using sand, discard in corrosive barrels.',
    requiredPpe: ['Splash Goggles', 'Nitrile Gloves', 'Respirator Mask', 'Acid Apron'],
    transportInfo: {
      class: 'Class 8 (Corrosive)',
      packingGroup: 'Packing Group II',
      shippingName: 'HYDROCHLORIC ACID'
    },
    disposalInstructions: 'Corrosive waste. RCRA Code: D002.',
    approvalHistory: [],
    versionHistory: [],
    comments: [],
    attachments: []
  },
  {
    id: 'MSDS-009',
    chemicalName: 'Toluene Reagent',
    casNumber: '108-88-3',
    unNumber: 'UN 1294',
    revisionNumber: 'Rev 1.0',
    version: '1.0',
    manufacturer: 'Alfa Aesar Corp',
    revisionDate: '2026-06-20',
    expiryDate: '2029-06-20',
    departmentName: 'Organic Chemistry Research',
    status: 'Draft',
    riskLevel: 'Medium',
    storageLocation: 'Chemical Storage Flammable Room A',
    formula: 'C7H8',
    hazardClassification: ['Flammable Liquid (Cat 2)', 'Reproductive Toxicity (Cat 2)'],
    description: 'Colorless liquid with distinctive aromatic smell. Solvent for paints.',
    precautions: 'Keep container dry. Eliminate ignition sources.',
    firstAid: 'Flush eyes. Wash skin with soap solutions.',
    storageInstructions: 'Store in standard flammable storage cabinet.',
    nfpaRating: { health: 2, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flame', 'health'],
    // Extended properties
    synonyms: 'Toluol, Methylbenzene, Tolu-Sol',
    appearance: 'Clear, colorless liquid with typical sweet aromatic odor.',
    boilingPoint: '110.6 °C (231.1 °F)',
    meltingPoint: '-95 °C (-139 °F)',
    density: '0.867 g/cm³',
    flashPoint: '4.0 °C (39.2 °F) Closed Cup',
    environmentalHazards: 'Toxic to aquatic organisms.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Strong oxidizing agents.',
    shelfLife: '36 Months',
    fireFighting: 'Foam, CO2, dry chemical.',
    accidentalRelease: 'Evacuate source. Contain leak.',
    spillCleanup: 'Sweep with dry inert matrices, discard in sealed bins.',
    requiredPpe: ['Splash Goggles', 'Nitrile Gloves', 'Lab Coat'],
    transportInfo: {
      class: 'Class 3 (Flammable)',
      packingGroup: 'Packing Group II',
      shippingName: 'TOLUENE'
    },
    disposalInstructions: 'Incinerate. RCRA Code: U220.',
    approvalHistory: [],
    versionHistory: [],
    comments: [],
    attachments: []
  },
  {
    id: 'MSDS-010',
    chemicalName: 'Methanol Lab Grade',
    casNumber: '67-56-1',
    unNumber: 'UN 1230',
    revisionNumber: 'Rev 1.2',
    version: '1.0',
    manufacturer: 'Fisher Scientific LLC',
    revisionDate: '2026-06-25',
    expiryDate: '2026-08-01',
    departmentName: 'Environmental Analytics Center',
    status: 'Under Review',
    riskLevel: 'High',
    storageLocation: 'Toxin Storage Safe D',
    formula: 'CH4O',
    hazardClassification: ['Flammable Liquid (Cat 2)', 'Acute Toxicity (Cat 3)'],
    description: 'Clear liquid, alcohol smell. Highly toxic.',
    precautions: 'Avoid skin absorption. Do not ingest.',
    firstAid: 'Induce vomiting if conscious. Contact medical board.',
    storageInstructions: 'Keep in locked toxin storage vault.',
    nfpaRating: { health: 3, flammability: 3, instability: 0, special: '' },
    ghsPictograms: ['flame', 'toxic'],
    // Extended properties
    synonyms: 'Methyl alcohol, Wood alcohol, Wood spirit',
    appearance: 'Clear, colorless liquid.',
    boilingPoint: '64.7 °C (148.5 °F)',
    meltingPoint: '-97.6 °C (-143.7 °F)',
    density: '0.791 g/cm³',
    flashPoint: '9.7 °C (49.5 °F) Closed Cup',
    environmentalHazards: 'Low bioaccumulation. Readily biodegradable.',
    storageTemp: '15 °C to 25 °C (59 °F to 77 °F)',
    incompatibleChemicals: 'Strong oxidizing agents, metals.',
    shelfLife: '36 Months',
    fireFighting: 'Foam, CO2, water sprays.',
    accidentalRelease: 'Contain leak, absorb with clay sand.',
    spillCleanup: 'Sweep with dry inert matrices, discard in toxic bins.',
    requiredPpe: ['Splash Goggles', 'Nitrile Gloves', 'Respirator Mask'],
    transportInfo: {
      class: 'Class 3 (Flammable) / Class 6.1 (Toxic)',
      packingGroup: 'Packing Group II',
      shippingName: 'METHANOL'
    },
    disposalInstructions: 'Toxic flammable waste. RCRA Code: U154.',
    approvalHistory: [],
    versionHistory: [],
    comments: [],
    attachments: []
  }
];

const initialInventory = [
  { id: 'INV-101', msdsId: 'MSDS-001', chemicalName: 'Acetone', casNumber: '67-64-1', location: 'Chemical Storage Flammable Room A', quantity: 45, maxCapacity: 100, unit: 'Liters', departmentId: 'DEP-01', supplier: 'Sigma-Aldrich', expiryDate: '2028-05-12', status: 'In Stock' },
  { id: 'INV-102', msdsId: 'MSDS-001', chemicalName: 'Acetone', casNumber: '67-64-1', location: 'Organic Chemistry Lab 204 Fumehood', quantity: 4, maxCapacity: 10, unit: 'Liters', departmentId: 'DEP-01', supplier: 'Sigma-Aldrich', expiryDate: '2026-12-15', status: 'Low Stock' },
  { id: 'INV-103', msdsId: 'MSDS-002', chemicalName: 'Sulfuric Acid, 98%', casNumber: '7664-93-9', location: 'Chemical Storage Acid Locker B', quantity: 24, maxCapacity: 50, unit: 'Liters', departmentId: 'DEP-02', supplier: 'Fisher Scientific', expiryDate: '2029-02-18', status: 'In Stock' },
  { id: 'INV-104', msdsId: 'MSDS-003', chemicalName: 'Sodium Hydroxide, Solid', casNumber: '1310-73-2', location: 'Chemical Storage Solid Shelf C', quantity: 18, maxCapacity: 30, unit: 'Kilograms', departmentId: 'DEP-02', supplier: 'Merck Group', expiryDate: '2027-11-05', status: 'In Stock' },
  { id: 'INV-105', msdsId: 'MSDS-004', chemicalName: 'Formaldehyde Solution, 37%', casNumber: '50-00-0', location: 'Histology Pathology Lab 102 Locker', quantity: 2, maxCapacity: 20, unit: 'Liters', departmentId: 'DEP-03', supplier: 'Alfa Aesar', expiryDate: '2028-09-30', status: 'Low Stock' },
  { id: 'INV-106', msdsId: 'MSDS-005', chemicalName: 'Ethanol, Denatured', casNumber: '64-17-5', location: 'Chemical Storage Flammable Room A', quantity: 80, maxCapacity: 100, unit: 'Liters', departmentId: 'DEP-01', supplier: 'Pharmco-Aaper', expiryDate: '2029-01-10', status: 'In Stock' },
  { id: 'INV-107', msdsId: 'MSDS-006', chemicalName: 'Benzene', casNumber: '71-43-2', location: 'Toxin Storage Safe D', quantity: 5, maxCapacity: 10, unit: 'Liters', departmentId: 'DEP-02', supplier: 'Sigma-Aldrich', expiryDate: '2028-10-15', status: 'In Stock' },
  { id: 'INV-108', msdsId: 'MSDS-007', chemicalName: 'Tetrahydrofuran (THF)', casNumber: '109-99-9', location: 'Organic Chemistry Lab 204 Fumehood', quantity: 1, maxCapacity: 10, unit: 'Liters', departmentId: 'DEP-01', supplier: 'Fisher Scientific', expiryDate: '2026-06-01', status: 'Low Stock' },
  { id: 'INV-109', msdsId: 'MSDS-008', chemicalName: 'Hydrochloric Acid, 37%', casNumber: '7647-01-0', location: 'Chemical Storage Acid Locker B', quantity: 35, maxCapacity: 40, unit: 'Liters', departmentId: 'DEP-02', supplier: 'Merck Group', expiryDate: '2029-03-01', status: 'In Stock' }
];

const initialDepartments = [
  { id: 'DEP-01', name: 'Organic Chemistry Research', code: 'OCR', head: 'Dr. Aadhya Sharma', totalChemicals: 4, complianceRate: 98, riskLevel: 'High' },
  { id: 'DEP-02', name: 'Materials Characterization Lab', code: 'MCL', head: 'Prof. Vihaan Patel', totalChemicals: 4, complianceRate: 92, riskLevel: 'Medium' },
  { id: 'DEP-03', name: 'Pathology & Histology Studies', code: 'PHS', head: 'Dr. Meera Nair', totalChemicals: 1, complianceRate: 100, riskLevel: 'High' },
  { id: 'DEP-04', name: 'Environmental Analytics Center', code: 'EAC', head: 'Rohan Deshmukh', totalChemicals: 0, complianceRate: 100, riskLevel: 'Low' }
];

const initialRiskAssessments = [
  { id: 'RA-201', assessmentName: 'Reflux Distillation using Acetone Solvent', departmentId: 'DEP-01', chemicalName: 'Acetone', assessor: 'Dr. Aadhya Sharma', date: '2026-04-12', hazardLevel: 'Medium', riskMatrixScore: 9, controlMeasures: 'Use certified exhaust fumehood, explosion-proof hotplate, personal face splash shields, and static grounding straps.', status: 'Active' },
  { id: 'RA-202', assessmentName: 'Acid Digestions of Metal Catalysts', departmentId: 'DEP-02', chemicalName: 'Sulfuric Acid, 98%', assessor: 'Prof. Vihaan Patel', date: '2026-05-20', hazardLevel: 'High', riskMatrixScore: 16, controlMeasures: 'Wear heavy-duty butyl gloves, acid apron, protective safety goggles, and maintain neutralizing soda ash powder on hand.', status: 'Active' },
  { id: 'RA-203', assessmentName: 'Tissue Fixation Operations in Histology Lab', departmentId: 'DEP-03', chemicalName: 'Formaldehyde Solution, 37%', assessor: 'Dr. Meera Nair', date: '2026-06-02', hazardLevel: 'High', riskMatrixScore: 15, controlMeasures: 'Ensure charcoal filtered respirator masks are active, keep blast shield down in fumehood, wash station checked weekly.', status: 'Active' }
];

const initialApprovals = [
  { id: 'APP-301', chemicalName: 'Toluene Reagent', casNumber: '108-88-3', requestType: 'New Chemical Entry', departmentId: 'DEP-01', requester: 'Dr. Aadhya Sharma', requestDate: '2026-07-01', status: 'Pending', description: 'Requires approval to purchase 10L of HPLC-grade Toluene for solvent extraction research.' },
  { id: 'APP-302', chemicalName: 'Benzene', casNumber: '71-43-2', requestType: 'MSDS Revision Update', departmentId: 'DEP-02', requester: 'Prof. Vihaan Patel', requestDate: '2026-07-03', status: 'Pending', description: 'Proposed safety revision updating cancer risk definitions according to updated 2026 OSHA standards.' },
  { id: 'APP-303', chemicalName: 'Methanol Lab Grade', casNumber: '67-56-1', requestType: 'New Chemical Entry', departmentId: 'DEP-04', requester: 'Rohan Deshmukh', requestDate: '2026-06-25', status: 'Approved', description: 'Routine solvent procurement for gas chromatography calibration. Approved by Safety Board.', reviewerComment: 'Ensure fire protection cabinets have capacity.' }
];

const initialAuditLogs = [
  { id: 'AUD-001', timestamp: '2026-07-07T08:15:30', userId: 'USR-01', username: 'admin.safety', userRole: 'Safety Administrator', action: 'User Login', module: 'Auth', status: 'Success', ipAddress: '10.142.45.109', details: 'Successful administrative login from secure Intranet console.' },
  { id: 'AUD-002', timestamp: '2026-07-06T14:22:11', userId: 'USR-02', username: 'aadhya.sharma', userRole: 'Department Head', action: 'Create Risk Assessment', module: 'Risk Assessment', status: 'Success', ipAddress: '10.142.48.12', details: 'Registered reflux distillation hazard assessment for Acetone (RA-201).' },
  { id: 'AUD-003', timestamp: '2026-07-05T11:05:42', userId: 'USR-01', username: 'admin.safety', userRole: 'Safety Administrator', action: 'Upload MSDS', module: 'MSDS Repository', status: 'Success', ipAddress: '10.142.45.109', details: 'Uploaded new safety document version for Hydrochloric Acid, 37% (MSDS-008).' }
];

const initialUsers = [
  { id: 'USR-01', name: 'Arjun Mehta', email: 'arjun.mehta@gov.safety.org', role: 'Safety Administrator', status: 'Active', departmentId: 'All' },
  { id: 'USR-02', name: 'Dr. Aadhya Sharma', email: 'a.sharma@gov.chemistry.org', role: 'Department Head', status: 'Active', departmentId: 'DEP-01' },
  { id: 'USR-03', name: 'Prof. Vihaan Patel', email: 'v.patel@gov.materials.org', role: 'Department Head', status: 'Active', departmentId: 'DEP-02' },
  { id: 'USR-04', name: 'Rohan Deshmukh', email: 'r.deshmukh@gov.environ.org', role: 'Safety Officer', status: 'Active', departmentId: 'DEP-04' }
];

const initialNotifications = [
  { id: 'NOT-001', title: 'MSDS Review Approaching', message: 'MSDS for Acetone (MSDS-001) will reach its 1-year review window soon. Verify manufacturer details.', type: 'Warning', timestamp: '2026-07-07T08:30:00', read: false },
  { id: 'NOT-002', title: 'New Approval Request', message: 'Dr. Aadhya Sharma has requested approval for Toluene storage (APP-301).', type: 'Approval', timestamp: '2026-07-07T08:16:00', read: false }
];

const initialUploadHistory = [
  { id: 'UPL-001', fileName: 'acetone_sds_v4.pdf', fileSize: '1.2 MB', uploadDate: '2026-07-05', ocrStatus: 'Completed', versionDetected: 'Ver 4.1', status: 'Approved' },
  { id: 'UPL-002', fileName: 'sulfuric_acid_fisher.pdf', fileSize: '2.4 MB', uploadDate: '2026-07-06', ocrStatus: 'Completed', versionDetected: 'Ver 3.0', status: 'Approved' },
  { id: 'UPL-003', fileName: 'sodium_hydroxide_solid.docx', fileSize: '950 KB', uploadDate: '2026-07-07', ocrStatus: 'Completed', versionDetected: 'Ver 2.1', status: 'Approved' }
];

const initialSettings = {
  orgName: 'National Chemical Safety and Compliance Board',
  orgSub: 'Division of Environment and Occupational Hazards',
  complianceStandard: 'GHS Rev 10 / OSHA Hazard Comm Standard 2026',
  sessionTimeout: '30 Minutes',
  autoArchiveDays: '365 Days',
  requireMultiSignOff: true,
  alertOnLowStock: true,
  alertOnExpirations: true
};

export const AppProvider = ({ children }) => {
  const [msdsList, setMsdsList] = useState(initialMsdsList);
  const [inventory, setInventory] = useState(initialInventory);
  const [departments, setDepartments] = useState(initialDepartments);
  const [riskAssessments, setRiskAssessments] = useState(initialRiskAssessments);
  const [approvals, setApprovals] = useState(initialApprovals);
  const [auditLogs, setAuditLogs] = useState(initialAuditLogs);
  const [users, setUsers] = useState(initialUsers);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [settings, setSettings] = useState(initialSettings);
  const [currentUser, setCurrentUser] = useState(initialUsers[0]);
  const [uploadHistory, setUploadHistory] = useState(initialUploadHistory);

  // LOG AUDIT ACTIVITY
  const addAuditLog = (action, module, details, status = 'Success') => {
    const newLog = {
      id: `AUD-${String(auditLogs.length + 1).padStart(3, '0')}`,
      timestamp: new Date().toISOString().slice(0, 19),
      userId: currentUser.id,
      username: currentUser.email.split('@')[0],
      userRole: currentUser.role,
      action,
      module,
      status,
      ipAddress: '10.142.45.109',
      details
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // ADD NOTIFICATION
  const triggerNotification = (title, message, type = 'Info') => {
    const newNotif = {
      id: `NOT-${String(notifications.length + 1).padStart(3, '0')}`,
      title,
      message,
      type,
      timestamp: new Date().toISOString(),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // MSDS ACTIONS
  const addMsds = (msdsData) => {
    const newId = `MSDS-${String(msdsList.length + 1).padStart(3, '0')}`;
    const newMsds = {
      unNumber: 'UN 1993',
      revisionNumber: 'Rev 1.0',
      version: '1.0',
      expiryDate: new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      departmentName: 'Organic Chemistry Research',
      riskLevel: 'Medium',
      storageLocation: 'Chemical Storage Flammable Room A',
      manufacturer: 'Sigma-Aldrich Chemical Corp',
      // Provide detailed fallbacks for new sheets
      synonyms: 'N/A',
      appearance: 'Clear liquid, characteristic odor.',
      boilingPoint: 'N/A',
      meltingPoint: 'N/A',
      density: 'N/A',
      flashPoint: 'N/A',
      environmentalHazards: 'Neutral toxicity profiles.',
      storageTemp: '15 °C to 25 °C',
      incompatibleChemicals: 'Strong oxidants.',
      shelfLife: '36 Months',
      fireFighting: 'Standard CO2, dry foam.',
      accidentalRelease: 'Ventilate area, isolate sparks.',
      spillCleanup: 'Sweep with dry inert absorbent sand.',
      requiredPpe: ['Splash Goggles', 'Nitrile Gloves'],
      transportInfo: { class: 'Class 9 (Miscellaneous)', packingGroup: 'Packing Group III', shippingName: 'CHEMICAL REAGENT' },
      disposalInstructions: 'Dispose according to local hazard guides.',
      approvalHistory: [],
      versionHistory: [{ version: 'Ver 1.0', date: new Date().toISOString().split('T')[0], author: 'Safety Manager', changes: 'Document Scanned Upload' }],
      comments: [],
      attachments: [],
      ...msdsData,
      id: newId,
      status: msdsData.status || 'Approved',
      revisionDate: new Date().toISOString().split('T')[0]
    };
    setMsdsList(prev => [...prev, newMsds]);
    addAuditLog('Upload MSDS', 'MSDS Repository', `Added chemical sheet for ${msdsData.chemicalName} (${newId}) with status ${msdsData.status || 'Approved'}.`);
    
    if (msdsData.status === 'Under Review') {
      triggerNotification('MSDS Submitted', `Chemical sheet for ${msdsData.chemicalName} submitted for board review.`, 'Approval');
    } else {
      triggerNotification('New MSDS Sheet Added', `Chemical sheet for ${msdsData.chemicalName} has been integrated into the database.`, 'Info');
    }
    return newMsds;
  };

  const updateMsds = (id, updatedData) => {
    setMsdsList(prev => prev.map(m => m.id === id ? { ...m, ...updatedData, revisionDate: new Date().toISOString().split('T')[0] } : m));
    addAuditLog('Update MSDS', 'MSDS Repository', `Revised SDS metadata details for MSDS ID ${id}.`);
  };

  const submitRequestForApproval = (msdsData) => {
    const newMsds = addMsds({
      ...msdsData,
      status: 'Under Review'
    });
    
    const newApprovalId = `APP-${String(approvals.length + 301).padStart(3, '0')}`;
    const newApproval = {
      id: newApprovalId,
      chemicalName: msdsData.chemicalName,
      casNumber: msdsData.casNumber,
      requestType: 'New Chemical Entry',
      departmentId: 'DEP-01',
      requester: msdsData.reviewer || 'Safety Inspector',
      requestDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
      description: `New MSDS sheet upload for ${msdsData.chemicalName}. Awaiting administrative validation.`
    };
    setApprovals(prev => [...prev, newApproval]);
    addAuditLog('Submit Approval Request', 'Approvals', `Submitted chemical import request for ${msdsData.chemicalName} (ID: ${newApprovalId}).`);
  };

  // COMMENTS ACTIONS
  const addMsdsComment = (msdsId, text) => {
    setMsdsList(prev => prev.map(m => {
      if (m.id === msdsId) {
        const currentComments = m.comments ? [...m.comments] : [];
        currentComments.push({
          id: currentComments.length + 1,
          user: currentUser.name,
          date: new Date().toISOString().split('T')[0],
          text: text
        });
        return { ...m, comments: currentComments };
      }
      return m;
    }));
    addAuditLog('Add SDS Comment', 'MSDS Repository', `Logged reviewer comment on safety sheet ${msdsId}.`);
    triggerNotification('New SDS Comment Logged', `Comment added for chemical profile ID ${msdsId}.`, 'Info');
  };

  // BULK MSDS ACTIONS
  const deleteMultipleMsds = (ids) => {
    setMsdsList(prev => prev.filter(m => !ids.includes(m.id)));
    addAuditLog('Bulk Delete MSDS', 'MSDS Repository', `Deleted ${ids.length} safety data sheets (IDs: ${ids.join(', ')}).`);
    triggerNotification('Bulk Deletion Complete', `Successfully removed ${ids.length} chemical sheet records.`, 'Warning');
  };

  const approveMultipleMsds = (ids) => {
    setMsdsList(prev => prev.map(m => ids.includes(m.id) ? { ...m, status: 'Approved' } : m));
    addAuditLog('Bulk Approve MSDS', 'MSDS Repository', `Approved ${ids.length} safety data sheets (IDs: ${ids.join(', ')}).`);
    triggerNotification('Bulk Approval Complete', `Successfully approved ${ids.length} chemical sheet records.`, 'Info');
  };

  const bulkImportMsds = (sheets) => {
    const sheetsWithIds = sheets.map((sheet, i) => ({
      ...sheet,
      id: `MSDS-${String(msdsList.length + 1 + i).padStart(3, '0')}`,
      status: 'Approved',
      revisionDate: new Date().toISOString().split('T')[0]
    }));
    setMsdsList(prev => [...prev, ...sheetsWithIds]);
    addAuditLog('Bulk Import MSDS', 'MSDS Repository', `Successfully imported ${sheets.length} safety data sheet records.`);
    triggerNotification('Bulk Import Success', `Imported ${sheets.length} SDS files into the registry.`, 'Info');
  };

  // UPLOAD HISTORY ACTIONS
  const addUploadHistory = (item) => {
    const newId = `UPL-${String(uploadHistory.length + 1).padStart(3, '0')}`;
    const newHistory = {
      ...item,
      id: newId,
      uploadDate: new Date().toISOString().split('T')[0]
    };
    setUploadHistory(prev => [newHistory, ...prev]);
  };

  // INVENTORY ACTIONS
  const addInventory = (invData) => {
    const newId = `INV-${String(inventory.length + 101).padStart(3, '0')}`;
    const targetMsds = msdsList.find(m => m.id === invData.msdsId);
    const newInv = {
      ...invData,
      id: newId,
      chemicalName: targetMsds ? targetMsds.chemicalName : 'Unknown Chemical',
      casNumber: targetMsds ? targetMsds.casNumber : '',
      status: invData.quantity <= (invData.maxCapacity * 0.15) ? 'Low Stock' : 'In Stock'
    };
    setInventory(prev => [...prev, newInv]);
    setDepartments(prev => prev.map(d => d.id === invData.departmentId ? { ...d, totalChemicals: d.totalChemicals + 1 } : d));
    addAuditLog('Add Inventory', 'Chemical Inventory', `Registered stock container of ${newInv.chemicalName} under location ${invData.location} (${newId}).`);
    return newInv;
  };

  const updateInventoryQuantity = (id, quantity) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        const qtyNum = parseFloat(quantity);
        const status = qtyNum <= 0 ? 'Out of Stock' : qtyNum <= (item.maxCapacity * 0.15) ? 'Low Stock' : 'In Stock';
        if (item.quantity !== qtyNum) {
          addAuditLog('Adjust Stock Level', 'Chemical Inventory', `Adjusted quantity of container ${id} (${item.chemicalName}) from ${item.quantity} to ${qtyNum} ${item.unit}.`);
          if (status === 'Low Stock' && item.status !== 'Low Stock') {
            triggerNotification('Chemical Stock Warning', `Container ${id} (${item.chemicalName}) quantity has fallen below critical threshold.`, 'Alert');
          }
        }
        return { ...item, quantity: qtyNum, status };
      }
      return item;
    }));
  };

  // RISK ASSESSMENT ACTIONS
  const addRiskAssessment = (assessment) => {
    const newId = `RA-${String(riskAssessments.length + 201).padStart(3, '0')}`;
    const newAssessment = {
      ...assessment,
      id: newId,
      date: new Date().toISOString().split('T')[0],
      status: 'Active'
    };
    setRiskAssessments(prev => [newAssessment, ...prev]);
    addAuditLog('Create Risk Assessment', 'Risk Assessment', `Established job safety analysis assessment for ${assessment.chemicalName} (RA ID ${newId}).`);
    triggerNotification('New Risk JSA Filed', `Job Safety Analysis (RA-${newId}) has been registered for department auditing.`, 'Info');
  };

  // APPROVAL ACTIONS
  const approveRequest = (id, reviewerComment = '') => {
    const approval = approvals.find(a => a.id === id);
    if (!approval) return;

    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'Approved', reviewerComment } : a));
    addAuditLog('Approve Request', 'Approvals', `Approved chemical request ${id} for ${approval.chemicalName}.`);

    if (approval.requestType === 'New Chemical Entry') {
      const ghsMapping = {
        'Toluene': ['flame', 'health', 'exclamation'],
        'Methanol': ['flame', 'toxic', 'health'],
        'Toluene Reagent': ['flame', 'health']
      };
      const newMsdsData = {
        chemicalName: approval.chemicalName,
        casNumber: approval.casNumber || 'N/A',
        unNumber: approval.chemicalName.includes('Toluene') ? 'UN 1294' : 'UN 1230',
        revisionNumber: 'Rev 1.0',
        version: '1.0',
        expiryDate: new Date(Date.now() + 3*365*24*60*60*1000).toISOString().split('T')[0],
        departmentName: 'Organic Chemistry Research',
        riskLevel: 'High',
        storageLocation: 'Chemical Storage Flammable Room A',
        formula: approval.chemicalName.includes('Toluene') ? 'C7H8' : 'CH4O',
        hazardClassification: ['Flammable Liquid (Cat 2)', 'Reproductive Toxicity (Cat 2)', 'Skin Irritation (Cat 2)'],
        description: `${approval.chemicalName} liquid. Highly flammable solvent added via automated approval flow.`,
        precautions: 'Wear standard respirator hoods, skin barrier clothing, and prevent grounding spark discharges.',
        firstAid: 'Contact emergency medical board. Rinse skin with soap solutions.',
        storageInstructions: 'Flammable hazard storage safe. Standard environment control rules apply.',
        nfpaRating: approval.chemicalName.includes('Toluene') 
          ? { health: 2, flammability: 3, instability: 0, special: '' }
          : { health: 3, flammability: 3, instability: 0, special: '' },
        ghsPictograms: ghsMapping[approval.chemicalName] || ['exclamation']
      };
      addMsds(newMsdsData);
    }
  };

  const rejectRequest = (id, reviewerComment = '') => {
    const approval = approvals.find(a => a.id === id);
    if (!approval) return;
    setApprovals(prev => prev.map(a => a.id === id ? { ...a, status: 'Rejected', reviewerComment } : a));
    addAuditLog('Reject Request', 'Approvals', `Rejected chemical request ${id} for ${approval.chemicalName}.`, 'Warning');
  };

  // NOTIFICATION ACTIONS
  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addAuditLog('Clear Notifications', 'Notifications', 'User marked all administrative notifications as read.');
  };

  // SETTINGS ACTIONS
  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    addAuditLog('Update System Configuration', 'Settings', 'Modified organization safety standard thresholds and parameters.');
    triggerNotification('Settings Modified', 'System safety variables and preferences updated successfully.', 'Info');
  };

  // USER ACTIONS
  const addUser = (userData) => {
    const newId = `USR-${String(users.length + 1).padStart(2, '0')}`;
    const newUser = {
      ...userData,
      id: newId,
      status: 'Active'
    };
    setUsers(prev => [...prev, newUser]);
    addAuditLog('Create User Profile', 'Users', `Created identity profile for user ${userData.name} (${newId}).`);
    triggerNotification('New Safety Account Registered', `Account created for ${userData.name} with role ${userData.role}.`, 'Info');
  };

  const toggleUserStatus = (id) => {
    setUsers(prev => prev.map(u => {
      if (u.id === id) {
        const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
        addAuditLog('Toggle Security Access', 'Users', `Changed active state for security profile ${u.name} to ${nextStatus}.`);
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  return (
    <AppContext.Provider value={{
      msdsList,
      inventory,
      departments,
      riskAssessments,
      approvals,
      auditLogs,
      users,
      notifications,
      settings,
      currentUser,
      setCurrentUser,
      uploadHistory,
      addMsds,
      updateMsds,
      submitRequestForApproval,
      addMsdsComment,
      deleteMultipleMsds,
      approveMultipleMsds,
      bulkImportMsds,
      addUploadHistory,
      addInventory,
      updateInventoryQuantity,
      addRiskAssessment,
      approveRequest,
      rejectRequest,
      markNotificationRead,
      markAllNotificationsRead,
      updateSettings,
      addUser,
      toggleUserStatus,
      triggerNotification,
      addAuditLog
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
