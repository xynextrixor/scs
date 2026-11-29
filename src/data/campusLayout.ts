export type EnterableBuildingId =
  | 'admin-library'
  | 'engineering'
  | 'architecture'
  | 'pharmacy-mgmt'
  | 'pharmacy-courtyard'
  | 'hostel'
  | 'workshop'
  | 'gazebo'
  | 'main-gate';

export type BuildingId =
  | EnterableBuildingId
  | 'sports-ground'
  | 'exhibition-ground'
  | 'parking';

export type CameraPresetId = 'overview' | 'topdown' | 'entrance' | BuildingId;
export type NavigationMode = 'orbit' | 'walk';
export type CharacterEmote = 'none' | 'wave' | 'phone' | 'cheer' | 'sit';

export interface CameraTarget {
  position: [number, number, number];
  target: [number, number, number];
}

export interface EntrancePortalSpec {
  id: EnterableBuildingId;
  label: string;
  interiorTitle: string;
  interiorSubtitle: string;
  doorPosition: [number, number, number];
  doorRotationY: number;
  triggerPosition: [number, number, number];
  exitSpawn: [number, number, number];
  exitYaw: number;
  roomWidth: number;
  roomDepth: number;
  roomHeight: number;
}

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface OrientedColliderBox {
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
  /** Three.js Y-rotation in radians */
  rotY: number;
}

export interface ColliderCircle {
  x: number;
  z: number;
  radius: number;
}

export interface CampusZoneInfo {
  id: BuildingId;
  code: string;
  name: string;
  shortLabel: string;
  category: 'Academic Block' | 'Student Living' | 'Campus Facility' | 'Gateway';
  floors?: string;
  summary: string;
  position: [number, number, number];
  rotationY: number;
  labelPosition: [number, number, number];
  camera: CameraTarget;
}

/**
 * Architectural Masterplan Grid Alignment matching the Sanskar Educational Group (SEG)
 * Ghaziabad campus blueprint:
 * - Origin (u=0, v=0) sits at Central Roundabout: world (6, 0, 6).
 * - GRID_TILT = 0.56 rad (~32.1 deg clockwise):
 *   +u points East-Southeast along the Main Spine Boulevard
 *   +v points South-Southwest perpendicular to the Main Spine
 * - Three.js Y-rotation for objects aligned to this grid is -GRID_TILT (-0.56 rad).
 */
export const GRID_ORIGIN_X = 6;
export const GRID_ORIGIN_Z = 6;
export const GRID_TILT = 0.56;
export const GRID_ROT_Y = -GRID_TILT;

const COS_T = Math.cos(GRID_TILT);
const SIN_T = Math.sin(GRID_TILT);

export function gridToWorld(
  u: number,
  v: number,
  y = 0,
): [number, number, number] {
  return [
    GRID_ORIGIN_X + u * COS_T - v * SIN_T,
    y,
    GRID_ORIGIN_Z + u * SIN_T + v * COS_T,
  ];
}

export const CAMPUS_META = {
  title: 'Sanskar Campus 3D',
  institution: 'Sanskar Educational Group (SEG)',
  city: 'N.H. 24, Ghaziabad, Uttar Pradesh, India',
  latitude: 28.6930221,
  longitude: 77.5755069,
  layoutStatus: 'SEG Masterplan Layout',
} as const;

export const CAMERA_PRESETS: Record<'overview' | 'topdown' | 'entrance', CameraTarget> = {
  overview: {
    position: [122, 108, 152],
    target: [0, 2, 4],
  },
  // North-Up aerial plan view aligned 1-to-1 with the architectural blueprint
  topdown: {
    position: [0, 265, 10],
    target: [0, 0, 4],
  },
  entrance: {
    position: [-78, 28, -126],
    target: [-46, 4, -58],
  },
};

// Key grid landmarks converted to world space
const ROUNDABOUT_1_POS = gridToWorld(-62, 0);
const CENTRAL_ROUNDABOUT_POS = gridToWorld(0, 0);
const CENTRAL_LAWN_POS = gridToWorld(-30, -21);
const SPORTS_GROUND_POS = gridToWorld(-34, 34);
const ADMIN_LIB_POS = gridToWorld(25, 22);
const ENGINEERING_POS = gridToWorld(25, 48);
const ARCHITECTURE_POS = gridToWorld(22, -23);
const PHARMACY_MGMT_POS = gridToWorld(52, -24);
const PHARMACY_COURT_POS = gridToWorld(82, -22);
const EXHIBITION_POS = gridToWorld(78, 28);
const HOSTEL_COURTYARD_POS = gridToWorld(-60, 74);
const HOSTEL_WEST_POS = gridToWorld(-80, 46);

