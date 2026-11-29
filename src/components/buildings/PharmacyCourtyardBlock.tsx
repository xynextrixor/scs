import { SharedCampusMaterials } from '../../utils/proceduralMaterials';
import {
  BuildingPlinth,
  FacadeWindowBand,
  FasciaSignPlaque,
} from './ArchitecturalPrimitives';

interface PharmacyCourtyardBlockProps {
  position: [number, number, number];
  rotationY?: number;
  materials: SharedCampusMaterials;
  onSelect?: () => void;
}

/**
 * Far-East Square Courtyard Block (from SEG Blueprint):
 * Iconic 24m x 24m hollow-square academic block surrounding a central
 * open-to-sky landscaped atrium court, with wrap-around sandstone parapets,
 * sun-shading chajjas, and shaded front portico overlooking the boulevard.
 */
export function PharmacyCourtyardBlock({
  position,
  rotationY = 0,
  materials,
  onSelect,
}: PharmacyCourtyardBlockProps) {
  const outer = 23.6;
  const wingT = 6.2; // Thickness of each of the 4 perimeter wings (inner court = 11.2 x 11.2)
  const plinthH = 0.75;
  const floorH = 3.6;
  const floors = 3;
  const bodyH = floorH * floors;
  const half = outer / 2;
  const wingOffset = half - wingT / 2;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      name="pharmacy-courtyard-block"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      <BuildingPlinth
        width={outer}
        depth={outer}
        height={plinthH}
        stepsFront
        stepsWidth={8}
        materials={materials}
      />

      {/* Central Open-Sky Landscaped Atrium Courtyard Floor & Fountain Planter */}
      <mesh position={[0, plinthH + 0.08, 0]} receiveShadow>
        <boxGeometry args={[outer - wingT * 2 + 0.4, 0.16, outer - wingT * 2 + 0.4]} />
        <meshStandardMaterial color="#518440" roughness={0.94} />
      </mesh>
      <mesh position={[0, plinthH + 0.45, 0]} material={materials.sandstone} castShadow>
        <cylinderGeometry args={[2.1, 2.3, 0.7, 20]} />
      </mesh>
      <mesh position={[0, plinthH + 0.85, 0]}>
        <cylinderGeometry args={[1.65, 1.65, 0.1, 20]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.12} metalness={0.2} />
      </mesh>

      {/* Four Perimeter Building Wings Forming the Hollow Square */}
      {/* South & North Wings */}
      {[wingOffset, -wingOffset].map((wz, idx) => (
        <mesh
          key={`sn-${idx}`}
          position={[0, plinthH + bodyH / 2, wz]}
          material={materials.stuccoCream}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[outer, bodyH, wingT]} />
        </mesh>
      ))}
      {/* West & East Wings */}
      {[-wingOffset, wingOffset].map((wx, idx) => (
        <mesh
          key={`we-${idx}`}
          position={[wx, plinthH + bodyH / 2, 0]}
          material={materials.stuccoWarmWhite}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[wingT, bodyH, outer - wingT * 2]} />
        </mesh>
      ))}

      {/* Four Facade Window Bands */}
      <FacadeWindowBand
        width={outer - 4.4}
        floorCount={floors}
        floorHeight={floorH}
        baseY={plinthH}
        zOffset={half + 0.05}
        facing="front"
        mullionCount={6}
        materials={materials}
      />
      <FacadeWindowBand
        width={outer - 4.4}
        floorCount={floors}
        floorHeight={floorH}
        baseY={plinthH}
        zOffset={half + 0.05}
        facing="back"
        mullionCount={6}
        materials={materials}
      />
      <FacadeWindowBand
        width={outer - 4.4}
        floorCount={floors}
        floorHeight={floorH}
        baseY={plinthH}
        zOffset={half + 0.05}
        facing="left"
        mullionCount={6}
        materials={materials}
      />
      <FacadeWindowBand
        width={outer - 4.4}
        floorCount={floors}
        floorHeight={floorH}
        baseY={plinthH}
        zOffset={half + 0.05}
        facing="right"
        mullionCount={6}
        materials={materials}
      />

      {/* Signature Outer & Inner Parapet Cornice + Coping Ledges Framing the Square Atrium */}
      {[half - 0.25, -half + 0.25].map((z, i) => (
        <group key={`op-sn-${i}`}>
          <mesh position={[0, plinthH + bodyH + 0.55, z]} material={materials.sandstone} castShadow receiveShadow>
            <boxGeometry args={[outer + 0.6, 1.1, 0.55]} />
          </mesh>
          <mesh position={[0, plinthH + bodyH + 1.15, z]} material={materials.concreteDark} castShadow receiveShadow>
            <boxGeometry args={[outer + 0.85, 0.14, 0.72]} />
          </mesh>
        </group>
      ))}
      {[-half + 0.25, half - 0.25].map((x, i) => (
        <group key={`op-we-${i}`}>
          <mesh position={[x, plinthH + bodyH + 0.55, 0]} material={materials.sandstone} castShadow receiveShadow>
            <boxGeometry args={[0.55, 1.1, outer + 0.6]} />
          </mesh>
          <mesh position={[x, plinthH + bodyH + 1.15, 0]} material={materials.concreteDark} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.14, outer + 0.85]} />
          </mesh>
        </group>
      ))}

      {/* Inner Atrium Roof Overhang Rim */}
      {[half - wingT, -(half - wingT)].map((z, i) => (
        <mesh key={`ip-sn-${i}`} position={[0, plinthH + bodyH + 0.35, z]} material={materials.terracotta} castShadow receiveShadow>
          <boxGeometry args={[outer - wingT * 2 + 0.8, 0.7, 0.45]} />
        </mesh>
      ))}
      {[-(half - wingT), half - wingT].map((x, i) => (
        <mesh key={`ip-we-${i}`} position={[x, plinthH + bodyH + 0.35, 0]} material={materials.terracotta} castShadow receiveShadow>
          <boxGeometry args={[0.45, 0.7, outer - wingT * 2 + 0.8]} />
        </mesh>
      ))}

      {/* Boulevard-Facing Entrance Portico */}
      <group position={[0, plinthH, half + 1.8]}>
        <mesh position={[0, 3.8, 0]} material={materials.sandstone} castShadow receiveShadow>
          <boxGeometry args={[8.8, 0.5, 3.4]} />
        </mesh>
        {[-3.8, 3.8].map((cx) => (
          <mesh key={cx} position={[cx, 1.9, 1.2]} material={materials.sandstone} castShadow receiveShadow>
            <boxGeometry args={[0.5, 3.8, 0.5]} />
          </mesh>
        ))}
        <FasciaSignPlaque
          title="PHARMACY COURTYARD WING"
          subtitle="RESEARCH & SEMINAR BLOCK"
          width={8.2}
          height={1.05}
          position={[0, 4.55, 1.62]}
          bgColor="#1e293b"
          accentColor="#0d9488"
        />
      </group>
    </group>
  );
}
