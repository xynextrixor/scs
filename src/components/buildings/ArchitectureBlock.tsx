import { SharedCampusMaterials } from '../../utils/proceduralMaterials';
import {
  BuildingPlinth,
  FacadeWindowBand,
  FasciaSignPlaque,
  RooftopParapetAndUtilities,
} from './ArchitecturalPrimitives';

interface BuildingBlockProps {
  position: [number, number, number];
  rotationY?: number;
  materials: SharedCampusMaterials;
  onSelect?: () => void;
}

/**
 * Sanskar College of Architecture & Planning
 * 3-storey contemporary studio block positioned northeast of the Central Roundabout
 * facing the Main Spine Boulevard (+Z in local blueprint grid).
 */
export function ArchitectureBlock({
  position,
  rotationY = 0,
  materials,
  onSelect,
}: BuildingBlockProps) {
  const floorHeight = 3.65;
  const plinthH = 0.75;
  const width = 24;
  const depth = 18;
  const lowerH = floorHeight * 2;
  const upperH = floorHeight;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      name="block-architecture"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      <BuildingPlinth
        width={width}
        depth={depth}
        height={plinthH}
        stepsFront
        stepsWidth={9}
        materials={materials}
      />

      {/* Ground + 1st floor base mass */}
      <mesh
        position={[0, plinthH + lowerH / 2, 0]}
        material={materials.stuccoCream}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, lowerH, depth]} />
      </mesh>

      {/* Stepped 2nd-floor cantilevered design studio box */}
      <mesh
        position={[2.4, plinthH + lowerH + upperH / 2, -0.35]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width - 4.8, upperH, depth - 1.2]} />
      </mesh>

      {/* Signature Terracotta Jaali screen panels facing the Main Spine (+Z) */}
      <mesh
        position={[-6.4, plinthH + lowerH / 2, depth / 2 + 0.3]}
        material={materials.jaaliTerracotta}
        castShadow
      >
        <boxGeometry args={[7.2, lowerH - 0.6, 0.38]} />
      </mesh>
      <mesh
        position={[8.4, plinthH + lowerH + upperH / 2, depth / 2 - 0.8]}
        material={materials.jaaliTerracotta}
        castShadow
      >
        <boxGeometry args={[5.4, upperH - 0.4, 0.36]} />
      </mesh>

      {/* Open rooftop studio exhibition terrace pergola on the west stepped roof */}
      <group position={[-9.4, plinthH + lowerH + 1.4, 0]}>
        {[-1.8, 1.8].map((px) =>
          [-5.5, 0, 5.5].map((pz) => (
            <mesh
              key={`${px}-${pz}`}
              position={[px, -0.35, pz]}
              material={materials.metalCharcoal}
              castShadow
            >
              <boxGeometry args={[0.22, 2.2, 0.22]} />
            </mesh>
          )),
        )}
        {[-5.5, -3.5, -1.5, 0.5, 2.5, 4.5, 6].map((pz) => (
          <mesh key={pz} position={[0, 0.85, pz]} material={materials.woodPergola} castShadow>
            <boxGeometry args={[4.2, 0.16, 0.2]} />
          </mesh>
        ))}
        <mesh position={[-2.1, -0.9, 0]} material={materials.glassAtrium}>
          <boxGeometry args={[0.1, 1.0, depth - 2.4]} />
        </mesh>
      </group>

      {/* South-facing (Spine Boulevard) studio window wing */}
      <group position={[5.2, 0, 0]}>
        <FacadeWindowBand
          width={11.5}
          floorCount={2}
          floorHeight={floorHeight}
          baseY={plinthH}
          zOffset={depth / 2 + 0.05}
          facing="front"
          mullionCount={4}
          materials={materials}
        />
      </group>

      {/* North-facing daylight studio windows */}
      <FacadeWindowBand
        width={width - 4.4}
        floorCount={2}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={depth / 2 + 0.05}
        facing="back"
        mullionCount={6}
        chajjaDepth={0.6}
        materials={materials}
      />
      <group position={[2.4, 0, -0.35]}>
        <FacadeWindowBand
          width={width - 7.4}
          floorCount={1}
          floorHeight={floorHeight}
          baseY={plinthH + lowerH}
          zOffset={(depth - 1.2) / 2 + 0.05}
          facing="back"
          mullionCount={5}
          chajjaDepth={0.7}
          materials={materials}
        />
      </group>

      {/* South Entry Portico facing Spine Boulevard (+Z) */}
      <group position={[0, plinthH, depth / 2 + 1.8]}>
        <mesh position={[0, 3.8, 0]} material={materials.terracotta} castShadow>
          <boxGeometry args={[9.4, 0.52, 3.4]} />
        </mesh>
        {[-3.9, 3.9].map((cx) => (
          <mesh key={cx} position={[cx, 1.9, 1.15]} material={materials.concreteDark} castShadow>
            <boxGeometry args={[0.45, 3.8, 0.45]} />
          </mesh>
        ))}
        <FasciaSignPlaque
          title="ARCHITECTURE & PLANNING"
          subtitle="SANSKAR COLLEGE OF ARCHITECTURE"
          width={8.8}
          height={1.1}
          position={[0, 4.6, 1.66]}
          bgColor="#292524"
          accentColor="#c26538"
        />
      </group>

      <group position={[2.4, 0, -0.35]}>
        <RooftopParapetAndUtilities
          width={width - 4.8}
          depth={depth - 1.2}
          roofY={plinthH + lowerH + upperH}
          materials={materials}
          hasSolar
          mumtyOffset={[4, 1.5]}
        />
      </group>
    </group>
  );
}
