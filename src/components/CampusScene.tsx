import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  BuildingId,
  CAMERA_PRESETS,
  CameraTarget,
  CharacterEmote,
  ENTRANCE_PORTAL_MAP,
  EXTERIOR_CIRCLE_COLLIDERS,
  EXTERIOR_OBB_COLLIDERS,
  EnterableBuildingId,
  GRID_ROT_Y,
  LANDMARK_POSITIONS,
  NavigationMode,
  ZONE_MAP,
} from '../data/campusLayout';
import { createSharedCampusMaterials } from '../utils/proceduralMaterials';
import { detectSoftwareWebGL } from '../utils/webglDetect';
import { AdminBlock } from './buildings/AdminBlock';
import { ArchitectureBlock } from './buildings/ArchitectureBlock';
import { EngineeringBlock } from './buildings/EngineeringBlock';
import { HostelBlocks } from './buildings/HostelBlocks';
import { PharmacyBlock } from './buildings/PharmacyBlock';
import { PharmacyCourtyardBlock } from './buildings/PharmacyCourtyardBlock';
import { WorkshopLabsBlock } from './buildings/WorkshopLabsBlock';
import { BoundaryWalls } from './campus/BoundaryWalls';
import { CampusTerrain } from './campus/CampusTerrain';
import { EntrancePortals } from './campus/EntrancePortals';
import { GardensAndTrees } from './campus/GardensAndTrees';
import { MainEntranceGate } from './campus/MainEntranceGate';
import { ParkingArea } from './campus/ParkingArea';
import { RoadsAndPathways } from './campus/RoadsAndPathways';
import { SportsPlayground } from './campus/SportsPlayground';
import { StreetlightsAndSigns } from './campus/StreetlightsAndSigns';
import { StudentCharacter } from './campus/StudentCharacter';
import {
  CampusLabelProjector,
  CampusLabelsOverlay,
} from './CampusLabels';
import {
  BuildingInteriorScene,
  getInteriorColliders,
} from './interiors/BuildingInteriorScene';
import { CameraController, SceneEnvironment } from './SceneSetup';

interface CampusSceneProps {
  navigationMode: NavigationMode;
  activeInteriorId: EnterableBuildingId | null;
  cameraGoal: CameraTarget;
  transitionNonce: number;
  characterSpawn: [number, number, number];
  characterYaw: number;
  spawnNonce: number;
  activeEmote: CharacterEmote;
  emoteNonce: number;
  crouching: boolean;
  jumpNonce: number;
  showLabels: boolean;
  selectedZoneId: BuildingId | null;
  nearbyPortalId: EnterableBuildingId | null;
  nearInteriorExit: boolean;
  onSelectZone: (id: BuildingId | null) => void;
  onEmoteClear: () => void;
  onToggleCrouch: () => void;
  onNearbyPortalChange: (id: EnterableBuildingId | null) => void;
  onNearInteriorExitChange: (near: boolean) => void;
  onEnterBuilding: (id: EnterableBuildingId) => void;
  onExitBuilding: () => void;
  onAutoActivateWalk: () => void;
}

const EXTERIOR_BOUNDS = {
  minX: -120,
  maxX: 112,
  minZ: -95,
  maxZ: 92,
};

