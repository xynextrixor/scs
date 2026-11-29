import { Html } from '@react-three/drei';
import { BuildingId, CAMPUS_ZONES } from '../data/campusLayout';

interface CampusLabelsProps {
  visible: boolean;
  selectedZoneId: BuildingId | null;
  onSelectZone: (id: BuildingId) => void;
}

/**
 * Interactive 3D architectural markers anchored above each campus building and zone.
 * Clicking a label smoothly focuses the camera on that structure.
 */
export function CampusLabels({
  visible,
  selectedZoneId,
  onSelectZone,
}: CampusLabelsProps) {
  if (!visible) return null;

  return (
    <group name="campus-building-labels">
      {CAMPUS_ZONES.map((zone) => {
        const isActive = selectedZoneId === zone.id;
        return (
          <Html
            key={zone.id}
            position={zone.labelPosition}
            center
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              data-active={isActive}
              onClick={(e) => {
                e.stopPropagation();
                onSelectZone(zone.id);
              }}
              className="campus-label-btn px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap cursor-pointer tracking-tight focus-visible:outline-2 focus-visible:outline-amber-400"
              title={`Inspect ${zone.name}`}
            >
              {zone.shortLabel}
            </button>
          </Html>
        );
      })}
    </group>
  );
}
