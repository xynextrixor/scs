import { useEffect, useMemo } from 'react';
import {
  createAsphaltTexture,
  createGrassTexture,
  createSurroundingSoilTexture,
} from '../../utils/proceduralMaterials';

/**
 * Extended Ghaziabad terrain + landscaped SEG campus plot + angled N.H. 24 Highway
 * running ENE along the northern perimeter directly past the Main Gate.
 */
export function CampusTerrain() {
  const textures = useMemo(() => {
    return {
      campusGrass: createGrassTexture(36, 28),
      outerGround: createSurroundingSoilTexture(46, 46),
      highwayAsphalt: createAsphaltTexture(28, 2),
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.campusGrass.dispose();
      textures.outerGround.dispose();
      textures.highwayAsphalt.dispose();
    };
  }, [textures]);

  return (
    <group name="campus-terrain">
      {/* Extended Indo-Gangetic plain horizon ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, 0]} receiveShadow>
        <planeGeometry args={[1250, 1250]} />
        <meshStandardMaterial
          map={textures.outerGround}
          roughness={0.96}
          metalness={0.0}
        />
      </mesh>

      {/* Main Manicured Campus Lawn Base covering the full SEG blueprint site */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-6, 0, 4]} receiveShadow>
        <planeGeometry args={[286, 212]} />
        <meshStandardMaterial
          map={textures.campusGrass}
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>

      {/* N.H. 24 (HIGHWAY) along Northern Campus Edge — rising slightly ENE (+0.17 rad) */}
      <group position={[-51, 0.02, -101]} rotation={[0, 0.17, 0]}>
        {/* Dual-carriageway highway asphalt deck */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[580, 18]} />
          <meshStandardMaterial
            map={textures.highwayAsphalt}
            roughness={0.86}
            metalness={0.04}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Raised highway central concrete median divider */}
        <mesh position={[0, 0.14, 0]} receiveShadow>
          <boxGeometry args={[580, 0.28, 1.4]} />
          <meshStandardMaterial color="#b9b5ad" roughness={0.88} />
        </mesh>

        {/* White lane dashed markings on Eastbound & Westbound carriageways */}
        {[-4.8, 4.8].map((laneZ) =>
          Array.from({ length: 42 }, (_, i) => (
            <mesh
              key={`nh-${laneZ}-${i}`}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[-246 + i * 12, 0.025, laneZ]}
            >
              <planeGeometry args={[5.2, 0.22]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.7} />
            </mesh>
          )),
        )}

        {/* Solid edge shoulder lines */}
        {[-8.4, 8.4].map((edgeZ) => (
          <mesh key={`edge-${edgeZ}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, edgeZ]}>
            <planeGeometry args={[580, 0.24]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
        ))}

        {/* Flared asphalt service apron connecting N.H. 24 directly into Main Gate */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 11.5]} receiveShadow>
          <planeGeometry args={[24, 9.5]} />
          <meshStandardMaterial
            map={textures.highwayAsphalt}
            roughness={0.86}
            metalness={0.04}
          />
        </mesh>
      </group>
    </group>
  );
}
