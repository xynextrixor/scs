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
 * Exact Diagonal Campus Alignment matching the SEG Ghaziabad satellite photo & blueprint:
 * - Y = up, 1 unit = 2 meters
 * - N.H. 24 Highway runs diagonally from (-120, -45) to (20, -105)
 *   => Three.js Y-rotation = -atan2(-60, 140) ≈ +23.2° (+0.4049 rad)
 * - Diagonal campus buildings & sports ground tilted -28° (-0.4887 rad) in Three.js Y
 *   so local +X aligns ESE and local +Z aligns SSW parallel to the campus road loops.
 */
export const HIGHWAY_START: [number, number] = [-120, -45];
export const HIGHWAY_END: [number, number] = [20, -105];
export const HIGHWAY_ROT_Y = -Math.atan2(
  HIGHWAY_END[1] - HIGHWAY_START[1],
  HIGHWAY_END[0] - HIGHWAY_START[0],
);

export const CAMPUS_ROT_Y = (-28 * Math.PI) / 180;
/** Backwards-compatible alias used by building/campus components */
export const GRID_ROT_Y = CAMPUS_ROT_Y;

/** Transform a point in a rotated Three.js group's local space to world coordinates */
export function localToWorld(
  origin: [number, number, number],
  rotY: number,
  lx: number,
  ly: number,
  lz: number,
): [number, number, number] {
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  return [
    origin[0] + lx * cos + lz * sin,
    origin[1] + ly,
    origin[2] - lx * sin + lz * cos,
  ];
}

export const CAMPUS_META = {
  title: 'Sanskar Campus 3D',
  institution: 'Sanskar Educational Group (SEG)',
  city: 'N.H. 24, Ghaziabad, Uttar Pradesh, India',
  latitude: 28.6930221,
  longitude: 77.5755069,
  layoutStatus: 'SEG Diagonal Masterplan',
} as const;

export const CAMERA_PRESETS: Record<'overview' | 'topdown' | 'entrance', CameraTarget> = {
  overview: {
    position: [112, 102, 136],
    target: [2, 2, 4],
  },
  // North-Up aerial plan matching the satellite photo & sketch blueprint
  topdown: {
    position: [2, 255, 6],
    target: [2, 0, 2],
  },
  entrance: {
    position: [-72, 24, -110],
    target: [-43, 4, -58],
  },
};

// Exact world landmark coordinates (Y = up, 1 unit = 2 meters)
const MAIN_GATE_POS: [number, number, number] = [-45, 0, -72];
const MAIN_PARKING_POS: [number, number, number] = [-28, 0, -76];
const WORKSHOP_POS: [number, number, number] = [-10, 0, -78];

const ROUNDABOUT_1_POS: [number, number, number] = [-42, 0, -45];
const CENTRAL_ROUNDABOUT_POS: [number, number, number] = [5, 0, 8];
const CENTRAL_LAWN_POS: [number, number, number] = [0, 0, -32];

const SPORTS_GROUND_POS: [number, number, number] = [-32, 0, 8];
const AMPHITHEATER_POS: [number, number, number] = [-14, 0, 28];

const HOSTEL_COURTYARD_POS: [number, number, number] = [-58, 0, 52];
const HOSTEL_WEST_POS: [number, number, number] = [-75, 0, 28];

// Connected Admin & Engineering complex centered at (14, 42) rotated -28°
const ADMIN_ENG_CENTER: [number, number, number] = [14, 0, 42];
const ADMIN_LIB_POS = localToWorld(ADMIN_ENG_CENTER, CAMPUS_ROT_Y, 0, 0, -15);
const ENGINEERING_POS = localToWorld(ADMIN_ENG_CENTER, CAMPUS_ROT_Y, 0, 0, 15);

// East academic blocks & exhibition ground
const ARCHITECTURE_POS: [number, number, number] = [32, 0, -32];
const PHARMACY_MGMT_POS: [number, number, number] = [52, 0, -4];
const PHARMACY_COURT_POS: [number, number, number] = [78, 0, 16];
const EXHIBITION_POS: [number, number, number] = [58, 0, 38];