function CampusContent({
  navigationMode,
  activeInteriorId,
  characterSpawn,
  characterYaw,
  spawnNonce,
  activeEmote,
  emoteNonce,
  crouching,
  jumpNonce,
  showLabels,
  selectedZoneId,
  nearbyPortalId,
  nearInteriorExit,
  isSoftwareGl,
  onSelectZone,
  onEmoteClear,
  onToggleCrouch,
  onNearbyPortalChange,
  onNearInteriorExitChange,
  onEnterBuilding,
  onExitBuilding,
  onAutoActivateWalk,
}: Omit<CampusSceneProps, 'cameraGoal' | 'transitionNonce'> & {
  isSoftwareGl: boolean;
}) {
  const materials = useMemo(() => createSharedCampusMaterials(), []);
  const characterPosRef = useRef(new THREE.Vector3(...characterSpawn));

  useEffect(() => {
    return () => {
      materials.dispose();
    };
  }, [materials]);

  // Inside any of the 9 enterable SEG campus buildings
  if (activeInteriorId) {
    const spec = ENTRANCE_PORTAL_MAP[activeInteriorId];
    const interiorBounds = {
      minX: -(spec.roomWidth / 2 - 0.9),
      maxX: spec.roomWidth / 2 - 0.9,
      minZ: -(spec.roomDepth / 2 - 0.9),
      maxZ: spec.roomDepth / 2 - 0.9,
    };
    const interiorColliders = getInteriorColliders(activeInteriorId);
    const interiorSpawn: [number, number, number] = [0, 0, spec.roomDepth / 2 - 2.3];

    return (
      <group>
        <BuildingInteriorScene
          buildingId={activeInteriorId}
          materials={materials}
          nearExit={nearInteriorExit}
          onExit={onExitBuilding}
        />
        <StudentCharacter
          active
          spawnPosition={interiorSpawn}
          spawnYaw={Math.PI}
          spawnNonce={spawnNonce}
          bounds={interiorBounds}
          boxColliders={interiorColliders}
          exitDoorZ={spec.roomDepth / 2 - 1.5}
          isSoftwareGl={isSoftwareGl}
          characterPosRef={characterPosRef}
          activeEmote={activeEmote}
          emoteNonce={emoteNonce}
          crouching={crouching}
          jumpNonce={jumpNonce}
          onEmoteClear={onEmoteClear}
          onToggleCrouch={onToggleCrouch}
          onNearInteriorExitChange={onNearInteriorExitChange}
        />
      </group>
    );
  }

  // Outdoor Full 3D Sanskar Educational Group (SEG) Blueprint Campus
  return (
    <group
      onPointerMissed={() => {
        onSelectZone(null);
      }}
    >
      {/* 1. Extended Terrain & Angled N.H. 24 Highway */}
      <CampusTerrain />

      {/* 2. Angled Perimeter Boundary Walls */}
      <BoundaryWalls materials={materials} />

      {/* 3. Main Gate & Security Cabin off N.H. 24 */}
      <MainEntranceGate
        position={ZONE_MAP['main-gate'].position}
        rotationY={ZONE_MAP['main-gate'].rotationY}
        materials={materials}
        onSelect={() => onSelectZone('main-gate')}
      />

      {/* 4. SEG Blueprint Academic, Residential & Technical Building Blocks */}
      <AdminBlock
        position={ZONE_MAP['admin-library'].position}
        rotationY={ZONE_MAP['admin-library'].rotationY}
        materials={materials}
        onSelect={() => onSelectZone('admin-library')}
      />
      <EngineeringBlock
        position={ZONE_MAP.engineering.position}
        rotationY={ZONE_MAP.engineering.rotationY}
        materials={materials}
        onSelect={() => onSelectZone('engineering')}
      />
      <ArchitectureBlock
        position={ZONE_MAP.architecture.position}
        rotationY={ZONE_MAP.architecture.rotationY}
        materials={materials}
        onSelect={() => onSelectZone('architecture')}
      />
      <PharmacyBlock
        position={ZONE_MAP['pharmacy-mgmt'].position}
        rotationY={ZONE_MAP['pharmacy-mgmt'].rotationY}
        materials={materials}
        onSelect={() => onSelectZone('pharmacy-mgmt')}
      />
      <PharmacyCourtyardBlock
        position={ZONE_MAP['pharmacy-courtyard'].position}
        rotationY={ZONE_MAP['pharmacy-courtyard'].rotationY}
        materials={materials}
        onSelect={() => onSelectZone('pharmacy-courtyard')}
      />
      <HostelBlocks
        courtyardPosition={LANDMARK_POSITIONS.hostelCourtyard}
        westWingPosition={LANDMARK_POSITIONS.hostelWest}
        rotationY={GRID_ROT_Y}
        materials={materials}
        onSelect={() => onSelectZone('hostel')}
      />
      <WorkshopLabsBlock
        position={ZONE_MAP.workshop.position}
        rotationY={ZONE_MAP.workshop.rotationY}
        materials={materials}
        onSelect={() => onSelectZone('workshop')}
      />

      {/* 5. Exact Blueprint Road Network, Twin Roundabouts & Walkways */}
      <RoadsAndPathways materials={materials} />

      {/* 6. North Main Parking, Utility Shed & Faculty/Academic Parking Bays */}
      <ParkingArea
        materials={materials}
        onSelect={() => onSelectZone('parking')}
      />

      {/* 7. Central Lawn Gazebo Café, Exhibition Event Ground & Instanced Trees */}
      <GardensAndTrees
        materials={materials}
        onSelectGazebo={() => onSelectZone('gazebo')}
        onSelectExhibition={() => onSelectZone('exhibition-ground')}
      />

      {/* 8. Cricket Ground & 5-Tier Curved Concrete Amphitheater Stand */}
      <SportsPlayground
        materials={materials}
        onSelect={() => onSelectZone('sports-ground')}
      />

      {/* 9. Instanced Streetlights & Wayfinding Totems */}
      <StreetlightsAndSigns materials={materials} />

      {/* 10. Interactive Double-Glass Entrance Doors & Ground Entry Portals (All 9 Buildings) */}
      <EntrancePortals
        materials={materials}
        nearbyPortalId={nearbyPortalId}
        onEnterBuilding={onEnterBuilding}
      />

      {/* 11. Heavy-Animated 16-Joint 3D Student Character with OBB Wall Sliding */}
      <StudentCharacter
        active={navigationMode === 'walk'}
        spawnPosition={characterSpawn}
        spawnYaw={characterYaw}
        spawnNonce={spawnNonce}
        bounds={EXTERIOR_BOUNDS}
        obbColliders={EXTERIOR_OBB_COLLIDERS}
        circleColliders={EXTERIOR_CIRCLE_COLLIDERS}
        checkPortals
        isSoftwareGl={isSoftwareGl}
        characterPosRef={characterPosRef}
        activeEmote={activeEmote}
        emoteNonce={emoteNonce}
        crouching={crouching}
        jumpNonce={jumpNonce}
        onEmoteClear={onEmoteClear}
        onToggleCrouch={onToggleCrouch}
        onNearbyPortalChange={onNearbyPortalChange}
        onAutoActivateWalk={onAutoActivateWalk}
      />
    </group>
  );
}

