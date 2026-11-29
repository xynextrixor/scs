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
 * Administration & Central Library Block
 * Anchors the north edge of the flagship Admin-Engineering courtyard complex,
 * facing the Main Spine Boulevard & Central Roundabout on local -Z, while its
 * south colonnade looks directly into the landscaped central fountain quad.
 */
export function AdminBlock({
  position,
  rotationY = 0,
  materials,
  onSelect,
}: BuildingBlockProps) {
  const floorHeight = 3.6;
  const floors = 4;
  const plinthH = 0.8;
  const bodyH = floorHeight * floors;
  const totalW = 36;
  const totalD = 16;
  const wingW = 11;
  const wingD = 14.5;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      name="block-admin-library"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Grounded granite plinth with north arrival steps toward the Spine Boulevard */}
      <BuildingPlinth
        width={totalW}
        depth={totalD}
        height={plinthH}
        stepsFront={false}
        materials={materials}
      />

      {/* North ceremonial arrival steps (local -Z) */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={`n-step-${i}`}
          position={[0, (plinthH / 3) * (3 - i) - plinthH / 6, -totalD / 2 - 0.65 - i * 0.45]}
          material={materials.concreteLight}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[13 + i * 0.6, plinthH / 3, 0.5]} />
        </mesh>
      ))}

      {/* Central Pavilion Core */}
      <mesh
        position={[0, plinthH + bodyH / 2, 0.3]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[16, bodyH + 1.0, totalD - 0.8]} />
      </mesh>

      {/* Left & Right Symmetrical Administration & Library Wings */}
      {[-12.5, 12.5].map((xPos) => (
        <group key={xPos} position={[xPos, 0, 0.4]}>
          <mesh
            position={[0, plinthH + bodyH / 2, 0]}
            material={materials.stuccoCream}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[wingW, bodyH, wingD]} />
          </mesh>

          {/* Sandstone vertical corner pilasters on north face */}
          {[-wingW / 2 + 0.5, wingW / 2 - 0.5].map((px) => (
            <mesh
              key={px}
              position={[px, plinthH + bodyH / 2, -wingD / 2 - 0.12]}
              material={materials.sandstone}
              castShadow
            >
              <boxGeometry args={[1.0, bodyH, 0.32]} />
            </mesh>
          ))}

          {/* North (boulevard) and South (courtyard) ribbon windows */}
          <FacadeWindowBand
            width={wingW - 2.8}
            floorCount={floors}
            floorHeight={floorHeight}
            baseY={plinthH}
            zOffset={wingD / 2 + 0.04}
            facing="back"
            mullionCount={4}
            materials={materials}
          />
          <FacadeWindowBand
            width={wingW - 2.8}
            floorCount={floors}
            floorHeight={floorHeight}
            baseY={plinthH}
            zOffset={wingD / 2 + 0.04}
            facing="front"
            mullionCount={4}
            materials={materials}
          />
        </group>
      ))}

      {/* Central Full-Height Glazed Atrium Curtain Wall (North -Z & South Courtyard +Z) */}
      <group position={[0, plinthH + bodyH / 2 + 0.2, -totalD / 2 + 0.5]}>
        <mesh material={materials.glassAtrium}>
          <boxGeometry args={[11.6, bodyH - 0.4, 0.3]} />
        </mesh>
        {[1, 2, 3].map((lvl) => (
          <mesh
            key={lvl}
            position={[0, -bodyH / 2 + lvl * floorHeight - 0.2, -0.2]}
            material={materials.metalBronze}
          >
            <boxGeometry args={[12.0, 0.24, 0.24]} />
          </mesh>
        ))}
        {[-5.2, -2.6, 0, 2.6, 5.2].map((mx) => (
          <mesh key={mx} position={[mx, 0, -0.2]} material={materials.metalCharcoal}>
            <boxGeometry args={[0.18, bodyH, 0.24]} />
          </mesh>
        ))}
      </group>

      {/* Courtyard-facing glazed reading bay on South (+Z) */}
      <mesh position={[0, plinthH + bodyH / 2 + 0.2, totalD / 2 - 0.05]} material={materials.glassAtrium}>
        <boxGeometry args={[11.2, bodyH - 0.6, 0.24]} />
      </mesh>

      {/* Grand Double-Height Entrance Portico & Sandstone Colonnade on North (-Z) */}
      <group position={[0, plinthH, -totalD / 2 - 1.9]}>
        <mesh position={[0, 7.2, 0.35]} material={materials.sandstone} castShadow receiveShadow>
          <boxGeometry args={[14.6, 0.85, 4.6]} />
        </mesh>
        <mesh position={[0, 7.75, 0.2]} material={materials.stuccoWarmWhite} castShadow>
          <boxGeometry args={[15.2, 0.36, 5.0]} />
        </mesh>
        {[-5.8, -2.1, 2.1, 5.8].map((cx) => (
          <group key={cx} position={[cx, 0, -1.2]}>
            <mesh position={[0, 0.45, 0]} material={materials.granitePlinth}>
              <boxGeometry args={[1.05, 0.9, 1.05]} />
            </mesh>
            <mesh position={[0, 3.8, 0]} material={materials.sandstone} castShadow receiveShadow>
              <boxGeometry args={[0.78, 6.2, 0.78]} />
            </mesh>
            <mesh position={[0, 6.75, 0]} material={materials.concreteLight}>
              <boxGeometry args={[1.05, 0.28, 1.05]} />
            </mesh>
          </group>
        ))}
        <FasciaSignPlaque
          title="ADMINISTRATION & LIBRARY"
          subtitle="SANSKAR EDUCATIONAL GROUP · GHAZIABAD"
          width={11.8}
          height={1.4}
          position={[0, 7.35, -1.96]}
          rotationY={Math.PI}
          bgColor="#1c2430"
          accentColor="#c26538"
        />
      </group>

      {/* Central Rooftop Skylight Lantern & Crown */}
      <group position={[0, plinthH + bodyH + 1.0, 0.3]}>
        <mesh position={[0, 0.7, 0]} material={materials.sandstone} castShadow>
          <boxGeometry args={[15.6, 1.4, 15.6]} />
        </mesh>
        <mesh position={[0, 1.95, 0]} material={materials.glassAtrium}>
          <boxGeometry args={[10.2, 1.3, 7.6]} />
        </mesh>
        <mesh position={[0, 2.75, 0]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[11.4, 0.32, 8.8]} />
        </mesh>
      </group>

      {/* Wing Rooftops with parapets & solar arrays */}
      <group position={[-12.5, 0, 0.4]}>
        <RooftopParapetAndUtilities
          width={wingW}
          depth={wingD}
          roofY={plinthH + bodyH}
          materials={materials}
          hasSolar
          mumtyOffset={[-1.6, -1.2]}
        />
      </group>
      <group position={[12.5, 0, 0.4]}>
        <RooftopParapetAndUtilities
          width={wingW}
          depth={wingD}
          roofY={plinthH + bodyH}
          materials={materials}
          hasSolar
          mumtyOffset={[1.6, -1.2]}
        />
      </group>
    </group>
  );
}
