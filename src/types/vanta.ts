export interface ActivityEntry {
  action: string;
  detail: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'admin';
  recentActivities?: ActivityEntry[];
  configurationsCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaintOption {
  name: string;
  finishType: string;
  dot: string;
  tone: string;
  side: string;
  top: string;
  priceDelta: number;
}

export interface WheelOption {
  name: string;
  subtitle: string;
  size: string;
  hubIndex: number;
  priceDelta: number;
}

export interface InteriorOption {
  name: string;
  trim: string;
  assetId: string;
  priceDelta: number;
}

export interface InteriorColourOption {
  name: string;
  swatch: string;
  stitch: string;
  priceDelta: number;
}

export interface PowerOption {
  name: string;
  output: string;
  zeroToSixty: string;
  range: string;
  description: string;
  priceDelta: number;
}

export interface AeroOption {
  name: string;
  effect: string;
  description: string;
  priceDelta: number;
}

export interface PackageOption {
  id: string;
  name: string;
  category: string;
  summary: string;
  priceDelta: number;
}

export interface Vehicle {
  _id: string;
  name: string;
  slug: string;
  model: string;
  tagline: string;
  description: string;
  basePrice: number;
  isFeatured: boolean;
  images: {
    heroSide: string;
    heroTop: string;
    wheelSheet: string;
    gallery: string[];
  };
  specifications: {
    horsepower: string;
    torque: string;
    zeroToSixty: string;
    topSpeed: string;
    range: string;
    drivetrain: string;
    weight: string;
    architecture: string;
  };
  powerOptions: PowerOption[];
  aeroOptions: AeroOption[];
  availableColours: PaintOption[];
  availableWheels: WheelOption[];
  interiorOptions: InteriorOption[];
  interiorColours: InteriorColourOption[];
  packages: PackageOption[];
}

export interface SavedConfiguration {
  _id: string;
  userId: string | { _id: string; name: string; email: string; phone?: string };
  vehicleId: Vehicle | string;
  title: string;
  selectedPower: {
    name: string;
    output: string;
    range: string;
    priceDelta: number;
  };
  selectedAero: {
    name: string;
    effect: string;
    priceDelta: number;
  };
  selectedColour: {
    name: string;
    finishType: string;
    dot: string;
    tone: string;
    side: string;
    top: string;
    priceDelta: number;
  };
  selectedWheel: {
    name: string;
    subtitle: string;
    hubIndex: number;
    priceDelta: number;
  };
  selectedInterior: {
    name: string;
    trim: string;
    assetId: string;
    priceDelta: number;
  };
  selectedInteriorColour: {
    name: string;
    swatch: string;
    stitch: string;
    priceDelta: number;
  };
  selectedPackages: Array<{
    id: string;
    name: string;
    summary: string;
    priceDelta: number;
  }>;
  totalPrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface ContactEnquiry {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  createdAt: string;
}
