import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { type ComponentRef, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CAMERA_PRESETS, CameraTarget } from '../data/campusLayout';

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

interface SceneEnvironmentProps {
  isSoftwareGl: boolean;
  isInterior: boolean;
}

/**
 * Generates procedural RoomEnvironment PMREM reflections (zero external HDR 404s),
 * configures horizon-matched atmospheric fog, gradient sky dome, and daylight rig
 * when outdoors, or clean neutral interior backdrop when inside a building.
 */
export function SceneEnvironment({
  isSoftwareGl,
  isInterior,
}: SceneEnvironmentProps) {
  const { gl, scene } = useThree();

  const skyMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color('#6ca8e6') },
        horizonColor: { value: new THREE.Color('#cfe4ff') },
        bottomColor: { value: new THREE.Color('#b6cca8') },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPosition = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPosition.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPosition;
        void main() {
          float h = normalize(vWorldPosition).y;
          vec3 col = h >= 0.0
            ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.58))
            : mix(horizonColor, bottomColor, clamp(-h * 3.0, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  // Setup RoomEnvironment once for PBR reflections
  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
      skyMaterial.dispose();
    };
  }, [gl, scene, skyMaterial]);

  // Toggle outdoor sky/fog vs clean interior atmosphere
  useEffect(() => {
    if (isInterior) {
      scene.background = new THREE.Color('#1e293b');
      scene.fog = null;
    } else {
      scene.background = new THREE.Color(0xcfe4ff);
      scene.fog = new THREE.FogExp2(0xcfe4ff, 0.0035);
    }
  }, [scene, isInterior]);

  if (isInterior) {
    return null;
  }

  return (
    <>
      <mesh material={skyMaterial}>
        <sphereGeometry args={[640, 28, 18]} />
      </mesh>

      {/* Sky-blue zenith + lush foliage ground bounce hemisphere fill */}
      <hemisphereLight args={[0xdbeafe, 0x3f6212, 0.75]} />

      {/* Warm afternoon sun casting crisp 2048x2048 PCF soft shadows across the full campus */}
      <directionalLight
        position={[110, 148, 96]}
        intensity={1.8}
        color={0xfffbeb}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-170}
        shadow-camera-right={170}
        shadow-camera-top={145}
        shadow-camera-bottom={-145}
        shadow-camera-near={20}
        shadow-camera-far={440}
        shadow-bias={-0.00035}
        shadow-normalBias={0.04}
      />

      {/* Subtle cool sky rim fill for architectural shadow depth */}
      <directionalLight
        position={[-95, 62, -85]}
        intensity={0.38}
        color={0xdbeafe}
      />
    </>
  );
}

interface CameraControllerProps {
  enabled: boolean;
  cameraGoal: CameraTarget;
  transitionNonce: number;
  isSoftwareGl: boolean;
  isInterior?: boolean;
}

/**
 * OrbitControls wrapper supporting rotate, zoom, pan, and smooth exponentially
 * damped transitions to presets. Automatically yields control when Walk Mode is active.
 */
export function CameraController({
  enabled,
  cameraGoal,
  transitionNonce,
  isSoftwareGl,
  isInterior = false,
}: CameraControllerProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const isTransitioningRef = useRef(false);

  useEffect(() => {
    if (!enabled) {
      isTransitioningRef.current = false;
      return;
    }
    _desiredPos.set(...cameraGoal.position);
    _desiredTarget.set(...cameraGoal.target);
    isTransitioningRef.current = true;
  }, [enabled, cameraGoal, transitionNonce]);

  useEffect(() => {
    camera.position.set(...CAMERA_PRESETS.overview.position);
    if (controlsRef.current) {
      controlsRef.current.target.set(...CAMERA_PRESETS.overview.target);
      controlsRef.current.update();
    }
    isTransitioningRef.current = false;
  }, [camera]);

  useFrame((_, rawDelta) => {
    if (!enabled) return;
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioningRef.current) {
      const dt = Math.min(rawDelta, 0.1);
      const lambda = isSoftwareGl ? 14 : 6.5;

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        _desiredPos.x,
        lambda,
        dt,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        _desiredPos.y,
        lambda,
        dt,
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        _desiredPos.z,
        lambda,
        dt,
      );

      controls.target.x = THREE.MathUtils.damp(
        controls.target.x,
        _desiredTarget.x,
        lambda,
        dt,
      );
      controls.target.y = THREE.MathUtils.damp(
        controls.target.y,
        _desiredTarget.y,
        lambda,
        dt,
      );
      controls.target.z = THREE.MathUtils.damp(
        controls.target.z,
        _desiredTarget.z,
        lambda,
        dt,
      );

      if (
        camera.position.distanceToSquared(_desiredPos) < 0.08 &&
        controls.target.distanceToSquared(_desiredTarget) < 0.08
      ) {
        camera.position.copy(_desiredPos);
        controls.target.copy(_desiredTarget);
        isTransitioningRef.current = false;
      }
      controls.update();
    }
  });

  if (!enabled) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!isSoftwareGl}
      dampingFactor={0.075}
      enableRotate
      enableZoom
      enablePan
      screenSpacePanning={false}
      minDistance={isInterior ? 3 : 18}
      maxDistance={isInterior ? 16 : 360}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI / 2 - 0.05}
      rotateSpeed={0.72}
      zoomSpeed={0.9}
      panSpeed={0.85}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
}
