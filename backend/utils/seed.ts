import { Vehicle } from '../models/Vehicle.ts';

const SHARED_PAINTS = [
  {
    name: 'Crimson',
    finishType: 'Tri-Coat Metallic',
    dot: '#b3171d',
    tone: '#1a0809',
    side: '062437_2a8444f8-f6f6-4207-8a98-89a8abfe8f20',
    top: '062439_5628c6a1-be6d-4042-9ca3-4f1740da7b18',
    priceDelta: 0,
  },
  {
    name: 'Ember',
    finishType: 'Copper Satin Metallic',
    dot: '#5a2a1e',
    tone: '#1c0e08',
    side: '062536_f2ef62ae-678c-4bbe-8709-72a2b92d65c3',
    top: '062540_a7c18593-44fc-4826-bdd9-86bdebb7ad04',
    priceDelta: 2400,
  },
  {
    name: 'Carbon',
    finishType: 'Exposed Satin Weave',
    dot: '#3a3838',
    tone: '#111214',
    side: '062537_5960ed82-0103-42e9-b21f-70447b19c036',
    top: '062541_875bfe39-024f-403d-82c6-c86fe4100f11',
    priceDelta: 3800,
  },
  {
    name: 'Bone',
    finishType: 'Ceramic Mineral Pearl',
    dot: '#b2aba3',
    tone: '#27231f',
    side: '062538_dc38f3f7-adb0-4614-844f-1db89777eb04',
    top: '062543_baee512f-6629-4405-a392-60c2748f8b08',
    priceDelta: 1800,
  },
];

const SHARED_WHEELS = [
  {
    name: 'Aero Spoke',
    subtitle: 'Forged Aluminium',
    size: '21" Front / 22" Rear',
    hubIndex: 0,
    priceDelta: 0,
  },
  {
    name: 'Track Mesh',
    subtitle: 'Forged Aluminium',
    size: '21" Front / 22" Rear',
    hubIndex: 1,
    priceDelta: 3600,
  },
  {
    name: 'Turbine',
    subtitle: 'Forged Aluminium',
    size: '21" Front / 22" Rear',
    hubIndex: 2,
    priceDelta: 4800,
  },
];

const SHARED_INTERIORS = [
  {
    name: 'Carbon Fibre',
    trim: 'Racing Buckets',
    assetId: '062440_a0501d36-5f4e-4989-a442-0e135e3a190c',
    priceDelta: 0,
  },
  {
    name: 'Leather',
    trim: 'Sport Seats',
    assetId: '062544_3b1ec3d5-5f77-4a44-b066-60c164b2b966',
    priceDelta: 2800,
  },
  {
    name: 'Alcantara',
    trim: 'Track Package',
    assetId: '062546_1bcd073a-21dc-4136-8987-3b376b5aa645',
    priceDelta: 3400,
  },
  {
    name: 'Nappa Leather',
    trim: 'Luxury Seats',
    assetId: '062625_5d775aee-fd95-44ed-9bb3-0bcf480e6b33',
    priceDelta: 5200,
  },
  {
    name: 'Leather + Alcantara',
    trim: 'Performance Trim',
    assetId: '062627_143b26f2-346a-4e17-8b67-9cfb8f01bcd0',
    priceDelta: 4600,
  },
];

const SHARED_INTERIOR_COLOURS = [
  {
    name: 'Obsidian Stitch',
    swatch: '#181515',
    stitch: '#3a3434',
    priceDelta: 0,
  },
  {
    name: 'Crimson Contrast',
    swatch: '#1e0b0c',
    stitch: '#c42a2a',
    priceDelta: 950,
  },
  {
    name: 'Bone Piping',
    swatch: '#27231f',
    stitch: '#d8d0c7',
    priceDelta: 1100,
  },
  {
    name: 'Ember Copper',
    swatch: '#1c0e08',
    stitch: '#9c4c34',
    priceDelta: 1450,
  },
];

const SHARED_PACKAGES = [
  {
    id: 'carbon-ceramic',
    name: 'Carbon Ceramic Braking System',
    category: 'Braking & Chassis',
    summary: '420 mm cross-drilled carbon-silicon-carbide rotors with monoblock 6-piston Crimson calipers.',
    priceDelta: 9800,
  },
  {
    id: 'telemetry-pro',
    name: 'Atelier Telemetry & Track Suite',
    category: 'Electronics',
    summary: 'Real-time suspension load logging, cornering delta HUD, and FIA-grade dual-camera capture.',
    priceDelta: 3200,
  },
  {
    id: 'titanium-fasteners',
    name: 'Titanium Wheel & Chassis Hardware',
    category: 'Lightweighting',
    summary: 'Grade-5 forged titanium center-lock lugs and subframe hardware reducing unsprung mass by 9 kg.',
    priceDelta: 4400,
  },
  {
    id: 'bespoke-luggage',
    name: 'Fitted Carbon & Nappa Luggage Set',
    category: 'Touring',
    summary: 'Three-piece bespoke cabin luggage tailored to the front storage compartment in matching hide.',
    priceDelta: 4100,
  },
];

