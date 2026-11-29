import { useEffect, useMemo } from 'react';
import {
  GRID_ORIGIN_X,
  GRID_ORIGIN_Z,
  GRID_ROT_Y,
  LANDMARK_POSITIONS,
} from '../../data/campusLayout';
import {
  createAsphaltTexture,
  SharedCampusMaterials,
} from '../../utils/proceduralMaterials';

interface ParkingAreaProps {
  materials: SharedCampusMaterials;
  onSelect?: () => void;
}

interface ParkedCarSpec {
  x: number;
  z: number;
  rotY: number;
  color: string;
  isSuv?: boolean;
}

function ProceduralCar({ x, z, rotY, color, isSuv = false }: ParkedCarSpec) {
  const bodyH = isSuv ? 0.72 : 0.56;
  const cabinH = isSuv ? 0.62 : 0.48;
  const cabinL = isSuv ? 2.6 : 2.1;

  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.32 + bodyH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.76, bodyH, 4.1]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.52} />
      </mesh>
      <mesh position={[0, 0.32 + bodyH + cabinH / 2 - 0.04, isSuv ? -0.15 : -0.25]} castShadow>
        <boxGeometry args={[1.52, cabinH, cabinL]} />
        <meshStandardMaterial color={color} roughness={0.28} metalness={0.52} />
      </mesh>
      <mesh position={[0, 0.32 + bodyH + cabinH / 2 - 0.04, isSuv ? -0.15 : -0.25]}>
        <boxGeometry args={[1.56, cabinH * 0.74, cabinL + 0.06]} />
        <meshPhysicalMaterial
          color="#1e293b"
          roughness={0.12}
          metalness={0.2}
          clearcoat={1}
        />
      </mesh>
      {[
        [-0.86, 1.25],
        [0.86, 1.25],
        [-0.86, -1.25],
        [0.86, -1.25],
      ].map(([wx, wz], idx) => (
        <mesh key={idx} position={[wx, 0.32, wz]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.24, 12]} />
          <meshStandardMaterial color="#1f242a" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

function CampusBus({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 1.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.2, 2.2, 2.42]} />
        <meshStandardMaterial color="#eab308" roughness={0.34} metalness={0.22} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[9.26, 0.32, 2.46]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.4} metalness={0.2} />
      </mesh>
      <mesh position={[0.1, 1.88, 0]}>
        <boxGeometry args={[8.6, 0.88, 2.48]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.1} metalness={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0, 2.7, 0]} castShadow>
        <boxGeometry args={[3.4, 0.28, 1.55]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
      {[
        [-2.8, 1.18],
        [2.8, 1.18],
        [-2.8, -1.18],
        [2.8, -1.18],
      ].map(([wx, wz], idx) => (
        <mesh key={idx} position={[wx, 0.45, wz]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.45, 0.32, 14]} />
          <meshStandardMaterial color="#1e2228" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Complete SEG Blueprint Parking Zones:
 * 1. North Main Gate Parking Lot + Pitched-Roof Utility Shed ([-18, 0, -78] & [-4, 0, -78])
 * 2. Visitor Parking Bay just west of Main Gate Drive ([-62, 0, -81])
 * 3. Engineering & Admin West/East Side Faculty Parking Bays
 * 4. Pharmacy & Management Front Bay + Far-East Diagonal Parking Strip behind Pharmacy Courtyard
 */
export function ParkingArea({ materials, onSelect }: ParkingAreaProps) {
  const asphaltTex = useMemo(() => createAsphaltTexture(4, 3), []);

  useEffect(() => {
    return () => {
      asphaltTex.dispose();
    };
  }, [asphaltTex]);

  const northCars = useMemo<ParkedCarSpec[]>(
    () => [
      { x: -10, z: -4.2, rotY: 0, color: '#e2e8f0' },
      { x: -6.2, z: -4.2, rotY: 0, color: '#334155', isSuv: true },
      { x: -2.4, z: -4.2, rotY: 0, color: '#991b1b' },
      { x: 1.4, z: -4.2, rotY: 0, color: '#1e3a8a', isSuv: true },
      { x: 5.2, z: -4.2, rotY: 0, color: '#f8fafc' },
      { x: -8, z: 4.5, rotY: Math.PI, color: '#0f766e' },
      { x: -3.8, z: 4.5, rotY: Math.PI, color: '#cbd5e1', isSuv: true },
    ],
    [],
  );

  return (
    <group
      name="campus-parking-areas"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* === 1. NORTH MAIN GATE PARKING LOT ([-18, 0, -78]) === */}
      <group position={LANDMARK_POSITIONS.northParking} rotation={[0, 0.16, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]} receiveShadow>
          <planeGeometry args={[28, 17]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
        </mesh>
        {/* Painted stall lines */}
        {[-12, -8.2, -4.4, -0.6, 3.2, 7].map((lx) => (
          <mesh key={lx} rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.062, -4.2]}>
            <planeGeometry args={[0.14, 5.2]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
        ))}
        {/* Solar-steel shade canopy over north row */}
        <group position={[-2.5, 0, -4.2]}>
          {[-9, 0, 9].map((px) => (
            <mesh key={px} position={[px, 1.7, -2.2]} material={materials.metalCharcoal} castShadow receiveShadow>
              <boxGeometry args={[0.22, 3.4, 0.22]} />
            </mesh>
          ))}
          <mesh position={[0, 3.5, 0]} rotation={[0.12, 0, 0]} material={materials.solarPanel} castShadow receiveShadow>
            <boxGeometry args={[20.5, 0.14, 5.2]} />
          </mesh>
        </group>

        {northCars.map((c, i) => (
          <ProceduralCar key={`n-${i}`} {...c} />
        ))}
        <CampusBus position={[7.5, 0, 4.4]} rotationY={0} />
      </group>

      {/* === NORTH UTILITY / BUS SHED ([-4, 0, -78], matches OBB collider) === */}
      <group position={[-4, 0, -78]} rotation={[0, 0.16, 0]}>
        <mesh position={[0, 0.25, 0]} material={materials.granitePlinth} castShadow receiveShadow>
          <boxGeometry args={[12.2, 0.5, 17.6]} />
        </mesh>
        <mesh position={[0, 2.5, 0]} material={materials.stuccoStoneGrey} castShadow receiveShadow>
          <boxGeometry args={[11.4, 4.2, 16.8]} />
        </mesh>
        {/* Gabled corrugated steel roof */}
        <mesh position={[-3.0, 5.2, 0]} rotation={[0, 0, 0.24]} material={materials.concreteDark} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.2, 17.6]} />
        </mesh>
        <mesh position={[3.0, 5.2, 0]} rotation={[0, 0, -0.24]} material={materials.concreteDark} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.2, 17.6]} />
        </mesh>
      </group>

      {/* === 2. VISITOR PARKING BAY WEST OF MAIN GATE ENTRANCE === */}
      <group position={[-61.5, 0, -81]} rotation={[0, 0.17, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.044, 0]} receiveShadow>
          <planeGeometry args={[14, 7.5]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
        </mesh>
        {[-4.5, -1.5, 1.5, 4.5].map((lx) => (
          <mesh key={lx} rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.06, 0]}>
            <planeGeometry args={[0.14, 5.0]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
        ))}
        <ProceduralCar x={-3} z={0} rotY={0} color="#f1f5f9" />
        <ProceduralCar x={3} z={0} rotY={0} color="#475569" isSuv />
      </group>

      {/* === 3. GRID-ALIGNED INTERNAL FACULTY & ACADEMIC PARKING BAYS === */}
      <group position={[GRID_ORIGIN_X, 0, GRID_ORIGIN_Z]} rotation={[0, GRID_ROT_Y, 0]}>
        {/* Engineering West Side Parking Strip (u = 2.5, v = 35) */}
        <group position={[2.6, 0, 35]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.044, 0]} receiveShadow>
            <planeGeometry args={[5.8, 36]} />
            <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
          </mesh>
          {[-14, -10.5, -7, -3.5, 0, 3.5, 7, 10.5, 14].map((lz) => (
            <mesh key={lz} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, lz]}>
              <planeGeometry args={[4.8, 0.14]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
          ))}
          <ProceduralCar x={0.2} z={-12.2} rotY={Math.PI / 2} color="#e2e8f0" />
          <ProceduralCar x={0.2} z={-5.2} rotY={Math.PI / 2} color="#1e3a8a" isSuv />
          <ProceduralCar x={0.2} z={5.2} rotY={Math.PI / 2} color="#991b1b" />
          <ProceduralCar x={0.2} z={12.2} rotY={Math.PI / 2} color="#334155" />
        </group>

        {/* Engineering East Side Parking Strip (u = 48.2, v = 35) */}
        <group position={[48.2, 0, 35]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.044, 0]} receiveShadow>
            <planeGeometry args={[5.8, 36]} />
            <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
          </mesh>
          {[-14, -10.5, -7, -3.5, 0, 3.5, 7, 10.5, 14].map((lz) => (
            <mesh key={lz} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, lz]}>
              <planeGeometry args={[4.8, 0.14]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
          ))}
          <ProceduralCar x={-0.2} z={-8.8} rotY={-Math.PI / 2} color="#f8fafc" />
          <ProceduralCar x={-0.2} z={-1.8} rotY={-Math.PI / 2} color="#0f766e" isSuv />
          <ProceduralCar x={-0.2} z={8.8} rotY={-Math.PI / 2} color="#b45309" />
        </group>

        {/* Pharmacy & Management Front Parking Bay (u = 52, v = -9.5) */}
        <group position={[52, 0, -9.8]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.044, 0]} receiveShadow>
            <planeGeometry args={[16, 7.6]} />
            <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
          </mesh>
          {[-6, -3, 0, 3, 6].map((lx) => (
            <mesh key={lx} rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.06, 0]}>
              <planeGeometry args={[0.14, 5.2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
          ))}
          <ProceduralCar x={-4.5} z={0} rotY={0} color="#cbd5e1" />
          <ProceduralCar x={1.5} z={0} rotY={0} color="#1e293b" isSuv />
          <ProceduralCar x={4.5} z={0} rotY={0} color="#f8fafc" />
        </group>

        {/* Far-East Diagonal Parking Strip behind Pharmacy Courtyard Block (u = 104, v = -22) */}
        <group position={[104, 0, -22]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.044, 0]} receiveShadow>
            <planeGeometry args={[10, 26]} />
            <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
          </mesh>
          {[-10, -6.6, -3.2, 0.2, 3.6, 7, 10.4].map((lz) => (
            <mesh key={lz} rotation={[-Math.PI / 2, 0, 0]} position={[1.4, 0.06, lz]}>
              <planeGeometry args={[5.2, 0.14]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
            </mesh>
          ))}
          <ProceduralCar x={1.6} z={-8.2} rotY={-Math.PI / 2} color="#e2e8f0" />
          <ProceduralCar x={1.6} z={-1.4} rotY={-Math.PI / 2} color="#334155" isSuv />
          <ProceduralCar x={1.6} z={5.4} rotY={-Math.PI / 2} color="#991b1b" />
          <CampusBus position={[-1.5, 0, 2]} rotationY={Math.PI / 2} />
        </group>
      </group>
    </group>
  );
}
