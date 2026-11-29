import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  GRID_ROT_Y,
  LANDMARK_POSITIONS,
  TREE_PLACEMENTS,
} from '../../data/campusLayout';
import {
  createGrassTexture,
  createPaverTexture,
  SharedCampusMaterials,
} from '../../utils/proceduralMaterials';
import { FasciaSignPlaque } from '../buildings/ArchitecturalPrimitives';

interface GardensAndTreesProps {
  materials: SharedCampusMaterials;
  onSelectGazebo?: () => void;
  onSelectExhibition?: () => void;
}

/**
 * Blueprint Landscaping, Gardens & Instanced Trees:
 * 1. Central Lawn / Gazebo Pavilion & Student Café (between Roundabout 1 & Central Roundabout)
 * 2. Exhibition / Event Ground (Southeast cultural lawn with stage & white event tents)
 * 3. High-performance InstancedMesh composite Neem, Ashoka & Royal Palm trees
 */
export function GardensAndTrees({
  materials,
  onSelectGazebo,
  onSelectExhibition,
}: GardensAndTreesProps) {
  const neems = useMemo(() => TREE_PLACEMENTS.filter((t) => t.kind === 'neem'), []);
  const ashokas = useMemo(() => TREE_PLACEMENTS.filter((t) => t.kind === 'ashoka'), []);
  const palms = useMemo(() => TREE_PLACEMENTS.filter((t) => t.kind === 'palm'), []);

  const lawnTextures = useMemo(() => {
    return {
      lawnGrass: createGrassTexture(8, 6),
      plazaPaver: createPaverTexture(5, 5),
    };
  }, []);

  useEffect(() => {
    return () => {
      lawnTextures.lawnGrass.dispose();
      lawnTextures.plazaPaver.dispose();
    };
  }, [lawnTextures]);

  // Neem instanced refs (trunk + 4 multi-layered foliage clusters)
  const neemTrunkRef = useRef<THREE.InstancedMesh>(null);
  const neemCrownMainRef = useRef<THREE.InstancedMesh>(null);
  const neemCrownSub1Ref = useRef<THREE.InstancedMesh>(null);
  const neemCrownSub2Ref = useRef<THREE.InstancedMesh>(null);
  const neemCrownTopRef = useRef<THREE.InstancedMesh>(null);

  // Ashoka instanced refs
  const ashokaTrunkRef = useRef<THREE.InstancedMesh>(null);
  const ashokaLowerRef = useRef<THREE.InstancedMesh>(null);
  const ashokaUpperRef = useRef<THREE.InstancedMesh>(null);

  // Royal Palm instanced refs
  const palmTrunkRef = useRef<THREE.InstancedMesh>(null);
  const palmCrownRef = useRef<THREE.InstancedMesh>(null);
  const palmFrondsRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (
      neemTrunkRef.current &&
      neemCrownMainRef.current &&
      neemCrownSub1Ref.current &&
      neemCrownSub2Ref.current &&
      neemCrownTopRef.current
    ) {
      neems.forEach((t, i) => {
        const s = t.scale;
        const rot = (i * 1.37) % (Math.PI * 2);

        dummy.position.set(t.x, 2.2 * s, t.z);
        dummy.rotation.set(0, rot, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        neemTrunkRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, 5.5 * s, t.z);
        dummy.rotation.set(0.1, rot, 0.08);
        dummy.scale.set(1.2 * s, 0.88 * s, 1.14 * s);
        dummy.updateMatrix();
        neemCrownMainRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(
          t.x + Math.cos(rot) * 1.6 * s,
          4.75 * s,
          t.z + Math.sin(rot) * 1.6 * s,
        );
        dummy.scale.set(0.88 * s, 0.72 * s, 0.88 * s);
        dummy.updateMatrix();
        neemCrownSub1Ref.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(
          t.x - Math.cos(rot + 0.6) * 1.5 * s,
          5.0 * s,
          t.z - Math.sin(rot + 0.6) * 1.5 * s,
        );
        dummy.scale.set(0.82 * s, 0.68 * s, 0.84 * s);
        dummy.updateMatrix();
        neemCrownSub2Ref.current!.setMatrixAt(i, dummy.matrix);

        // Upper sun-catching 4th foliage cluster for lush layered silhouette
        dummy.position.set(
          t.x + Math.sin(rot) * 0.65 * s,
          7.15 * s,
          t.z - Math.cos(rot) * 0.55 * s,
        );
        dummy.scale.set(0.76 * s, 0.64 * s, 0.76 * s);
        dummy.updateMatrix();
        neemCrownTopRef.current!.setMatrixAt(i, dummy.matrix);

        const hueShift = ((i % 7) - 3) * 0.012;
        const lightShift = ((i % 5) - 2) * 0.025;
        color.setHSL(0.285 + hueShift, 0.46, 0.27 + lightShift);
        neemCrownMainRef.current!.setColorAt(i, color);
        color.setHSL(0.295 + hueShift, 0.48, 0.31 + lightShift);
        neemCrownSub1Ref.current!.setColorAt(i, color);
        color.setHSL(0.275 + hueShift, 0.44, 0.24 + lightShift);
        neemCrownSub2Ref.current!.setColorAt(i, color);
        color.setHSL(0.29 + hueShift, 0.5, 0.36 + lightShift);
        neemCrownTopRef.current!.setColorAt(i, color);
      });

      [
        neemTrunkRef,
        neemCrownMainRef,
        neemCrownSub1Ref,
        neemCrownSub2Ref,
        neemCrownTopRef,
      ].forEach((ref) => {
        ref.current!.instanceMatrix.needsUpdate = true;
        if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
        ref.current!.computeBoundingSphere();
      });
    }

    if (ashokaTrunkRef.current && ashokaLowerRef.current && ashokaUpperRef.current) {
      ashokas.forEach((t, i) => {
        const s = t.scale;
        dummy.position.set(t.x, 1.3 * s, t.z);
        dummy.rotation.set(0, i * 0.8, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        ashokaTrunkRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, 4.1 * s, t.z);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        ashokaLowerRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, 6.9 * s, t.z);
        dummy.scale.set(0.72 * s, 0.9 * s, 0.72 * s);
        dummy.updateMatrix();
        ashokaUpperRef.current!.setMatrixAt(i, dummy.matrix);

        const shade = 0.24 + (i % 4) * 0.02;
        color.setHSL(0.32, 0.48, shade);
        ashokaLowerRef.current!.setColorAt(i, color);
        color.setHSL(0.31, 0.5, shade + 0.04);
        ashokaUpperRef.current!.setColorAt(i, color);
      });

      [ashokaTrunkRef, ashokaLowerRef, ashokaUpperRef].forEach((ref) => {
        ref.current!.instanceMatrix.needsUpdate = true;
        if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
        ref.current!.computeBoundingSphere();
      });
    }

    if (palmTrunkRef.current && palmCrownRef.current && palmFrondsRef.current) {
      let frondIndex = 0;
      palms.forEach((t, i) => {
        const s = t.scale;
        const trunkH = 7.4 * s;

        dummy.position.set(t.x, trunkH / 2, t.z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        palmTrunkRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, trunkH + 0.65 * s, t.z);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        palmCrownRef.current!.setMatrixAt(i, dummy.matrix);

        for (let f = 0; f < 6; f++) {
          const angle = (f / 6) * Math.PI * 2 + i * 0.4;
          dummy.position.set(
            t.x + Math.cos(angle) * 1.45 * s,
            trunkH + 1.25 * s,
            t.z + Math.sin(angle) * 1.45 * s,
          );
          dummy.rotation.set(0, -angle, -0.45);
          dummy.scale.set(s, s, s);
          dummy.updateMatrix();
          palmFrondsRef.current!.setMatrixAt(frondIndex, dummy.matrix);
          color.setHSL(0.28 + (f % 3) * 0.012, 0.52, 0.31 + (f % 2) * 0.03);
          palmFrondsRef.current!.setColorAt(frondIndex, color);
          frondIndex++;
        }
      });

      [palmTrunkRef, palmCrownRef, palmFrondsRef].forEach((ref) => {
        ref.current!.instanceMatrix.needsUpdate = true;
        if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
        ref.current!.computeBoundingSphere();
      });
    }
  }, [neems, ashokas, palms]);

  return (
    <group name="campus-gardens-and-trees">
      {/* === 1. CENTRAL LAWN & OCTAGONAL GAZEBO PAVILION / CAFÉ at (0, -32) === */}
      <group
        position={LANDMARK_POSITIONS.centralLawn}
        rotation={[0, GRID_ROT_Y, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectGazebo?.();
        }}
      >
        {/* Lush emerald manicured Central Lawn pad */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0.035, 3]} receiveShadow>
          <planeGeometry args={[30, 18]} />
          <meshStandardMaterial map={lawnTextures.lawnGrass} roughness={0.94} />
        </mesh>

        {/* Cross sandstone garden pathways with raised concrete curbs */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2, 0.052, 0]} receiveShadow>
          <planeGeometry args={[26, 2.4]} />
          <meshStandardMaterial map={lawnTextures.plazaPaver} roughness={0.86} />
        </mesh>
        {[-1.32, 1.32].map((cz) => (
          <mesh key={cz} position={[-2, 0.09, cz]} material={materials.concreteLight} castShadow receiveShadow>
            <boxGeometry args={[26, 0.16, 0.24]} />
          </mesh>
        ))}

        {/* Ornamental floral planting beds flanking the Gazebo */}
        {[-10, 9].map((fx) => (
          <group key={fx} position={[fx, 0, 0]}>
            <mesh position={[0, 0.16, 0]} material={materials.sandstone} receiveShadow>
              <cylinderGeometry args={[2.6, 2.8, 0.32, 20]} />
            </mesh>
            <mesh position={[0, 0.36, 0]} castShadow>
              <cylinderGeometry args={[2.2, 2.2, 0.16, 20]} />
              <meshStandardMaterial color="#d97706" roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Octagonal White Gazebo Pavilion & Campus Café */}
        <group position={[0, 0, 0]}>
          {/* Octagonal raised plinth */}
          <mesh position={[0, 0.22, 0]} material={materials.sandstone} castShadow receiveShadow>
            <cylinderGeometry args={[5.2, 5.6, 0.44, 8]} />
          </mesh>
          {/* Café enclosure core behind colonnade */}
          <mesh position={[0, 2.1, -0.5]} material={materials.stuccoWarmWhite} castShadow receiveShadow>
            <cylinderGeometry args={[3.4, 3.4, 3.4, 8]} />
          </mesh>
          {/* Glazed café counter window facing South (+Z) */}
          <mesh position={[0, 2.0, 2.9]} material={materials.glassAtrium}>
            <boxGeometry args={[3.6, 1.8, 0.16]} />
          </mesh>
          {/* 8 Slender Gazebo Columns */}
          {Array.from({ length: 8 }, (_, idx) => {
            const ang = (idx / 8) * Math.PI * 2 + Math.PI / 8;
            return (
              <mesh
                key={idx}
                position={[Math.cos(ang) * 4.55, 2.15, Math.sin(ang) * 4.55]}
                material={materials.stuccoWarmWhite}
                castShadow
              >
                <cylinderGeometry args={[0.16, 0.2, 3.5, 10]} />
              </mesh>
            );
          })}
          {/* Octagonal Fascia Ring & Pitched Terracotta Gazebo Roof */}
          <mesh position={[0, 4.05, 0]} material={materials.sandstone} castShadow>
            <cylinderGeometry args={[5.4, 5.4, 0.42, 8]} />
          </mesh>
          <mesh position={[0, 5.45, 0]} material={materials.terracotta} castShadow>
            <coneGeometry args={[5.6, 2.5, 8]} />
          </mesh>
          <mesh position={[0, 6.85, 0]} material={materials.metalBronze} castShadow>
            <sphereGeometry args={[0.28, 12, 10]} />
          </mesh>
          {/* South café entry canopy & sign */}
          <FasciaSignPlaque
            title="CENTRAL GAZEBO & CAFÉ"
            subtitle="SANSKAR STUDENT LOUNGE"
            width={4.6}
            height={0.78}
            position={[0, 4.08, 5.12]}
            bgColor="#292524"
            accentColor="#d97706"
          />
        </group>

        {/* Garden Timber Benches */}
        {[
          [-6.2, 6.0, 0],
          [6.2, 6.0, 0],
          [-6.2, -5.8, Math.PI],
          [6.2, -5.8, Math.PI],
        ].map(([bx, bz, rot], idx) => (
          <group key={idx} position={[bx, 0, bz]} rotation={[0, rot, 0]}>
            <mesh position={[0, 0.44, 0]} material={materials.woodPergola} castShadow>
              <boxGeometry args={[2.5, 0.12, 0.65]} />
            </mesh>
            <mesh position={[-0.9, 0.22, 0]} material={materials.concreteDark}>
              <boxGeometry args={[0.22, 0.44, 0.55]} />
            </mesh>
            <mesh position={[0.9, 0.22, 0]} material={materials.concreteDark}>
              <boxGeometry args={[0.22, 0.44, 0.55]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === 2. EXHIBITION / EVENT GROUND at (58, 0, 38) (width: 32, depth: 36, rotated -28°) === */}
      <group
        position={LANDMARK_POSITIONS.exhibition}
        rotation={[0, GRID_ROT_Y, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectExhibition?.();
        }}
      >
        {/* Landscaped Exhibition Meadow (32 x 34 open green lawn south of Pharmacy blocks) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.036, 1]} receiveShadow>
          <planeGeometry args={[32, 34]} />
          <meshStandardMaterial map={lawnTextures.lawnGrass} roughness={0.94} />
        </mesh>

        {/* Central Paved Gathering Plaza */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.052, 2]} receiveShadow>
          <planeGeometry args={[18, 22]} />
          <meshStandardMaterial map={lawnTextures.plazaPaver} roughness={0.86} />
        </mesh>

        {/* Raised Cultural & Exhibition Stage Platform (South-East end of Event Ground) */}
        <group position={[1, 0, 12.5]} rotation={[0, Math.PI, 0]}>
          <mesh position={[0, 0.5, 0]} material={materials.sandstone} castShadow receiveShadow>
            <boxGeometry args={[14, 1.0, 5.2]} />
          </mesh>
          <mesh position={[0, 2.7, -2.2]} material={materials.stuccoWarmWhite} castShadow>
            <boxGeometry args={[13.2, 3.6, 0.45]} />
          </mesh>
          <mesh position={[0, 4.65, -0.3]} material={materials.terracotta} castShadow>
            <boxGeometry args={[14.4, 0.34, 4.6]} />
          </mesh>
          <FasciaSignPlaque
            title="EXHIBITION & EVENT GROUND"
            subtitle="SANSKAR CULTURAL & FEST STAGE"
            width={10.2}
            height={1.15}
            position={[0, 3.2, -1.94]}
            bgColor="#1e293b"
            accentColor="#c26538"
          />
        </group>

        {/* Twin White Peaked Exhibition Pavilion Canopies */}
        {[-5.5, 7.5].map((tx) => (
          <group key={tx} position={[tx, 0, -4.5]}>
            {[-2.2, 2.2].map((px) =>
              [-2.2, 2.2].map((pz) => (
                <mesh
                  key={`${px}-${pz}`}
                  position={[px, 1.5, pz]}
                  material={materials.metalCharcoal}
                  castShadow
                >
                  <cylinderGeometry args={[0.07, 0.07, 3.0, 8]} />
                </mesh>
              )),
            )}
            <mesh position={[0, 3.7, 0]} castShadow receiveShadow>
              <coneGeometry args={[3.6, 1.7, 4]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.72} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === 3. INSTANCED MULTI-LAYERED NEEM SHADE TREES === */}
      <instancedMesh
        ref={neemTrunkRef}
        args={[undefined, undefined, neems.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.24, 0.38, 4.4, 8]} />
        <meshStandardMaterial color="#5c4636" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={neemCrownMainRef}
        args={[undefined, undefined, neems.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[2.55, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.86} />
      </instancedMesh>
      <instancedMesh
        ref={neemCrownSub1Ref}
        args={[undefined, undefined, neems.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[2.0, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} />
      </instancedMesh>
      <instancedMesh
        ref={neemCrownSub2Ref}
        args={[undefined, undefined, neems.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1.85, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} />
      </instancedMesh>
      <instancedMesh
        ref={neemCrownTopRef}
        args={[undefined, undefined, neems.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.84} />
      </instancedMesh>

      {/* === 4. INSTANCED COLUMNAR ASHOKA TREES === */}
      <instancedMesh
        ref={ashokaTrunkRef}
        args={[undefined, undefined, ashokas.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.16, 0.24, 2.6, 7]} />
        <meshStandardMaterial color="#574335" roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={ashokaLowerRef}
        args={[undefined, undefined, ashokas.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1.45, 5.2, 9]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </instancedMesh>
      <instancedMesh
        ref={ashokaUpperRef}
        args={[undefined, undefined, ashokas.length]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[1.25, 4.2, 9]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} />
      </instancedMesh>

      {/* === 5. INSTANCED ROYAL PALMS === */}
      <instancedMesh
        ref={palmTrunkRef}
        args={[undefined, undefined, palms.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.2, 0.34, 7.4, 9]} />
        <meshStandardMaterial color="#8f8375" roughness={0.88} />
      </instancedMesh>
      <instancedMesh ref={palmCrownRef} args={[undefined, undefined, palms.length]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.24, 1.35, 8]} />
        <meshStandardMaterial color="#4d7c3f" roughness={0.82} />
      </instancedMesh>
      <instancedMesh
        ref={palmFrondsRef}
        args={[undefined, undefined, palms.length * 6]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[2.9, 0.12, 0.68]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </instancedMesh>
    </group>
  );
}