export const LANDMARK_POSITIONS = {
  roundabout1: ROUNDABOUT_1_POS,
  centralRoundabout: CENTRAL_ROUNDABOUT_POS,
  centralLawn: CENTRAL_LAWN_POS,
  sportsGround: SPORTS_GROUND_POS,
  adminLibrary: ADMIN_LIB_POS,
  engineering: ENGINEERING_POS,
  architecture: ARCHITECTURE_POS,
  pharmacyMgmt: PHARMACY_MGMT_POS,
  pharmacyCourtyard: PHARMACY_COURT_POS,
  exhibition: EXHIBITION_POS,
  hostelCourtyard: HOSTEL_COURTYARD_POS,
  hostelWest: HOSTEL_WEST_POS,
  mainGate: [-51, 0, -86] as [number, number, number],
  northParking: [-18, 0, -78] as [number, number, number],
  workshop: [16, 0, -72] as [number, number, number],
};

export const CAMPUS_ZONES: CampusZoneInfo[] = [
  {
    id: 'main-gate',
    code: 'Main Gate',
    name: 'Main Gate & Security (N.H. 24)',
    shortLabel: 'Main Gate / Security',
    category: 'Gateway',
    summary: 'Primary highway entrance off N.H. 24 with security cabin, boom barriers, and approach road to Roundabout 1.',
    position: LANDMARK_POSITIONS.mainGate,
    rotationY: 0.17,
    labelPosition: [-51, 13, -86],
    camera: {
      position: [-74, 24, -124],
      target: [-49, 4, -76],
    },
  },
  {
    id: 'admin-library',
    code: 'Admin & Library',
    name: 'Administration & Central Library',
    shortLabel: 'Administration & Library',
    category: 'Academic Block',
    floors: 'G + 3 Floors',
    summary: 'Flagship administration and central library wing facing the Central Roundabout and inner courtyard quad.',
    position: ADMIN_LIB_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [ADMIN_LIB_POS[0], 20.5, ADMIN_LIB_POS[2]],
    camera: {
      position: [ADMIN_LIB_POS[0] - 28, 30, ADMIN_LIB_POS[2] - 24],
      target: [ADMIN_LIB_POS[0], 6, ADMIN_LIB_POS[2]],
    },
  },
  {
    id: 'engineering',
    code: 'Engineering',
    name: 'Sanskar College of Engineering & Technology',
    shortLabel: 'College of Engineering',
    category: 'Academic Block',
    floors: 'G + 3 Floors',
    summary: 'Connected courtyard engineering complex with computer labs, lecture halls, and shaded arcade wings.',
    position: ENGINEERING_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [ENGINEERING_POS[0], 20.5, ENGINEERING_POS[2]],
    camera: {
      position: [ENGINEERING_POS[0] - 24, 34, ENGINEERING_POS[2] + 38],
      target: [ENGINEERING_POS[0], 6, ENGINEERING_POS[2]],
    },
  },
  {
    id: 'architecture',
    code: 'Architecture',
    name: 'Sanskar College of Architecture & Planning',
    shortLabel: 'Architecture & Planning',
    category: 'Academic Block',
    floors: 'G + 2 Floors',
    summary: 'Design drafting studios, critique gallery, terracotta jaali facades, and creative garden plaza.',
    position: ARCHITECTURE_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [ARCHITECTURE_POS[0], 17.5, ARCHITECTURE_POS[2]],
    camera: {
      position: [ARCHITECTURE_POS[0] - 24, 28, ARCHITECTURE_POS[2] + 28],
      target: [ARCHITECTURE_POS[0], 5, ARCHITECTURE_POS[2]],
    },
  },
  {
    id: 'pharmacy-mgmt',
    code: 'Pharmacy & Mgmt',
    name: 'Pharmacy & Management Block',
    shortLabel: 'Pharmacy & Management',
    category: 'Academic Block',
    floors: 'G + 2 Floors',
    summary: 'Pharmaceutical chemistry laboratories, management seminar suites, and dedicated front parking bays.',
    position: PHARMACY_MGMT_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [PHARMACY_MGMT_POS[0], 17.5, PHARMACY_MGMT_POS[2]],
    camera: {
      position: [PHARMACY_MGMT_POS[0] - 20, 28, PHARMACY_MGMT_POS[2] + 32],
      target: [PHARMACY_MGMT_POS[0], 5, PHARMACY_MGMT_POS[2]],
    },
  },
  {
    id: 'pharmacy-courtyard',
    code: 'East Courtyard',
    name: 'Pharmacy Research & Courtyard Block',
    shortLabel: 'Pharmacy Courtyard Wing',
    category: 'Academic Block',
    floors: 'G + 2 Atrium Square',
    summary: 'Signature hollow-square courtyard academic building overlooking the Exhibition & Event Ground.',
    position: PHARMACY_COURT_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [PHARMACY_COURT_POS[0], 17.5, PHARMACY_COURT_POS[2]],
    camera: {
      position: [PHARMACY_COURT_POS[0] - 18, 30, PHARMACY_COURT_POS[2] + 34],
      target: [PHARMACY_COURT_POS[0], 5, PHARMACY_COURT_POS[2]],
    },
  },
  {
    id: 'hostel',
    code: 'Hostel Block',
    name: 'Hostel Block · Student Living',
    shortLabel: 'Hostel Block',
    category: 'Student Living',
    floors: 'G + 3 Residential Wings',
    summary: 'Enclosed courtyard hostel and stepped west residential wing overlooking the Cricket Ground.',
    position: HOSTEL_COURTYARD_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [HOSTEL_COURTYARD_POS[0], 19.0, HOSTEL_COURTYARD_POS[2]],
    camera: {
      position: [HOSTEL_COURTYARD_POS[0] + 32, 34, HOSTEL_COURTYARD_POS[2] + 34],
      target: [HOSTEL_COURTYARD_POS[0] - 8, 5, HOSTEL_COURTYARD_POS[2] - 8],
    },
  },
  {
    id: 'workshop',
    code: 'Workshop',
    name: 'Workshop & Technical Labs',
    shortLabel: 'Workshop & Labs',
    category: 'Academic Block',
    floors: 'High-Bay Workshop',
    summary: 'North-campus mechanical fabrication workshop, machine bay, and technical testing shed.',
    position: LANDMARK_POSITIONS.workshop,
    rotationY: 0.16,
    labelPosition: [16, 12.5, -72],
    camera: {
      position: [-6, 22, -40],
      target: [16, 4, -72],
    },
  },
  {
    id: 'gazebo',
    code: 'Central Lawn',
    name: 'Central Lawn, Gazebo & Campus Café',
    shortLabel: 'Central Lawn / Gazebo',
    category: 'Campus Facility',
    summary: 'Tree-lined ceremonial lawn between Roundabout 1 and Central Roundabout with octagonal gazebo café.',
    position: CENTRAL_LAWN_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [CENTRAL_LAWN_POS[0], 11.5, CENTRAL_LAWN_POS[2]],
    camera: {
      position: [CENTRAL_LAWN_POS[0] - 26, 22, CENTRAL_LAWN_POS[2] + 28],
      target: [CENTRAL_LAWN_POS[0], 3, CENTRAL_LAWN_POS[2]],
    },
  },
  {
    id: 'sports-ground',
    code: 'Sports Ground',
    name: 'Sports Ground & Cricket Pitch',
    shortLabel: 'Sports Ground / Cricket',
    category: 'Campus Facility',
    summary: 'Full-size cricket ground with 22-yard clay pitch, boundary oval, and curved concrete spectator amphitheater.',
    position: SPORTS_GROUND_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [SPORTS_GROUND_POS[0], 11.5, SPORTS_GROUND_POS[2]],
    camera: {
      position: [SPORTS_GROUND_POS[0] + 38, 42, SPORTS_GROUND_POS[2] + 42],
      target: [SPORTS_GROUND_POS[0], 1, SPORTS_GROUND_POS[2]],
    },
  },
  {
    id: 'exhibition-ground',
    code: 'Event Ground',
    name: 'Exhibition & Event Ground',
    shortLabel: 'Exhibition / Event Ground',
    category: 'Campus Facility',
    summary: 'Southeast landscaped cultural festival and exhibition ground with stage pavilion and event lawns.',
    position: EXHIBITION_POS,
    rotationY: GRID_ROT_Y,
    labelPosition: [EXHIBITION_POS[0], 10.5, EXHIBITION_POS[2]],
    camera: {
      position: [EXHIBITION_POS[0] + 24, 30, EXHIBITION_POS[2] + 36],
      target: [EXHIBITION_POS[0], 2, EXHIBITION_POS[2]],
    },
  },
  {
    id: 'parking',
    code: 'Parking',
    name: 'Campus Parking Bays',
    shortLabel: 'Main Parking',
    category: 'Campus Facility',
    summary: 'Primary north parking near Main Gate plus dedicated faculty bays beside Engineering & Pharmacy blocks.',
    position: LANDMARK_POSITIONS.northParking,
    rotationY: 0.16,
    labelPosition: [-18, 9.5, -78],
    camera: {
      position: [-38, 24, -46],
      target: [-18, 2, -78],
    },
  },
];