export const LANDMARK_POSITIONS = {
  mainGate: MAIN_GATE_POS,
  northParking: MAIN_PARKING_POS,
  workshop: WORKSHOP_POS,
  roundabout1: ROUNDABOUT_1_POS,
  centralRoundabout: CENTRAL_ROUNDABOUT_POS,
  centralLawn: CENTRAL_LAWN_POS,
  sportsGround: SPORTS_GROUND_POS,
  amphitheater: AMPHITHEATER_POS,
  hostelCourtyard: HOSTEL_COURTYARD_POS,
  hostelWest: HOSTEL_WEST_POS,
  adminEngCenter: ADMIN_ENG_CENTER,
  adminLibrary: ADMIN_LIB_POS,
  engineering: ENGINEERING_POS,
  architecture: ARCHITECTURE_POS,
  pharmacyMgmt: PHARMACY_MGMT_POS,
  pharmacyCourtyard: PHARMACY_COURT_POS,
  exhibition: EXHIBITION_POS,
};

/** Exact road keypoints matching the diagonal campus road network */
export const ROAD_NODES = {
  mainGate: [-45, -72] as [number, number],
  roundabout1: [-42, -45] as [number, number],
  westRoadEnd: [-72, 42] as [number, number],
  centralRoundabout: [5, 8] as [number, number],
  neApex: [-4, -44] as [number, number],
  neTurn: [22, -25] as [number, number],
  eastJunction: [55, 22] as [number, number],
  southWestCorner: [-18, 68] as [number, number],
  southEastCorner: [28, 79] as [number, number],
  engEastTop: [45, 19.2] as [number, number],
};

