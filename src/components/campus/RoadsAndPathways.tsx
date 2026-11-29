import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  CAMPUS_ROT_Y,
  HIGHWAY_ROT_Y,
  LANDMARK_POSITIONS,
  localToWorld,
  ROAD_NODES,
} from '../../data/campusLayout';
import {
  createAsphaltTexture,
  createPaverTexture,
  SharedCampusMaterials,
} from '../../utils/proceduralMaterials';

interface RoadsAndPathwaysProps {
  materials: SharedCampusMaterials;
}

/**
 * Straight procedural-textured asphalt road segment between (x1, z1) -> (x2, z2)
 * with raised concrete edge curbs casting/receiving shadows and optional centerline dashes.
 */
function AsphaltSegment({
  x1,
  z1,
  x2,
  z2,
  width,
  y = 0.04,
  dashed = false,
  kerbs = true,
  asphaltMap,
  kerbMaterial,
}: {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  width: number;
  y?: number;
  dashed?: boolean;
  kerbs?: boolean;
  asphaltMap: THREE.CanvasTexture;
  kerbMaterial: SharedCampusMaterials['concreteLight'];
}) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  const midX = (x1 + x2) / 2;
  const midZ = (z1 + z2) / 2;
  const rotY = -Math.atan2(dz, dx);

  const dashCount = dashed ? Math.max(1, Math.floor((length - 8) / 8.5)) : 0;

  return (
    <group position={[midX, 0, midZ]} rotation={[0, rotY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <meshStandardMaterial
          map={asphaltMap}
          roughness={0.87}
          metalness={0.04}
          polygonOffset
          polygonOffsetFactor={-1}
        />
      </mesh>
      {kerbs &&
        [-width / 2 - 0.18, width / 2 + 0.18].map((kz) => (
          <mesh
            key={kz}
            position={[0, 0.1, kz]}
            material={kerbMaterial}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[length, 0.2, 0.36]} />
          </mesh>
        ))}
      {dashed &&
        Array.from({ length: dashCount }, (_, i) => {
          const xPos = -((dashCount - 1) * 8.5) / 2 + i * 8.5;
          return (
            <mesh
              key={i}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[xPos, y + 0.018, 0]}
            >
              <planeGeometry args={[4.0, 0.18]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.68} />
            </mesh>
          );
        })}
    </group>
  );
}

/**
 * Interlocking sandstone paver pedestrian walkway with raised concrete curbs
 * aligned directly in front of each diagonal building's entrance portal.
 */
