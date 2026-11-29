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
 * Diagonal perimeter boundary walls tracing the exact SEG campus polygon:
 * - Northern highway frontage running parallel to diagonal N.H. 24 (-120,-45) -> (20,-105),
 *   with a clean opening for Main Gate at (-45, -72)
 * - Northeast & East academic perimeter wrapping Workshop, Architecture, Pharmacy & Courtyard Wing
 * - Southeast & South perimeter wrapping Exhibition Ground, Engineering Loop & Hostel Block
 * - West perimeter wrapping Hostel West Wing & Northwest orchard back to N.H. 24
 */
const WALL_SEGMENTS: WallSegmentDef[] = [
  // North-West highway frontage (West corner -> West flank of Main Gate at (-45, -72))
  { x1: -120, z1: -40.5, x2: -56.5, z2: -67.7, isFrontage: true },
  // North-East highway frontage (East flank of Main Gate -> past Main Parking & Workshop)
  { x1: -34.2, z1: -77.3, x2: 18, z2: -99.6, isFrontage: true },
  // Northeast boundary wrapping behind Workshop & Architecture / Pharmacy blocks
  { x1: 18, z1: -99.6, x2: 28, z2: -62 },
  { x1: 28, z1: -62, x2: 108, z2: -10 },
  // East & Southeast boundary behind Pharmacy Courtyard Wing & Exhibition Ground
  { x1: 108, z1: -10, x2: 106, z2: 34 },
  { x1: 106, z1: 34, x2: 72, z2: 68 },
  // South boundary past Exhibition Ground, South Engineering Loop & Hostel Courtyard
  { x1: 72, z1: 68, x2: 34, z2: 90 },
  { x1: 34, z1: 90, x2: -24, z2: 86 },
  { x1: -24, z1: 86, x2: -76, z2: 76 },
  // Southwest & West boundary behind Hostel West Wing & Open Park
  { x1: -76, z1: 76, x2: -98, z2: 42 },
  { x1: -98, z1: 42, x2: -120, z2: -40.5 },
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