export const ZONE_MAP: Record<BuildingId, CampusZoneInfo> = CAMPUS_ZONES.reduce(
  (acc, zone) => {
    acc[zone.id] = zone;
    return acc;
  },
  {} as Record<BuildingId, CampusZoneInfo>,
);

/** Default character spawn right near Central Roundabout overlooking Admin, Lawn & Cricket Ground */
export const CHARACTER_DEFAULT_SPAWN: [number, number, number] = gridToWorld(-14, 0);

/** All 9 enterable blueprint buildings with exterior doorways & furnished 3D interiors */
export const ENTRANCE_PORTALS: EntrancePortalSpec[] = [
  {
    id: 'admin-library',
    label: 'Administration & Library',
    interiorTitle: 'Administration & Central Library',
    interiorSubtitle: 'Reception Lobby · Admissions · Reading Stacks',
    doorPosition: gridToWorld(25, 11.8, 0.8),
    doorRotationY: GRID_ROT_Y + Math.PI,
    triggerPosition: gridToWorld(25, 8.2),
    exitSpawn: gridToWorld(25, 6.4),
    exitYaw: GRID_ROT_Y + Math.PI,
    roomWidth: 26,
    roomDepth: 18,
    roomHeight: 7.0,
  },
  {
    id: 'engineering',
    label: 'College of Engineering',
    interiorTitle: 'Sanskar College of Engineering & Technology',
    interiorSubtitle: 'Smart Lecture Hall & Computer Systems Lab',
    doorPosition: gridToWorld(25, 58.2, 0.8),
    doorRotationY: GRID_ROT_Y,
    triggerPosition: gridToWorld(25, 61.5),
    exitSpawn: gridToWorld(25, 63.2),
    exitYaw: GRID_ROT_Y,
    roomWidth: 24,
    roomDepth: 18,
    roomHeight: 5.2,
  },
  {
    id: 'architecture',
    label: 'Architecture & Planning',
    interiorTitle: 'Sanskar College of Architecture & Planning',
    interiorSubtitle: 'Drafting Studio · Scale-Model Table · Critique Boards',
    doorPosition: gridToWorld(22, -12.8, 0.75),
    doorRotationY: GRID_ROT_Y,
    triggerPosition: gridToWorld(22, -9.2),
    exitSpawn: gridToWorld(22, -7.6),
    exitYaw: GRID_ROT_Y,
    roomWidth: 24,
    roomDepth: 18,
    roomHeight: 5.4,
  },
  {
    id: 'pharmacy-mgmt',
    label: 'Pharmacy & Management',
    interiorTitle: 'Pharmacy & Management Block',
    interiorSubtitle: 'Pharmaceutical Chemistry Lab & Executive Seminar Hall',
    doorPosition: gridToWorld(52, -14.8, 0.75),
    doorRotationY: GRID_ROT_Y,
    triggerPosition: gridToWorld(52, -11.2),
    exitSpawn: gridToWorld(52, -9.4),
    exitYaw: GRID_ROT_Y,
    roomWidth: 24,
    roomDepth: 16,
    roomHeight: 5.0,
  },
  {
    id: 'pharmacy-courtyard',
    label: 'Pharmacy Courtyard Wing',
    interiorTitle: 'Pharmacy Research & Courtyard Wing',
    interiorSubtitle: 'Atrium Research Hall & Case-Study Conference Suite',
    doorPosition: gridToWorld(82, -9.8, 0.75),
    doorRotationY: GRID_ROT_Y,
    triggerPosition: gridToWorld(82, -6.2),
    exitSpawn: gridToWorld(82, -4.4),
    exitYaw: GRID_ROT_Y,
    roomWidth: 22,
    roomDepth: 18,
    roomHeight: 5.2,
  },
  {
    id: 'hostel',
    label: 'Hostel Block',
    interiorTitle: 'Hostel Block · Student Living',
    interiorSubtitle: 'Residence Common Lounge · Study Rooms · Student Quarters',
    doorPosition: gridToWorld(-60, 61.8, 0.75),
    doorRotationY: GRID_ROT_Y + Math.PI,
    triggerPosition: gridToWorld(-60, 58.2),
    exitSpawn: gridToWorld(-60, 56.4),
    exitYaw: GRID_ROT_Y + Math.PI,
    roomWidth: 22,
    roomDepth: 16,
    roomHeight: 4.6,
  },
  {
    id: 'workshop',
    label: 'Workshop & Labs',
    interiorTitle: 'Workshop & Technical Labs',
    interiorSubtitle: 'Mechanical Fabrication Bay · CNC & Lathe Workbenches',
    doorPosition: [16, 0.45, -64.8],
    doorRotationY: 0,
    triggerPosition: [16, 0, -61.5],
    exitSpawn: [16, 0, -59.5],
    exitYaw: 0,
    roomWidth: 22,
    roomDepth: 16,
    roomHeight: 5.8,
  },
  {
    id: 'gazebo',
    label: 'Central Lawn Gazebo Café',
    interiorTitle: 'Central Lawn Gazebo & Student Café',
    interiorSubtitle: 'Campus Refreshment Counter · Coffee Bar · Garden Seating',
    doorPosition: gridToWorld(-30, -15.5, 0.45),
    doorRotationY: GRID_ROT_Y,
    triggerPosition: gridToWorld(-30, -11.5),
    exitSpawn: gridToWorld(-30, -9.5),
    exitYaw: GRID_ROT_Y,
    roomWidth: 20,
    roomDepth: 14,
    roomHeight: 4.6,
  },
  {
    id: 'main-gate',
    label: 'Main Gate Security Cabin',
    interiorTitle: 'Main Gate — Security Control Cabin (N.H. 24)',
    interiorSubtitle: 'Gate 1 Visitor Register · CCTV Console · Boom Barrier Controls',
    doorPosition: [-55.6, 0.44, -71],
    doorRotationY: Math.PI / 2,
    triggerPosition: [-53.2, 0, -71],
    exitSpawn: [-51.5, 0, -71],
    exitYaw: Math.PI / 2,
    roomWidth: 10,
    roomDepth: 8,
    roomHeight: 3.8,
  },
];

