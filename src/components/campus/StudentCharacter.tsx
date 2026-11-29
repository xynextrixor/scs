import { useFrame, useThree } from '@react-three/fiber';
import { type RefObject, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  CharacterEmote,
  ColliderBox,
  ColliderCircle,
  ENTRANCE_PORTALS,
  EnterableBuildingId,
  OrientedColliderBox,
} from '../../data/campusLayout';

// Pre-allocated math scratch vectors (zero per-frame GC allocations)
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _camOffset = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

interface CharacterBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface StudentCharacterProps {
  active: boolean;
  spawnPosition: [number, number, number];
  spawnYaw?: number;
  spawnNonce: number;
  bounds: CharacterBounds;
  boxColliders?: ColliderBox[];
  obbColliders?: OrientedColliderBox[];
  circleColliders?: ColliderCircle[];
  checkPortals?: boolean;
  exitDoorZ?: number;
  isSoftwareGl: boolean;
  characterPosRef: RefObject<THREE.Vector3>;
  activeEmote: CharacterEmote;
  emoteNonce: number;
  crouching: boolean;
  jumpNonce: number;
  onEmoteClear?: () => void;
  onToggleCrouch?: () => void;
  onNearbyPortalChange?: (portalId: EnterableBuildingId | null) => void;
  onNearInteriorExitChange?: (nearExit: boolean) => void;
  onAutoActivateWalk?: () => void;
}

/** Procedural soft radial contact shadow texture grounded directly under feet */
function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.58)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.25)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Crisp 16x16 pixel-art face CanvasTexture (THREE.NearestFilter) with
 * messy dark hair bangs, expressive dark eyes with white glints, warm skin shading,
 * and a neatly trimmed beard & mustache.
 */
function createPixelFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const palette: Record<string, string> = {
    H: '#18181b', // dark messy hair
    h: '#27272a', // hair highlight
    S: '#d9a47f', // warm skin base
    s: '#c98f68', // warm skin shade
    E: '#111827', // iris / pupil
    W: '#f8fafc', // eye glint
    B: '#231f20', // trimmed beard & eyebrows
    b: '#3b3330', // lighter stubble fade
    M: '#9c5a4c', // subtle mouth tone
  };

  const rows = [
    'HHhHHHhHHHHhHHHH',
    'HHHhhHHHHhHHHHhH',
    'HHhHSSHHhHSSHHHH',
    'HHSSSSSShSSSSSHH',
    'HSSBBBSSSSBBBSSH',
    'HSSSWESSSSWESSSH',
    'HSSSEESSSSEESSSH',
    'HSSSSSSsSSSSSSSH',
    'HSSSSSSsSSSSSSSH',
    'bSSSSBBBBBBSSSSb',
    'BSSSBBMMMMBBSSSB',
    'BSbBSSSSSSSSBbSB',
    'BBbBBBBBBBBBBbBB',
    'BBBBBBBBBBBBBBBB',
    'sBBBBBBBBBBBBBBs',
    'ssBBBBBBBBBBBBss',
  ];

  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const ch = rows[y][x];
      ctx.fillStyle = palette[ch] ?? '#d9a47f';
      ctx.fillRect(x, y, 1, 1);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface DustPuff {
  active: boolean;
  age: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

const DUST_POOL_SIZE = 10;

/**
 * Heavy-Animated Multi-Joint 3D Student Character:
 * - Full articulated hierarchy: Root -> Hips -> Spine/Torso -> Neck/Head,
 *   2-segment Shoulder + Forearm/Elbow arms, 2-segment Hip + Knee/Shin legs,
 *   secondary motion on backpack bounce and ID lanyard swing, plus handheld phone prop.
 * - Locomotion states with exponential blending:
 *   Idle (breathing + casual look-around), Walk (2-joint knee stride + counter-twist),
 *   Sprint (Shift: aggressive lean, pumping elbows, footstep dust), Crouch/Sneak (C),
 *   Jump + Mid-air tuck + Heavy Landing Compression (Space), and 4 story Emotes (1-4).
 */
export function StudentCharacter({
  active,
  spawnPosition,
  spawnYaw = Math.PI,
  spawnNonce,
  bounds,
  boxColliders = [],
  obbColliders = [],
  circleColliders = [],
  checkPortals = false,
  exitDoorZ,
  isSoftwareGl,
  characterPosRef,
  activeEmote,
  emoteNonce,
  crouching,
  jumpNonce,
  onEmoteClear,
  onToggleCrouch,
  onNearbyPortalChange,
  onNearInteriorExitChange,
  onAutoActivateWalk,
}: StudentCharacterProps) {
  const { camera, gl } = useThree();

  // Articulated rig refs
  const rootRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const hipsRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const backpackRef = useRef<THREE.Group>(null);
  const lanyardRef = useRef<THREE.Mesh>(null);
  const phoneRef = useRef<THREE.Group>(null);

  const leftHipRef = useRef<THREE.Group>(null);
  const leftKneeRef = useRef<THREE.Group>(null);
  const rightHipRef = useRef<THREE.Group>(null);
  const rightKneeRef = useRef<THREE.Group>(null);

  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);

  // Dust particle pool refs
  const dustMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const dustPoolRef = useRef<DustPuff[]>(
    Array.from({ length: DUST_POOL_SIZE }, () => ({
      active: false,
      age: 1,
      x: 0,
      y: -10,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
    })),
  );
  const dustCursorRef = useRef(0);

  // Input, kinematics & state refs
  const keysRef = useRef<Record<string, boolean>>({});
  const yawRef = useRef(spawnYaw);
  const camYawRef = useRef(spawnYaw - Math.PI);
  const camPitchRef = useRef(0.32);
  const camDistRef = useRef(10.5);
  const dragStateRef = useRef({ dragging: false, lastX: 0, lastY: 0 });

  const walkCycleRef = useRef(0);
  const lastStepHalfRef = useRef(0);
  const idleTimeRef = useRef(0);
  const emoteTimeRef = useRef(0);
  const turnBankRef = useRef(0);

  // Vertical jump physics & landing squash
  const posYRef = useRef(0);
  const velYRef = useRef(0);
  const groundedRef = useRef(true);
  const landSquashRef = useRef(0);

  const lastPortalRef = useRef<EnterableBuildingId | null>(null);
  const lastExitRef = useRef<boolean>(false);

  const shadowTex = useMemo(() => createContactShadowTexture(), []);
  const pixelFaceTex = useMemo(() => createPixelFaceTexture(), []);

  useEffect(() => {
    return () => {
      shadowTex.dispose();
      pixelFaceTex.dispose();
    };
  }, [shadowTex, pixelFaceTex]);

  const spawnDust = (x: number, z: number, count: number, spread: number) => {
    const pool = dustPoolRef.current;
    for (let i = 0; i < count; i++) {
      const idx = dustCursorRef.current % DUST_POOL_SIZE;
      dustCursorRef.current++;
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.7;
      pool[idx].active = true;
      pool[idx].age = 0;
      pool[idx].x = x + Math.cos(angle) * 0.25;
      pool[idx].y = 0.08;
      pool[idx].z = z + Math.sin(angle) * 0.25;
      pool[idx].vx = Math.cos(angle) * spread;
      pool[idx].vy = 0.65 + Math.random() * 0.55;
      pool[idx].vz = Math.sin(angle) * spread;
    }
  };

  // Trigger jump from HUD button or Spacebar
  const triggerJump = () => {
    if (!groundedRef.current) return;
    velYRef.current = 7.3;
    groundedRef.current = false;
    landSquashRef.current = -0.14; // upward stretch impulse
    if (rootRef.current) {
      spawnDust(rootRef.current.position.x, rootRef.current.position.z, 4, 1.3);
    }
    if (activeEmote !== 'none') {
      onEmoteClear?.();
    }
  };

  useEffect(() => {
    if (jumpNonce > 0 && active) {
      triggerJump();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpNonce]);

  useEffect(() => {
    emoteTimeRef.current = 0;
  }, [activeEmote, emoteNonce]);

  // Reset position & orientation when spawning or transitioning between campus/interior
  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.position.set(...spawnPosition);
      rootRef.current.rotation.y = spawnYaw;
    }
    characterPosRef.current.set(...spawnPosition);
    yawRef.current = spawnYaw;
    camYawRef.current = spawnYaw - Math.PI;
    camPitchRef.current = exitDoorZ !== undefined ? 0.26 : 0.32;
    camDistRef.current = exitDoorZ !== undefined ? 6.6 : 10.6;
    posYRef.current = 0;
    velYRef.current = 0;
    groundedRef.current = true;
    landSquashRef.current = 0;
    lastPortalRef.current = null;
    lastExitRef.current = false;
  }, [spawnPosition, spawnYaw, spawnNonce, exitDoorZ, characterPosRef]);

  // Keyboard listeners (WASD / Arrows / Shift / Space / C)
  useEffect(() => {
    const isMoveKey = (code: string) =>
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight';

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      keysRef.current[e.code] = true;

      if (!active && (isMoveKey(e.code) || e.code === 'Space')) {
        onAutoActivateWalk?.();
      }

      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        triggerJump();
      }

      if (e.code === 'KeyC' && !e.repeat && active) {
        onToggleCrouch?.();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, activeEmote, onAutoActivateWalk, onToggleCrouch]);

  // Mouse drag & scroll wheel for smooth third-person chase camera when active
  useEffect(() => {
    if (!active) {
      dragStateRef.current.dragging = false;
      return;
    }

    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 0 || e.button === 2) {
        dragStateRef.current = {
          dragging: true,
          lastX: e.clientX,
          lastY: e.clientY,
        };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragStateRef.current.dragging) return;
      const dx = e.clientX - dragStateRef.current.lastX;
      const dy = e.clientY - dragStateRef.current.lastY;
      dragStateRef.current.lastX = e.clientX;
      dragStateRef.current.lastY = e.clientY;

      camYawRef.current -= dx * 0.0065;
      camPitchRef.current = THREE.MathUtils.clamp(
        camPitchRef.current + dy * 0.005,
        0.1,
        1.15,
      );
    };

    const onPointerUp = () => {
      dragStateRef.current.dragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      const minD = exitDoorZ !== undefined ? 3.4 : 4.8;
      const maxD = exitDoorZ !== undefined ? 11.2 : 26.0;
      camDistRef.current = THREE.MathUtils.clamp(
        camDistRef.current + e.deltaY * 0.01,
        minD,
        maxD,
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [active, gl, exitDoorZ]);

  useFrame((_, rawDelta) => {
    const root = rootRef.current;
    if (!root) return;
    const dt = Math.min(rawDelta, 0.06);
    idleTimeRef.current += dt;
    emoteTimeRef.current += dt;

    const keys = keysRef.current;
    const forwardInput =
      (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
      (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
    const strafeInput =
      (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
      (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);
    const sprinting = !crouching && Boolean(keys['ShiftLeft'] || keys['ShiftRight']);

    let isMoving = false;
    let yawDelta = 0;
    const radius = 0.55;

    if (active && (forwardInput !== 0 || strafeInput !== 0)) {
      isMoving = true;
      if (activeEmote !== 'none') {
        onEmoteClear?.();
      }

      _forward.set(-Math.sin(camYawRef.current), 0, -Math.cos(camYawRef.current));
      _right.crossVectors(_forward, _up).normalize();

      _move
        .set(0, 0, 0)
        .addScaledVector(_forward, forwardInput)
        .addScaledVector(_right, strafeInput);

      if (_move.lengthSq() > 0.0001) {
        _move.normalize();
        const isInside = exitDoorZ !== undefined;
        const speed = crouching
          ? isInside
            ? 2.2
            : 2.8
          : isInside
            ? sprinting
              ? 6.4
              : 3.9
            : sprinting
              ? 10.6
              : 5.8;

        let nextX = THREE.MathUtils.clamp(
          root.position.x + _move.x * speed * dt,
          bounds.minX,
          bounds.maxX,
        );
        let nextZ = THREE.MathUtils.clamp(
          root.position.z + _move.z * speed * dt,
          bounds.minZ,
          bounds.maxZ,
        );

        // Axis-separated wall sliding against AABBs
        for (let i = 0; i < boxColliders.length; i++) {
          const b = boxColliders[i];
          if (
            nextX + radius > b.minX &&
            nextX - radius < b.maxX &&
            root.position.z + radius > b.minZ &&
            root.position.z - radius < b.maxZ
          ) {
            nextX = root.position.x;
          }
          if (
            nextX + radius > b.minX &&
            nextX - radius < b.maxX &&
            nextZ + radius > b.minZ &&
            nextZ - radius < b.maxZ
          ) {
            nextZ = root.position.z;
          }
        }

        // Circle-vs-OBB smooth wall sliding for rotated blueprint buildings
        for (let i = 0; i < obbColliders.length; i++) {
          const b = obbColliders[i];
          const cosR = Math.cos(b.rotY);
          const sinR = Math.sin(b.rotY);
          const dx = nextX - b.cx;
          const dz = nextZ - b.cz;
          // Transform circle center into OBB local coordinates
          let lx = dx * cosR - dz * sinR;
          let lz = dx * sinR + dz * cosR;

          const clx = Math.max(-b.halfW, Math.min(lx, b.halfW));
          const clz = Math.max(-b.halfD, Math.min(lz, b.halfD));
          const dlx = lx - clx;
          const dlz = lz - clz;
          const distSq = dlx * dlx + dlz * dlz;

          if (distSq === 0) {
            // Center is inside OBB: eject along minimum penetration axis
            const penX = b.halfW - Math.abs(lx);
            const penZ = b.halfD - Math.abs(lz);
            if (penX < penZ) {
              lx = (lx >= 0 ? 1 : -1) * (b.halfW + radius);
            } else {
              lz = (lz >= 0 ? 1 : -1) * (b.halfD + radius);
            }
            nextX = b.cx + lx * cosR + lz * sinR;
            nextZ = b.cz - lx * sinR + lz * cosR;
          } else if (distSq < radius * radius) {
            const dist = Math.sqrt(distSq);
            lx = clx + (dlx / dist) * radius;
            lz = clz + (dlz / dist) * radius;
            nextX = b.cx + lx * cosR + lz * sinR;
            nextZ = b.cz - lx * sinR + lz * cosR;
          }
        }

        // Circle colliders (fountain, roundabout islands, gazebo)
        for (let i = 0; i < circleColliders.length; i++) {
          const c = circleColliders[i];
          const dx = nextX - c.x;
          const dz = nextZ - c.z;
          const minDist = c.radius + radius;
          const distSq = dx * dx + dz * dz;
          if (distSq < minDist * minDist && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            nextX = c.x + (dx / dist) * minDist;
            nextZ = c.z + (dz / dist) * minDist;
          }
        }

        root.position.x = nextX;
        root.position.z = nextZ;
        characterPosRef.current.copy(root.position);

        const targetYaw = Math.atan2(_move.x, _move.z);
        let diff = targetYaw - yawRef.current;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        yawDelta = diff;
        yawRef.current += diff * (1 - Math.exp(-13 * dt));
        root.rotation.y = yawRef.current;
      }
    }

    // === JUMP & GRAVITY PHYSICS ===
    if (!groundedRef.current) {
      velYRef.current -= 20.5 * dt;
      posYRef.current += velYRef.current * dt;
      if (posYRef.current <= 0) {
        posYRef.current = 0;
        velYRef.current = 0;
        groundedRef.current = true;
        landSquashRef.current = 0.24; // weighty landing knee-bend compression!
        spawnDust(root.position.x, root.position.z, 6, 1.9);
      }
    }
    landSquashRef.current = THREE.MathUtils.damp(landSquashRef.current, 0, 11, dt);

    // Banking lean when carving turns at speed
    const desiredBank = isMoving
      ? THREE.MathUtils.clamp(-yawDelta * (sprinting ? 0.35 : 0.16), -0.22, 0.22)
      : 0;
    turnBankRef.current = THREE.MathUtils.damp(turnBankRef.current, desiredBank, 10, dt);

    // === ARTICULATED 16-JOINT PROCEDURAL SKELETAL ANIMATION ===
    const t = idleTimeRef.current;
    const et = emoteTimeRef.current;

    let hipsY = 0.9 + posYRef.current;
    let hipsRotY = 0;
    let hipsRotZ = turnBankRef.current;

    let torsoRotX = 0;
    let torsoRotY = 0;
    let torsoRotZ = 0;

    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;

    let lHipX = 0;
    let lKneeX = 0;
    let rHipX = 0;
    let rKneeX = 0;

    let lShX = 0;
    let lShZ = 0.08;
    let lElbX = -0.18;

    let rShX = 0;
    let rShZ = -0.08;
    let rElbX = -0.18;

    let backpackBounceY = 0;
    let lanyardSwingX = 0;

    if (!groundedRef.current) {
      // Mid-air athletic jump & fall pose
      const rising = velYRef.current > 0;
      torsoRotX = rising ? 0.12 : 0.22;
      lHipX = rising ? -0.62 : -0.35;
      lKneeX = rising ? 0.95 : 0.55;
      rHipX = rising ? 0.32 : -0.15;
      rKneeX = rising ? 0.45 : 0.65;
      lShX = rising ? -1.45 : -2.15;
      lShZ = 0.42;
      lElbX = -0.55;
      rShX = rising ? -1.2 : -2.0;
      rShZ = -0.42;
      rElbX = -0.55;
      headRotX = rising ? -0.14 : 0.18;
      backpackBounceY = rising ? -0.04 : 0.06;
    } else if (isMoving) {
      // Heavy multi-joint locomotion (Crouch Sneak / Natural Walk / Athletic Sprint)
      const cadence = crouching ? 6.4 : sprinting ? 14.5 : 9.2;
      walkCycleRef.current += dt * cadence;

      // Spawn subtle dust puffs on sprint footsteps
      const stepHalf = Math.floor(walkCycleRef.current / Math.PI);
      if (sprinting && stepHalf !== lastStepHalfRef.current) {
        lastStepHalfRef.current = stepHalf;
        spawnDust(root.position.x, root.position.z, 2, 0.95);
      }

      const phase = walkCycleRef.current;
      const sinP = Math.sin(phase);
      const cosP = Math.cos(phase);

      const strideAmp = crouching ? 0.52 : sprinting ? 1.05 : 0.66;
      const armAmp = crouching ? 0.42 : sprinting ? 1.18 : 0.68;

      // Hips vertical stride bounce + natural hip roll + counter-twist
      const bounceAmp = crouching ? 0.04 : sprinting ? 0.11 : 0.065;
      hipsY =
        (crouching ? 0.7 : 0.9) +
        Math.abs(sinP) * bounceAmp -
        landSquashRef.current * 0.45;
      hipsRotY = sinP * (sprinting ? 0.18 : 0.1);
      hipsRotZ = turnBankRef.current + cosP * (sprinting ? 0.065 : 0.035);

      // Torso forward lean & counter-rotation against hips
      torsoRotX = crouching ? 0.34 : sprinting ? 0.28 : 0.09;
      torsoRotY = -hipsRotY * 1.45;
      torsoRotZ = -cosP * 0.03;

      // Stabilized head looking ahead with subtle bounce nod
      headRotX = -torsoRotX * 0.65 + Math.sin(phase * 2) * 0.035;
      headRotY = -torsoRotY * 0.5 + THREE.MathUtils.clamp(yawDelta * 0.4, -0.35, 0.35);

      // True 2-joint Leg Kinematics: knee flexes sharply when foot swings forward!
      const crouchHipBias = crouching ? -0.42 : 0;
      const crouchKneeBias = crouching ? 0.85 : 0;

      lHipX = crouchHipBias + sinP * strideAmp;
      rHipX = crouchHipBias - sinP * strideAmp;

      // Knee bends smoothly on back-kick and forward lift, straightens on stance impact
      const lLift = Math.max(0, cosP);
      const rLift = Math.max(0, -cosP);
      lKneeX = crouchKneeBias + lLift * (sprinting ? 1.35 : 0.85) + (sprinting ? 0.12 : 0.05);
      rKneeX = crouchKneeBias + rLift * (sprinting ? 1.35 : 0.85) + (sprinting ? 0.12 : 0.05);

      // Counter-swinging 2-joint Arms with athletic elbow pumping
      lShX = -sinP * armAmp;
      rShX = sinP * armAmp;
      lShZ = sprinting ? 0.18 : 0.1;
      rShZ = sprinting ? -0.18 : -0.1;

      const baseElb = sprinting ? -1.35 : crouching ? -0.65 : -0.42;
      lElbX = baseElb - Math.max(0, -sinP) * (sprinting ? 0.45 : 0.25);
      rElbX = baseElb - Math.max(0, sinP) * (sprinting ? 0.45 : 0.25);

      // Secondary follow-through motion on backpack & student ID lanyard
      backpackBounceY = Math.sin(phase * 2 - 0.6) * (sprinting ? 0.045 : 0.02);
      lanyardSwingX = 0.14 + Math.abs(sinP) * (sprinting ? 0.25 : 0.1);
    } else if (activeEmote !== 'none') {
      // === EXPRESSIVE STORYTELLING EMOTES ===
      if (activeEmote === 'wave') {
        hipsY = 0.9 + Math.sin(et * 3.5) * 0.015;
        torsoRotZ = -0.07;
        torsoRotY = 0.14;
        headRotZ = 0.12;
        headRotY = -0.1;
        // Raise right arm high & wave enthusiastically with forearm!
        rShX = -2.65;
        rShZ = -0.45 - Math.sin(et * 9.5) * 0.22;
        rElbX = -0.55 + Math.sin(et * 9.5) * 0.32;
        lShX = 0.08;
        lShZ = 0.14;
        lElbX = -0.3;
      } else if (activeEmote === 'phone') {
        // Hold glowing smartphone with both hands & tap screen
        hipsY = 0.89 + Math.sin(t * 2.2) * 0.01;
        torsoRotX = 0.08;
        headRotX = 0.34;
        headRotY = Math.sin(et * 1.4) * 0.06;
        rShX = -0.85;
        rShZ = 0.22;
        rElbX = -1.22;
        lShX = -0.78;
        lShZ = -0.26;
        lElbX = -1.18 + Math.sin(et * 5.2) * 0.08;
      } else if (activeEmote === 'cheer') {
        // Energetic celebration bounce & double fist pump!
        const hop = Math.abs(Math.sin(et * 7.2));
        hipsY = 0.9 + hop * 0.24;
        torsoRotX = -0.1;
        headRotX = -0.18;
        lHipX = -hop * 0.25;
        lKneeX = hop * 0.45;
        rHipX = -hop * 0.25;
        rKneeX = hop * 0.45;
        lShX = -2.75 + Math.sin(et * 7.2) * 0.22;
        lShZ = 0.38;
        lElbX = -0.35;
        rShX = -2.75 - Math.sin(et * 7.2) * 0.22;
        rShZ = -0.38;
        rElbX = -0.35;
        backpackBounceY = hop * 0.05;
      } else if (activeEmote === 'sit') {
        // Relaxed seated/resting posture on ground/steps
        hipsY = 0.48 + Math.sin(t * 2.0) * 0.008;
        torsoRotX = 0.08;
        headRotY = Math.sin(t * 0.8) * 0.18;
        lHipX = -1.35;
        lKneeX = 1.45;
        rHipX = -1.25;
        rKneeX = 1.35;
        lShX = -0.45;
        lShZ = 0.22;
        lElbX = -0.75;
        rShX = -0.45;
        rShZ = -0.22;
        rElbX = -0.75;
      }
    } else {
      // === LIVING IDLE / CROUCH IDLE (Breathing, weight shift, casual glance) ===
      const breath = Math.sin(t * 2.3);
      const sway = Math.sin(t * 0.95);
      const glance = Math.sin(t * 0.55) * Math.sin(t * 0.23);

      hipsY = (crouching ? 0.66 : 0.9) + breath * 0.012 - landSquashRef.current * 0.5;
      hipsRotZ = sway * 0.025;
      torsoRotX = (crouching ? 0.28 : 0.02) + breath * 0.018 + landSquashRef.current * 0.35;
      torsoRotY = sway * 0.04;
      headRotY = glance * 0.32;
      headRotX = -breath * 0.025;

      const crouchHip = crouching ? -0.48 : 0;
      const crouchKnee = crouching ? 0.95 : 0;
      lHipX = crouchHip - landSquashRef.current * 0.55;
      rHipX = crouchHip - landSquashRef.current * 0.55;
      lKneeX = crouchKnee + landSquashRef.current * 1.15;
      rKneeX = crouchKnee + landSquashRef.current * 1.15;

      lShX = breath * 0.03;
      rShX = -breath * 0.03;
      lShZ = 0.09 + breath * 0.015;
      rShZ = -0.09 - breath * 0.015;
      lElbX = crouching ? -0.55 : -0.22;
      rElbX = crouching ? -0.55 : -0.22;
    }

    // Smoothly blend all joints via frame-rate independent exponential damping
    const blend = 16;
    if (hipsRef.current) {
      hipsRef.current.position.y = THREE.MathUtils.damp(hipsRef.current.position.y, hipsY, blend, dt);
      hipsRef.current.rotation.y = THREE.MathUtils.damp(hipsRef.current.rotation.y, hipsRotY, blend, dt);
      hipsRef.current.rotation.z = THREE.MathUtils.damp(hipsRef.current.rotation.z, hipsRotZ, blend, dt);
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.x = THREE.MathUtils.damp(torsoRef.current.rotation.x, torsoRotX, blend, dt);
      torsoRef.current.rotation.y = THREE.MathUtils.damp(torsoRef.current.rotation.y, torsoRotY, blend, dt);
      torsoRef.current.rotation.z = THREE.MathUtils.damp(torsoRef.current.rotation.z, torsoRotZ, blend, dt);
    }
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, headRotX, blend, dt);
      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, headRotY, blend, dt);
      headRef.current.rotation.z = THREE.MathUtils.damp(headRef.current.rotation.z, headRotZ, blend, dt);
    }
    if (leftHipRef.current && leftKneeRef.current) {
      leftHipRef.current.rotation.x = THREE.MathUtils.damp(leftHipRef.current.rotation.x, lHipX, blend, dt);
      leftKneeRef.current.rotation.x = THREE.MathUtils.damp(leftKneeRef.current.rotation.x, lKneeX, blend, dt);
    }
    if (rightHipRef.current && rightKneeRef.current) {
      rightHipRef.current.rotation.x = THREE.MathUtils.damp(rightHipRef.current.rotation.x, rHipX, blend, dt);
      rightKneeRef.current.rotation.x = THREE.MathUtils.damp(rightKneeRef.current.rotation.x, rKneeX, blend, dt);
    }
    if (leftShoulderRef.current && leftForearmRef.current) {
      leftShoulderRef.current.rotation.x = THREE.MathUtils.damp(leftShoulderRef.current.rotation.x, lShX, blend, dt);
      leftShoulderRef.current.rotation.z = THREE.MathUtils.damp(leftShoulderRef.current.rotation.z, lShZ, blend, dt);
      leftForearmRef.current.rotation.x = THREE.MathUtils.damp(leftForearmRef.current.rotation.x, lElbX, blend, dt);
    }
    if (rightShoulderRef.current && rightForearmRef.current) {
      rightShoulderRef.current.rotation.x = THREE.MathUtils.damp(rightShoulderRef.current.rotation.x, rShX, blend, dt);
      rightShoulderRef.current.rotation.z = THREE.MathUtils.damp(rightShoulderRef.current.rotation.z, rShZ, blend, dt);
      rightForearmRef.current.rotation.x = THREE.MathUtils.damp(rightForearmRef.current.rotation.x, rElbX, blend, dt);
    }
    if (backpackRef.current) {
      backpackRef.current.position.y = THREE.MathUtils.damp(
        backpackRef.current.position.y,
        0.34 + backpackBounceY,
        14,
        dt,
      );
    }
    if (lanyardRef.current) {
      lanyardRef.current.rotation.x = THREE.MathUtils.damp(
        lanyardRef.current.rotation.x,
        -lanyardSwingX,
        14,
        dt,
      );
    }
    if (phoneRef.current) {
      phoneRef.current.visible = activeEmote === 'phone' && !isMoving && groundedRef.current;
    }

    // Dynamic contact shadow shrinking/softening during jump height
    if (shadowRef.current) {
      const hScale = Math.max(0.45, 1 - posYRef.current * 0.25);
      shadowRef.current.scale.set(hScale, hScale, 1);
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.78 * hScale;
    }

    // Update footstep / landing dust puffs
    const pool = dustPoolRef.current;
    for (let i = 0; i < DUST_POOL_SIZE; i++) {
      const p = pool[i];
      const m = dustMeshRefs.current[i];
      if (!m) continue;
      if (!p.active) {
        m.visible = false;
        continue;
      }
      p.age += dt * 2.1;
      if (p.age >= 1) {
        p.active = false;
        m.visible = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.vy *= 0.92;
      m.visible = true;
      m.position.set(p.x, p.y, p.z);
      const s = 0.25 + p.age * 0.55;
      m.scale.setScalar(s);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - p.age) * 0.45;
    }

    // === SMOOTH THIRD-PERSON CHASE CAMERA ===
    if (active) {
      const dist = camDistRef.current + (sprinting && isMoving ? 0.9 : 0);
      const pitch = camPitchRef.current;
      const horiz = Math.cos(pitch) * dist;
      const vert = Math.sin(pitch) * dist + (crouching ? 1.45 : 1.85);

      _camOffset.set(
        root.position.x + Math.sin(camYawRef.current) * horiz,
        root.position.y + posYRef.current * 0.45 + vert,
        root.position.z + Math.cos(camYawRef.current) * horiz,
      );

      if (exitDoorZ !== undefined) {
        _camOffset.x = THREE.MathUtils.clamp(_camOffset.x, bounds.minX + 0.5, bounds.maxX - 0.5);
        _camOffset.z = THREE.MathUtils.clamp(_camOffset.z, bounds.minZ + 0.5, bounds.maxZ - 0.5);
        _camOffset.y = THREE.MathUtils.clamp(_camOffset.y, 1.45, 4.35);
      }

      const lambda = isSoftwareGl ? 18 : 9;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camOffset.x, lambda, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camOffset.y, lambda, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camOffset.z, lambda, dt);

      _lookTarget.set(
        root.position.x,
        root.position.y + posYRef.current * 0.55 + (crouching ? 1.18 : 1.52),
        root.position.z,
      );
      camera.lookAt(_lookTarget);
    }

    // Proximity check for exterior enterable building doorways
    if (checkPortals && onNearbyPortalChange) {
      let closestId: EnterableBuildingId | null = null;
      let closestDistSq = 5.4 * 5.4;
      for (let i = 0; i < ENTRANCE_PORTALS.length; i++) {
        const p = ENTRANCE_PORTALS[i];
        const dx = root.position.x - p.triggerPosition[0];
        const dz = root.position.z - p.triggerPosition[2];
        const dSq = dx * dx + dz * dz;
        if (dSq < closestDistSq) {
          closestDistSq = dSq;
          closestId = p.id;
        }
      }
      if (closestId !== lastPortalRef.current) {
        lastPortalRef.current = closestId;
        onNearbyPortalChange(closestId);
      }
    }

    // Proximity check for interior exit doorway
    if (exitDoorZ !== undefined && onNearInteriorExitChange) {
      const dx = root.position.x;
      const dz = root.position.z - exitDoorZ;
      const isNear = dx * dx + dz * dz < 3.6 * 3.6;
      if (isNear !== lastExitRef.current) {
        lastExitRef.current = isNear;
        onNearInteriorExitChange(isNear);
      }
    }
  });

  return (
    <group>
      {/* Pre-allocated world-space footstep & landing dust puff meshes */}
      {Array.from({ length: DUST_POOL_SIZE }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            dustMeshRefs.current[i] = el;
          }}
          visible={false}
        >
          <dodecahedronGeometry args={[0.26, 0]} />
          <meshBasicMaterial color="#e2ddd4" transparent opacity={0.4} depthWrite={false} />
        </mesh>
      ))}

      <group ref={rootRef} position={spawnPosition} name="student-character">
        {/* Soft circular contact shadow decal grounded directly beneath feet (y = 0.02) */}
        <mesh ref={shadowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[1.45, 1.45]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-4}
            opacity={0.82}
          />
        </mesh>

        {/* === HIPS / PELVIS ROOT (y = 0.90) === */}
        <group ref={hipsRef} position={[0, 0.9, 0]}>
          {/* Dark Jeans Waistband & Belt */}
          <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.14, 0.27]} />
            <meshStandardMaterial color="#18212f" roughness={0.82} />
          </mesh>

          {/* === LEFT LEG (Dark Jeans + Sneakers) === */}
          <group ref={leftHipRef} position={[-0.14, -0.02, 0]}>
            <mesh position={[0, -0.21, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.2, 0.42, 0.22]} />
              <meshStandardMaterial color="#1e293b" roughness={0.88} />
            </mesh>
            <group ref={leftKneeRef} position={[0, -0.42, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.175, 0.4, 0.195]} />
                <meshStandardMaterial color="#1e293b" roughness={0.88} />
              </mesh>
              {/* Athletic Sneaker Upper */}
              <mesh position={[0, -0.42, 0.05]} castShadow receiveShadow>
                <boxGeometry args={[0.2, 0.13, 0.32]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
              </mesh>
              {/* Charcoal Sneaker Heel & Sole */}
              <mesh position={[0, -0.48, 0.05]} castShadow receiveShadow>
                <boxGeometry args={[0.21, 0.045, 0.34]} />
                <meshStandardMaterial color="#111827" roughness={0.9} />
              </mesh>
            </group>
          </group>

          {/* === RIGHT LEG (Dark Jeans + Sneakers) === */}
          <group ref={rightHipRef} position={[0.14, -0.02, 0]}>
            <mesh position={[0, -0.21, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.2, 0.42, 0.22]} />
              <meshStandardMaterial color="#1e293b" roughness={0.88} />
            </mesh>
            <group ref={rightKneeRef} position={[0, -0.42, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.175, 0.4, 0.195]} />
                <meshStandardMaterial color="#1e293b" roughness={0.88} />
              </mesh>
              <mesh position={[0, -0.42, 0.05]} castShadow receiveShadow>
                <boxGeometry args={[0.2, 0.13, 0.32]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.55} />
              </mesh>
              <mesh position={[0, -0.48, 0.05]} castShadow receiveShadow>
                <boxGeometry args={[0.21, 0.045, 0.34]} />
                <meshStandardMaterial color="#111827" roughness={0.9} />
              </mesh>
            </group>
          </group>

          {/* === UPPER TORSO / DARK CHARCOAL HOODIE === */}
          <group ref={torsoRef} position={[0, 0.08, 0]}>
            {/* Charcoal Hoodie Torso */}
            <mesh position={[0, 0.31, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.53, 0.63, 0.31]} />
              <meshStandardMaterial color="#272b33" roughness={0.86} />
            </mesh>
            {/* Front Kangaroo Pocket */}
            <mesh position={[0, 0.16, 0.165]} castShadow receiveShadow>
              <boxGeometry args={[0.34, 0.17, 0.04]} />
              <meshStandardMaterial color="#1f232a" roughness={0.88} />
            </mesh>
            {/* Folded Hoodie Collar behind Neck */}
            <mesh position={[0, 0.62, -0.06]} castShadow receiveShadow>
              <boxGeometry args={[0.38, 0.13, 0.24]} />
              <meshStandardMaterial color="#1f232a" roughness={0.86} />
            </mesh>
            {/* Orange Backpack Shoulder Straps over Hoodie Front */}
            {[-0.17, 0.17].map((sx) => (
              <mesh key={sx} position={[sx, 0.36, 0.162]} castShadow>
                <boxGeometry args={[0.065, 0.48, 0.025]} />
                <meshStandardMaterial color="#ea580c" roughness={0.78} />
              </mesh>
            ))}
            {/* Hoodie White Drawstrings & Swinging ID Lanyard */}
            <mesh ref={lanyardRef} position={[0, 0.46, 0.168]}>
              <boxGeometry args={[0.08, 0.16, 0.015]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
            </mesh>

            {/* Secondary-Motion Vibrant Orange Backpack */}
            <group ref={backpackRef} position={[0, 0.34, -0.23]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.43, 0.52, 0.21]} />
                <meshStandardMaterial color="#ea580c" roughness={0.76} />
              </mesh>
              <mesh position={[0, -0.1, -0.115]} castShadow receiveShadow>
                <boxGeometry args={[0.35, 0.23, 0.065]} />
                <meshStandardMaterial color="#c2410c" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.03, -0.15]}>
                <boxGeometry args={[0.14, 0.04, 0.02]} />
                <meshStandardMaterial color="#1f2937" roughness={0.4} metalness={0.5} />
              </mesh>
            </group>

            {/* === LEFT ARM (Charcoal Hoodie Sleeve + Forearm + Hand) === */}
            <group ref={leftShoulderRef} position={[-0.35, 0.56, 0]}>
              <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.165, 0.3, 0.175]} />
                <meshStandardMaterial color="#272b33" roughness={0.86} />
              </mesh>
              <group ref={leftForearmRef} position={[0, -0.29, 0]}>
                <mesh position={[0, -0.13, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.145, 0.26, 0.155]} />
                  <meshStandardMaterial color="#272b33" roughness={0.86} />
                </mesh>
                <mesh position={[0, -0.29, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.12, 0.13, 0.13]} />
                  <meshStandardMaterial color="#d9a47f" roughness={0.72} />
                </mesh>
              </group>
            </group>

            {/* === RIGHT ARM (Charcoal Hoodie Sleeve + Forearm + Hand + Phone Prop) === */}
            <group ref={rightShoulderRef} position={[0.35, 0.56, 0]}>
              <mesh position={[0, -0.14, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.165, 0.3, 0.175]} />
                <meshStandardMaterial color="#272b33" roughness={0.86} />
              </mesh>
              <group ref={rightForearmRef} position={[0, -0.29, 0]}>
                <mesh position={[0, -0.13, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.145, 0.26, 0.155]} />
                  <meshStandardMaterial color="#272b33" roughness={0.86} />
                </mesh>
                <mesh position={[0, -0.29, 0]} castShadow receiveShadow>
                  <boxGeometry args={[0.12, 0.13, 0.13]} />
                  <meshStandardMaterial color="#d9a47f" roughness={0.72} />
                </mesh>
                {/* Handheld Glowing Smartphone (visible during Check Phone emote) */}
                <group
                  ref={phoneRef}
                  visible={false}
                  position={[-0.08, -0.34, 0.1]}
                  rotation={[-0.45, 0.25, 0]}
                >
                  <mesh castShadow>
                    <boxGeometry args={[0.11, 0.18, 0.02]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.6} />
                  </mesh>
                  <mesh position={[0, 0, 0.012]}>
                    <planeGeometry args={[0.09, 0.15]} />
                    <meshStandardMaterial
                      color="#7dd3fc"
                      emissive="#38bdf8"
                      emissiveIntensity={1.1}
                    />
                  </mesh>
                </group>
              </group>
            </group>

            {/* === NECK & ARTICULATED HEAD WITH 16x16 PIXEL-ART FACE & MESSY DARK HAIR === */}
            <group ref={headRef} position={[0, 0.67, 0]}>
              <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.075, 0.085, 0.11, 10]} />
                <meshStandardMaterial color="#c98f68" roughness={0.74} />
              </mesh>
              {/* Head Cube with crisp NearestFilter 16x16 pixel-art face on front (+Z) */}
              <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.33, 0.34, 0.33]} />
                <meshStandardMaterial attach="material-0" color="#d9a47f" roughness={0.72} />
                <meshStandardMaterial attach="material-1" color="#d9a47f" roughness={0.72} />
                <meshStandardMaterial attach="material-2" color="#18181b" roughness={0.9} />
                <meshStandardMaterial attach="material-3" color="#231f20" roughness={0.85} />
                <meshStandardMaterial attach="material-4" map={pixelFaceTex} roughness={0.7} />
                <meshStandardMaterial attach="material-5" color="#18181b" roughness={0.9} />
              </mesh>
              {/* Sculpted Messy Dark Hair Crown & Tousled Tufts */}
              <mesh position={[0, 0.37, -0.01]} castShadow receiveShadow>
                <boxGeometry args={[0.36, 0.11, 0.36]} />
                <meshStandardMaterial color="#18181b" roughness={0.9} />
              </mesh>
              <mesh position={[-0.08, 0.43, 0.05]} rotation={[0.12, 0.15, 0.18]} castShadow>
                <boxGeometry args={[0.14, 0.07, 0.18]} />
                <meshStandardMaterial color="#27272a" roughness={0.9} />
              </mesh>
              <mesh position={[0.09, 0.42, 0.04]} rotation={[-0.08, -0.2, -0.15]} castShadow>
                <boxGeometry args={[0.15, 0.065, 0.16]} />
                <meshStandardMaterial color="#18181b" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.24, -0.155]} castShadow receiveShadow>
                <boxGeometry args={[0.35, 0.26, 0.07]} />
                <meshStandardMaterial color="#18181b" roughness={0.9} />
              </mesh>
              {/* Sideburn Hair Framing */}
              <mesh position={[-0.165, 0.26, -0.04]} castShadow>
                <boxGeometry args={[0.04, 0.18, 0.18]} />
                <meshStandardMaterial color="#18181b" roughness={0.9} />
              </mesh>
              <mesh position={[0.165, 0.26, -0.04]} castShadow>
                <boxGeometry args={[0.04, 0.18, 0.18]} />
                <meshStandardMaterial color="#18181b" roughness={0.9} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