export function CampusScene(props: CampusSceneProps) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);
  const labelItemRefs = useRef<Record<string, HTMLDivElement | null>>({});

  if (contextLost) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#dce8f4] text-slate-900 p-6">
        <div className="max-w-md bg-white border border-slate-200 rounded-xl p-6 shadow-sm text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            WebGL Context Interrupted
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            The 3D graphics context was released by your browser. Reload to restore
            the interactive Sanskar Campus 3D view.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            Reload Scene
          </button>
        </div>
      </div>
    );
  }

  const isInterior = props.activeInteriorId !== null;
  const orbitEnabled = !isInterior && props.navigationMode === 'orbit';

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows={isSoftwareGl ? false : 'soft'}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{
          fov: 46,
          near: 0.3,
          far: 1400,
          position: CAMERA_PRESETS.overview.position,
        }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = !isSoftwareGl;
          gl.shadowMap.type = THREE.PCFSoftShadowMap;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
          gl.outputColorSpace = THREE.SRGBColorSpace;

          const dom = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const handleRestored = () => setContextLost(false);
          dom.addEventListener('webglcontextlost', handleLost, false);
          dom.addEventListener('webglcontextrestored', handleRestored, false);
        }}
      >
        <SceneEnvironment isSoftwareGl={isSoftwareGl} isInterior={isInterior} />
        <CameraController
          enabled={orbitEnabled}
          cameraGoal={props.cameraGoal}
          transitionNonce={props.transitionNonce}
          isSoftwareGl={isSoftwareGl}
        />
        <CampusContent {...props} isSoftwareGl={isSoftwareGl} />
        <CampusLabelProjector
          active={props.showLabels && !isInterior}
          itemRefs={labelItemRefs}
        />
      </Canvas>
      <CampusLabelsOverlay
        visible={props.showLabels && !isInterior}
        selectedZoneId={props.selectedZoneId}
        onSelectZone={(id) => props.onSelectZone(id)}
        itemRefs={labelItemRefs}
      />
    </div>
  );
}
