import { SharedCampusMaterials } from '../../utils/proceduralMaterials';
import { FasciaSignPlaque } from './ArchitecturalPrimitives';

interface WorkshopLabsBlockProps {
  position: [number, number, number];
  rotationY?: number;
  materials: SharedCampusMaterials;
  onSelect?: () => void;
}

/**
 * North Campus Workshop & Technical Labs Compound (from SEG Blueprint):
 * Industrial high-bay engineering workshop with pitched metallic truss roof,
 * clerestory daylight vents, heavy steel roll-up bay doors, and side lab annex.
 */
export function WorkshopLabsBlock({
  position,
  rotationY = 0,
  materials,
  onSelect,
}: WorkshopLabsBlockProps) {
  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      name="workshop-and-labs"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Concrete workshop yard apron */}
      <mesh position={[0, 0.16, 0]} material={materials.concreteLight} receiveShadow>
        <boxGeometry args={[21, 0.32, 16]} />
      </mesh>

      {/* Main High-Bay Workshop Hall */}
      <mesh
        position={[0, 3.2, -0.8]}
        material={materials.stuccoStoneGrey}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[17.5, 5.8, 11.8]} />
      </mesh>

      {/* Terracotta industrial dado stripe */}
      <mesh position={[0, 1.15, -0.8]} material={materials.terracotta} castShadow receiveShadow>
        <boxGeometry args={[17.7, 1.4, 12.0]} />
      </mesh>

      {/* Sloped Industrial Steel Roof Decks */}
      <mesh
        position={[0, 6.65, -3.5]}
        rotation={[-0.22, 0, 0]}
        material={materials.metalCharcoal}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[18.8, 0.24, 6.8]} />
      </mesh>
      <mesh
        position={[0, 6.65, 1.9]}
        rotation={[0.22, 0, 0]}
        material={materials.metalCharcoal}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[18.8, 0.24, 6.8]} />
      </mesh>

      {/* Rooftop Ventilation Ridge */}
      <mesh position={[0, 7.55, -0.8]} material={materials.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[16.5, 0.55, 1.2]} />
      </mesh>

      {/* High Clerestory Workshop Windows with Dark Metal Frames */}
      <group position={[0, 4.9, 5.14]}>
        <mesh material={materials.glassAtrium} receiveShadow>
          <boxGeometry args={[14.5, 1.15, 0.12]} />
        </mesh>
        <mesh position={[0, 0.62, 0.05]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[14.8, 0.12, 0.22]} />
        </mesh>
        <mesh position={[0, -0.62, 0.05]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[14.8, 0.12, 0.22]} />
        </mesh>
        {[-7.3, -3.65, 0, 3.65, 7.3].map((mx) => (
          <mesh key={mx} position={[mx, 0, 0.05]} material={materials.metalCharcoal} castShadow>
            <boxGeometry args={[0.14, 1.28, 0.2]} />
          </mesh>
        ))}
      </group>

      {/* Dual Industrial Roll-Up Bay Shutters (flanking the center walk-in door) */}
      {[-5.5, 5.5].map((bx) => (
        <group key={bx} position={[bx, 2.0, 5.14]}>
          <mesh material={materials.concreteDark} castShadow receiveShadow>
            <boxGeometry args={[3.8, 3.6, 0.14]} />
          </mesh>
          <mesh position={[0, 1.85, 0.06]} material={materials.metalCharcoal} castShadow>
            <boxGeometry args={[4.05, 0.14, 0.24]} />
          </mesh>
        </group>
      ))}

      {/* Signage Plaque */}
      <FasciaSignPlaque
        title="WORKSHOP & LABS"
        subtitle="MECHANICAL & FABRICATION BAY"
        width={7.8}
        height={1.0}
        position={[0, 4.2, 5.28]}
        bgColor="#1e293b"
        accentColor="#d97706"
      />
    </group>
  );
}