function CurbedPathway({
  position,
  rotationY,
  width,
  depth,
  paverMap,
  curbMaterial,
}: {
  position: [number, number, number];
  rotationY: number;
  width: number;
  depth: number;
  paverMap: THREE.CanvasTexture;
  curbMaterial: SharedCampusMaterials['concreteLight'];
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.056, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={paverMap} roughness={0.84} metalness={0.03} />
      </mesh>
      {[-width / 2 - 0.14, width / 2 + 0.14].map((kx) => (
        <mesh
          key={kx}
          position={[kx, 0.09, 0]}
          material={curbMaterial}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.28, 0.18, depth + 0.15]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Exact Diagonal SEG Campus Road Network matching the satellite photo & sketch blueprint:
 * 1. Main Gate (-45,-72) -> Roundabout 1 (-42,-45) + East spur to Main Parking & Workshop
 * 2. West Road: Roundabout 1 (-42,-45) -> (-72, 42) along the west flank of Sports Ground
 * 3. Central Diagonal Boulevard: Roundabout 1 (-42,-45) -> Central Roundabout (5, 8)
 * 4. Northeast Branch Road: (-42,-45) -> top of Central Lawn/Gazebo (0,-32) -> (22,-25) -> (55, 22)
 *    plus scenic loop leg from (22,-25) back to Central Roundabout (5, 8)
 * 5. South Engineering Loop: (5,8) -> (-18,68) -> (28,79) -> (45,19.2) and (5,8) -> (55,22)
 */
export function RoadsAndPathways({ materials }: RoadsAndPathwaysProps) {
  const textures = useMemo(() => {
    return {
      asphaltSpine: createAsphaltTexture(14, 1),
      asphaltRoad: createAsphaltTexture(8, 1),
      asphaltRoundabout: createAsphaltTexture(3, 3),
      paver: createPaverTexture(5, 5),
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.asphaltSpine.dispose();
      textures.asphaltRoad.dispose();
      textures.asphaltRoundabout.dispose();
      textures.paver.dispose();
    };
  }, [textures]);

  const r1 = ROAD_NODES.roundabout1;
  const cr = ROAD_NODES.centralRoundabout;
  const roadY = 0.04;

  // Curbed paver entrance plazas positioned flush outside each enterable building doorway
  const walkways = useMemo(() => {
    return [
      // Admin & Library north arrival court
      {
        pos: localToWorld(LANDMARK_POSITIONS.adminLibrary, CAMPUS_ROT_Y, 0, 0, -11.5),
        rotY: CAMPUS_ROT_Y,
        w: 11,
        d: 7.2,
      },
      // College of Engineering south arrival court
      {
        pos: localToWorld(LANDMARK_POSITIONS.engineering, CAMPUS_ROT_Y, 0, 0, 11.4),
        rotY: CAMPUS_ROT_Y,
        w: 11,
        d: 7.0,
      },
      // Architecture & Planning south entry walkway
      {
        pos: localToWorld(LANDMARK_POSITIONS.architecture, CAMPUS_ROT_Y, 0, 0, 10.6),
        rotY: CAMPUS_ROT_Y,
        w: 8.4,
        d: 7.0,
      },
      // Pharmacy & Management west entry walkway toward Northeast Branch Road
      {
        pos: localToWorld(LANDMARK_POSITIONS.pharmacyMgmt, CAMPUS_ROT_Y, -15.4, 0, 0),
        rotY: CAMPUS_ROT_Y + Math.PI / 2,
        w: 9.0,
        d: 6.8,
      },
      // Pharmacy Courtyard Wing south entry court overlooking Exhibition Ground
      {
        pos: localToWorld(LANDMARK_POSITIONS.pharmacyCourtyard, CAMPUS_ROT_Y, 0, 0, 18.4),
        rotY: CAMPUS_ROT_Y,
        w: 9.5,
        d: 7.0,
      },
      // Hostel Courtyard north entrance walk
      {
        pos: localToWorld(LANDMARK_POSITIONS.hostelCourtyard, CAMPUS_ROT_Y, 0, 0, -13.4),
        rotY: CAMPUS_ROT_Y,
        w: 9.2,
        d: 6.8,
      },
      // Workshop & Labs south service walkway
      {
        pos: localToWorld(LANDMARK_POSITIONS.workshop, HIGHWAY_ROT_Y, 0, 0, 8.2),
        rotY: HIGHWAY_ROT_Y,
        w: 8.0,
        d: 6.2,
      },
      // Central Lawn Gazebo Café south garden walk
      {
        pos: localToWorld(LANDMARK_POSITIONS.centralLawn, CAMPUS_ROT_Y, 0, 0, 8.6),
        rotY: CAMPUS_ROT_Y,
        w: 4.4,
        d: 7.6,
      },
    ];
  }, []);

  return (
    <group name="campus-roads-and-pathways">
      {/* === 1. ENTRANCE ROAD: Main Gate (-45, -72) -> Roundabout 1 (-42, -45) === */}
      <AsphaltSegment
        x1={ROAD_NODES.mainGate[0]}
        z1={ROAD_NODES.mainGate[1] - 2}
        x2={r1[0]}
        z2={r1[1]}
        width={8.8}
        y={roadY + 0.004}
        dashed
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />

      {/* Entrance East Spur -> Main Parking (-28, -76) & Workshop (-10, -78) */}
      <AsphaltSegment
        x1={-43.8}
        z1={-63}
        x2={-26}
        z2={-67}
        width={5.8}
        y={roadY + 0.001}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />
      <AsphaltSegment
        x1={-26}
        z1={-67}
        x2={-8}
        z2={-69}
        width={5.4}
        y={roadY + 0.001}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />

      {/* === 2. WEST ROAD: Roundabout 1 (-42, -45) -> (-72, 42) === */}
      <AsphaltSegment
        x1={r1[0]}
        z1={r1[1]}
        x2={ROAD_NODES.westRoadEnd[0]}
        z2={ROAD_NODES.westRoadEnd[1]}
        width={6.8}
        y={roadY + 0.003}
        dashed
        asphaltMap={textures.asphaltSpine}
        kerbMaterial={materials.concreteLight}
      />
      {/* Hostel Access Spur from West Road end (-72, 42) toward Hostel Courtyard (-58, 52) */}
      <AsphaltSegment
        x1={ROAD_NODES.westRoadEnd[0]}
        z1={ROAD_NODES.westRoadEnd[1]}
        x2={-52}
        z2={37}
        width={5.4}
        y={roadY}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />
      <AsphaltSegment
        x1={ROAD_NODES.westRoadEnd[0]}
        z1={ROAD_NODES.westRoadEnd[1]}
        x2={-78}
        z2={58}
        width={5.4}
        y={roadY}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />

      {/* === 3. CENTRAL DIAGONAL BOULEVARD: Roundabout 1 (-42, -45) -> Central Roundabout (5, 8) === */}
      <AsphaltSegment
        x1={r1[0]}
        z1={r1[1]}
        x2={cr[0]}
        z2={cr[1]}
        width={8.4}
        y={roadY + 0.005}
        dashed
        asphaltMap={textures.asphaltSpine}
        kerbMaterial={materials.concreteLight}
      />

      {/* === 4. NORTHEAST BRANCH ROAD: (-42, -45) -> top of Gazebo (0,-32) -> (22,-25) -> (55, 22) === */}
      <AsphaltSegment
        x1={r1[0]}
        z1={r1[1]}
        x2={ROAD_NODES.neApex[0]}
        z2={ROAD_NODES.neApex[1]}
        width={6.4}
        y={roadY + 0.002}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />
      <AsphaltSegment
        x1={ROAD_NODES.neApex[0]}
        z1={ROAD_NODES.neApex[1]}
        x2={ROAD_NODES.neTurn[0]}
        z2={ROAD_NODES.neTurn[1]}
        width={6.4}
        y={roadY + 0.002}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />
      <AsphaltSegment
        x1={ROAD_NODES.neTurn[0]}
        z1={ROAD_NODES.neTurn[1]}
        x2={ROAD_NODES.eastJunction[0]}
        z2={ROAD_NODES.eastJunction[1]}
        width={6.6}
        y={roadY + 0.003}
        dashed
        asphaltMap={textures.asphaltSpine}
        kerbMaterial={materials.concreteLight}
      />
      {/* Scenic Central Lawn East Connector: (22, -25) -> Central Roundabout (5, 8) */}
      <AsphaltSegment
        x1={ROAD_NODES.neTurn[0]}
        z1={ROAD_NODES.neTurn[1]}
        x2={cr[0]}
        z2={cr[1]}
        width={5.8}
        y={roadY + 0.001}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />
      {/* Smooth Asphalt Corner Caps at Road Elbows */}
      {[ROAD_NODES.neApex, ROAD_NODES.neTurn, ROAD_NODES.eastJunction, ROAD_NODES.southWestCorner, ROAD_NODES.southEastCorner].map(
        ([cx, cz], idx) => (
          <mesh
            key={`elbow-${idx}`}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[cx, roadY + 0.006, cz]}
            receiveShadow
          >
            <circleGeometry args={[3.9, 24]} />
            <meshStandardMaterial
              map={textures.asphaltRoundabout}
              roughness={0.87}
              metalness={0.04}
            />
          </mesh>
        ),
      )}

      {/* === 5. SOUTH ENGINEERING LOOP === */}
      {/* West Leg: Central Roundabout (5, 8) -> (-18, 68) */}
      <AsphaltSegment
        x1={cr[0]}
        z1={cr[1]}
        x2={ROAD_NODES.southWestCorner[0]}
        z2={ROAD_NODES.southWestCorner[1]}
        width={6.8}
        y={roadY + 0.004}
        dashed
        asphaltMap={textures.asphaltSpine}
        kerbMaterial={materials.concreteLight}
      />
      {/* North/East Spine Leg: Central Roundabout (5, 8) -> (55, 22) */}
      <AsphaltSegment
        x1={cr[0]}
        z1={cr[1]}
        x2={ROAD_NODES.eastJunction[0]}
        z2={ROAD_NODES.eastJunction[1]}
        width={7.4}
        y={roadY + 0.004}
        dashed
        asphaltMap={textures.asphaltSpine}
        kerbMaterial={materials.concreteLight}
      />
      {/* South Closing Leg: (-18, 68) -> (28, 79) */}
      <AsphaltSegment
        x1={ROAD_NODES.southWestCorner[0]}
        z1={ROAD_NODES.southWestCorner[1]}
        x2={ROAD_NODES.southEastCorner[0]}
        z2={ROAD_NODES.southEastCorner[1]}
        width={6.4}
        y={roadY + 0.002}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />
      {/* East Engineering Leg: (45, 19.2) -> (28, 79) separating Engineering & Exhibition Ground */}
      <AsphaltSegment
        x1={ROAD_NODES.engEastTop[0]}
        z1={ROAD_NODES.engEastTop[1]}
        x2={ROAD_NODES.southEastCorner[0]}
        z2={ROAD_NODES.southEastCorner[1]}
        width={6.4}
        y={roadY + 0.002}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />
      {/* East Service Spur from (55, 22) to Pharmacy Courtyard North Parking */}
      <AsphaltSegment
        x1={ROAD_NODES.eastJunction[0]}
        z1={ROAD_NODES.eastJunction[1]}
        x2={84}
        z2={-2}
        width={5.2}
        y={roadY}
        kerbs={false}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />

      {/* === 6. ROUNDABOUT 1 (-42, -45) === */}
      <group position={[r1[0], 0, r1[1]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, roadY + 0.01, 0]} receiveShadow>
          <circleGeometry args={[9.2, 36]} />
          <meshStandardMaterial
            map={textures.asphaltRoundabout}
            roughness={0.87}
            metalness={0.04}
          />
        </mesh>
        <mesh position={[0, 0.22, 0]} material={materials.sandstone} castShadow receiveShadow>
          <cylinderGeometry args={[4.1, 4.3, 0.44, 32]} />
        </mesh>
        <mesh position={[0, 0.46, 0]} receiveShadow>
          <cylinderGeometry args={[3.7, 3.7, 0.08, 32]} />
          <meshStandardMaterial color="#518440" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.9, 0]} material={materials.stuccoWarmWhite} castShadow receiveShadow>
          <cylinderGeometry args={[1.1, 1.4, 0.85, 16]} />
        </mesh>
        <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.98, 14, 12]} />
          <meshStandardMaterial color="#3f7334" roughness={0.9} />
        </mesh>
      </group>

      {/* === 7. CENTRAL ROUNDABOUT (5, 8) === */}
      <group position={[cr[0], 0, cr[1]]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, roadY + 0.012, 0]} receiveShadow>
          <circleGeometry args={[9.4, 36]} />
          <meshStandardMaterial
            map={textures.asphaltRoundabout}
            roughness={0.87}
            metalness={0.04}
          />
        </mesh>
        <mesh position={[0, 0.24, 0]} material={materials.sandstone} castShadow receiveShadow>
          <cylinderGeometry args={[4.2, 4.4, 0.48, 32]} />
        </mesh>
        <mesh position={[0, 0.5, 0]} receiveShadow>
          <cylinderGeometry args={[3.75, 3.75, 0.08, 32]} />
          <meshStandardMaterial color="#518440" roughness={0.95} />
        </mesh>
        <mesh position={[0, 1.15, 0]} material={materials.stuccoWarmWhite} castShadow receiveShadow>
          <cylinderGeometry args={[1.05, 1.35, 1.3, 16]} />
        </mesh>
        <mesh position={[0, 7.2, 0]} material={materials.metalCharcoal} castShadow>
          <cylinderGeometry args={[0.07, 0.12, 12.0, 12]} />
        </mesh>
        <group position={[1.1, 12.2, 0]}>
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[2.2, 0.36, 0.04]} />
            <meshStandardMaterial color="#ea580c" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[2.2, 0.36, 0.04]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.4, 0]} castShadow>
            <boxGeometry args={[2.2, 0.36, 0.04]} />
            <meshStandardMaterial color="#15803d" roughness={0.75} />
          </mesh>
        </group>
      </group>

      {/* === 8. CURBED INTERLOCKING SANDSTONE ENTRANCE WALKWAYS === */}
      {walkways.map((w, idx) => (
        <CurbedPathway
          key={`walk-${idx}`}
          position={w.pos}
          rotationY={w.rotY}
          width={w.w}
          depth={w.d}
          paverMap={textures.paver}
          curbMaterial={materials.concreteLight}
        />
      ))}
    </group>
  );
}
