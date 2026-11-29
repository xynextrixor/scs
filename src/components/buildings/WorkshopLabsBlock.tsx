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
        <boxGeometry args={[16.8, 0.32, 12.2]} />
      </mesh>

      {/* Main High-Bay Workshop Hall */}
      <mesh
        position={[0, 3.2, -0.2]}
        material={materials.stuccoStoneGrey}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[15.0, 5.8, 10.4]} />
      </mesh>

      {/* Terracotta industrial dado stripe */}
      <mesh position={[0, 1.15, -0.2]} material={materials.terracotta} castShadow receiveShadow>
        <boxGeometry args={[15.2, 1.4, 10.6]} />
      </mesh>

      {/* Sloped Industrial Steel Roof Decks */}
      <mesh
        position={[0, 6.65, -2.7]}
        rotation={[-0.22, 0, 0]}
        material={materials.metalCharcoal}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[16.2, 0.24, 6.0]} />
      </mesh>
      <mesh
        position={[0, 6.65, 2.3]}
        rotation={[0.22, 0, 0]}
        material={materials.metalCharcoal}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[16.2, 0.24, 6.0]} />
      </mesh>

      {/* Rooftop Ventilation Ridge */}
      <mesh position={[0, 7.55, -0.2]} material={materials.concreteLight} castShadow receiveShadow>
        <boxGeometry args={[14.2, 0.55, 1.2]} />
      </mesh>

      {/* High Clerestory Workshop Windows with Dark Metal Frames */}
      <group position={[0, 4.9, 5.04]}>
        <mesh material={materials.glassAtrium} receiveShadow>
          <boxGeometry args={[12.4, 1.15, 0.12]} />
        </mesh>
        <mesh position={[0, 0.62, 0.05]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[12.7, 0.12, 0.22]} />
        </mesh>
        <mesh position={[0, -0.62, 0.05]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[12.7, 0.12, 0.22]} />
        </mesh>
        {[-6.2, -3.1, 0, 3.1, 6.2].map((mx) => (
          <mesh key={mx} position={[mx, 0, 0.05]} material={materials.metalCharcoal} castShadow>
            <boxGeometry args={[0.14, 1.28, 0.2]} />
          </mesh>
        ))}
      </group>

      {/* Dual Industrial Roll-Up Bay Shutters (flanking the center walk-in door) */}
      {[-4.7, 4.7].map((bx) => (
        <group key={bx} position={[bx, 2.0, 5.04]}>
          <mesh material={materials.concreteDark} castShadow receiveShadow>
            <boxGeometry args={[3.3, 3.6, 0.14]} />
          </mesh>
          <mesh position={[0, 1.85, 0.06]} material={materials.metalCharcoal} castShadow>
            <boxGeometry args={[3.55, 0.14, 0.24]} />
          </mesh>
        </group>
      ))}

      {/* Signage Plaque */}
      <FasciaSignPlaque
        title="WORKSHOP & LABS"
        subtitle="MECHANICAL & FABRICATION BAY"
        width={7.4}
        height={1.0}
        position={[0, 4.2, 5.2]}
        bgColor="#1e293b"
        accentColor="#d97706"
      />
    </group>
  );
}
