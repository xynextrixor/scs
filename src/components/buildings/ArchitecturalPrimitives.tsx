import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  createSignTexture,
  SharedCampusMaterials,
} from '../../utils/proceduralMaterials';

interface WindowBandProps {
  width: number;
  floorCount: number;
  floorHeight: number;
  baseY: number;
  zOffset: number;
  facing?: 'front' | 'back' | 'left' | 'right';
  mullionCount?: number;
  chajjaDepth?: number;
  materials: SharedCampusMaterials;
}

/**
 * Architectural horizontal window bands with aluminum mullions and overhanging
 * concrete sun-shading ledges (chajjas) characteristic of modern Indian college campuses.
 */
export function FacadeWindowBand({
  width,
  floorCount,
  floorHeight,
  baseY,
  zOffset,
  facing = 'front',
  mullionCount = 6,
  chajjaDepth = 0.65,
  materials,
}: WindowBandProps) {
  const rotationY =
    facing === 'front'
      ? 0
      : facing === 'back'
        ? Math.PI
        : facing === 'right'
          ? Math.PI / 2
          : -Math.PI / 2;

  const floors = useMemo(
    () => Array.from({ length: floorCount }, (_, i) => i),
    [floorCount],
  );
  const mullions = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i <= mullionCount; i++) {
      arr.push(-width / 2 + (width / mullionCount) * i);
    }
    return arr;
  }, [width, mullionCount]);

  return (
    <group rotation={[0, rotationY, 0]}>
      {floors.map((floorIdx) => {
        const yCenter = baseY + floorIdx * floorHeight + floorHeight * 0.52;
        const winH = floorHeight * 0.52;
        return (
          <group key={floorIdx} position={[0, yCenter, zOffset]}>
            {/* Recessed reflective glass band */}
            <mesh material={materials.glassFacade} receiveShadow>
              <boxGeometry args={[width, winH, 0.14]} />
            </mesh>
            {/* Dark outer bottom sill frame */}
            <mesh
              position={[0, -winH / 2 - 0.07, 0.07]}
              material={materials.metalCharcoal}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[width + 0.24, 0.14, 0.2]} />
            </mesh>
            {/* Dark outer top lintel window frame */}
            <mesh
              position={[0, winH / 2 + 0.05, 0.07]}
              material={materials.metalCharcoal}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[width + 0.24, 0.12, 0.2]} />
            </mesh>
            {/* Concrete sun-shading chajja overhang */}
            <mesh
              position={[0, winH / 2 + 0.16, chajjaDepth / 2]}
              material={materials.concreteLight}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[width + 0.56, 0.18, chajjaDepth]} />
            </mesh>
            {/* Vertical dark aluminum mullions & outer jamb frames */}
            {mullions.map((mx, idx) => {
              const isEdge = idx === 0 || idx === mullions.length - 1;
              return (
                <mesh
                  key={idx}
                  position={[mx, 0, 0.08]}
                  material={materials.metalCharcoal}
                  castShadow
                  receiveShadow
                >
                  <boxGeometry args={[isEdge ? 0.18 : 0.12, winH + 0.14, isEdge ? 0.2 : 0.15]} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
}

interface BuildingPlinthProps {
  width: number;
  depth: number;
  height?: number;
  stepsFront?: boolean;
  stepsWidth?: number;
  materials: SharedCampusMaterials;
}

export function BuildingPlinth({
  width,
  depth,
  height = 0.75,
  stepsFront = true,
  stepsWidth = 9,
  materials,
}: BuildingPlinthProps) {
  return (
    <group>
      <mesh
        position={[0, height / 2, 0]}
        material={materials.granitePlinth}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width + 1.2, height, depth + 1.2]} />
      </mesh>
      {stepsFront && (
        <group position={[0, 0, depth / 2 + 0.6]}>
          {[0, 1, 2].map((step) => {
            const stepH = (height / 3) * (3 - step);
            return (
              <mesh
                key={step}
                position={[0, stepH / 2, 0.45 + step * 0.48]}
                material={materials.concreteLight}
                receiveShadow
              >
                <boxGeometry args={[stepsWidth + step * 0.5, stepH, 0.5]} />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}

interface RooftopDetailsProps {
  width: number;
  depth: number;
  roofY: number;
  materials: SharedCampusMaterials;
  hasSolar?: boolean;
  mumtyOffset?: [number, number];
}

export function RooftopParapetAndUtilities({
  width,
  depth,
  roofY,
  materials,
  hasSolar = true,
  mumtyOffset = [0, 0],
}: RooftopDetailsProps) {
  const parapetH = 1.05;
  const wallT = 0.4;

  return (
    <group position={[0, roofY, 0]}>
      {/* Dark roof waterproofing slab */}
      <mesh position={[0, 0.06, 0]} material={materials.concreteDark} receiveShadow>
        <boxGeometry args={[width - 0.6, 0.12, depth - 0.6]} />
      </mesh>

      {/* Perimeter parapet walls */}
      <mesh
        position={[0, parapetH / 2, depth / 2 - wallT / 2]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, parapetH, wallT]} />
      </mesh>
      <mesh
        position={[0, parapetH / 2, -depth / 2 + wallT / 2]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, parapetH, wallT]} />
      </mesh>
      <mesh
        position={[-width / 2 + wallT / 2, parapetH / 2, 0]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wallT, parapetH, depth - wallT * 2]} />
      </mesh>
      <mesh
        position={[width / 2 - wallT / 2, parapetH / 2, 0]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wallT, parapetH, depth - wallT * 2]} />
      </mesh>

      {/* Full 4-sided sandstone parapet coping ledges catching crisp rooftop shadows */}
      <mesh
        position={[0, parapetH + 0.09, depth / 2 - wallT / 2]}
        material={materials.sandstone}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width + 0.34, 0.18, wallT + 0.24]} />
      </mesh>
      <mesh
        position={[0, parapetH + 0.09, -depth / 2 + wallT / 2]}
        material={materials.sandstone}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width + 0.34, 0.18, wallT + 0.24]} />
      </mesh>
      <mesh
        position={[-width / 2 + wallT / 2, parapetH + 0.09, 0]}
        material={materials.sandstone}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wallT + 0.24, 0.18, depth + 0.2]} />
      </mesh>
      <mesh
        position={[width / 2 - wallT / 2, parapetH + 0.09, 0]}
        material={materials.sandstone}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[wallT + 0.24, 0.18, depth + 0.2]} />
      </mesh>

      {/* Staircase / lift machine room (mumty) + overhead water tanks */}
      <group position={[mumtyOffset[0], 0, mumtyOffset[1]]}>
        <mesh
          position={[0, 1.45, 0]}
          material={materials.stuccoStoneGrey}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[5.4, 2.9, 4.2]} />
        </mesh>
        <mesh position={[0, 2.98, 0]} material={materials.concreteDark}>
          <boxGeometry args={[5.9, 0.2, 4.7]} />
        </mesh>
        {/* Twin insulated rooftop water tanks */}
        <mesh position={[-1.1, 3.65, 0]} material={materials.concreteLight} castShadow>
          <cylinderGeometry args={[0.72, 0.72, 1.25, 14]} />
        </mesh>
        <mesh position={[1.1, 3.65, 0]} material={materials.concreteLight} castShadow>
          <cylinderGeometry args={[0.72, 0.72, 1.25, 14]} />
        </mesh>
      </group>

      {/* Rooftop solar photovoltaic arrays */}
      {hasSolar && (
        <group position={[-width * 0.24, 0.55, -depth * 0.12]}>
          {[-2.4, 0, 2.4].map((xOff, idx) => (
            <group key={idx} position={[xOff, 0, 0]}>
              <mesh
                rotation={[0.32, 0, 0]}
                material={materials.solarPanel}
                castShadow
              >
                <boxGeometry args={[2.05, 0.08, 3.4]} />
              </mesh>
              <mesh position={[0, -0.22, -0.9]} material={materials.metalCharcoal}>
                <boxGeometry args={[1.8, 0.45, 0.12]} />
              </mesh>
            </group>
          ))}
        </group>
      )}
    </group>
  );
}

interface FasciaSignProps {
  title: string;
  subtitle?: string;
  width: number;
  height: number;
  position: [number, number, number];
  rotationY?: number;
  bgColor?: string;
  accentColor?: string;
}

export function FasciaSignPlaque({
  title,
  subtitle = '',
  width,
  height,
  position,
  rotationY = 0,
  bgColor = '#1e293b',
  accentColor = '#d97706',
}: FasciaSignProps) {
  const texture = useMemo(
    () => createSignTexture(title, subtitle, bgColor, accentColor),
    [title, subtitle, bgColor, accentColor],
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Backing plate */}
      <mesh castShadow>
        <boxGeometry args={[width + 0.18, height + 0.18, 0.16]} />
        <meshStandardMaterial color="#27303b" roughness={0.45} metalness={0.65} />
      </mesh>
      {/* Printed sign face */}
      <mesh position={[0, 0, 0.09]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} roughness={0.4} metalness={0.1} />
      </mesh>
    </group>
  );
}
