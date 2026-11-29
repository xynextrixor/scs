import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { SharedCampusMaterials } from '../../utils/proceduralMaterials';

interface BoundaryWallsProps {
  materials: SharedCampusMaterials;
}

interface WallSegmentDef {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  isFrontage?: boolean;
}

/**
 * Angled perimeter boundary walls tracing the SEG campus site polygon:
 * - Northern highway frontage along N.H. 24 with Main Gate opening at X=[-63..-39]
 * - Northeast workshop & east academic perimeter
 * - Southeast exhibition & engineering perimeter
 * - South hostel & sports ground perimeter
 * - West open park boundary returning to N.H. 24
 */
const WALL_SEGMENTS: WallSegmentDef[] = [
  // North-West highway frontage (West corner -> West flank of Main Gate)
  { x1: -138, z1: -71.2, x2: -64, z2: -83.8, isFrontage: true },
  // North-East highway frontage (East flank of Main Gate -> East of Workshop)
  { x1: -38, z1: -88.2, x2: 36, z2: -100.8, isFrontage: true },
  // Northeast boundary wrapping behind Workshop & Architecture / Pharmacy blocks
  { x1: 36, z1: -100.8, x2: 44, z2: -62 },
  { x1: 44, z1: -62, x2: 124, z2: -14 },
  // Southeast boundary behind Pharmacy Courtyard & Exhibition Ground
  { x1: 124, z1: -14, x2: 80, z2: 84 },
  // South boundary past Engineering & Hostel Courtyard
  { x1: 80, z1: 84, x2: -12, z2: 102 },
  { x1: -12, z1: 102, x2: -94, z2: 96 },
  // Southwest boundary behind Hostel West Wing
  { x1: -94, z1: 96, x2: -134, z2: 52 },
  // West Open Park perimeter returning to N.H. 24
  { x1: -134, z1: 52, x2: -138, z2: -71.2 },
];

export function BoundaryWalls({ materials }: BoundaryWallsProps) {
  const pilasterRef = useRef<THREE.InstancedMesh>(null);
  const capRef = useRef<THREE.InstancedMesh>(null);

  const computedSegments = useMemo(() => {
    return WALL_SEGMENTS.map((seg) => {
      const dx = seg.x2 - seg.x1;
      const dz = seg.z2 - seg.z1;
      const length = Math.hypot(dx, dz);
      const midX = (seg.x1 + seg.x2) / 2;
      const midZ = (seg.z1 + seg.z2) / 2;
      const rotY = -Math.atan2(dz, dx);
      return { ...seg, length, midX, midZ, rotY };
    });
  }, []);

  const pilasters = useMemo(() => {
    const pts: Array<{ x: number; z: number; rotY: number }> = [];
    computedSegments.forEach((seg) => {
      const count = Math.max(2, Math.round(seg.length / 12));
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        pts.push({
          x: seg.x1 + (seg.x2 - seg.x1) * t,
          z: seg.z1 + (seg.z2 - seg.z1) * t,
          rotY: seg.rotY,
        });
      }
    });
    return pts;
  }, [computedSegments]);

  useEffect(() => {
    if (!pilasterRef.current || !capRef.current) return;
    const dummy = new THREE.Object3D();
    pilasters.forEach((p, i) => {
      dummy.position.set(p.x, 1.35, p.z);
      dummy.rotation.set(0, p.rotY, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pilasterRef.current!.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, 2.8, p.z);
      dummy.updateMatrix();
      capRef.current!.setMatrixAt(i, dummy.matrix);
    });
    pilasterRef.current.instanceMatrix.needsUpdate = true;
    pilasterRef.current.computeBoundingSphere();
    capRef.current.instanceMatrix.needsUpdate = true;
    capRef.current.computeBoundingSphere();
  }, [pilasters]);

  return (
    <group name="campus-boundary-walls">
      {computedSegments.map((seg, idx) => (
        <group
          key={idx}
          position={[seg.midX, 0, seg.midZ]}
          rotation={[0, seg.rotY, 0]}
        >
          {/* Granite plinth */}
          <mesh position={[0, 0.35, 0]} material={materials.granitePlinth} receiveShadow>
            <boxGeometry args={[seg.length, 0.7, 0.56]} />
          </mesh>

          {seg.isFrontage ? (
            <>
              {/* Lower masonry + wrought-iron security grill along N.H. 24 frontage */}
              <mesh
                position={[0, 1.15, 0]}
                material={materials.stuccoWarmWhite}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[seg.length, 1.0, 0.38]} />
              </mesh>
              <mesh position={[0, 1.72, 0]} material={materials.sandstone}>
                <boxGeometry args={[seg.length, 0.16, 0.52]} />
              </mesh>
              <mesh position={[0, 2.42, 0]} material={materials.metalCharcoal}>
                <boxGeometry args={[seg.length, 0.1, 0.1]} />
              </mesh>
              <mesh position={[0, 2.08, 0]} material={materials.metalCharcoal}>
                <boxGeometry args={[seg.length, 0.08, 0.08]} />
              </mesh>
            </>
          ) : (
            <>
              <mesh
                position={[0, 1.45, 0]}
                material={materials.stuccoCream}
                castShadow
                receiveShadow
              >
                <boxGeometry args={[seg.length, 1.8, 0.36]} />
              </mesh>
              <mesh position={[0, 2.45, 0]} material={materials.sandstone}>
                <boxGeometry args={[seg.length, 0.2, 0.5]} />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* Instanced Architectural Pilasters & Caps */}
      <instancedMesh
        ref={pilasterRef}
        args={[undefined, undefined, pilasters.length]}
        material={materials.sandstone}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.7, 2.7, 0.7]} />
      </instancedMesh>
      <instancedMesh
        ref={capRef}
        args={[undefined, undefined, pilasters.length]}
        material={materials.stuccoWarmWhite}
      >
        <boxGeometry args={[0.9, 0.22, 0.9]} />
      </instancedMesh>
    </group>
  );
}
