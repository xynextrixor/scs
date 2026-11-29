import { useEffect, useMemo } from 'react';
import { GRID_ROT_Y, LANDMARK_POSITIONS } from '../../data/campusLayout';
import {
  createGrassTexture,
  createPaverTexture,
  SharedCampusMaterials,
} from '../../utils/proceduralMaterials';
import { FasciaSignPlaque } from '../buildings/ArchitecturalPrimitives';

interface SportsPlaygroundProps {
  materials: SharedCampusMaterials;
  onSelect?: () => void;
}

/**
 * Sports Ground & Cricket Pitch with 5-Tier Curved Concrete Amphitheater Stand
 * Positioned at gridToWorld(-34, 34) aligned with the SEG blueprint grid:
 * - Lush 46m x 46m cricket turf with chalk boundary oval & 30-yard circle
 * - 22-yard clay cricket pitch with creases and wooden wickets
 * - Iconic 5-tier curved concrete amphitheater spectator gallery wrapping the SE arc
 * - Corner stadium floodlight masts
 */
export function SportsPlayground({
  materials,
  onSelect,
}: SportsPlaygroundProps) {
  const pos = LANDMARK_POSITIONS.sportsGround;

  const textures = useMemo(() => {
    return {
      turf: createGrassTexture(8, 8),
      trackPaver: createPaverTexture(10, 10),
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.turf.dispose();
      textures.trackPaver.dispose();
    };
  }, [textures]);

  return (
    <group
      name="campus-sports-playground"
      position={pos}
      rotation={[0, GRID_ROT_Y, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Outer Sandstone Perimeter Track / Walk Collar */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.032, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial map={textures.trackPaver} color="#dfd2bd" roughness={0.88} />
      </mesh>

      {/* Manicured Athletic Cricket Turf Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]} receiveShadow>
        <planeGeometry args={[46, 46]} />
        <meshStandardMaterial map={textures.turf} color="#9cd48e" roughness={0.92} />
      </mesh>

      {/* Subtle Mowed Outfield Stripes */}
      {[-15, -5, 5, 15].map((sx) => (
        <mesh key={sx} rotation={[-Math.PI / 2, 0, 0]} position={[sx, 0.049, 0]} receiveShadow>
          <planeGeometry args={[4.8, 45.2]} />
          <meshStandardMaterial map={textures.turf} color="#b2e6a4" roughness={0.94} />
        </mesh>
      ))}

      {/* Outer Chalk Cricket Boundary Oval */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.5, 0.058, -1.5]} receiveShadow>
        <ringGeometry args={[18.8, 19.2, 48]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.78} />
      </mesh>

      {/* Inner 30-Yard Fielding Circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.5, 0.058, -1.5]}>
        <ringGeometry args={[10.8, 11.05, 40]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
      </mesh>

      {/* Central 22-Yard Cricket Clay Pitch Strip (oriented along blueprint +u/-u) */}
      <group position={[-1.5, 0, -1.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.062, 0]} receiveShadow>
          <planeGeometry args={[14.5, 3.0]} />
          <meshStandardMaterial color="#cbb48c" roughness={0.92} />
        </mesh>
        {/* Bowling & Popping Crease White Lines + Wooden Wickets at Both Ends */}
        {[-5.6, 5.6].map((wx) => (
          <group key={wx} position={[wx, 0, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.068, 0]}>
              <planeGeometry args={[0.12, 2.7]} />
              <meshStandardMaterial color="#ffffff" roughness={0.7} />
            </mesh>
            {[-0.18, 0, 0.18].map((sz) => (
              <mesh key={sz} position={[0, 0.36, sz]} castShadow>
                <cylinderGeometry args={[0.024, 0.024, 0.72, 6]} />
                <meshStandardMaterial color="#e7d2ad" roughness={0.75} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* === ICONIC 5-TIER CURVED CONCRETE AMPHITHEATER SPECTATOR STAND (SE Corner) === */}
      <group position={[5.5, 0, 5.5]}>
        {[0, 1, 2, 3, 4].map((tier) => {
          const innerR = 11.6 + tier * 1.35;
          const outerR = innerR + 1.35;
          const h = 0.55 + tier * 0.58;
          const midR = (innerR + outerR) / 2;
          const arcSegments = 10;
          const startAng = 0.02;
          const totalAng = Math.PI * 0.48;
          return (
            <group key={`tier-${tier}`}>
              {Array.from({ length: arcSegments }, (_, s) => {
                const a0 = startAng + (s / arcSegments) * totalAng;
                const a1 = startAng + ((s + 1) / arcSegments) * totalAng;
                const aMid = (a0 + a1) / 2;
                const segLen = midR * (a1 - a0) + 0.12;
                return (
                  <mesh
                    key={s}
                    position={[Math.cos(aMid) * midR, h / 2, Math.sin(aMid) * midR]}
                    rotation={[0, -aMid + Math.PI / 2, 0]}
                    material={tier % 2 === 0 ? materials.concreteLight : materials.stuccoStoneGrey}
                    castShadow
                    receiveShadow
                  >
                    <boxGeometry args={[segLen, h, 1.4]} />
                  </mesh>
                );
              })}
            </group>
          );
        })}

        {/* Curved Sandstone Rear Parapet Rim behind Top Tier */}
        {Array.from({ length: 10 }, (_, s) => {
          const r = 18.6;
          const a0 = 0.02 + (s / 10) * (Math.PI * 0.48);
          const a1 = 0.02 + ((s + 1) / 10) * (Math.PI * 0.48);
          const aMid = (a0 + a1) / 2;
          const segLen = r * (a1 - a0) + 0.14;
          return (
            <mesh
              key={`rim-${s}`}
              position={[Math.cos(aMid) * r, 3.35, Math.sin(aMid) * r]}
              rotation={[0, -aMid + Math.PI / 2, 0]}
              material={materials.sandstone}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[segLen, 0.7, 0.45]} />
            </mesh>
          );
        })}
      </group>

      {/* Pavilion Signboard facing the Sports Ground */}
      <group position={[18.5, 0, 18.5]} rotation={[0, -Math.PI * 0.75, 0]}>
        <mesh position={[-2.2, 1.8, 0]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[0.16, 3.6, 0.16]} />
        </mesh>
        <mesh position={[2.2, 1.8, 0]} material={materials.metalCharcoal} castShadow>
          <boxGeometry args={[0.16, 3.6, 0.16]} />
        </mesh>
        <FasciaSignPlaque
          title="SPORTS GROUND & CRICKET PITCH"
          subtitle="SEG AMPHITHEATER GALLERY"
          width={5.6}
          height={0.95}
          position={[0, 3.2, 0.1]}
          bgColor="#1e293b"
          accentColor="#16a34a"
        />
      </group>

      {/* Four Corner Athletic Floodlight Masts */}
      {[
        [-22.5, -22.5],
        [22.5, -22.5],
        [-22.5, 22.5],
        [22.5, 22.5],
      ].map(([px, pz], idx) => (
        <group key={idx} position={[px, 0, pz]}>
          <mesh position={[0, 5.4, 0]} material={materials.metalCharcoal} castShadow>
            <cylinderGeometry args={[0.13, 0.2, 10.8, 8]} />
          </mesh>
          <mesh position={[0, 10.9, 0]} material={materials.concreteLight}>
            <boxGeometry args={[1.35, 0.5, 0.42]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