export const ENTRANCE_PORTAL_MAP: Record<EnterableBuildingId, EntrancePortalSpec> =
  ENTRANCE_PORTALS.reduce(
    (acc, portal) => {
      acc[portal.id] = portal;
      return acc;
    },
    {} as Record<EnterableBuildingId, EntrancePortalSpec>,
  );

export function isEnterableZone(id: BuildingId | null): id is EnterableBuildingId {
  return id !== null && id in ENTRANCE_PORTAL_MAP;
}

/** Oriented Bounding Box colliders matching every rotated blueprint structure */
export const EXTERIOR_OBB_COLLIDERS: OrientedColliderBox[] = [
  // Administration & Library North Wing
  { cx: ADMIN_LIB_POS[0], cz: ADMIN_LIB_POS[2], halfW: 19, halfD: 9.8, rotY: GRID_ROT_Y },
  // Engineering South Wing
  { cx: ENGINEERING_POS[0], cz: ENGINEERING_POS[2], halfW: 19, halfD: 9.8, rotY: GRID_ROT_Y },
  // Engineering/Admin West & East Connector Wings
  {
    cx: gridToWorld(9, 35)[0],
    cz: gridToWorld(9, 35)[2],
    halfW: 3.5,
    halfD: 8,
    rotY: GRID_ROT_Y,
  },
  {
    cx: gridToWorld(41, 35)[0],
    cz: gridToWorld(41, 35)[2],
    halfW: 3.5,
    halfD: 8,
    rotY: GRID_ROT_Y,
  },
  // Architecture & Planning Block
  { cx: ARCHITECTURE_POS[0], cz: ARCHITECTURE_POS[2], halfW: 12.2, halfD: 9.5, rotY: GRID_ROT_Y },
  // Pharmacy & Management Block
  { cx: PHARMACY_MGMT_POS[0], cz: PHARMACY_MGMT_POS[2], halfW: 11.2, halfD: 8.8, rotY: GRID_ROT_Y },
  // Pharmacy Square Courtyard Block
  { cx: PHARMACY_COURT_POS[0], cz: PHARMACY_COURT_POS[2], halfW: 12.2, halfD: 12.2, rotY: GRID_ROT_Y },
  // Hostel Courtyard Block
  { cx: HOSTEL_COURTYARD_POS[0], cz: HOSTEL_COURTYARD_POS[2], halfW: 14.5, halfD: 11.8, rotY: GRID_ROT_Y },
  // Hostel West Linear Wing
  { cx: HOSTEL_WEST_POS[0], cz: HOSTEL_WEST_POS[2], halfW: 7.4, halfD: 19.5, rotY: GRID_ROT_Y },
  // North Workshop & Labs
  { cx: 16, cz: -72, halfW: 9.5, halfD: 6.8, rotY: 0.16 },
  // North Parking Utility Shed
  { cx: -4, cz: -78, halfW: 6.2, halfD: 9.2, rotY: 0.16 },
  // Main Gate Security Cabin
  { cx: -58.5, cz: -71, halfW: 2.6, halfD: 2.4, rotY: 0.17 },
];

