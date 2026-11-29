import { useCallback, useEffect, useRef, useState } from 'react';
import { CampusHUD } from './components/CampusHUD';
import { CampusScene } from './components/CampusScene';
import {
  BuildingId,
  CAMERA_PRESETS,
  CHARACTER_DEFAULT_SPAWN,
  CameraPresetId,
  CameraTarget,
  CharacterEmote,
  ENTRANCE_PORTAL_MAP,
  EnterableBuildingId,
  NavigationMode,
  ZONE_MAP,
} from './data/campusLayout';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [navigationMode, setNavigationMode] = useState<NavigationMode>('orbit');
  const [activeInteriorId, setActiveInteriorId] =
    useState<EnterableBuildingId | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('overview');
  const [cameraGoal, setCameraGoal] = useState<CameraTarget>(CAMERA_PRESETS.overview);
  const [transitionNonce, setTransitionNonce] = useState(0);

  const [characterSpawn, setCharacterSpawn] = useState<[number, number, number]>(
    CHARACTER_DEFAULT_SPAWN,
  );
  const [characterYaw, setCharacterYaw] = useState(Math.PI);
  const [spawnNonce, setSpawnNonce] = useState(0);

  const [activeEmote, setActiveEmote] = useState<CharacterEmote>('none');
  const [emoteNonce, setEmoteNonce] = useState(0);
  const [crouching, setCrouching] = useState(false);
  const [jumpNonce, setJumpNonce] = useState(0);

  const [selectedZoneId, setSelectedZoneId] = useState<BuildingId | null>(null);
  const [nearbyPortalId, setNearbyPortalId] =
    useState<EnterableBuildingId | null>(null);
  const [nearInteriorExit, setNearInteriorExit] = useState(false);

  const [showLabels, setShowLabels] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHudCollapsed, setIsHudCollapsed] = useState(false);

  const flyTo = useCallback((preset: CameraPresetId, goal: CameraTarget) => {
    setNavigationMode('orbit');
    setActivePreset(preset);
    setCameraGoal(goal);
    setTransitionNonce((n) => n + 1);
  }, []);

  const handleResetCamera = useCallback(() => {
    setActiveInteriorId(null);
    setSelectedZoneId(null);
    flyTo('overview', CAMERA_PRESETS.overview);
  }, [flyTo]);

  const handleTopDownCamera = useCallback(() => {
    setActiveInteriorId(null);
    setSelectedZoneId(null);
    flyTo('topdown', CAMERA_PRESETS.topdown);
  }, [flyTo]);

  const handleEntranceCamera = useCallback(() => {
    setActiveInteriorId(null);
    setSelectedZoneId('main-gate');
    flyTo('entrance', CAMERA_PRESETS.entrance);
  }, [flyTo]);

  const handleSelectZone = useCallback(
    (id: BuildingId | null) => {
      if (!id) {
        setSelectedZoneId(null);
        return;
      }
      const zone = ZONE_MAP[id];
      if (!zone) return;
      setSelectedZoneId(id);
      if (navigationMode === 'orbit') {
        flyTo(id, zone.camera);
      }
    },
    [flyTo, navigationMode],
  );

  const handleEnterBuilding = useCallback((id: EnterableBuildingId) => {
    setActiveInteriorId(id);
    setSelectedZoneId(id);
    setNavigationMode('walk');
    setActiveEmote('none');
    setCrouching(false);
    setNearInteriorExit(false);
    setNearbyPortalId(null);
    setSpawnNonce((n) => n + 1);
  }, []);

  const handleExitBuilding = useCallback(() => {
    if (!activeInteriorId) return;
    const portal = ENTRANCE_PORTAL_MAP[activeInteriorId];
    setActiveInteriorId(null);
    setActiveEmote('none');
    setCrouching(false);
    setNearInteriorExit(false);
    setCharacterSpawn(portal.exitSpawn);
    setCharacterYaw(portal.exitYaw);
    setNavigationMode('walk');
    setSpawnNonce((n) => n + 1);
  }, [activeInteriorId]);

  const handleTriggerEmote = useCallback((emote: CharacterEmote) => {
    setNavigationMode('walk');
    setCrouching(false);
    setActiveEmote(emote);
    setEmoteNonce((n) => n + 1);
  }, []);

  const handleToggleCrouch = useCallback(() => {
    setNavigationMode('walk');
    setActiveEmote('none');
    setCrouching((c) => !c);
  }, []);

  const handleTriggerJump = useCallback(() => {
    setNavigationMode('walk');
    setActiveEmote('none');
    setCrouching(false);
    setJumpNonce((n) => n + 1);
  }, []);

  const handleAutoActivateWalk = useCallback(() => {
    setNavigationMode('walk');
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const el = containerRef.current ?? document.documentElement;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts:
  // 1-4 = Expressive Character Emotes (Wave, Phone, Cheer, Sit)
  // E = Enter nearby building / Exit interior door
  // Esc = Exit interior back to campus
  // V = Toggle Walk Character / Orbit Mode
  // R = Reset Overview, T = Top-Down, L = Labels, H = Hide/Show Controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();

      if (key === '1') {
        handleTriggerEmote(activeEmote === 'wave' ? 'none' : 'wave');
        return;
      }
      if (key === '2') {
        handleTriggerEmote(activeEmote === 'phone' ? 'none' : 'phone');
        return;
      }
      if (key === '3') {
        handleTriggerEmote(activeEmote === 'cheer' ? 'none' : 'cheer');
        return;
      }
      if (key === '4') {
        handleTriggerEmote(activeEmote === 'sit' ? 'none' : 'sit');
        return;
      }

      if (key === 'e') {
        if (activeInteriorId && nearInteriorExit) {
          handleExitBuilding();
        } else if (!activeInteriorId && nearbyPortalId) {
          handleEnterBuilding(nearbyPortalId);
        }
        return;
      }

      if (e.key === 'Escape' && activeInteriorId) {
        handleExitBuilding();
        return;
      }

      if (key === 'h') {
        setIsHudCollapsed((v) => !v);
        return;
      }

      if (activeInteriorId) return;

      if (key === 'v') {
        setNavigationMode((m) => (m === 'walk' ? 'orbit' : 'walk'));
      } else if (key === 'r') {
        handleResetCamera();
      } else if (key === 't') {
        handleTopDownCamera();
      } else if (key === 'l') {
        setShowLabels((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeEmote,
    activeInteriorId,
    nearInteriorExit,
    nearbyPortalId,
    handleEnterBuilding,
    handleExitBuilding,
    handleResetCamera,
    handleTopDownCamera,
    handleTriggerEmote,
  ]);

  return (
    <main
      ref={containerRef}
      className="relative h-screen w-screen overflow-hidden bg-[#dce8f4]"
    >
      <CampusScene
        navigationMode={navigationMode}
        activeInteriorId={activeInteriorId}
        cameraGoal={cameraGoal}
        transitionNonce={transitionNonce}
        characterSpawn={characterSpawn}
        characterYaw={characterYaw}
        spawnNonce={spawnNonce}
        activeEmote={activeEmote}
        emoteNonce={emoteNonce}
        crouching={crouching}
        jumpNonce={jumpNonce}
        showLabels={showLabels}
        selectedZoneId={selectedZoneId}
        nearbyPortalId={nearbyPortalId}
        nearInteriorExit={nearInteriorExit}
        onSelectZone={handleSelectZone}
        onEmoteClear={() => setActiveEmote('none')}
        onToggleCrouch={handleToggleCrouch}
        onNearbyPortalChange={setNearbyPortalId}
        onNearInteriorExitChange={setNearInteriorExit}
        onEnterBuilding={handleEnterBuilding}
        onExitBuilding={handleExitBuilding}
        onAutoActivateWalk={handleAutoActivateWalk}
      />

      <CampusHUD
        navigationMode={navigationMode}
        activeInteriorId={activeInteriorId}
        activePreset={activePreset}
        selectedZoneId={selectedZoneId}
        nearbyPortalId={nearbyPortalId}
        nearInteriorExit={nearInteriorExit}
        activeEmote={activeEmote}
        crouching={crouching}
        showLabels={showLabels}
        isFullscreen={isFullscreen}
        isHudCollapsed={isHudCollapsed}
        onSetNavigationMode={(mode) => {
          setNavigationMode(mode);
          if (mode === 'orbit') {
            setTransitionNonce((n) => n + 1);
          }
        }}
        onTriggerEmote={handleTriggerEmote}
        onToggleCrouch={handleToggleCrouch}
        onTriggerJump={handleTriggerJump}
        onResetCamera={handleResetCamera}
        onTopDownCamera={handleTopDownCamera}
        onEntranceCamera={handleEntranceCamera}
        onSelectZone={handleSelectZone}
        onEnterBuilding={handleEnterBuilding}
        onExitBuilding={handleExitBuilding}
        onClearSelection={() => setSelectedZoneId(null)}
        onToggleLabels={() => setShowLabels((v) => !v)}
        onToggleFullscreen={handleToggleFullscreen}
        onToggleHud={() => setIsHudCollapsed((v) => !v)}
      />
    </main>
  );
}
