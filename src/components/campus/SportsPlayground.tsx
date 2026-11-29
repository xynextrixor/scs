import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  CAMPUS_ROT_Y,
  LANDMARK_POSITIONS,
} from '../../data/campusLayout';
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
 * Sports Ground & Cricket Pitch with Curved Stepped Concrete Amphitheater:
 * - Centered at (-32, 0, 8), tilted -28° (width: 48, depth: 62 envelope)
 * - Outer track & lush cricket turf chamfered neatly along the northeast diagonal boulevard
 *   so it fits cleanly between West Road, Central Diagonal Boulevard, and South Loop
 * - 22-yard central clay cricket pitch with white creases & wooden wickets
 * - 5-tier curved stepped concrete amphitheater positioned on the SE corner at (-14, 28)
 */
export function SportsPlayground({
  materials,
  onSelect,
}: SportsPlaygroundProps) {
  const pos = LANDMARK_POSITIONS.sportsGround;
  const amphiPos = LANDMARK_POSITIONS.amphitheater;

  const textures = useMemo(() => {
    return {
      turf: createGrassTexture(8, 10),
      trackPaver: createPaverTexture(10, 12),
    };
  }, []);

  // Chamfered diagonal field shape (48w x 62d envelope) that never overlaps Central Boulevard
  const { trackGeo, turfGeo } = useMemo(() => {
    const buildChamfered = (hw: number, hd: number, neCutX: number, neCutY: number) => {
      const s = new THREE.Shape();
      // Shape XY maps to local (X, -Z) after rotationX(-PI/2)
      // So +Y in Shape = -Z (North), -Y in Shape = +Z (South)
      s.moveTo(-hw, -hd); // SW
      s.lineTo(hw, -hd); // SE
      s.lineTo(hw, hd - neCutY); // East edge below NE chamfer
      s.lineTo(hw - neCutX, hd); // North edge left of NE chamfer
      s.lineTo(-hw, hd); // NW
      s.closePath();
      const geo = new THREE.ShapeGeometry(s);
      // Normalize UVs cleanly for RepeatWrapping CanvasTextures
      const uv = geo.attributes.uv;
      const posAttr = geo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        uv.setXY(
          i,
          (posAttr.getX(i) + hw) / (hw * 2),
          (posAttr.getY(i) + hd) / (hd * 2),
        );
      }
      uv.needsUpdate = true;
      return geo;
    };

    return {
      trackGeo: buildChamfered(22.5, 29.5, 19.5, 20.5),
      turfGeo: buildChamfered(20.6, 27.6, 18.2, 19.2),
    };
  }, []);

  useEffect(() => {
    return () => {
      textures.turf.dispose();
      textures.trackPaver.dispose();
      trackGeo.dispose();
      turfGeo.dispose();
    };
  }, [textures, trackGeo, turfGeo]);

  return (
    <group
      name="campus-sports-playground"
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
    >
      {/* Main Diagonal Cricket Field centered at (-32, 0, 8), rotated -28° */}
      <group position={pos} rotation={[0, CAMPUS_ROT_Y, 0]}>
        {/* Outer Sandstone Perimeter Track Collar */}
        <mesh
          geometry={trackGeo}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.032, 0]}
          receiveShadow
        >
          <meshStandardMaterial map={textures.trackPaver} color="#dfd2bd" roughness={0.88} />
        </mesh>

        {/* Manicured Athletic Cricket Turf Ground */}
        <mesh
          geometry={turfGeo}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.044, 0]}
          receiveShadow
        >
          <meshStandardMaterial map={textures.turf} color="#9cd48e" roughness={0.92} />
        </mesh>

        {/* Mowed Outfield Stripes */}
        {[-12, -4, 4, 12].map((sx) => (
          <mesh
            key={sx}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[sx, 0.049, 2.5]}
            receiveShadow
          >
            <planeGeometry args={[3.8, 36]} />
            <meshStandardMaterial map={textures.turf} color="#b2e6a4" roughness={0.94} />
          </mesh>
        ))}

        {/* Outer Chalk Cricket Boundary Oval */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.5, 0.056, 2]} receiveShadow>
          <ringGeometry args={[17.2, 17.6, 48]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.78} />
        </mesh>

        {/* Inner 30-Yard Fielding Circle */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.5, 0.056, 2]} receiveShadow>
          <ringGeometry args={[10.0, 10.25, 40]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.82} />
        </mesh>

        {/* Central 22-Yard Cricket Clay Pitch Strip (along field depth axis) */}
        <group position={[-1.5, 0, 2]} rotation={[0, Math.PI / 2, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.062, 0]} receiveShadow>
            <planeGeometry args={[14.5, 3.0]} />
            <meshStandardMaterial color="#cbb48c" roughness={0.92} />
          </mesh>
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

        {/* Athletic Floodlight Masts on safe perimeter corners */}
        {[
          [-21, -26],
          [-21, 26],
          [20, 26],
          [14, -10],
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

      {/* === 5-TIER CURVED STEPPED CONCRETE AMPHITHEATER AT SE CORNER (-14, 0, 28) === */}
      <group position={amphiPos} rotation={[0, CAMPUS_ROT_Y, 0]}>
        {[0, 1, 2, 3, 4].map((tier) => {
          const innerR = 7.5 + tier * 1.25;
          const outerR = innerR + 1.25;
          const h = 0.55 + tier * 0.56;
          const midR = (innerR + outerR) / 2;
          const arcSegments = 10;
          const startAng = -0.18;
          const totalAng = Math.PI * 0.58;
          return (
            <group key={`tier-${tier}`} position={[-7.5, 0, -7.5]}>
              {Array.from({ length: arcSegments }, (_, s) => {
                const a0 = startAng + (s / arcSegments) * totalAng;
                const a1 = startAng + ((s + 1) / arcSegments) * totalAng;
                const aMid = (a0 + a1) / 2;
                const segLen = midR * (a1 - a0) + 0.14;
                return (
                  <mesh
                    key={s}
                    position={[Math.cos(aMid) * midR, h / 2, Math.sin(aMid) * midR]}
                    rotation={[0, -aMid + Math.PI / 2, 0]}
                    material={tier % 2 === 0 ? materials.concreteLight : materials.stuccoStoneGrey}
                    castShadow
                    receiveShadow
                  >
                    <boxGeometry args={[segLen, h, 1.32]} />
                  </mesh>
                );
              })}
            </group>
          );
        })}

        {/* Curved Sandstone Rear Parapet Rim behind Top Tier */}
        <group position={[-7.5, 0, -7.5]}>
          {Array.from({ length: 10 }, (_, s) => {
            const r = 14.1;
            const a0 = -0.18 + (s / 10) * (Math.PI * 0.58);
            const a1 = -0.18 + ((s + 1) / 10) * (Math.PI * 0.58);
            const aMid = (a0 + a1) / 2;
            const segLen = r * (a1 - a0) + 0.14;
            return (
              <mesh
                key={`rim-${s}`}
                position={[Math.cos(aMid) * r, 3.3, Math.sin(aMid) * r]}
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

        {/* Pavilion Signboard facing the Cricket Ground */}
        <group position={[4.5, 0, 4.5]} rotation={[0, -Math.PI * 0.75, 0]}>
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
      </group>
    </group>
  );
}
