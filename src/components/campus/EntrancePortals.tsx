import {
  ENTRANCE_PORTALS,
  EnterableBuildingId,
} from '../../data/campusLayout';
import { SharedCampusMaterials } from '../../utils/proceduralMaterials';

interface EntrancePortalsProps {
  materials: SharedCampusMaterials;
  nearbyPortalId: EnterableBuildingId | null;
  onEnterBuilding: (id: EnterableBuildingId) => void;
}

/**
 * Architectural double-glass entrance doors with aluminum frames, push-bars,
 * welcome threshold mats, and subtle ground entry rings mounted flush on
 * every enterable campus structure (Blocks A-F, Canteen, Security Cabin).
 */
export function EntrancePortals({
  materials,
  nearbyPortalId,
  onEnterBuilding,
}: EntrancePortalsProps) {
  return (
    <group name="campus-entrance-portals">
      {ENTRANCE_PORTALS.map((portal) => {
        const isNearby = nearbyPortalId === portal.id;
        const isSmall = portal.id === 'main-gate';
        const doorW = isSmall ? 1.5 : 3.2;
        const doorH = isSmall ? 2.3 : 2.9;

        return (
          <group key={portal.id}>
            {/* Physical Double-Glass Architectural Doorway mounted on the facade */}
            <group
              position={portal.doorPosition}
              rotation={[0, portal.doorRotationY, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onEnterBuilding(portal.id);
              }}
            >
              {/* Outer aluminum portal frame */}
              <mesh
                position={[0, doorH / 2, 0]}
                material={materials.metalCharcoal}
                castShadow
              >
                <boxGeometry args={[doorW + 0.36, doorH + 0.24, 0.24]} />
              </mesh>
              {/* Left & Right Tempered Glass Door Leaves */}
              <mesh position={[-doorW * 0.25, doorH / 2, 0.06]}>
                <boxGeometry args={[doorW * 0.46, doorH - 0.16, 0.1]} />
                <meshPhysicalMaterial
                  color={isNearby ? '#38bdf8' : '#1e3a52'}
                  emissive={isNearby ? '#0284c7' : '#0c1a26'}
                  emissiveIntensity={isNearby ? 0.5 : 0.18}
                  roughness={0.1}
                  metalness={0.2}
                  clearcoat={1}
                />
              </mesh>
              <mesh position={[doorW * 0.25, doorH / 2, 0.06]}>
                <boxGeometry args={[doorW * 0.46, doorH - 0.16, 0.1]} />
                <meshPhysicalMaterial
                  color={isNearby ? '#38bdf8' : '#1e3a52'}
                  emissive={isNearby ? '#0284c7' : '#0c1a26'}
                  emissiveIntensity={isNearby ? 0.5 : 0.18}
                  roughness={0.1}
                  metalness={0.2}
                  clearcoat={1}
                />
              </mesh>
              {/* Brushed stainless push handles */}
              {[-0.18, 0.18].map((hx) => (
                <mesh
                  key={hx}
                  position={[hx, doorH * 0.46, 0.18]}
                  material={materials.concreteLight}
                >
                  <cylinderGeometry args={[0.03, 0.03, 0.72, 8]} />
                </mesh>
              ))}
              {/* Overhead doorway warm recessed downlight strip */}
              <mesh position={[0, doorH + 0.04, 0.22]}>
                <boxGeometry args={[doorW * 0.85, 0.08, 0.14]} />
                <meshStandardMaterial
                  color="#fef3c7"
                  emissive="#f59e0b"
                  emissiveIntensity={isNearby ? 1.4 : 0.55}
                />
              </mesh>
            </group>

            {/* Ground Entrance Threshold Marker Ring (clickable & highlights when character approaches) */}
            <group
              position={[
                portal.triggerPosition[0],
                0.08,
                portal.triggerPosition[2],
              ]}
              onClick={(e) => {
                e.stopPropagation();
                onEnterBuilding(portal.id);
              }}
            >
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.95, 1.28, 28]} />
                <meshStandardMaterial
                  color={isNearby ? '#f59e0b' : '#e2e8f0'}
                  emissive={isNearby ? '#d97706' : '#000000'}
                  emissiveIntensity={isNearby ? 0.85 : 0}
                  roughness={0.5}
                />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
                <circleGeometry args={[0.95, 28]} />
                <meshStandardMaterial
                  color={isNearby ? '#fbbf24' : '#334155'}
                  transparent
                  opacity={isNearby ? 0.32 : 0.16}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
