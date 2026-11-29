import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  GRID_ROT_Y,
  gridToWorld,
  STREETLIGHT_PLACEMENTS,
} from '../../data/campusLayout';
import {
  createDirectorySignTexture,
  SharedCampusMaterials,
} from '../../utils/proceduralMaterials';

interface StreetlightsAndSignsProps {
  materials: SharedCampusMaterials;
}

interface CampusSignTotemProps {
  position: [number, number, number];
  rotationY?: number;
  heading: string;
  lines: string[];
  materials: SharedCampusMaterials;
}

function CampusSignTotem({
  position,
  rotationY = 0,
  heading,
  lines,
  materials,
}: CampusSignTotemProps) {
  const tex = useMemo(
    () => createDirectorySignTexture(heading, lines),
    [heading, lines],
  );

  useEffect(() => {
    return () => {
      tex.dispose();
    };
  }, [tex]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.2, 0]} material={materials.granitePlinth} castShadow>
        <boxGeometry args={[2.1, 0.4, 0.65]} />
      </mesh>
      {[-0.95, 0.95].map((px) => (
        <mesh key={px} position={[px, 1.55, 0]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[0.14, 2.5, 0.16]} />
        </mesh>
      ))}
      <mesh position={[0, 1.85, 0]} material={materials.metalCharcoal} castShadow>
        <boxGeometry args={[1.82, 1.82, 0.14]} />
      </mesh>
      <mesh position={[0, 1.85, 0.08]}>
        <planeGeometry args={[1.68, 1.68]} />
        <meshStandardMaterial map={tex} roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.85, -0.08]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.68, 1.68]} />
        <meshStandardMaterial map={tex} roughness={0.45} />
      </mesh>
    </group>
  );
}

/**
 * Instanced composite modern campus streetlights along all blueprint avenues
 * plus directional campus wayfinding totems at Main Gate, Roundabout 1, and Central Roundabout.
 */
export function StreetlightsAndSigns({ materials }: StreetlightsAndSignsProps) {
  const count = STREETLIGHT_PLACEMENTS.length;
  const baseRef = useRef<THREE.InstancedMesh>(null);
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const armRef = useRef<THREE.InstancedMesh>(null);
  const lampRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    if (!baseRef.current || !poleRef.current || !armRef.current || !lampRef.current) {
      return;
    }

    const dummy = new THREE.Object3D();

    STREETLIGHT_PLACEMENTS.forEach((sl, i) => {
      dummy.position.set(sl.x, 0.25, sl.z);
      dummy.rotation.set(0, sl.rotationY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      baseRef.current!.setMatrixAt(i, dummy.matrix);

      dummy.position.set(sl.x, 3.15, sl.z);
      dummy.updateMatrix();
      poleRef.current!.setMatrixAt(i, dummy.matrix);

      const dx = Math.sin(sl.rotationY) * 0.65;
      const dz = Math.cos(sl.rotationY) * 0.65;
      dummy.position.set(sl.x + dx, 5.85, sl.z + dz);
      dummy.rotation.set(0, sl.rotationY, 0);
      dummy.updateMatrix();
      armRef.current!.setMatrixAt(i, dummy.matrix);

      const lx = Math.sin(sl.rotationY) * 1.15;
      const lz = Math.cos(sl.rotationY) * 1.15;
      dummy.position.set(sl.x + lx, 5.75, sl.z + lz);
      dummy.updateMatrix();
      lampRef.current!.setMatrixAt(i, dummy.matrix);
    });

    [baseRef, poleRef, armRef, lampRef].forEach((ref) => {
      ref.current!.instanceMatrix.needsUpdate = true;
      ref.current!.computeBoundingSphere();
    });
  }, [count]);

  const r1SignPos = useMemo(() => gridToWorld(-51, -8.5), []);
  const centralSignPos = useMemo(() => gridToWorld(10.5, -8.5), []);

  return (
    <group name="campus-streetlights-and-signs">
      <instancedMesh
        ref={baseRef}
        args={[undefined, undefined, count]}
        material={materials.concreteLight}
        receiveShadow
      >
        <cylinderGeometry args={[0.18, 0.24, 0.5, 8]} />
      </instancedMesh>
      <instancedMesh
        ref={poleRef}
        args={[undefined, undefined, count]}
        material={materials.metalCharcoal}
        castShadow
      >
        <cylinderGeometry args={[0.07, 0.11, 5.5, 8]} />
      </instancedMesh>
      <instancedMesh
        ref={armRef}
        args={[undefined, undefined, count]}
        material={materials.metalCharcoal}
      >
        <boxGeometry args={[0.09, 0.09, 1.35]} />
      </instancedMesh>
      <instancedMesh ref={lampRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[0.32, 0.14, 0.58]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fde68a"
          emissiveIntensity={0.35}
          roughness={0.3}
        />
      </instancedMesh>

      {/* Main Gate Approach Directory Totem */}
      <CampusSignTotem
        position={[-43.2, 0, -76]}
        rotationY={-0.35}
        heading="SANSKAR CAMPUS"
        lines={[
          '↓ Roundabout 1 & Spine',
          '→ Parking & Workshop',
          '↓ Central Lawn / Gazebo',
          '↓ Sports & Hostel Block',
          '→ Engineering & Admin',
        ]}
        materials={materials}
      />

      {/* Roundabout 1 Wayfinding Totem */}
      <CampusSignTotem
        position={r1SignPos}
        rotationY={GRID_ROT_Y}
        heading="ROUNDABOUT 1"
        lines={[
          '→ Central Lawn & Gazebo',
          '↓ Cricket Ground & Stands',
          '↓ Hostel · Student Living',
          '→ Admin & Engineering',
          '↑ Main Gate (N.H. 24)',
        ]}
        materials={materials}
      />

      {/* Central Roundabout Wayfinding Totem */}
      <CampusSignTotem
        position={centralSignPos}
        rotationY={GRID_ROT_Y}
        heading="CENTRAL ROUNDABOUT"
        lines={[
          '↓ Administration & Library',
          '↓ College of Engineering',
          '↑ Architecture & Planning',
          '→ Pharmacy & Courtyard',
          '→ Exhibition Event Ground',
        ]}
        materials={materials}
      />
    </group>
  );
}