export const CAMPUS_ZONES: CampusZoneInfo[] = [
  {
    id: 'main-gate',
    code: 'Main Gate',
    name: 'Main Gate & Security (N.H. 24)',
    shortLabel: 'Main Gate / Security',
    category: 'Gateway',
    summary:
      'Primary diagonal N.H. 24 highway entrance with security cabin, boom barriers, and approach road into Roundabout 1.',
    position: MAIN_GATE_POS,
    rotationY: HIGHWAY_ROT_Y,
    labelPosition: [-45, 13.5, -72],
    camera: {
      position: [-68, 22, -104],
      target: [-44, 4, -64],
    },
  },
  {
    id: 'admin-library',
    code: 'Admin & Library',
    name: 'Administration & Central Library',
    shortLabel: 'Administration & Library',
    category: 'Academic Block',
    floors: 'G + 3 Floors',
    summary:
      'North wing of the connected Admin-Engineering complex overlooking the Central Roundabout and inner courtyard quad.',
    position: ADMIN_LIB_POS,
    rotationY: CAMPUS_ROT_Y,
    // Placed explicitly on the north wing (6, 26) so it never overlaps College of Engineering
    labelPosition: [6, 21.5, 26],
    camera: {
      position: [-16, 30, 6],
      target: [16, 6, 28],
    },
  },
  {
    id: 'engineering',
    code: 'Engineering',
    name: 'Sanskar College of Engineering & Technology',
    shortLabel: 'College of Engineering',
    category: 'Academic Block',
    floors: 'G + 3 Floors',
    summary:
      'South wing of the connected multi-wing courtyard engineering complex with computer labs, lecture halls, and shaded arcades.',
    position: ENGINEERING_POS,
    rotationY: CAMPUS_ROT_Y,
    // Placed explicitly on the south wing (20, 54) so it never overlaps Administration & Library
    labelPosition: [20, 18.5, 54],
    camera: {
      position: [-14, 34, 86],
      target: [12, 6, 52],
    },
  },
  {
    id: 'architecture',
    code: 'Architecture',
    name: 'Sanskar College of Architecture & Planning',
    shortLabel: 'Architecture & Planning',
    category: 'Academic Block',
    floors: 'G + 2 Floors',
    summary:
      'Design drafting studio block with terracotta jaali facades, critique gallery, and rooftop exhibition pergola.',
    position: ARCHITECTURE_POS,
    rotationY: CAMPUS_ROT_Y,
    // Attached to studio roof center & staggered in height to prevent collision with Pharmacy labels
    labelPosition: [32, 20.5, -32],
    camera: {
      position: [6, 28, -6],
      target: [32, 5, -32],
    },
  },
  {
    id: 'pharmacy-mgmt',
    code: 'Pharmacy & Mgmt',
    name: 'Pharmacy & Management Block',
    shortLabel: 'Pharmacy & Management',
    category: 'Academic Block',
    floors: 'G + 2 Floors',
    summary:
      'Standalone mid-east academic block housing pharmaceutical chemistry laboratories and executive management suites.',
    position: PHARMACY_MGMT_POS,
    rotationY: CAMPUS_ROT_Y,
    // Centered on (52, -4) roof at staggered height (16.5) well clear of Architecture & Pharmacy Courtyard
    labelPosition: [52, 16.5, -4],
    camera: {
      position: [26, 28, 22],
      target: [52, 5, -4],
    },
  },
  {
    id: 'pharmacy-courtyard',
    code: 'East Courtyard',
    name: 'Pharmacy Courtyard Wing',
    shortLabel: 'Pharmacy Courtyard Wing',
    category: 'Academic Block',
    floors: 'G + 2 Hollow Square',
    summary:
      'Square hollow-courtyard southeast academic block with landscaped open-sky atrium and north-side parking apron.',
    position: PHARMACY_COURT_POS,
    rotationY: CAMPUS_ROT_Y,
    // Centered on (78, 16) roof at staggered height (20.5)
    labelPosition: [78, 20.5, 16],
    camera: {
      position: [52, 34, 46],
      target: [78, 5, 16],
    },
  },
  {
    id: 'hostel',
    code: 'Hostel Block',
    name: 'Hostel Block · Student Living',
    shortLabel: 'Hostel Block',
    category: 'Student Living',
    floors: 'G + 3 Residential Wings',
    summary:
      'Enclosed courtyard hostel and long stepped west wing along the southwest edge of the Sports Ground.',
    position: HOSTEL_COURTYARD_POS,
    rotationY: CAMPUS_ROT_Y,
    labelPosition: [-58, 19.5, 52],
    camera: {
      position: [-26, 36, 82],
      target: [-62, 5, 44],
    },
  },
  {
    id: 'workshop',
    code: 'Workshop',
    name: 'Workshop & Technical Labs',
    shortLabel: 'Workshop & Labs',
    category: 'Academic Block',
    floors: 'High-Bay Workshop',
    summary:
      'North-campus mechanical fabrication workshop, CNC bay, and testing labs east of Main Parking.',
    position: WORKSHOP_POS,
    rotationY: HIGHWAY_ROT_Y,
    labelPosition: [-10, 14.5, -78],
    camera: {
      position: [-26, 22, -46],
      target: [-10, 4, -78],
    },
  },
  {
    id: 'gazebo',
    code: 'Central Lawn',
    name: 'Central Lawn, Gazebo & Campus Café',
    shortLabel: 'Central Lawn / Gazebo',
    category: 'Campus Facility',
    summary:
      'Tree-lined central lawn framed by the diagonal boulevard and northeast branch road with an octagonal gazebo café.',
    position: CENTRAL_LAWN_POS,
    rotationY: CAMPUS_ROT_Y,
    labelPosition: [0, 12.5, -32],
    camera: {
      position: [-24, 22, -6],
      target: [0, 3, -32],
    },
  },
  {
    id: 'sports-ground',
    code: 'Sports Ground',
    name: 'Sports Ground & Cricket Pitch',
    shortLabel: 'Sports Ground / Cricket',
    category: 'Campus Facility',
    summary:
      'Diagonal athletic cricket ground with 22-yard clay pitch, chalk boundary oval, and curved stepped southeast amphitheater.',
    position: SPORTS_GROUND_POS,
    rotationY: CAMPUS_ROT_Y,
    labelPosition: [-32, 11.5, 8],
    camera: {
      position: [6, 44, 48],
      target: [-32, 1, 8],
    },
  },
  {
    id: 'exhibition-ground',
    code: 'Event Ground',
    name: 'Exhibition & Event Ground',
    shortLabel: 'Exhibition / Event Ground',
    category: 'Campus Facility',
    summary:
      'Open green cultural festival and exhibition lawn south of the Pharmacy blocks with stage pavilion and event canopies.',
    position: EXHIBITION_POS,
    rotationY: CAMPUS_ROT_Y,
    labelPosition: [58, 10.5, 38],
    camera: {
      position: [84, 30, 68],
      target: [58, 2, 38],
    },
  },
  {
    id: 'parking',
    code: 'Parking',
    name: 'Main Campus Parking',
    shortLabel: 'Main Parking',
    category: 'Campus Facility',
    summary:
      'Primary visitor and bus parking lot east of Main Gate along N.H. 24, plus north parking beside Pharmacy Courtyard.',
    position: MAIN_PARKING_POS,
    rotationY: HIGHWAY_ROT_Y,
    labelPosition: [-28, 9.5, -76],
    camera: {
      position: [-46, 22, -46],
      target: [-28, 2, -76],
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

/** Default character spawn on the Central Diagonal Boulevard overlooking Lawn, Cricket Ground & Central Roundabout */
export const CHARACTER_DEFAULT_SPAWN: [number, number, number] = [-16, 0, -16];

/** All 9 enterable blueprint buildings with exterior doorways aligned flush to their diagonal facades */
export const ENTRANCE_PORTALS: EntrancePortalSpec[] = [
  {
    id: 'admin-library',
    label: 'Administration & Library',
    interiorTitle: 'Administration & Central Library',
    interiorSubtitle: 'Reception Lobby · Admissions · Reading Stacks',
    doorPosition: localToWorld(ADMIN_LIB_POS, CAMPUS_ROT_Y, 0, 0.8, -8.3),
    doorRotationY: CAMPUS_ROT_Y + Math.PI,
    triggerPosition: localToWorld(ADMIN_LIB_POS, CAMPUS_ROT_Y, 0, 0, -11.5),
    exitSpawn: localToWorld(ADMIN_LIB_POS, CAMPUS_ROT_Y, 0, 0, -13.2),
    exitYaw: CAMPUS_ROT_Y + Math.PI,
    roomWidth: 26,
    roomDepth: 18,
    roomHeight: 7.0,
  },
  {
    id: 'engineering',
    label: 'College of Engineering',
    interiorTitle: 'Sanskar College of Engineering & Technology',
    interiorSubtitle: 'Smart Lecture Hall & Computer Systems Lab',
    doorPosition: localToWorld(ENGINEERING_POS, CAMPUS_ROT_Y, 0, 0.8, 8.3),
    doorRotationY: CAMPUS_ROT_Y,
    triggerPosition: localToWorld(ENGINEERING_POS, CAMPUS_ROT_Y, 0, 0, 11.4),
    exitSpawn: localToWorld(ENGINEERING_POS, CAMPUS_ROT_Y, 0, 0, 13.0),
    exitYaw: CAMPUS_ROT_Y,
    roomWidth: 24,
    roomDepth: 18,
    roomHeight: 5.2,
  },
  {
    id: 'architecture',
    label: 'Architecture & Planning',
    interiorTitle: 'Sanskar College of Architecture & Planning',
    interiorSubtitle: 'Drafting Studio · Scale-Model Table · Critique Boards',
    doorPosition: localToWorld(ARCHITECTURE_POS, CAMPUS_ROT_Y, 0, 0.75, 7.3),
    doorRotationY: CAMPUS_ROT_Y,
    triggerPosition: localToWorld(ARCHITECTURE_POS, CAMPUS_ROT_Y, 0, 0, 10.6),
    exitSpawn: localToWorld(ARCHITECTURE_POS, CAMPUS_ROT_Y, 0, 0, 12.2),
    exitYaw: CAMPUS_ROT_Y,
    roomWidth: 24,
    roomDepth: 18,
    roomHeight: 5.4,
  },
  {
    id: 'pharmacy-mgmt',
    label: 'Pharmacy & Management',
    interiorTitle: 'Pharmacy & Management Block',
    interiorSubtitle: 'Pharmaceutical Chemistry Lab & Executive Seminar Hall',
    doorPosition: localToWorld(PHARMACY_MGMT_POS, CAMPUS_ROT_Y, -12.3, 0.75, 0),
    doorRotationY: CAMPUS_ROT_Y - Math.PI / 2,
    triggerPosition: localToWorld(PHARMACY_MGMT_POS, CAMPUS_ROT_Y, -15.6, 0, 0),
    exitSpawn: localToWorld(PHARMACY_MGMT_POS, CAMPUS_ROT_Y, -17.4, 0, 0),
    exitYaw: CAMPUS_ROT_Y - Math.PI / 2,
    roomWidth: 24,
    roomDepth: 16,
    roomHeight: 5.0,
  },
  {
    id: 'pharmacy-courtyard',
    label: 'Pharmacy Courtyard Wing',
    interiorTitle: 'Pharmacy Research & Courtyard Wing',
    interiorSubtitle: 'Atrium Research Hall & Case-Study Conference Suite',
    doorPosition: localToWorld(PHARMACY_COURT_POS, CAMPUS_ROT_Y, 0, 0.75, 15.3),
    doorRotationY: CAMPUS_ROT_Y,
    triggerPosition: localToWorld(PHARMACY_COURT_POS, CAMPUS_ROT_Y, 0, 0, 18.6),
    exitSpawn: localToWorld(PHARMACY_COURT_POS, CAMPUS_ROT_Y, 0, 0, 20.4),
    exitYaw: CAMPUS_ROT_Y,
    roomWidth: 22,
    roomDepth: 18,
    roomHeight: 5.2,
  },
  {
    id: 'hostel',
    label: 'Hostel Block',
    interiorTitle: 'Hostel Block · Student Living',
    interiorSubtitle: 'Residence Common Lounge · Study Rooms · Student Quarters',
    doorPosition: localToWorld(HOSTEL_COURTYARD_POS, CAMPUS_ROT_Y, 0, 0.75, -10.3),
    doorRotationY: CAMPUS_ROT_Y + Math.PI,
    triggerPosition: localToWorld(HOSTEL_COURTYARD_POS, CAMPUS_ROT_Y, 0, 0, -13.5),
    exitSpawn: localToWorld(HOSTEL_COURTYARD_POS, CAMPUS_ROT_Y, 0, 0, -15.2),
    exitYaw: CAMPUS_ROT_Y + Math.PI,
    roomWidth: 22,
    roomDepth: 16,
    roomHeight: 4.6,
  },
  {
    id: 'workshop',
    label: 'Workshop & Labs',
    interiorTitle: 'Workshop & Technical Labs',
    interiorSubtitle: 'Mechanical Fabrication Bay · CNC & Lathe Workbenches',
    doorPosition: localToWorld(WORKSHOP_POS, HIGHWAY_ROT_Y, 0, 0.45, 5.4),
    doorRotationY: HIGHWAY_ROT_Y,
    triggerPosition: localToWorld(WORKSHOP_POS, HIGHWAY_ROT_Y, 0, 0, 8.6),
    exitSpawn: localToWorld(WORKSHOP_POS, HIGHWAY_ROT_Y, 0, 0, 10.4),
    exitYaw: HIGHWAY_ROT_Y,
    roomWidth: 22,
    roomDepth: 16,
    roomHeight: 5.8,
  },
  {
    id: 'gazebo',
    label: 'Central Lawn Gazebo Café',
    interiorTitle: 'Central Lawn Gazebo & Student Café',
    interiorSubtitle: 'Campus Refreshment Counter · Coffee Bar · Garden Seating',
    doorPosition: localToWorld(CENTRAL_LAWN_POS, CAMPUS_ROT_Y, 0, 0.45, 5.5),
    doorRotationY: CAMPUS_ROT_Y,
    triggerPosition: localToWorld(CENTRAL_LAWN_POS, CAMPUS_ROT_Y, 0, 0, 8.8),
    exitSpawn: localToWorld(CENTRAL_LAWN_POS, CAMPUS_ROT_Y, 0, 0, 10.6),
    exitYaw: CAMPUS_ROT_Y,
    roomWidth: 20,
    roomDepth: 14,
    roomHeight: 4.6,
  },
  {
    id: 'main-gate',
    label: 'Main Gate Security Cabin',
    interiorTitle: 'Main Gate — Security Control Cabin (N.H. 24)',
    interiorSubtitle: 'Gate 1 Visitor Register · CCTV Console · Boom Barrier Controls',
    doorPosition: localToWorld(MAIN_GATE_POS, HIGHWAY_ROT_Y, -5.0, 0.44, 6.2),
    doorRotationY: HIGHWAY_ROT_Y + Math.PI / 2,
    triggerPosition: localToWorld(MAIN_GATE_POS, HIGHWAY_ROT_Y, -2.5, 0, 6.2),
    exitSpawn: localToWorld(MAIN_GATE_POS, HIGHWAY_ROT_Y, -0.5, 0, 6.2),
    exitYaw: HIGHWAY_ROT_Y + Math.PI / 2,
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

/** Oriented Bounding Box colliders matching every rotated diagonal campus building */
const ADMIN_ENG_WEST_CONN = localToWorld(ADMIN_ENG_CENTER, CAMPUS_ROT_Y, -15, 0, 0);
const ADMIN_ENG_EAST_CONN = localToWorld(ADMIN_ENG_CENTER, CAMPUS_ROT_Y, 15, 0, 0);
const SECURITY_CABIN_WORLD = localToWorld(MAIN_GATE_POS, HIGHWAY_ROT_Y, -7.8, 0, 6.2);

export const EXTERIOR_OBB_COLLIDERS: OrientedColliderBox[] = [
  // Administration & Library North Wing (36 x 16)
  { cx: ADMIN_LIB_POS[0], cz: ADMIN_LIB_POS[2], halfW: 18.2, halfD: 8.2, rotY: CAMPUS_ROT_Y },
  // College of Engineering South Wing (36 x 16)
  { cx: ENGINEERING_POS[0], cz: ENGINEERING_POS[2], halfW: 18.2, halfD: 8.2, rotY: CAMPUS_ROT_Y },
  // West & East Courtyard Arcade Connectors
  { cx: ADMIN_ENG_WEST_CONN[0], cz: ADMIN_ENG_WEST_CONN[2], halfW: 3.2, halfD: 7.4, rotY: CAMPUS_ROT_Y },
  { cx: ADMIN_ENG_EAST_CONN[0], cz: ADMIN_ENG_EAST_CONN[2], halfW: 3.2, halfD: 7.4, rotY: CAMPUS_ROT_Y },
  // Architecture & Planning Studio Block (18 x 14)
  { cx: ARCHITECTURE_POS[0], cz: ARCHITECTURE_POS[2], halfW: 9.4, halfD: 7.4, rotY: CAMPUS_ROT_Y },
  // Pharmacy & Management Block (24 x 32)
  { cx: PHARMACY_MGMT_POS[0], cz: PHARMACY_MGMT_POS[2], halfW: 12.2, halfD: 16.2, rotY: CAMPUS_ROT_Y },
  // Pharmacy Courtyard Wing (30 x 30)
  { cx: PHARMACY_COURT_POS[0], cz: PHARMACY_COURT_POS[2], halfW: 15.2, halfD: 15.2, rotY: CAMPUS_ROT_Y },
  // Hostel Courtyard Block (24 x 20)
  { cx: HOSTEL_COURTYARD_POS[0], cz: HOSTEL_COURTYARD_POS[2], halfW: 12.2, halfD: 10.2, rotY: CAMPUS_ROT_Y },
  // Hostel West Linear Wing (8.5 x 34)
  { cx: HOSTEL_WEST_POS[0], cz: HOSTEL_WEST_POS[2], halfW: 4.6, halfD: 17.2, rotY: CAMPUS_ROT_Y },
  // Workshop & Technical Labs (15 x 10.5)
  { cx: WORKSHOP_POS[0], cz: WORKSHOP_POS[2], halfW: 7.8, halfD: 5.6, rotY: HIGHWAY_ROT_Y },
  // Main Gate Security Cabin
  { cx: SECURITY_CABIN_WORLD[0], cz: SECURITY_CABIN_WORLD[2], halfW: 2.5, halfD: 2.4, rotY: HIGHWAY_ROT_Y },
];

export const EXTERIOR_CIRCLE_COLLIDERS: ColliderCircle[] = [
  // Roundabout 1 Island
  { x: ROUNDABOUT_1_POS[0], z: ROUNDABOUT_1_POS[2], radius: 4.3 },
  // Central Roundabout Island
  { x: CENTRAL_ROUNDABOUT_POS[0], z: CENTRAL_ROUNDABOUT_POS[2], radius: 4.5 },
  // Central Lawn Gazebo Pavilion
  { x: CENTRAL_LAWN_POS[0], z: CENTRAL_LAWN_POS[2], radius: 4.6 },
];

export interface TreePlacement {
  x: number;
  z: number;
  scale: number;
  kind: 'neem' | 'ashoka' | 'palm';
}

function buildBlueprintTrees(): TreePlacement[] {
  const list: TreePlacement[] = [];

  const lerpLine = (
    a: [number, number],
    b: [number, number],
    count: number,
    offsetNormal: number,
    kind: TreePlacement['kind'],
    baseScale = 1.0,
  ) => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;
    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1);
      list.push({
        x: a[0] + dx * t + nx * offsetNormal,
        z: a[1] + dz * t + nz * offsetNormal,
        scale: baseScale + ((i % 4) - 1.5) * 0.05,
        kind,
      });
    }
  };

  // 1. Avenue Ashoka trees lining Central Diagonal Boulevard (-42,-45) -> (5,8)
  lerpLine(ROAD_NODES.roundabout1, ROAD_NODES.centralRoundabout, 7, 6.2, 'ashoka', 0.92);
  lerpLine(ROAD_NODES.roundabout1, ROAD_NODES.centralRoundabout, 7, -6.2, 'ashoka', 0.92);

  // 2. Royal Palms around Main Gate approach, Roundabout 1, and Central Roundabout
  const palms: Array<[number, number, number]> = [
    [-51, -60, 1.05],
    [-38, -59, 1.02],
    [-51, -51, 1.04],
    [-33, -49, 1.0],
    [-49, -35, 1.02],
    [-10, -24, 0.96],
    [10, -24, 0.96],
    [14, -4, 1.02],
    [-6, 15, 0.98],
    [54, 48, 0.98],
    [67, 29, 0.96],
    [-48, 42, 0.95],
  ];
  palms.forEach(([x, z, s]) => list.push({ x, z, scale: s, kind: 'palm' }));

  // 3. West Road trees separating Sports Ground & Hostel West Wing
  lerpLine(ROAD_NODES.roundabout1, ROAD_NODES.westRoadEnd, 6, -5.6, 'neem', 0.96);

  // 4. Northeast Branch Road green tree canopy past Central Lawn & Architecture
  lerpLine(ROAD_NODES.roundabout1, ROAD_NODES.neApex, 4, -6.2, 'neem', 1.12);
  lerpLine(ROAD_NODES.neApex, ROAD_NODES.neTurn, 3, -6.2, 'neem', 1.12);

  // 5. Lush trees framing Architecture, Pharmacy & Management, and Pharmacy Courtyard
  const eastGrove: Array<[number, number, number]> = [
    [16, -46, 1.14],
    [28, -48, 1.18],
    [42, -44, 1.15],
    [52, -34, 1.12],
    [62, -24, 1.16],
    [74, -18, 1.15],
    [94, -4, 1.18],
    [102, 8, 1.2],
    [100, 24, 1.18],
    [92, 36, 1.14],
    [80, 48, 1.16],
    [68, 56, 1.14],
    [54, 60, 1.12],
    [42, 54, 1.06],
    [42, 38, 1.02],
  ];
  eastGrove.forEach(([x, z, s]) => list.push({ x, z, scale: s, kind: 'neem' }));

  // 6. South & Hostel perimeter shade belt
  const southBelt: Array<[number, number, number]> = [
    [-86, 14, 1.12],
    [-90, 28, 1.15],
    [-92, 42, 1.18],
    [-86, 58, 1.16],
    [-74, 68, 1.14],
    [-58, 70, 1.16],
    [-42, 66, 1.12],
    [-26, 78, 1.15],
    [-6, 82, 1.14],
    [14, 86, 1.15],
    [34, 86, 1.16],
  ];
  southBelt.forEach(([x, z, s]) => list.push({ x, z, scale: s, kind: 'neem' }));

  // 7. Northwest Open Orchard / Park & N.H. 24 Highway tree buffer
  const nwPark: Array<[number, number, number]> = [
    [-112, -32, 1.24],
    [-96, -38, 1.2],
    [-80, -44, 1.16],
    [-66, -50, 1.14],
    [-114, -12, 1.28],
    [-98, -16, 1.22],
    [-84, -22, 1.18],
    [-72, -26, 1.12],
    [-106, 6, 1.22],
    [-92, 2, 1.16],
    [-78, -6, 1.1],
    [-20, -64, 1.06],
    [4, -68, 1.12],
    [12, -84, 1.14],
    [2, -54, 1.08],
  ];
  nwPark.forEach(([x, z, s]) => list.push({ x, z, scale: s, kind: 'neem' }));

  return list;
}

export const TREE_PLACEMENTS: TreePlacement[] = buildBlueprintTrees();

export interface StreetlightPlacement {
  x: number;
  z: number;
  rotationY: number;
}

function buildBlueprintStreetlights(): StreetlightPlacement[] {
  const lights: StreetlightPlacement[] = [];

  const addRoadLights = (
    a: [number, number],
    b: [number, number],
    count: number,
    offset: number,
    bothSides = true,
  ) => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const len = Math.hypot(dx, dz) || 1;
    const nx = -dz / len;
    const nz = dx / len;
    const roadAngle = -Math.atan2(dz, dx);

    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1);
      const px = a[0] + dx * t;
      const pz = a[1] + dz * t;
      lights.push({
        x: px + nx * offset,
        z: pz + nz * offset,
        rotationY: roadAngle,
      });
      if (bothSides) {
        lights.push({
          x: px - nx * offset,
          z: pz - nz * offset,
          rotationY: roadAngle + Math.PI,
        });
      }
    }
  };

  // Entrance Drive (Main Gate -> Roundabout 1)
  addRoadLights(ROAD_NODES.mainGate, ROAD_NODES.roundabout1, 2, 5.2, true);
  // Central Diagonal Boulevard (Roundabout 1 -> Central Roundabout)
  addRoadLights(ROAD_NODES.roundabout1, ROAD_NODES.centralRoundabout, 4, 4.8, true);
  // West Road (Roundabout 1 -> (-72, 42))
  addRoadLights(ROAD_NODES.roundabout1, ROAD_NODES.westRoadEnd, 4, 4.4, false);
  // Northeast Branch Road
  addRoadLights(ROAD_NODES.neTurn, ROAD_NODES.eastJunction, 3, 4.0, false);
  // South Engineering Loop
  addRoadLights(ROAD_NODES.centralRoundabout, ROAD_NODES.southWestCorner, 3, 4.4, false);
  addRoadLights(ROAD_NODES.centralRoundabout, ROAD_NODES.eastJunction, 3, 4.4, false);

  return lights;
}

export const STREETLIGHT_PLACEMENTS: StreetlightPlacement[] =
  buildBlueprintStreetlights();
