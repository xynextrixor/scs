import {
  ChevronDown,
  ChevronUp,
  Compass,
  DoorOpen,
  Footprints,
  LogOut,
  Maximize2,
  Minimize2,
  Orbit,
  RotateCcw,
  Tag,
  X,
} from 'lucide-react';
import {
  BuildingId,
  CAMPUS_META,
  CAMPUS_ZONES,
  CameraPresetId,
  CharacterEmote,
  ENTRANCE_PORTALS,
  ENTRANCE_PORTAL_MAP,
  EnterableBuildingId,
  NavigationMode,
  ZONE_MAP,
  isEnterableZone,
} from '../data/campusLayout';

interface CampusHUDProps {
  navigationMode: NavigationMode;
  activeInteriorId: EnterableBuildingId | null;
  activePreset: CameraPresetId;
  selectedZoneId: BuildingId | null;
  nearbyPortalId: EnterableBuildingId | null;
  nearInteriorExit: boolean;
  activeEmote: CharacterEmote;
  crouching: boolean;
  showLabels: boolean;
  isFullscreen: boolean;
  isHudCollapsed: boolean;
  onSetNavigationMode: (mode: NavigationMode) => void;
  onTriggerEmote: (emote: CharacterEmote) => void;
  onToggleCrouch: () => void;
  onTriggerJump: () => void;
  onResetCamera: () => void;
  onTopDownCamera: () => void;
  onEntranceCamera: () => void;
  onSelectZone: (id: BuildingId) => void;
  onEnterBuilding: (id: EnterableBuildingId) => void;
  onExitBuilding: () => void;
  onClearSelection: () => void;
  onToggleLabels: () => void;
  onToggleFullscreen: () => void;
  onToggleHud: () => void;
}

/**
 * Viewport-first architectural HUD:
 * - Minimal top-left title lockup (updates cleanly when inside a building interior).
 * - Contextual Enter/Exit action button when the student stands near any doorway.
 * - Single unified collapsible bottom control dock (solid rgba surface,
 *   no backdrop-filter over WebGL, zero side-panel clutter).
 */
