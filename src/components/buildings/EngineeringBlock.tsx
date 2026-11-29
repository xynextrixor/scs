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
 * Sanskar College of Engineering & Technology
 * Anchors the south wing of the flagship quad complex (v=48), joined to
 * Administration & Library (v=22) via twin 3-storey courtyard arcade wings
 * framing a lush landscaped central fountain courtyard (local z = -13).
 */
export function EngineeringBlock({
  position,
  rotationY = 0,
  materials,
  onSelect,
}: BuildingBlockProps) {
  const floorHeight = 3.55;
  const floors = 4;
  const plinthH = 0.8;
  const bodyH = floorHeight * floors;
  const mainW = 36;
  const mainD = 16;
  const wingH = floorHeight * 3;
  const connectorZ = -15; // Meets AdminBlock centered 30 units north along local -Z

  const fins = [-14, -10.5, -7, -3.5, 0, 3.5, 7, 10.5, 14];

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      name="block-engineering"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Primary South Engineering Wing Plinth */}
      <BuildingPlinth
        width={mainW}
        depth={mainD}
        height={plinthH}
        stepsFront
        stepsWidth={11}
        materials={materials}
      />

      {/* Primary 4-storey academic block mass */}
      <mesh
        position={[0, plinthH + bodyH / 2, 0]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[mainW, bodyH, mainD]} />
      </mesh>

      {/* Terracotta architectural accent bands between floors */}
      {[1, 2, 3].map((lvl) => (
        <mesh
          key={lvl}
          position={[0, plinthH + lvl * floorHeight, 0]}
          material={materials.terracotta}
          castShadow
        >
          <boxGeometry args={[mainW + 0.32, 0.42, mainD + 0.32]} />
        </mesh>
      ))}

      {/* Rhythmic vertical brise-soleil concrete fins along south facade */}
      {fins.map((fx, i) => (
        <mesh
          key={`s-${i}`}
          position={[fx, plinthH + bodyH / 2, mainD / 2 + 0.42]}
          material={materials.concreteLight}
          castShadow
        >
          <boxGeometry args={[0.3, bodyH - 0.6, 0.85]} />
        </mesh>
      ))}

      {/* Window bands on south (front) and north (courtyard) facades */}
      <FacadeWindowBand
        width={mainW - 5}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={mainD / 2 + 0.04}
        facing="front"
        mullionCount={10}
        chajjaDepth={0.68}
        materials={materials}
      />
      <FacadeWindowBand
        width={mainW - 14}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={mainD / 2 + 0.04}
        facing="back"
        mullionCount={7}
        chajjaDepth={0.5}
        materials={materials}
      />

      {/* East & West Side Windows */}
      <FacadeWindowBand
        width={mainD - 4}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={mainW / 2 + 0.04}
        facing="left"
        mullionCount={4}
        chajjaDepth={0.5}
        materials={materials}
      />
      <FacadeWindowBand
        width={mainD - 4}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={mainW / 2 + 0.04}
        facing="right"
        mullionCount={4}
        chajjaDepth={0.5}
        materials={materials}
      />

      {/* South Entrance Cantilevered Canopy */}
      <group position={[0, plinthH, mainD / 2 + 1.8]}>
        <mesh position={[0, 4.1, 0]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[12.4, 0.45, 3.6]} />
        </mesh>
        {[-5.2, 5.2].map((cx) => (
          <mesh key={cx} position={[cx, 2.0, 1.3]} material={materials.metalCharcoal} castShadow>
            <cylinderGeometry args={[0.22, 0.26, 4.0, 12]} />
          </mesh>
        ))}
        <FasciaSignPlaque
          title="SANSKAR COLLEGE OF ENGINEERING"
          subtitle="ENGINEERING & TECHNOLOGY BLOCK"
          width={11.4}
          height={1.2}
          position={[0, 4.9, 1.72]}
          bgColor="#1e293b"
          accentColor="#c26538"
        />
      </group>

      {/* Twin West & East Courtyard Arcade Wings bridging Engineering to Admin & Library */}
      {[-15, 15].map((wx) => (
        <group key={`conn-${wx}`} position={[wx, 0, connectorZ]}>
          <mesh position={[0, plinthH / 2, 0]} material={materials.granitePlinth} receiveShadow>
            <boxGeometry args={[6.2, plinthH, 14.6]} />
          </mesh>
          <mesh
            position={[0, plinthH + wingH / 2, 0]}
            material={materials.stuccoCream}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[5.8, wingH, 14.2]} />
          </mesh>
          {/* Terracotta cornice band */}
          <mesh position={[0, plinthH + wingH + 0.25, 0]} material={materials.terracotta} castShadow>
            <boxGeometry args={[6.2, 0.5, 14.6]} />
          </mesh>
          {/* Courtyard-facing arcade windows */}
          <FacadeWindowBand
            width={11.0}
            floorCount={3}
            floorHeight={floorHeight}
            baseY={plinthH}
            zOffset={2.95}
            facing={wx < 0 ? 'right' : 'left'}
            mullionCount={4}
            chajjaDepth={0.45}
            materials={materials}
          />
          <FacadeWindowBand
            width={11.0}
            floorCount={3}
            floorHeight={floorHeight}
            baseY={plinthH}
            zOffset={2.95}
            facing={wx < 0 ? 'left' : 'right'}
            mullionCount={4}
            chajjaDepth={0.45}
            materials={materials}
          />
        </group>
      ))}

      {/* Central Landscaped Fountain Courtyard Quad between Admin & Engineering */}
      <group position={[0, 0.04, connectorZ]}>
        {/* Sandstone paved plaza */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[24.0, 14.6]} />
          <meshStandardMaterial color="#d2c3ad" roughness={0.86} />
        </mesh>

        {/* Four geometric turf lawn quadrants around cross walkways */}
        {[
          [-6.4, -3.6],
          [6.4, -3.6],
          [-6.4, 3.6],
          [6.4, 3.6],
        ].map(([lx, lz], i) => (
          <group key={`q-${i}`} position={[lx, 0.06, lz]}>
            <mesh receiveShadow>
              <boxGeometry args={[8.4, 0.14, 4.4]} />
              <meshStandardMaterial color="#4e8040" roughness={0.94} />
            </mesh>
            {/* Low stone garden kerb */}
            <mesh position={[0, -0.02, 0]} material={materials.concreteLight}>
              <boxGeometry args={[8.75, 0.12, 4.75]} />
            </mesh>
          </group>
        ))}

        {/* Central Circular Sandstone Fountain Pool matching the blueprint quad */}
        <mesh position={[0, 0.28, 0]} material={materials.sandstone} castShadow receiveShadow>
          <cylinderGeometry args={[2.5, 2.7, 0.56, 24]} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[2.1, 2.1, 0.2, 24]} />
          <meshPhysicalMaterial
            color="#3898b0"
            roughness={0.08}
            metalness={0.05}
            reflectivity={0.92}
            clearcoat={1}
          />
        </mesh>
        <mesh position={[0, 0.95, 0]} material={materials.sandstone} castShadow>
          <cylinderGeometry args={[0.35, 0.55, 1.1, 14]} />
        </mesh>
        <mesh position={[0, 1.48, 0]} material={materials.concreteLight} castShadow>
          <cylinderGeometry args={[1.0, 0.4, 0.24, 16]} />
        </mesh>
      </group>

      {/* Rooftop parapet, lift room & solar array */}
      <RooftopParapetAndUtilities
        width={mainW}
        depth={mainD}
        roofY={plinthH + bodyH}
        materials={materials}
        hasSolar
        mumtyOffset={[-8, -2]}
      />
    </group>
  );
}
