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
 * Pharmacy & Management Block
 * 3-storey laboratory & management block positioned between Architecture & Planning
 * and the Pharmacy Square Courtyard Block, facing its front parking bay (+Z).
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
  const width = 22;
  const depth = 17;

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
        stepsFront
        stepsWidth={8.5}
        materials={materials}
      />

      {/* Main laboratory & management block */}
      <mesh
        position={[0, plinthH + bodyH / 2, 0]}
        material={materials.stuccoWarmWhite}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width, bodyH, depth]} />
      </mesh>

      {/* Recessed central core bay in cool stone-grey stucco */}
      <mesh
        position={[0, plinthH + bodyH / 2 + 0.35, depth / 2 + 0.26]}
        material={materials.stuccoStoneGrey}
        castShadow
      >
        <boxGeometry args={[7.8, bodyH + 0.7, 0.95]} />
      </mesh>
      <mesh position={[0, plinthH + bodyH / 2 + 0.3, depth / 2 + 0.8]}>
        <boxGeometry args={[5.4, bodyH - 1.2, 0.16]} />
        <primitive object={materials.glassAtrium} attach="material" />
      </mesh>

      {/* Horizontal wrap-around sun-breaker bands */}
      {[1, 2, 3].map((lvl) => (
        <mesh
          key={lvl}
          position={[0, plinthH + lvl * floorHeight - 0.15, 0]}
          material={materials.concreteLight}
          castShadow
        >
          <boxGeometry args={[width + 0.95, 0.26, depth + 0.95]} />
        </mesh>
      ))}

      {/* Front (South) left & right lab window bays */}
      {[-7.2, 7.2].map((xOff) => (
        <group key={xOff} position={[xOff, 0, 0]}>
          <FacadeWindowBand
            width={5.6}
            floorCount={floors}
            floorHeight={floorHeight}
            baseY={plinthH}
            zOffset={depth / 2 + 0.05}
            facing="front"
            mullionCount={3}
            chajjaDepth={0.5}
            materials={materials}
          />
        </group>
      ))}

      {/* Back (North) full laboratory daylight facade */}
      <FacadeWindowBand
        width={width - 3.6}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={depth / 2 + 0.05}
        facing="back"
        mullionCount={6}
        chajjaDepth={0.5}
        materials={materials}
      />

      {/* Side windows */}
      <FacadeWindowBand
        width={depth - 4.4}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={width / 2 + 0.05}
        facing="left"
        mullionCount={3}
        materials={materials}
      />
      <FacadeWindowBand
        width={depth - 4.4}
        floorCount={floors}
        floorHeight={floorHeight}
        baseY={plinthH}
        zOffset={width / 2 + 0.05}
        facing="right"
        mullionCount={3}
        materials={materials}
      />

      {/* Shaded front arrival portico */}
      <group position={[0, plinthH, depth / 2 + 1.8]}>
        <mesh position={[0, 3.85, 0]} material={materials.sandstone} castShadow>
          <boxGeometry args={[9.4, 0.52, 3.4]} />
        </mesh>
        {[-3.9, 3.9].map((cx) => (
          <mesh key={cx} position={[cx, 1.9, 1.15]} material={materials.sandstone} castShadow>
            <boxGeometry args={[0.5, 3.8, 0.5]} />
          </mesh>
        ))}
        <FasciaSignPlaque
          title="PHARMACY & MANAGEMENT"
          subtitle="SANSKAR COLLEGE OF PHARMACY"
          width={8.8}
          height={1.1}
          position={[0, 4.65, 1.62]}
          bgColor="#1b3042"
          accentColor="#0d9488"
        />
      </group>

      {/* Rooftop fume-hood exhaust stacks */}
      <group position={[6.5, plinthH + bodyH + 1.1, -2]}>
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
        mumtyOffset={[-5.5, -2.5]}
      />
    </group>
  );
}