export function CampusHUD({
  navigationMode,
  activeInteriorId,
  activePreset,
  selectedZoneId,
  nearbyPortalId,
  nearInteriorExit,
  activeEmote,
  crouching,
  showLabels,
  isFullscreen,
  isHudCollapsed,
  onSetNavigationMode,
  onTriggerEmote,
  onToggleCrouch,
  onTriggerJump,
  onResetCamera,
  onTopDownCamera,
  onEntranceCamera,
  onSelectZone,
  onEnterBuilding,
  onExitBuilding,
  onClearSelection,
  onToggleLabels,
  onToggleFullscreen,
  onToggleHud,
}: CampusHUDProps) {
  const selectedZone = selectedZoneId ? ZONE_MAP[selectedZoneId] : null;
  const activeInterior = activeInteriorId
    ? ENTRANCE_PORTAL_MAP[activeInteriorId]
    : null;
  const nearbyPortal = nearbyPortalId ? ENTRANCE_PORTAL_MAP[nearbyPortalId] : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top-Left Minimal Architectural Title Lockup */}
      <header className="pointer-events-auto self-start rounded-xl border border-white/15 bg-[rgba(15,23,42,0.88)] px-4 py-2.5 text-slate-50 shadow-lg">
        <h1 className="text-base font-semibold tracking-tight text-white leading-tight whitespace-nowrap">
          {activeInterior ? activeInterior.interiorTitle : CAMPUS_META.title}
        </h1>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-300">
          {activeInterior ? (
            <>
              <span>{activeInterior.interiorSubtitle}</span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className="text-amber-300">Walkable 3D Interior</span>
            </>
          ) : (
            <>
              <span>{CAMPUS_META.institution}, Ghaziabad</span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className="font-mono-tabular text-slate-300">
                {CAMPUS_META.latitude.toFixed(4)}° N, {CAMPUS_META.longitude.toFixed(4)}° E
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className="text-amber-300">
                {navigationMode === 'walk' ? 'Character Walk Mode' : CAMPUS_META.layoutStatus}
              </span>
            </>
          )}
        </div>
      </header>

      {/* Bottom-Center Contextual Doorway Prompt + Collapsible Control Dock */}
      <div className="pointer-events-none flex flex-col items-center">
        {/* Contextual Doorway Prompt when character approaches an exterior entrance or interior exit */}
        {!activeInterior && nearbyPortal && (
          <button
            type="button"
            onClick={() => onEnterBuilding(nearbyPortal.id)}
            className="pointer-events-auto mb-2.5 inline-flex items-center gap-2 rounded-lg border border-amber-300/60 bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-xl hover:bg-amber-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <DoorOpen className="h-4 w-4" />
            Enter {nearbyPortal.label} (Press E)
          </button>
        )}

        {activeInterior && nearInteriorExit && (
          <button
            type="button"
            onClick={onExitBuilding}
            className="pointer-events-auto mb-2.5 inline-flex items-center gap-2 rounded-lg border border-emerald-300/60 bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xl hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="h-4 w-4" />
            Exit to Campus (Press E)
          </button>
        )}

        {/* Collapse / Expand Toggle Tab */}
        <button
          type="button"
          onClick={onToggleHud}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[rgba(15,23,42,0.9)] px-3 py-1 text-xs font-medium text-slate-200 hover:bg-[rgba(30,41,59,0.96)] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          aria-expanded={!isHudCollapsed}
        >
          {isHudCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              Show Controls
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              Hide Controls
            </>
          )}
        </button>

        {/* Main Bottom Dock Container */}
        {!isHudCollapsed && (
          <div className="pointer-events-auto w-full max-w-[980px] rounded-xl border border-white/15 bg-[rgba(15,23,42,0.92)] text-slate-100 shadow-2xl">
            {/* Selected Building Detail Strip (Exterior Orbit/Walk) */}
            {!activeInterior && selectedZone && (
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-2.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-300">
                    <span className="font-semibold text-white">
                      {selectedZone.code} — {selectedZone.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-500">
                      ·
                    </span>
                    <span>{selectedZone.category}</span>
                    {selectedZone.floors && (
                      <>
                        <span aria-hidden="true" className="text-slate-500">
                          ·
                        </span>
                        <span className="text-amber-300">{selectedZone.floors}</span>
                      </>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400 truncate">
                    {selectedZone.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isEnterableZone(selectedZone.id) && (
                    <button
                      type="button"
                      onClick={() => onEnterBuilding(selectedZone.id as EnterableBuildingId)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-500 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <DoorOpen className="h-3.5 w-3.5" />
                      Enter Interior
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClearSelection}
                    className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                    aria-label="Close building details"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Primary Controls Row — Adapts cleanly for Interior vs Exterior Campus */}
            {activeInterior ? (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onExitBuilding}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Exit building back to campus (Esc)"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Exit to Campus
                  </button>

                  <label htmlFor="interior-switch-select" className="sr-only">
                    Switch building interior
                  </label>
                  <select
                    id="interior-switch-select"
                    value={activeInterior.id}
                    onChange={(e) =>
                      onEnterBuilding(e.target.value as EnterableBuildingId)
                    }
                    className="rounded-lg border border-white/15 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-100 focus:border-amber-500 focus:outline-none cursor-pointer"
                  >
                    {ENTRANCE_PORTALS.map((portal) => (
                      <option key={portal.id} value={portal.id}>
                        Inside: {portal.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleFullscreen}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/90 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {isFullscreen ? (
                      <>
                        <Minimize2 className="h-3.5 w-3.5" />
                        Exit Fullscreen
                      </>
                    ) : (
                      <>
                        <Maximize2 className="h-3.5 w-3.5" />
                        Fullscreen
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                {/* Mode Toggle: Orbit vs Character Walk Mode */}
                <div className="flex items-center gap-1 rounded-lg bg-slate-800/90 p-1">
                  <button
                    type="button"
                    onClick={() => onSetNavigationMode('orbit')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      navigationMode === 'orbit'
                        ? 'bg-amber-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                    title="Architectural orbit camera (V)"
                  >
                    <Orbit className="h-3.5 w-3.5" />
                    Orbit
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetNavigationMode('walk')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      navigationMode === 'walk'
                        ? 'bg-amber-600 text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                    title="Walk campus as 3D student character (V or WASD)"
                  >
                    <Footprints className="h-3.5 w-3.5" />
                    Walk Character
                  </button>
                </div>

                {/* Camera Preset Buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onResetCamera}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      navigationMode === 'orbit' && activePreset === 'overview'
                        ? 'bg-slate-700 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                    }`}
                    title="Reset camera to default overview (R)"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>

                  <button
                    type="button"
                    onClick={onTopDownCamera}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      navigationMode === 'orbit' && activePreset === 'topdown'
                        ? 'bg-slate-700 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                    }`}
                    title="Top-down masterplan view (T)"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Top-Down
                  </button>

                  <button
                    type="button"
                    onClick={onEntranceCamera}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      navigationMode === 'orbit' && activePreset === 'entrance'
                        ? 'bg-slate-700 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    Entrance
                  </button>
                </div>

                {/* Enterable Buildings & Zones Dropdown */}
                <div className="flex items-center gap-1.5">
                  <label htmlFor="campus-zone-select" className="sr-only">
                    Focus or enter campus building
                  </label>
                  <select
                    id="campus-zone-select"
                    value={selectedZoneId ?? ''}
                    onChange={(e) => {
                      const val = e.target.value as BuildingId | '';
                      if (val) onSelectZone(val);
                    }}
                    className="rounded-lg border border-white/15 bg-slate-800 px-2.5 py-2 text-xs font-medium text-slate-100 focus:border-amber-500 focus:outline-none cursor-pointer max-w-[205px]"
                  >
                    <option value="" disabled>
                      Inspect / Enter Building...
                    </option>
                    {CAMPUS_ZONES.map((zone) => (
                      <option key={zone.id} value={zone.id}>
                        {zone.code} — {zone.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Labels & Fullscreen */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onToggleLabels}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      showLabels
                        ? 'bg-slate-700 text-amber-300 border border-amber-500/40'
                        : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                    }`}
                    aria-pressed={showLabels}
                    title="Toggle 3D building labels (L)"
                  >
                    <Tag className="h-3.5 w-3.5" />
                    {showLabels ? 'Labels' : 'Labels Off'}
                  </button>

                  <button
                    type="button"
                    onClick={onToggleFullscreen}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800/90 px-2.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    title="Toggle fullscreen mode"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="h-3.5 w-3.5" />
                    ) : (
                      <Maximize2 className="h-3.5 w-3.5" />
                    )}
                    {isFullscreen ? 'Exit' : 'Fullscreen'}
                  </button>
                </div>
              </div>
            )}

            {/* Character Actions & Expressive Emotes Strip (visible in Walk Mode & Interiors) */}
            {(navigationMode === 'walk' || activeInterior !== null) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-3 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-400 pr-1 whitespace-nowrap">
                    Actions
                  </span>
                  <button
                    type="button"
                    onClick={onTriggerJump}
                    className="rounded-md bg-slate-800/90 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                    title="Jump (Space)"
                  >
                    Jump
                  </button>
                  <button
                    type="button"
                    onClick={onToggleCrouch}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      crouching
                        ? 'bg-amber-600 text-white'
                        : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                    }`}
                    title="Toggle crouch / sneak (C)"
                  >
                    {crouching ? 'Stand Up' : 'Crouch'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-400 pr-1 whitespace-nowrap">
                    Emotes
                  </span>
                  {(
                    [
                      ['wave', '1 · Wave'],
                      ['phone', '2 · Phone'],
                      ['cheer', '3 · Cheer'],
                      ['sit', '4 · Sit'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onTriggerEmote(activeEmote === id ? 'none' : id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        activeEmote === id
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quiet Controls Hint Footer */}
            <div className="hidden sm:flex items-center justify-between border-t border-white/10 px-4 py-1.5 text-[11px] text-slate-400">
              {activeInterior ? (
                <span>
                  WASD to walk · Shift sprint · Space jump · C crouch · 1–4 emotes · Drag mouse to look · E / Esc to exit
                </span>
              ) : navigationMode === 'walk' ? (
                <span>
                  WASD to walk · Shift sprint · Space jump · C crouch · 1–4 emotes · Walk to any building door &amp; press E
                </span>
              ) : (
                <span>
                  Drag to rotate · Right-drag to pan · Scroll to zoom · Click any door or press WASD to walk as student
                </span>
              )}
              <span className="font-mono-tabular text-slate-500">
                9 Enterable Buildings
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
