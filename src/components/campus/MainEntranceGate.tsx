import { SharedCampusMaterials } from '../../utils/proceduralMaterials';
import { FasciaSignPlaque } from '../buildings/ArchitecturalPrimitives';

interface MainEntranceGateProps {
  position: [number, number, number];
  rotationY?: number;
  materials: SharedCampusMaterials;
  onSelect?: () => void;
}

/**
 * Main Entrance & Security Gate (N.H. 24 Northern Campus Frontage)
 * Monumental sandstone pylons, overhead institutional fascia arch facing N.H. 24,
 * automated boom barriers, and the Security Guard Cabin stationed along the
 * inner west flank of the Entrance Boulevard (aligned with the enterable door at [-55.6, 0.44, -71]).
 */
export function MainEntranceGate({
  position,
  rotationY = 0.17,
  materials,
  onSelect,
}: MainEntranceGateProps) {
  return (
    <group
      name="main-entrance-gate"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Monumental Gateway Arch aligned with N.H. 24 at position */}
      <group position={position} rotation={[0, rotationY, 0]}>
        {/* Left & Right Sandstone Entrance Pylons */}
        {[-8.4, 8.4].map((px) => (
          <group key={px} position={[px, 0, 0]}>
            <mesh position={[0, 0.6, 0]} material={materials.granitePlinth} castShadow receiveShadow>
              <boxGeometry args={[3.2, 1.2, 3.0]} />
            </mesh>
            <mesh position={[0, 4.3, 0]} material={materials.sandstone} castShadow receiveShadow>
              <boxGeometry args={[2.6, 6.4, 2.4]} />
            </mesh>
            <mesh position={[0, 4.3, -1.22]} material={materials.stuccoWarmWhite}>
              <boxGeometry args={[0.9, 5.4, 0.12]} />
            </mesh>
            <mesh position={[0, 7.8, 0]} material={materials.stuccoWarmWhite} castShadow>
              <boxGeometry args={[3.1, 0.6, 2.9]} />
            </mesh>
            <mesh position={[0, 8.35, 0]} material={materials.metalCharcoal} castShadow>
              <boxGeometry args={[2.4, 0.5, 2.2]} />
            </mesh>
          </group>
        ))}

        {/* Grand Overhead Gateway Span & Cantilevered Roof Canopy */}
        <mesh position={[0, 7.35, 0]} material={materials.stuccoWarmWhite} castShadow receiveShadow>
          <boxGeometry args={[20.8, 1.65, 3.4]} />
        </mesh>
        <mesh position={[0, 8.35, 0]} material={materials.terracotta} castShadow>
          <boxGeometry args={[21.6, 0.4, 4.0]} />
        </mesh>

        {/* Highway-facing (-Z) & Campus-facing (+Z) Institutional Fascia Signage */}
        <FasciaSignPlaque
          title="SANSKAR EDUCATIONAL GROUP"
          subtitle="N.H. 24 · GHAZIABAD · MAIN CAMPUS GATE"
          width={15.2}
          height={1.45}
          position={[0, 7.35, -1.72]}
          rotationY={Math.PI}
          bgColor="#0f172a"
          accentColor="#d97706"
        />
        <FasciaSignPlaque
          title="SANSKAR EDUCATIONAL GROUP"
          subtitle="WELCOME TO SANSKAR CAMPUS"
          width={15.2}
          height={1.45}
          position={[0, 7.35, 1.72]}
          bgColor="#0f172a"
          accentColor="#d97706"
        />

        {/* Central Entry/Exit Median Divider Island inside Gate */}
        <group position={[0, 0, 0.5]}>
          <mesh position={[0, 0.25, 0]} material={materials.granitePlinth} receiveShadow>
            <boxGeometry args={[1.4, 0.5, 5.4]} />
          </mesh>
          {[-0.45, 0.45].map((bx, idx) => (
            <group key={bx} position={[bx, 0.5, -0.6]}>
              <mesh position={[0, 0.55, 0]} material={materials.metalCharcoal} castShadow>
                <boxGeometry args={[0.38, 1.1, 0.38]} />
              </mesh>
              <mesh
                position={[idx === 0 ? -1.8 : 1.8, 0.95, 0]}
                rotation={[0, 0, idx === 0 ? -0.35 : 0.08]}
                castShadow
              >
                <boxGeometry args={[3.6, 0.09, 0.09]} />
                <meshStandardMaterial color="#dc2626" roughness={0.4} metalness={0.2} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Open Wrought-Iron Gate Leaves */}
        {[-6.8, 6.8].map((gx) => (
          <group key={gx} position={[gx, 0, 1.4]} rotation={[0, gx < 0 ? -0.22 : 0.22, 0]}>
            <mesh position={[0, 1.35, 0]} material={materials.metalCharcoal} castShadow>
              <boxGeometry args={[0.14, 2.5, 3.2]} />
            </mesh>
            <mesh position={[0, 2.6, 0]} material={materials.metalBronze}>
              <boxGeometry args={[0.18, 0.14, 3.3]} />
            </mesh>
          </group>
        ))}

        {/* Flanking Wing Walls transitioning into N.H. 24 Boundary Walls */}
        {[-11.8, 11.8].map((wx) => (
          <group key={wx} position={[wx, 0, 0]}>
            <mesh position={[0, 1.35, 0]} material={materials.sandstone} castShadow receiveShadow>
              <boxGeometry args={[4.4, 2.7, 0.55]} />
            </mesh>
            <mesh position={[0, 2.8, 0]} material={materials.stuccoWarmWhite}>
              <boxGeometry args={[4.6, 0.22, 0.72]} />
            </mesh>
          </group>
        ))}
        {/* Inner Security Guard Cabin stationed flush on inner west flank of Entrance Boulevard */}
        <group position={[-7.8, 0, 6.2]} rotation={[0, 0, 0]}>
          <mesh position={[0, 0.22, 0]} material={materials.granitePlinth} receiveShadow>
            <boxGeometry args={[5.4, 0.44, 4.6]} />
          </mesh>
          <mesh position={[0, 1.75, 0]} material={materials.stuccoCream} castShadow receiveShadow>
            <boxGeometry args={[4.8, 2.7, 4.0]} />
          </mesh>
          {/* Observation windows facing highway & road */}
          <mesh position={[0, 1.95, -2.02]} material={materials.glassAtrium}>
            <boxGeometry args={[2.6, 1.1, 0.1]} />
          </mesh>
          <mesh position={[2.42, 1.95, -1.1]} material={materials.glassAtrium}>
            <boxGeometry args={[0.1, 1.1, 1.2]} />
          </mesh>
          {/* Overhanging modern terracotta sun roof */}
          <mesh position={[0, 3.25, 0]} material={materials.terracotta} castShadow receiveShadow>
            <boxGeometry args={[5.8, 0.34, 5.0]} />
          </mesh>
          <FasciaSignPlaque
            title="SECURITY"
            subtitle="MAIN GATE · CABIN"
            width={3.2}
            height={0.7}
            position={[2.92, 3.25, 0]}
            rotationY={Math.PI / 2}
            bgColor="#1e293b"
            accentColor="#d97706"
          />
        </group>
      </group>
    </group>
  );
}