export const EXTERIOR_CIRCLE_COLLIDERS: ColliderCircle[] = [
  // Roundabout 1 Island
  { x: ROUNDABOUT_1_POS[0], z: ROUNDABOUT_1_POS[2], radius: 4.8 },
  // Central Roundabout Island
  { x: CENTRAL_ROUNDABOUT_POS[0], z: CENTRAL_ROUNDABOUT_POS[2], radius: 4.8 },
  // Central Lawn Gazebo Pavilion
  { x: CENTRAL_LAWN_POS[0], z: CENTRAL_LAWN_POS[2], radius: 4.8 },
];

/** Blueprint-faithful tree rows lining the boulevards, cricket ground, central lawn, and perimeters */
export interface TreePlacement {
  x: number;
  z: number;
  scale: number;
  kind: 'neem' | 'ashoka' | 'palm';
}

function buildBlueprintTrees(): TreePlacement[] {
  const list: TreePlacement[] = [];

  const pushGrid = (
    u: number,
    v: number,
    scale: number,
    kind: 'neem' | 'ashoka' | 'palm',
  ) => {
    const [x, , z] = gridToWorld(u, v);
    list.push({ x, z, scale, kind });
  };

  // 1. Avenue trees lining Spine Boulevard between Roundabout 1 and Central Roundabout
  for (let u = -50; u <= -12; u += 6.5) {
    pushGrid(u, -5.8, 0.88 + ((Math.abs(u) % 5) * 0.04), 'ashoka');
    pushGrid(u, 6.2, 0.92 + ((Math.abs(u) % 4) * 0.05), 'ashoka');
  }

  // 2. Royal Palms around Roundabout 1 & Main Entrance Drive
  pushGrid(-62, -10.5, 1.05, 'palm');
  pushGrid(-54, -8, 1.02, 'palm');
  pushGrid(-70, -5, 1.04, 'palm');
  list.push({ x: -45, z: -64, scale: 1.06, kind: 'palm' });
  list.push({ x: -57, z: -56, scale: 1.02, kind: 'palm' });
  list.push({ x: -45, z: -50, scale: 1.04, kind: 'palm' });

  // 3. Lush North Perimeter Hedge/Grove around Central Lawn / Gazebo
  for (let u = -50; u <= -8; u += 7) {
    pushGrid(u, -34, 1.12, 'neem');
  }
  pushGrid(-52, -22, 1.05, 'neem');
  pushGrid(-8, -22, 1.02, 'neem');
  pushGrid(-22, -16, 0.95, 'palm');
  pushGrid(-38, -26, 0.96, 'palm');

  // 4. Perimeter trees framing the Cricket Pitch & Sports Ground
  for (let v = 12; v <= 56; v += 8) {
    pushGrid(-59.5, v, 0.95, 'neem');
  }
  for (let u = -54; u <= -24; u += 8) {
    pushGrid(u, 61.5, 1.05, 'neem');
  }

  // 5. Dense trees surrounding Architecture, Pharmacy & Management, and Square Courtyard Block
  for (let u = 8; u <= 94; u += 8.5) {
    pushGrid(u, -39, 1.15, 'neem');
  }
  pushGrid(37, -14, 0.95, 'ashoka');
  pushGrid(67, -14, 0.98, 'ashoka');
  pushGrid(100, -18, 1.18, 'neem');
  pushGrid(100, -4, 1.14, 'neem');

  // 6. Exhibition / Event Ground tree-ringed border (Southeast)
  for (let v = 10; v <= 46; v += 8.5) {
    pushGrid(60, v, 1.04, 'neem');
    pushGrid(98, v, 1.18, 'neem');
  }
  for (let u = 66; u <= 94; u += 8) {
    pushGrid(u, 52, 1.15, 'neem');
  }
  pushGrid(72, 18, 0.95, 'palm');
  pushGrid(88, 36, 1.02, 'neem');

  // 7. Hostel Block West & South tree belt
  for (let v = 22; v <= 86; v += 9) {
    pushGrid(-92, v, 1.12, 'neem');
  }
  for (let u = -84; u <= -42; u += 9) {
    pushGrid(u, 90, 1.15, 'neem');
  }
  pushGrid(-70, 58, 0.92, 'palm');

  // 8. West Open Park / Orchard (top-left of blueprint)
  const westPark: Array<[number, number, number]> = [
    [-128, -58, 1.25],
    [-112, -62, 1.18],
    [-94, -64, 1.22],
    [-78, -68, 1.16],
    [-132, -38, 1.3],
    [-124, -18, 1.22],
    [-112, -2, 1.15],
    [-98, -32, 1.28],
    [-80, -44, 1.12],
    [-70, -28, 1.06],
    [-108, -42, 1.05],
  ];
  westPark.forEach(([x, z, s]) => list.push({ x, z, scale: s, kind: 'neem' }));

  // 9. North N.H. 24 Highway Border & Workshop Grove
  const northBelt: Array<[number, number, number]> = [
    [-135, -72, 1.2],
    [-108, -77, 1.18],
    [-82, -82, 1.15],
    [-36, -90, 1.05],
    [4, -84, 1.12],
    [28, -82, 1.15],
    [32, -62, 1.1],
    [46, -54, 1.18],
    [66, -42, 1.22],
  ];
  northBelt.forEach(([x, z, s]) => list.push({ x, z, scale: s, kind: 'neem' }));

  return list;
}

