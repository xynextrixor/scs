import { useEffect, useMemo } from 'react';
import {
  HIGHWAY_END,
  HIGHWAY_ROT_Y,
  HIGHWAY_START,
} from '../../data/campusLayout';
import {
  createAsphaltTexture,
  createGrassTexture,
  createSurroundingSoilTexture,
} from '../../utils/proceduralMaterials';

/**
 * Extended Ghaziabad terrain + landscaped SEG campus plot + exact diagonal N.H. 24 Highway
 * running from (-120, -45) to (20, -105) (extended seamlessly across the horizon)
 * directly past the Main Gate at (-45, -72).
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

  // Midpoint of exact highway segment (-120, -45) -> (20, -105) is (-50, -75)
  // Offset slightly perpendicular-north by 3.6 units so its southern carriageway shoulder
  // meets the Main Gate arch cleanly at (-45, -72) with zero overlap.
  const midX = (HIGHWAY_START[0] + HIGHWAY_END[0]) / 2;
  const midZ = (HIGHWAY_START[1] + HIGHWAY_END[1]) / 2;
  const perpNorthX = -Math.sin(HIGHWAY_ROT_Y) * 3.6;
  const perpNorthZ = -Math.cos(HIGHWAY_ROT_Y) * 3.6;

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

      {/* Main Manicured Campus Lawn Base covering the full diagonal SEG site */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0, 0]} receiveShadow>
        <planeGeometry args={[286, 224]} />
        <meshStandardMaterial
          map={textures.campusGrass}
          roughness={0.94}
          metalness={0.0}
        />
      </mesh>

      {/* Diagonal N.H. 24 (HIGHWAY) running through (-120, -45) -> (20, -105) */}
      <group
        position={[midX + perpNorthX, 0.02, midZ + perpNorthZ]}
        rotation={[0, HIGHWAY_ROT_Y, 0]}
      >
        {/* Dual-carriageway highway asphalt deck */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[520, 12.6]} />
          <meshStandardMaterial
            map={textures.highwayAsphalt}
            roughness={0.86}
            metalness={0.04}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Raised highway central concrete median divider */}
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[520, 0.28, 1.1]} />
          <meshStandardMaterial color="#b9b5ad" roughness={0.88} />
        </mesh>

        {/* White lane dashed markings on Eastbound & Westbound carriageways */}
        {[-3.4, 3.4].map((laneZ) =>
          Array.from({ length: 38 }, (_, i) => (
            <mesh
              key={`nh-${laneZ}-${i}`}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[-222 + i * 12, 0.025, laneZ]}
            >
              <planeGeometry args={[5.0, 0.2]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.7} />
            </mesh>
          )),
        )}

        {/* Solid edge shoulder lines */}
        {[-5.9, 5.9].map((edgeZ) => (
          <mesh
            key={`edge-${edgeZ}`}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.024, edgeZ]}
          >
            <planeGeometry args={[520, 0.22]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
        ))}

        {/* Flared asphalt service apron connecting N.H. 24 directly into Main Gate (-45, -72) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.2, 0.012, 8.2]} receiveShadow>
          <planeGeometry args={[20, 7.6]} />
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
