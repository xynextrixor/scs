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
 * Pharmacy & Management Block (Mid-East Standalone Rectangular Block)
 * Exact dimensions: width = 24, depth = 32, positioned at (52, -4), rotated -28°.
 * West-facing arrival portico overlooks the Northeast Branch Road connecting to Central Roundabout.
 */
export function PharmacyBlock({
  position,
  rotationY = 0,
  materials,
  onSelect,
}: BuildingBlockProps) {
  const floorHeight = 3.65;
  const floors = 3;
  const plinthH = 0.75;
  const bodyH = floorHeight * floors;
  const width = 24;
  const depth = 32;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      name="block-pharmacy-mgmt"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      <BuildingPlinth
        width={width}
        depth={depth}
        height={plinthH}
        stepsFront={false}
        materials={materials}
      />

      {/* West-facing arrival steps toward Northeast Branch Road (-X) */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={`w-step-${i}`}
          position={[-width / 2 - 0.65 - i * 0.45, (plinthH / 3) * (3 - i) - plinthH / 6, 0]}
          material={materials.concreteLight}
          receiveShadow
          castShadow
        >
          <boxGeometry args={[0.5, plinthH / 3, 9.2 + i * 0.5]} />
        </mesh>
      ))}

      {/* Main 24 x 32 laboratory & management block */}
      <mesh
        position={[0, plinthH + bodyH / 2, 0]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, bodyH, depth]} />
      </mesh>

      {/* Recessed central core bay in cool stone-grey stucco on West (-X) facade */}
      <mesh
        position={[-width / 2 - 0.26, plinthH + bodyH / 2 + 0.35, 0]}
        material={materials.stuccoStoneGrey}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.95, bodyH + 0.7, 9.2]} />
      </mesh>
      <mesh position={[-width / 2 - 0.8, plinthH + bodyH / 2 + 0.3, 0]}>
        <boxGeometry args={[0.16, bodyH - 1.2, 6.4]} />
        <primitive object={materials.glassAtrium} attach="material" />
      </mesh>

      {/* Horizontal wrap-around sun-breaker bands */}
      {[1, 2, 3].map((lvl) => (
        <mesh
          key={lvl}
          position={[0, plinthH + lvl * floorHeight - 0.15, 0]}
          material={materials.concreteLight}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[width + 0.95, 0.26, depth + 0.95]} />
        </mesh>
      ))}

      {/* West (-X) flank window bays */}
      {[-9.6, 9.6].map((zOff) => (
        <group key={zOff} position={[0, 0, zOff]}>
          <FacadeWindowBand
            width={8.2}
            floorCount={floors}
            floorHeight={floorHeight}
            baseY={plinthH}
            zOffset={width / 2 + 0.05}
            facing="left"
            mullionCount={3}
            chajjaDepth={0.5}
            materials={materials}
          />
        </group>
      ))}

      {/* East (+X) full laboratory daylight facade */}
      <FacadeWindowBand
        width={depth - 4.4}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={width / 2 + 0.05}
        facing="right"
        mullionCount={7}
        chajjaDepth={0.5}
        materials={materials}
      />

      {/* North & South end facades */}
      <FacadeWindowBand
        width={width - 4.4}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={depth / 2 + 0.05}
        facing="front"
        mullionCount={5}
        materials={materials}
      />
      <FacadeWindowBand
        width={width - 4.4}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={depth / 2 + 0.05}
        facing="back"
        mullionCount={5}
        materials={materials}
      />

      {/* Shaded West Arrival Portico facing Northeast Branch Road (-X) */}
      <group position={[-width / 2 - 1.8, plinthH, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 3.85, 0]} material={materials.sandstone} castShadow receiveShadow>
          <boxGeometry args={[10.4, 0.52, 3.4]} />
        </mesh>
        {[-4.2, 4.2].map((cx) => (
          <mesh key={cx} position={[cx, 1.9, 1.15]} material={materials.sandstone} castShadow receiveShadow>
            <boxGeometry args={[0.5, 3.8, 0.5]} />
          </mesh>
        ))}
        <FasciaSignPlaque
          title="PHARMACY & MANAGEMENT"
          subtitle="SANSKAR COLLEGE OF PHARMACY"
          width={9.6}
          height={1.15}
          position={[0, 4.65, 1.62]}
          bgColor="#1b3042"
          accentColor="#0d9488"
        />
      </group>

      {/* Rooftop fume-hood exhaust stacks */}
      <group position={[6.5, plinthH + bodyH + 1.1, -6]}>
        {[-1.2, 0, 1.2].map((sx) => (
          <mesh key={sx} position={[sx, 0, 0]} material={materials.metalCharcoal} castShadow>
            <cylinderGeometry args={[0.24, 0.3, 2.0, 10]} />
          </mesh>
        ))}
      </group>

      <RooftopParapetAndUtilities
        width={width}
        depth={depth}
        roofY={plinthH + bodyH}
        materials={materials}
        hasSolar
        mumtyOffset={[-4.5, 4.5]}
      />
    </group>
  );
}
