import { useEffect, useMemo } from 'react';
import {
  CAMPUS_ROT_Y,
  HIGHWAY_ROT_Y,
  LANDMARK_POSITIONS,
  localToWorld,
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
        <boxGeometry args={[8.6, 2.2, 2.4]} />
        <meshStandardMaterial color="#eab308" roughness={0.34} metalness={0.22} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[8.66, 0.32, 2.44]} />
        <meshStandardMaterial color="#1e3a8a" roughness={0.4} metalness={0.2} />
      </mesh>
      <mesh position={[0.1, 1.88, 0]}>
        <boxGeometry args={[8.0, 0.88, 2.46]} />
        <meshPhysicalMaterial color="#1e293b" roughness={0.1} metalness={0.2} clearcoat={1} />
      </mesh>
      <mesh position={[0, 2.7, 0]} castShadow>
        <boxGeometry args={[3.2, 0.28, 1.55]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
      {[
        [-2.6, 1.18],
        [2.6, 1.18],
        [-2.6, -1.18],
        [2.6, -1.18],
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
 * Diagonal SEG Campus Parking Zones:
 * 1. Main Parking Lot just east of Main Gate at (-28, 0, -76) aligned with diagonal N.H. 24
 * 2. Pharmacy Courtyard North Parking Lot directly north of Pharmacy Courtyard Wing (78, 16)
 * 3. Faculty side parking bays beside Engineering & Admin Complex (14, 42)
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
      { x: -6.4, z: -2.8, rotY: 0, color: '#e2e8f0' },
      { x: -3.2, z: -2.8, rotY: 0, color: '#334155', isSuv: true },
      { x: 0.0, z: -2.8, rotY: 0, color: '#991b1b' },
      { x: 3.2, z: -2.8, rotY: 0, color: '#1e3a8a', isSuv: true },
      { x: 6.4, z: -2.8, rotY: 0, color: '#f8fafc' },
      { x: -5.4, z: 3.2, rotY: Math.PI, color: '#0f766e' },
    ],
    [],
  );

  // North-side parking apron directly north (local -Z) of Pharmacy Courtyard Wing (78, 16)
  const pharmacyNorthParkingPos = useMemo(
    () => localToWorld(LANDMARK_POSITIONS.pharmacyCourtyard, CAMPUS_ROT_Y, 0, 0, -21.5),
    [],
  );

  // East faculty parking strip beside Engineering/Admin complex (14, 42)
  const engEastParkingPos = useMemo(
    () => localToWorld(LANDMARK_POSITIONS.adminEngCenter, CAMPUS_ROT_Y, 22.2, 0, 0),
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
      {/* === 1. MAIN PARKING LOT EAST OF MAIN GATE AT (-28, 0, -76) === */}
      <group position={LANDMARK_POSITIONS.northParking} rotation={[0, HIGHWAY_ROT_Y, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]} receiveShadow>
          <planeGeometry args={[18, 11.8]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
        </mesh>
        {/* Painted stall lines */}
        {[-8, -4.8, -1.6, 1.6, 4.8, 8].map((lx) => (
          <mesh key={lx} rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.062, -2.8]}>
            <planeGeometry args={[0.14, 4.4]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
        ))}
        {/* Solar-steel shade canopy over north row */}
        <group position={[0, 0, -2.8]}>
          {[-6.5, 0, 6.5].map((px) => (
            <mesh key={px} position={[px, 1.65, -2.0]} material={materials.metalCharcoal} castShadow receiveShadow>
              <boxGeometry args={[0.2, 3.3, 0.2]} />
            </mesh>
          ))}
          <mesh position={[0, 3.4, 0]} rotation={[0.12, 0, 0]} material={materials.solarPanel} castShadow receiveShadow>
            <boxGeometry args={[15.6, 0.14, 4.6]} />
          </mesh>
        </group>

        {northCars.map((c, i) => (
          <ProceduralCar key={`n-${i}`} {...c} />
        ))}
        <CampusBus position={[3.2, 0, 3.2]} rotationY={0} />
      </group>

      {/* === 2. PHARMACY COURTYARD NORTH-SIDE PARKING LOT === */}
      <group position={pharmacyNorthParkingPos} rotation={[0, CAMPUS_ROT_Y, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]} receiveShadow>
          <planeGeometry args={[28, 10.5]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
        </mesh>
        {[-12, -8.5, -5, -1.5, 2, 5.5, 9, 12.5].map((lx) => (
          <mesh key={lx} rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.062, -1.4]}>
            <planeGeometry args={[0.14, 5.0]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
        ))}
        <ProceduralCar x={-10.2} z={-1.4} rotY={0} color="#e2e8f0" />
        <ProceduralCar x={-6.7} z={-1.4} rotY={0} color="#334155" isSuv />
        <ProceduralCar x={-3.2} z={-1.4} rotY={0} color="#991b1b" />
        <ProceduralCar x={3.8} z={-1.4} rotY={0} color="#1e3a8a" isSuv />
        <ProceduralCar x={7.2} z={-1.4} rotY={0} color="#f8fafc" />
        <ProceduralCar x={10.8} z={-1.4} rotY={0} color="#0f766e" />
      </group>

      {/* === 3. ENGINEERING & ADMIN EAST FACULTY PARKING STRIP === */}
      <group position={engEastParkingPos} rotation={[0, CAMPUS_ROT_Y, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.044, 0]} receiveShadow>
          <planeGeometry args={[5.4, 34]} />
          <meshStandardMaterial map={asphaltTex} roughness={0.88} metalness={0.04} />
        </mesh>
        {[-13.5, -10, -6.5, -3, 0.5, 4, 7.5, 11, 14.5].map((lz) => (
          <mesh key={lz} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, lz]}>
            <planeGeometry args={[4.6, 0.14]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
          </mesh>
        ))}
        <ProceduralCar x={-0.1} z={-11.8} rotY={-Math.PI / 2} color="#f8fafc" />
        <ProceduralCar x={-0.1} z={-4.8} rotY={-Math.PI / 2} color="#0f766e" isSuv />
        <ProceduralCar x={-0.1} z={2.2} rotY={-Math.PI / 2} color="#334155" />
        <ProceduralCar x={-0.1} z={9.2} rotY={-Math.PI / 2} color="#b45309" />
      </group>
    </group>
  );
}