const SEED_VEHICLES = [
  {
    name: 'VANTA R',
    slug: 'vanta-r',
    model: 'Series I Coupe',
    tagline: 'Pure carbon architecture engineered for effortless grand touring and precision track response.',
    description:
      'The flagship VANTA R balances a featherweight carbon-fibre monocoque with tri-motor torque vectoring and active underbody aerodynamics. Sculpted in Munich and tested at Nardò, every surface channels airflow directly into the rear diffuser.',
    basePrice: 189000,
    isFeatured: true,
    images: {
      heroSide: '062437_2a8444f8-f6f6-4207-8a98-89a8abfe8f20',
      heroTop: '062439_5628c6a1-be6d-4042-9ca3-4f1740da7b18',
      wheelSheet: '062442_a369c22f-07bd-424c-9224-afc99d191f94',
      gallery: [
        '062437_2a8444f8-f6f6-4207-8a98-89a8abfe8f20',
        '062439_5628c6a1-be6d-4042-9ca3-4f1740da7b18',
        '062440_a0501d36-5f4e-4989-a442-0e135e3a190c',
      ],
    },
    specifications: {
      horsepower: '1,020 hp',
      torque: '1,180 Nm',
      zeroToSixty: '2.1 s',
      topSpeed: '330 km/h',
      range: '620 km (est.)',
      drivetrain: 'Tri-Motor All-Wheel Drive',
      weight: '1,680 kg',
      architecture: '900V Silicon-Carbide Carbon Tub',
    },
    powerOptions: [
      {
        name: 'Dual-Drive Grand Touring',
        output: '1,020 hp',
        zeroToSixty: '2.3 s',
        range: '620 km (est.)',
        description: 'Calibrated for sustained high-speed continental range and progressive throttle linearity.',
        priceDelta: 0,
      },
      {
        name: 'Tri-Motor Torque Vectoring',
        output: '1,140 hp',
        zeroToSixty: '2.1 s',
        range: '590 km (est.)',
        description: 'Dual rear independent e-axles delivering instantaneous yaw control through every apex.',
        priceDelta: 12500,
      },
      {
        name: 'VANTA R Corsa Calibration',
        output: '1,240 hp',
        zeroToSixty: '1.9 s',
        range: '555 km (est.)',
        description: 'High-discharge cell chemistry with track thermal pre-conditioning and launch overboost.',
        priceDelta: 24000,
      },
    ],
    aeroOptions: [
      {
        name: 'Track Handling Package',
        effect: '+15 hp / −20 kg',
        description: 'Active rear carbon wing, titanium exhaust shrouds, and stiffer double-wishbone calibration.',
        priceDelta: 0,
      },
      {
        name: 'Active Low-Drag Touring Aero',
        effect: '0.21 Cd / +28 km range',
        description: 'Electronically actuated front louver shutters and flush rear diffuser strakes.',
        priceDelta: 4200,
      },
      {
        name: 'Full Carbon Downforce Kit',
        effect: '680 kg @ 250 km/h',
        description: 'Extended front dive planes, ventilated carbon fenders, and twin-element swan-neck wing.',
        priceDelta: 14800,
      },
    ],
    availableColours: SHARED_PAINTS,
    availableWheels: SHARED_WHEELS,
    interiorOptions: SHARED_INTERIORS,
    interiorColours: SHARED_INTERIOR_COLOURS,
    packages: SHARED_PACKAGES,
  },
  {
    name: 'VANTA R GT',
    slug: 'vanta-r-gt',
    model: 'Grand Tourer',
    tagline: 'Long-distance poise in Ember bronze, extended acoustic insulation, and 660 km range.',
    description:
      'Designed for transcontinental velocity, the VANTA R GT pairs adaptive air-hydraulic damping with acoustic laminated glazing and Nappa-trimmed ergonomics, without sacrificing the raw mid-corner immediacy of the R chassis.',
    basePrice: 214000,
    isFeatured: true,
    images: {
      heroSide: '062536_f2ef62ae-678c-4bbe-8709-72a2b92d65c3',
      heroTop: '062540_a7c18593-44fc-4826-bdd9-86bdebb7ad04',
      wheelSheet: '062442_a369c22f-07bd-424c-9224-afc99d191f94',
      gallery: [
        '062536_f2ef62ae-678c-4bbe-8709-72a2b92d65c3',
        '062540_a7c18593-44fc-4826-bdd9-86bdebb7ad04',
        '062625_5d775aee-fd95-44ed-9bb3-0bcf480e6b33',
      ],
    },
    specifications: {
      horsepower: '980 hp',
      torque: '1,120 Nm',
      zeroToSixty: '2.4 s',
      topSpeed: '322 km/h',
      range: '660 km (est.)',
      drivetrain: 'Dual-Motor Active AWD',
      weight: '1,735 kg',
      architecture: '900V Long-Range High-Density Pack',
    },
    powerOptions: [
      {
        name: 'GT Endurance Powertrain',
        output: '980 hp',
        zeroToSixty: '2.4 s',
        range: '660 km (est.)',
        description: 'High-efficiency silicon-carbide inverters tuned for effortless 660 km grand touring.',
        priceDelta: 0,
      },
      {
        name: 'GT-S Performance Tune',
        output: '1,120 hp',
        zeroToSixty: '2.1 s',
        range: '625 km (est.)',
        description: 'Raised peak inverter current with active rear axle slip control.',
        priceDelta: 15000,
      },
    ],
    aeroOptions: [
      {
        name: 'Executive Touring Aero',
        effect: '0.20 Cd / −3 dB cabin',
        description: 'Flush underfloor Venturi channels and acoustic wheel arch liners.',
        priceDelta: 0,
      },
      {
        name: 'Track Handling Package',
        effect: '+15 hp / −20 kg',
        description: 'Lightweight forged subframes and active rear carbon spoiler calibration.',
        priceDelta: 6500,
      },
    ],
    availableColours: [SHARED_PAINTS[1], SHARED_PAINTS[0], SHARED_PAINTS[2], SHARED_PAINTS[3]],
    availableWheels: SHARED_WHEELS,
    interiorOptions: [SHARED_INTERIORS[3], SHARED_INTERIORS[1], SHARED_INTERIORS[4], SHARED_INTERIORS[0], SHARED_INTERIORS[2]],
    interiorColours: SHARED_INTERIOR_COLOURS,
    packages: SHARED_PACKAGES,
  },
  {
    name: 'VANTA R Apex',
    slug: 'vanta-r-apex',
    model: 'Track Special',
    tagline: 'Exposed satin carbon bodywork, stripped acoustic mass, and 1,280 hp circuit telemetry.',
    description:
      'Built in strictly numbered commissions, the VANTA R Apex strips 65 kg from the base architecture via autoclave carbon body panels, magnesium subframes, and a circuit-homologated torque vectoring strategy.',
    basePrice: 248000,
    isFeatured: true,
    images: {
      heroSide: '062537_5960ed82-0103-42e9-b21f-70447b19c036',
      heroTop: '062541_875bfe39-024f-403d-82c6-c86fe4100f11',
      wheelSheet: '062442_a369c22f-07bd-424c-9224-afc99d191f94',
      gallery: [
        '062537_5960ed82-0103-42e9-b21f-70447b19c036',
        '062541_875bfe39-024f-403d-82c6-c86fe4100f11',
        '062546_1bcd073a-21dc-4136-8987-3b376b5aa645',
      ],
    },
    specifications: {
      horsepower: '1,280 hp',
      torque: '1,340 Nm',
      zeroToSixty: '1.85 s',
      topSpeed: '348 km/h',
      range: '560 km (est.)',
      drivetrain: 'Quad-Vectoring Track AWD',
      weight: '1,595 kg',
      architecture: '900V Cryo-Cooled Competition Pack',
    },
    powerOptions: [
      {
        name: 'Apex Competition Spec',
        output: '1,280 hp',
        zeroToSixty: '1.85 s',
        range: '560 km (est.)',
        description: 'Direct-oil-cooled rotor assembly sustaining consecutive hot laps with zero thermal derate.',
        priceDelta: 0,
      },
      {
        name: 'Apex Endurance Endurance Map',
        output: '1,180 hp',
        zeroToSixty: '2.0 s',
        range: '605 km (est.)',
        description: 'Balanced 24-hour endurance energy recovery calibration.',
        priceDelta: 6000,
      },
    ],
    aeroOptions: [
      {
        name: 'Full Carbon Downforce Kit',
        effect: '740 kg @ 250 km/h',
        description: 'Wind-tunnel validated high-downforce carbon splitter, louver ducts, and active DRS wing.',
        priceDelta: 0,
      },
      {
        name: 'Track Handling Package',
        effect: '+15 hp / −20 kg',
        description: 'Pushrod spool-valve dampers and lightweight polycarbonate rear quarter glazing.',
        priceDelta: 8900,
      },
    ],
    availableColours: [SHARED_PAINTS[2], SHARED_PAINTS[0], SHARED_PAINTS[3], SHARED_PAINTS[1]],
    availableWheels: [SHARED_WHEELS[1], SHARED_WHEELS[2], SHARED_WHEELS[0]],
    interiorOptions: [SHARED_INTERIORS[2], SHARED_INTERIORS[0], SHARED_INTERIORS[4], SHARED_INTERIORS[1], SHARED_INTERIORS[3]],
    interiorColours: SHARED_INTERIOR_COLOURS,
    packages: SHARED_PACKAGES,
  },
];

export async function seedDatabase(): Promise<void> {
  const existingCount = await Vehicle.countDocuments();
  if (existingCount === 0) {
    await Vehicle.insertMany(SEED_VEHICLES);
    console.log('Seeded VANTA R vehicle lineup into MongoDB.');
  }
}
