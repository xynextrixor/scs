import { useFrame } from '@react-three/fiber';
import { type RefObject } from 'react';
import * as THREE from 'three';
import { BuildingId, CAMPUS_ZONES } from '../data/campusLayout';

const _projVec = new THREE.Vector3();

interface CampusLabelProjectorProps {
  active: boolean;
  itemRefs: RefObject<Record<string, HTMLDivElement | null>>;
}

/**
 * Projects each campus zone's 3D anchor into 2D screen space inside R3F's frame loop
 * and updates DOM overlay transforms directly (zero React re-renders, zero nested roots).
 */
export function CampusLabelProjector({
  active,
  itemRefs,
}: CampusLabelProjectorProps) {
  useFrame(({ camera, size }) => {
    if (!active) return;
    const refs = itemRefs.current;
    if (!refs) return;

    const halfW = size.width * 0.5;
    const halfH = size.height * 0.5;

    for (let i = 0; i < CAMPUS_ZONES.length; i++) {
      const zone = CAMPUS_ZONES[i];
      const el = refs[zone.id];
      if (!el) continue;

      _projVec.set(
        zone.labelPosition[0],
        zone.labelPosition[1],
        zone.labelPosition[2],
      );
      _projVec.project(camera);

      // Hide markers behind the camera or far outside the viewport
      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const onScreen =
        inFront &&
        _projVec.x >= -1.15 &&
        _projVec.x <= 1.15 &&
        _projVec.y >= -1.15 &&
        _projVec.y <= 1.15;

      if (!onScreen) {
        if (el.style.opacity !== '0') {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
        continue;
      }

      const x = (_projVec.x + 1) * halfW;
      const y = (1 - _projVec.y) * halfH;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (el.style.opacity !== '1') {
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }
    }
  });

  return null;
}

interface CampusLabelsOverlayProps {
  visible: boolean;
  selectedZoneId: BuildingId | null;
  onSelectZone: (id: BuildingId) => void;
  itemRefs: RefObject<Record<string, HTMLDivElement | null>>;
}

/**
 * Native React 19 DOM overlay for interactive 3D building labels.
 * Replaces @react-three/drei <Html> to eliminate nested createRoot/unmount race conditions
 * and removeChild DOM errors when toggling labels or entering buildings.
 */
export function CampusLabelsOverlay({
  visible,
  selectedZoneId,
  onSelectZone,
  itemRefs,
}: CampusLabelsOverlayProps) {
  if (!visible) return null;

  return (
    <div
      aria-label="Campus building markers"
      className="pointer-events-none absolute inset-0 overflow-hidden z-10"
    >
      {CAMPUS_ZONES.map((zone) => {
        const isActive = selectedZoneId === zone.id;
        return (
          <div
            key={zone.id}
            ref={(node) => {
              if (itemRefs.current) {
                itemRefs.current[zone.id] = node;
              }
            }}
            className="absolute top-0 left-0 will-change-transform"
            style={{ opacity: 0, pointerEvents: 'none' }}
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
          </div>
        );
      })}
    </div>
  );
}
