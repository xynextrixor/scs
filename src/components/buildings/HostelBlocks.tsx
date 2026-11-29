import { SharedCampusMaterials } from '../../utils/proceduralMaterials';
import {
  BuildingPlinth,
  FacadeWindowBand,
  FasciaSignPlaque,
  RooftopParapetAndUtilities,
} from './ArchitecturalPrimitives';

interface HostelBlocksProps {
  courtyardPosition: [number, number, number];
  westWingPosition: [number, number, number];
  rotationY?: number;
  materials: SharedCampusMaterials;
  onSelect?: () => void;
}

/**
 * Hostel Block — Student Living (from SEG Blueprint):
 * Comprises BOTH signature residential structures on the southwest flank:
 * 1. Courtyard Hostel Block: 4-storey enclosed H/O-plan residence with central
 *    student courtyard lawn, balcony corridors, and north entrance portico.
 * 2. West Linear Stepped Hostel Wing: Long articulated 4-storey residential wing
 *    parallel to the Southwest Avenue overlooking the Cricket Ground.
 */
export function HostelBlocks({
  courtyardPosition,
  westWingPosition,
  rotationY = 0,
  materials,
  onSelect,
}: HostelBlocksProps) {
  const floorH = 3.3;
  const floors = 4;
  const bodyH = floorH * floors;
  const plinthH = 0.75;

  // Courtyard Hostel dimensions at (-58, 52)
  const cw = 24;
  const cd = 20;
  const wingT = 5.4;

  return (
    <group
      name="hostel-blocks-student-living"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* === 1. ENCLOSED COURTYARD HOSTEL BLOCK (Bottom-Left) === */}
      <group position={courtyardPosition} rotation={[0, rotationY, 0]}>
        <BuildingPlinth
          width={cw}
          depth={cd}
          height={plinthH}
          stepsFront={false}
          materials={materials}
        />

        {/* Interior student courtyard garden */}
        <mesh position={[0, plinthH + 0.08, 0]} receiveShadow>
          <boxGeometry args={[cw - wingT * 2 + 0.4, 0.16, cd - wingT * 2 + 0.4]} />
          <meshStandardMaterial color="#558c44" roughness={0.94} />
        </mesh>

        {/* North & South Hostel Wings */}
        {[-cd / 2 + wingT / 2, cd / 2 - wingT / 2].map((wz, idx) => (
          <mesh
            key={`h-sn-${idx}`}
            position={[0, plinthH + bodyH / 2, wz]}
            material={materials.stuccoCream}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[cw, bodyH, wingT]} />
          </mesh>
        ))}

        {/* West & East Hostel Wings */}
        {[-cw / 2 + wingT / 2, cw / 2 - wingT / 2].map((wx, idx) => (
          <mesh
            key={`h-we-${idx}`}
            position={[wx, plinthH + bodyH / 2, 0]}
            material={materials.stuccoWarmWhite}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[wingT, bodyH, cd - wingT * 2]} />
          </mesh>
        ))}

        {/* Terracotta Horizontal Balcony Spandrel Bands */}
        {[1, 2, 3].map((lvl) => (
          <group key={lvl} position={[0, plinthH + lvl * floorH - 0.15, 0]}>
            <mesh position={[0, 0, -cd / 2 - 0.25]} material={materials.terracotta} castShadow receiveShadow>
              <boxGeometry args={[cw + 0.4, 0.35, 0.55]} />
            </mesh>
            <mesh position={[0, 0, cd / 2 + 0.25]} material={materials.terracotta} castShadow receiveShadow>
              <boxGeometry args={[cw + 0.4, 0.35, 0.55]} />
            </mesh>
          </group>
        ))}

        {/* Student Dorm Window Bands */}
        <FacadeWindowBand
          width={cw - 4}
          floorCount={floors}
          floorHeight={floorH}
          baseY={plinthH}
          zOffset={cd / 2 + 0.05}
          facing="front"
          mullionCount={8}
          chajjaDepth={0.5}
          materials={materials}
        />
        <FacadeWindowBand
          width={cw - 4}
          floorCount={floors}
          floorHeight={floorH}
          baseY={plinthH}
          zOffset={cd / 2 + 0.05}
          facing="back"
          mullionCount={8}
          chajjaDepth={0.5}
          materials={materials}
        />

        {/* North-Facing Hostel Main Entry Portico (facing Cricket Ground / Avenue) */}
        <group position={[0, plinthH, -cd / 2 - 1.9]}>
          <mesh position={[0, 3.6, 0]} material={materials.sandstone} castShadow>
            <boxGeometry args={[9.2, 0.5, 3.6]} />
          </mesh>
          {[-3.8, 3.8].map((cx) => (
            <mesh key={cx} position={[cx, 1.8, -1.2]} material={materials.sandstone} castShadow>
              <boxGeometry args={[0.48, 3.6, 0.48]} />
            </mesh>
          ))}
          <FasciaSignPlaque
            title="HOSTEL BLOCK · STUDENT LIVING"
            subtitle="SANSKAR RESIDENTIAL HALLS"
            width={8.6}
            height={1.05}
            position={[0, 4.35, -1.72]}
            rotationY={Math.PI}
            bgColor="#1e293b"
            accentColor="#d97706"
          />
        </group>

        {/* Complete 4-Sided Roof Parapet Walls & Stone Coping Ledges */}
        {[-cd / 2 + 0.25, cd / 2 - 0.25].map((pz, i) => (
          <group key={`hp-sn-${i}`}>
            <mesh position={[0, plinthH + bodyH + 0.48, pz]} material={materials.sandstone} castShadow receiveShadow>
              <boxGeometry args={[cw + 0.4, 0.96, 0.45]} />
            </mesh>
            <mesh position={[0, plinthH + bodyH + 1.0, pz]} material={materials.concreteDark} castShadow receiveShadow>
              <boxGeometry args={[cw + 0.65, 0.14, 0.62]} />
            </mesh>
          </group>
        ))}
        {[-cw / 2 + 0.25, cw / 2 - 0.25].map((px, i) => (
          <group key={`hp-we-${i}`}>
            <mesh position={[px, plinthH + bodyH + 0.48, 0]} material={materials.sandstone} castShadow receiveShadow>
              <boxGeometry args={[0.45, 0.96, cd + 0.4]} />
            </mesh>
            <mesh position={[px, plinthH + bodyH + 1.0, 0]} material={materials.concreteDark} castShadow receiveShadow>
              <boxGeometry args={[0.62, 0.14, cd + 0.65]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === 2. WEST LINEAR STEPPED HOSTEL WING at (-75, 28) along West Road === */}
      <group position={westWingPosition} rotation={[0, rotationY, 0]}>
        <BuildingPlinth
          width={9.2}
          depth={34.8}
          height={plinthH}
          stepsFront={false}
          materials={materials}
        />

        {/* Main stepped residential wing */}
        <mesh
          position={[0, plinthH + bodyH / 2, 0]}
          material={materials.stuccoWarmWhite}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[8.4, bodyH, 33.8]} />
        </mesh>

        {/* Projecting Staircase & Balcony Bays on West (-X) outer flank away from West Road */}
        {[-11, 0, 11].map((bz) => (
          <mesh
            key={bz}
            position={[-4.9, plinthH + bodyH / 2, bz]}
            material={materials.sandstone}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.8, bodyH + 0.6, 5.6]} />
          </mesh>
        ))}

        {/* East-facing (Cricket Ground view) and West-facing dorm windows */}
        <FacadeWindowBand
          width={29}
          floorCount={floors}
          floorHeight={floorH}
          baseY={plinthH}
          zOffset={4.25}
          facing="right"
          mullionCount={9}
          chajjaDepth={0.5}
          materials={materials}
        />
        <FacadeWindowBand
          width={29}
          floorCount={floors}
          floorHeight={floorH}
          baseY={plinthH}
          zOffset={4.25}
          facing="left"
          mullionCount={9}
          chajjaDepth={0.5}
          materials={materials}
        />

        <RooftopParapetAndUtilities
          width={8.4}
          depth={33.8}
          roofY={plinthH + bodyH}
          materials={materials}
          hasSolar
          mumtyOffset={[0, -5]}
        />
      </group>
    </group>
  );
}
