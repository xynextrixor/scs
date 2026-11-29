import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  GRID_ORIGIN_X,
  GRID_ORIGIN_Z,
  GRID_ROT_Y,
  LANDMARK_POSITIONS,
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

  const dashCount = dashed ? Math.max(1, Math.floor((length - 6) / 9)) : 0;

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
          const xPos = -((dashCount - 1) * 9) / 2 + i * 9;
          return (
            <mesh
              key={i}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[xPos, y + 0.018, 0]}
            >
              <planeGeometry args={[4.2, 0.18]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.68} />
            </mesh>
          );
        })}
    </group>
  );
}

/**
 * Interlocking paver pedestrian walkway bordered by raised concrete curbs
 * for crisp ground-level architectural depth.
 */
function CurbedPathway({
  position,
  width,
  depth,
  paverMap,
  curbMaterial,
}: {
  position: [number, number, number];
  width: number;
  depth: number;
  paverMap: THREE.CanvasTexture;
  curbMaterial: SharedCampusMaterials['concreteLight'];
}) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.058, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={paverMap} roughness={0.84} metalness={0.03} />
      </mesh>
      {/* Left & Right Raised Concrete Curbs along walkway edges */}
      {[-width / 2 - 0.14, width / 2 + 0.14].map((kx) => (
        <mesh
          key={kx}
          position={[kx, 0.09, 0]}
          material={curbMaterial}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.28, 0.18, depth + 0.2]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Exact SEG Campus Road Network matching the architectural blueprint:
 * Every road, roundabout, and walkway uses procedural CanvasTexture maps
 * with raised concrete curbs casting & receiving real-time shadows.
 */
export function RoadsAndPathways({ materials }: RoadsAndPathwaysProps) {
  const textures = useMemo(() => {
    return {
      asphaltSpine: createAsphaltTexture(20, 1),
      asphaltRoad: createAsphaltTexture(8, 1),
      asphaltRoundabout: createAsphaltTexture(3, 3),
      paver: createPaverTexture(8, 8),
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

  const r1 = LANDMARK_POSITIONS.roundabout1;
  const roadY = 0.04;

  return (
    <group name="campus-roads-and-pathways">
      {/* === 1. MAIN GATE ENTRANCE BOULEVARD (Main Gate [-51, -86] -> Roundabout 1) === */}
      <AsphaltSegment
        x1={-51}
        z1={-89}
        x2={r1[0]}
        z2={r1[2]}
        width={10.4}
        y={roadY + 0.002}
        dashed
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />

      {/* Entrance Branch Eastward into North Parking & Workshop & Labs */}
      <AsphaltSegment
        x1={-49}
        z1={-69}
        x2={-18}
        z2={-67}
        width={6.4}
        y={roadY}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />
      <AsphaltSegment
        x1={-18}
        z1={-67}
        x2={16}
        z2={-62}
        width={5.8}
        y={roadY}
        asphaltMap={textures.asphaltRoad}
        kerbMaterial={materials.concreteLight}
      />

      {/* === 2. ROTATED MASTERPLAN CAMPUS ROAD GRID === */}
      <group position={[GRID_ORIGIN_X, 0, GRID_ORIGIN_Z]} rotation={[0, GRID_ROT_Y, 0]}>
        {/* Main Diagonal Spine Boulevard (v = 0, u = -62 .. +98) */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[18, roadY + 0.004, 0]}
          receiveShadow
        >
          <planeGeometry args={[162, 9.2]} />
          <meshStandardMaterial
            map={textures.asphaltSpine}
            roughness={0.86}
            metalness={0.04}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
        {/* Spine Road Raised Concrete Curbs */}
        {[-4.78, 4.78].map((kz) => (
          <mesh
            key={`sp-k-${kz}`}
            position={[18, 0.1, kz]}
            material={materials.concreteLight}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[160, 0.2, 0.36]} />
          </mesh>
        ))}
        {/* Spine Road Dashed Centerline */}
        {Array.from({ length: 16 }, (_, i) => {
          const u = -50 + i * 9.5;
          if (Math.abs(u) < 12) return null;
          return (
            <mesh
              key={`sp-d-${i}`}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[u, roadY + 0.022, 0]}
            >
              <planeGeometry args={[4.4, 0.18]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.68} />
            </mesh>
          );
        })}

        {/* === ROUNDABOUT 1 (u = -62, v = 0) === */}
        <group position={[-62, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, roadY + 0.01, 0]} receiveShadow>
            <circleGeometry args={[10.4, 36]} />
            <meshStandardMaterial
              map={textures.asphaltRoundabout}
              roughness={0.87}
              metalness={0.04}
            />
          </mesh>
          <mesh position={[0, 0.22, 0]} material={materials.sandstone} castShadow receiveShadow>
            <cylinderGeometry args={[4.6, 4.8, 0.44, 32]} />
          </mesh>
          <mesh position={[0, 0.46, 0]} receiveShadow>
            <cylinderGeometry args={[4.15, 4.15, 0.08, 32]} />
            <meshStandardMaterial color="#518440" roughness={0.95} />
          </mesh>
          <mesh position={[0, 0.9, 0]} material={materials.stuccoWarmWhite} castShadow receiveShadow>
            <cylinderGeometry args={[1.2, 1.5, 0.85, 16]} />
          </mesh>
          <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
            <sphereGeometry args={[1.05, 14, 12]} />
            <meshStandardMaterial color="#3f7334" roughness={0.9} />
          </mesh>
        </group>

        {/* === CENTRAL ROUNDABOUT (u = 0, v = 0) === */}
        <group position={[0, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, roadY + 0.012, 0]} receiveShadow>
            <circleGeometry args={[11.2, 36]} />
            <meshStandardMaterial
              map={textures.asphaltRoundabout}
              roughness={0.87}
              metalness={0.04}
            />
          </mesh>
          <mesh position={[0, 0.24, 0]} material={materials.sandstone} castShadow receiveShadow>
            <cylinderGeometry args={[4.8, 5.0, 0.48, 32]} />
          </mesh>
          <mesh position={[0, 0.5, 0]} receiveShadow>
            <cylinderGeometry args={[4.3, 4.3, 0.08, 32]} />
            <meshStandardMaterial color="#518440" roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.15, 0]} material={materials.stuccoWarmWhite} castShadow receiveShadow>
            <cylinderGeometry args={[1.1, 1.4, 1.3, 16]} />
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

        {/* === NORTH SCENIC LOOP ROAD AROUND CENTRAL LAWN / GAZEBO === */}
        <AsphaltSegment
          x1={-59}
          z1={-6}
          x2={-54}
          z2={-33}
          width={6.2}
          y={roadY}
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />
        <AsphaltSegment
          x1={-54}
          z1={-33}
          x2={-4}
          z2={-33}
          width={6.2}
          y={roadY + 0.002}
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />
        <AsphaltSegment
          x1={-4}
          z1={-33}
          x2={-2}
          z2={-6}
          width={6.2}
          y={roadY}
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />

        {/* === SOUTHWEST HOSTEL & SPORTS AVENUE === */}
        <AsphaltSegment
          x1={-64}
          z1={6}
          x2={-64}
          z2={58}
          width={7.4}
          y={roadY + 0.002}
          dashed
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />
        <AsphaltSegment
          x1={-64}
          z1={57}
          x2={-38}
          z2={60}
          width={6.0}
          y={roadY}
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />
        <AsphaltSegment
          x1={-64}
          z1={57}
          x2={-78}
          z2={78}
          width={5.6}
          y={roadY}
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />

        {/* === ADMIN & ENGINEERING PERIMETER ROAD LOOP === */}
        <AsphaltSegment
          x1={-3}
          z1={8}
          x2={-3}
          z2={65}
          width={7.6}
          y={roadY + 0.003}
          dashed
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />
        <AsphaltSegment
          x1={-3}
          z1={65}
          x2={56}
          z2={65}
          width={7.0}
          y={roadY + 0.002}
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />
        <AsphaltSegment
          x1={56}
          z1={4}
          x2={56}
          z2={65}
          width={7.0}
          y={roadY + 0.002}
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />
        <AsphaltSegment
          x1={98}
          z1={0}
          x2={98}
          z2={-36}
          width={6.2}
          y={roadY}
          asphaltMap={textures.asphaltRoad}
          kerbMaterial={materials.concreteLight}
        />

        {/* === CURBED INTERLOCKING SANDSTONE PEDESTRIAN WALKWAYS === */}
        <CurbedPathway
          position={[25, 0, 9]}
          width={14}
          depth={10}
          paverMap={textures.paver}
          curbMaterial={materials.concreteLight}
        />
        <CurbedPathway
          position={[25, 0, 60.5]}
          width={13}
          depth={8.5}
          paverMap={textures.paver}
          curbMaterial={materials.concreteLight}
        />
        <CurbedPathway
          position={[22, 0, -9]}
          width={10}
          depth={10}
          paverMap={textures.paver}
          curbMaterial={materials.concreteLight}
        />
        <CurbedPathway
          position={[52, 0, -9.5]}
          width={9.5}
          depth={10.5}
          paverMap={textures.paver}
          curbMaterial={materials.concreteLight}
        />
        <CurbedPathway
          position={[82, 0, -7.5]}
          width={10}
          depth={7.5}
          paverMap={textures.paver}
          curbMaterial={materials.concreteLight}
        />
        <CurbedPathway
          position={[-30, 0, -11.5]}
          width={4.4}
          depth={14}
          paverMap={textures.paver}
          curbMaterial={materials.concreteLight}
        />
        <CurbedPathway
          position={[-60, 0, 59.5]}
          width={11}
          depth={7.5}
          paverMap={textures.paver}
          curbMaterial={materials.concreteLight}
        />

        {/* Zebra Crossings near Central Roundabout */}
        {[-12.5, 12.5].map((zx) => (
          <group key={`zb-${zx}`} position={[zx, roadY + 0.024, 0]}>
            {[-2.6, -1.3, 0, 1.3, 2.6].map((sz) => (
              <mesh key={sz} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, sz]}>
                <planeGeometry args={[2.2, 0.52]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.68} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}