export const TREE_PLACEMENTS: TreePlacement[] = buildBlueprintTrees();

/** Streetlight placements along both roundabouts, entrance road, and angled avenues */
export interface StreetlightPlacement {
  x: number;
  z: number;
  rotationY: number;
}

function buildBlueprintStreetlights(): StreetlightPlacement[] {
  const lights: StreetlightPlacement[] = [];

  // Entrance Road (Main Gate -> Roundabout 1)
  [-74, -58, -42].forEach((z) => {
    lights.push({ x: -55.2, z, rotationY: Math.PI / 2 });
    lights.push({ x: -45.2, z, rotationY: -Math.PI / 2 });
  });

  // Main Diagonal Spine Road (Roundabout 1 -> Central Roundabout -> Southeast)
  for (let u = -48; u <= 86; u += 16) {
    if (Math.abs(u) < 11) continue;
    const [x1, , z1] = gridToWorld(u, -4.5);
    lights.push({ x: x1, z: z1, rotationY: GRID_ROT_Y });
    const [x2, , z2] = gridToWorld(u, 4.5);
    lights.push({ x: x2, z: z2, rotationY: GRID_ROT_Y + Math.PI });
  }

  // Southwest Hostel/Sports Avenue (u = -64)
  for (let v = 14; v <= 74; v += 18) {
    const [x, , z] = gridToWorld(-60.2, v);
    lights.push({ x, z, rotationY: GRID_ROT_Y - Math.PI / 2 });
  }

  // Central Avenue south of Central Roundabout (u = 0)
  for (let v = 14; v <= 56; v += 18) {
    const [x, , z] = gridToWorld(-4.5, v);
    lights.push({ x, z, rotationY: GRID_ROT_Y + Math.PI / 2 });
  }

  return lights;
}

export const STREETLIGHT_PLACEMENTS: StreetlightPlacement[] =
  buildBlueprintStreetlights();
