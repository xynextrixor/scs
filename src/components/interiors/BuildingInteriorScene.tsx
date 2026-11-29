import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import {
  ColliderBox,
  ENTRANCE_PORTAL_MAP,
  EnterableBuildingId,
} from '../../data/campusLayout';
import {
  createSignTexture,
  SharedCampusMaterials,
} from '../../utils/proceduralMaterials';
import { FasciaSignPlaque } from '../buildings/ArchitecturalPrimitives';

interface BuildingInteriorProps {
  buildingId: EnterableBuildingId;
  materials: SharedCampusMaterials;
  nearExit: boolean;
  onExit: () => void;
}

/** Procedural polished architectural floor tile texture */
function createInteriorTileTexture(
  baseHex: string,
  groutHex: string,
  repeatX: number,
  repeatY: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  for (let i = 0; i < 650; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.06)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural wall display board texture */
function createBoardTexture(
  heading: string,
  rows: string[],
  bg: string,
  headerBg: string,
  accent: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  ctx.fillStyle = headerBg;
  ctx.fillRect(0, 0, 1024, 92);

  ctx.fillStyle = accent;
  ctx.fillRect(0, 92, 1024, 6);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(heading, 38, 48);

  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  rows.forEach((row, idx) => {
    const y = 152 + idx * 62;
    ctx.fillStyle = idx % 2 === 0 ? '#f8fafc' : '#cbd5e1';
    ctx.fillText(row, 42, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Returns interior obstacle colliders for all 9 enterable SEG blueprint buildings */
export function getInteriorColliders(buildingId: EnterableBuildingId): ColliderBox[] {
  switch (buildingId) {
    case 'admin-library':
      return [
        // Central Reception Desk
        { minX: -4.2, maxX: 4.2, minZ: -5.2, maxZ: -2.2 },
        // Library Bookshelf Rows (West)
        { minX: -11.4, maxX: -6.4, minZ: -3.2, maxZ: -1.8 },
        { minX: -11.4, maxX: -6.4, minZ: 1.6, maxZ: 3.0 },
        // Reading Table & Lounge (East)
        { minX: 6.2, maxX: 11.2, minZ: -2.2, maxZ: 2.2 },
      ];
    case 'engineering':
      return [
        // Lecturer Podium
        { minX: -4.5, maxX: 4.5, minZ: -7.5, maxZ: -5.2 },
        // Computer Lab Rows
        { minX: -9.5, maxX: -2.2, minZ: -2.8, maxZ: -1.2 },
        { minX: 2.2, maxX: 9.5, minZ: -2.8, maxZ: -1.2 },
        { minX: -9.5, maxX: -2.2, minZ: 1.4, maxZ: 3.0 },
        { minX: 2.2, maxX: 9.5, minZ: 1.4, maxZ: 3.0 },
      ];
    case 'architecture':
      return [
        // Central Campus Scale Model Table
        { minX: -3.0, maxX: 3.0, minZ: -2.6, maxZ: 1.6 },
        // Left & Right Drafting Tables
        { minX: -9.8, maxX: -5.6, minZ: -5.0, maxZ: 2.8 },
        { minX: 5.6, maxX: 9.8, minZ: -5.0, maxZ: 2.8 },
      ];
    case 'pharmacy-mgmt':
      return [
        // Three Island Chemistry Lab Benches
        { minX: -9.0, maxX: -5.2, minZ: -4.5, maxZ: 2.5 },
        { minX: -1.9, maxX: 1.9, minZ: -4.5, maxZ: 2.5 },
        { minX: 5.2, maxX: 9.0, minZ: -4.5, maxZ: 2.5 },
      ];
    case 'pharmacy-courtyard':
      return [
        // U-shaped Research & Management Conference Table
        { minX: -5.5, maxX: 5.5, minZ: -5.2, maxZ: -3.2 },
        { minX: -6.5, maxX: -4.5, minZ: -4.2, maxZ: 2.8 },
        { minX: 4.5, maxX: 6.5, minZ: -4.2, maxZ: 2.8 },
      ];
    case 'hostel':
      return [
        // Left & Right Dorm Bed Clusters
        { minX: -9.8, maxX: -5.6, minZ: -6.2, maxZ: 1.8 },
        { minX: 5.6, maxX: 9.8, minZ: -6.2, maxZ: 1.8 },
        // Common Lounge Table
        { minX: -2.6, maxX: 2.6, minZ: -4.4, maxZ: -1.8 },
      ];
    case 'workshop':
      return [
        // Heavy Lathe & CNC Machine Benches
        { minX: -8.8, maxX: -3.6, minZ: -4.8, maxZ: 2.2 },
        { minX: 3.6, maxX: 8.8, minZ: -4.8, maxZ: 2.2 },
      ];
    case 'gazebo':
      return [
        // Café Serving Counter along North wall
        { minX: -8.2, maxX: 8.2, minZ: -6.2, maxZ: -3.0 },
      ];
    case 'main-gate':
      return [
        // Security Desk
        { minX: -3.2, maxX: 3.2, minZ: -3.4, maxZ: -1.1 },
      ];
  }
}

function IndoorPlanter({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.32, 0]} castShadow>
        <cylinderGeometry args={[0.34, 0.26, 0.64, 12]} />
        <meshStandardMaterial color="#b45a3c" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <dodecahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color="#2f6f36" roughness={0.85} />
      </mesh>
    </group>
  );
}

function DeskWorkstation({
  position,
  rotationY = 0,
  materials,
}: {
  position: [number, number, number];
  rotationY?: number;
  materials: SharedCampusMaterials;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.76, 0]} material={materials.woodPergola} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.07, 0.82]} />
      </mesh>
      {[-0.72, 0.72].map((lx) => (
        <mesh key={lx} position={[lx, 0.38, 0]} material={materials.metalCharcoal}>
          <boxGeometry args={[0.06, 0.76, 0.72]} />
        </mesh>
      ))}
      <mesh position={[0, 1.06, -0.18]} material={materials.metalCharcoal} castShadow>
        <boxGeometry args={[0.62, 0.38, 0.05]} />
      </mesh>
      <mesh position={[0, 1.06, -0.15]}>
        <planeGeometry args={[0.56, 0.32]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0369a1" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, 0.84, -0.18]} material={materials.metalCharcoal}>
        <boxGeometry args={[0.1, 0.16, 0.08]} />
      </mesh>
      <mesh position={[0, 0.46, 0.56]} material={materials.concreteDark} castShadow>
        <boxGeometry args={[0.46, 0.08, 0.44]} />
      </mesh>
      <mesh position={[0, 0.74, 0.76]} material={materials.concreteDark} castShadow>
        <boxGeometry args={[0.46, 0.52, 0.07]} />
      </mesh>
      <mesh position={[0, 0.22, 0.56]} material={materials.metalCharcoal}>
        <cylinderGeometry args={[0.04, 0.22, 0.44, 8]} />
      </mesh>
    </group>
  );
}

/**
 * Furnished Walkable 3D Interior Hall for all 9 enterable SEG campus blueprint buildings.
 */
export function BuildingInteriorScene({
  buildingId,
  materials,
  nearExit,
  onExit,
}: BuildingInteriorProps) {
  const spec = ENTRANCE_PORTAL_MAP[buildingId];
  const { roomWidth: w, roomDepth: d, roomHeight: h } = spec;

  const floorTex = useMemo(() => {
    const palette: Record<EnterableBuildingId, [string, string]> = {
      'admin-library': ['#eae2d3', '#cfc4b2'],
      engineering: ['#dde2e7', '#bcc5ce'],
      architecture: ['#dfd8cc', '#bfb5a4'],
      'pharmacy-mgmt': ['#e4ecee', '#c1d1d6'],
      'pharmacy-courtyard': ['#e6dccb', '#c7baa3'],
      hostel: ['#e4d9c8', '#c6b79f'],
      workshop: ['#cbd2d9', '#9aa5b1'],
      gazebo: ['#e8dfd2', '#cbbba6'],
      'main-gate': ['#d8dee4', '#b8c2cc'],
    };
    const [base, grout] = palette[buildingId];
    return createInteriorTileTexture(base, grout, Math.round(w / 3), Math.round(d / 3));
  }, [buildingId, w, d]);

  const featureBoardTex = useMemo(() => {
    if (buildingId === 'engineering') {
      return createBoardTexture(
        'CS-304 · DATA STRUCTURES & 3D SYSTEMS',
        [
          '• Today: Real-Time Spatial Graphics & Campus Modeling',
          '• Lab Workstations 01 – 16 Active (Ubuntu / VS Code)',
          '• Robotics & Embedded Test Bench — South Wing',
          '• Sanskar College of Engineering & Technology',
        ],
        '#0f172a',
        '#1e3a5f',
        '#38bdf8',
      );
    }
    if (buildingId === 'pharmacy-courtyard') {
      return createBoardTexture(
        'PHARMACY RESEARCH & MANAGEMENT SUITE',
        [
          '• Clinical Formulation & Biopharmaceutics Review',
          '• MBA Case Study & Supply Chain Operations',
          '• Industry Guest Seminar at 02:30 PM',
          '• Sanskar Educational Group · East Courtyard Wing',
        ],
        '#111827',
        '#78350f',
        '#f59e0b',
      );
    }
    if (buildingId === 'gazebo') {
      return createBoardTexture(
        'CENTRAL LAWN GAZEBO CAFÉ · TODAY’S MENU',
        [
          'Masala Dosa & Sambar · ₹65      Chole Bhature · ₹70',
          'Veg Deluxe Thali · ₹95          Paneer Roll · ₹60',
          'Samosa & Chai Combo · ₹30       Cold Coffee · ₹55',
          'Fresh Lime Soda · ₹35           Rajma Chawal · ₹75',
        ],
        '#1c1917',
        '#9a3412',
        '#fb923c',
      );
    }
    if (buildingId === 'main-gate') {
      return createBoardTexture(
        'N.H. 24 MAIN GATE CCTV & ACCESS MONITOR',
        [
          'CAM-01: N.H. 24 Highway Gate Entry  [CLEAR]',
          'CAM-02: Roundabout 1 & Lawn Loop    [CLEAR]',
          'CAM-03: North Parking & Bus Bay     [OPEN]',
          'CAM-04: Central Roundabout & Admin  [CLEAR]',
        ],
        '#090f19',
        '#1e293b',
        '#22c55e',
      );
    }
    if (buildingId === 'architecture') {
      return createBoardTexture(
        'STUDIO CRITIQUE · SEG CAMPUS MASTERPLAN',
        [
          '• Passive Solar Shading & Terracotta Jaali Studies',
          '• Courtyard Microclimate & Amphitheater Sections',
          '• Twin-Roundabout Boulevard Urban Design (1:200)',
          '• Sanskar College of Architecture & Planning',
        ],
        '#f8fafc',
        '#9a3412',
        '#c26538',
      );
    }
    if (buildingId === 'hostel') {
      return createBoardTexture(
        'SEG HOSTEL BLOCK · STUDENT LIVING NOTICE',
        [
          '• Mess Timings: Breakfast 7:30 · Lunch 1:00 · Dinner 8:00',
          '• Cricket Practice at Sports Ground — 5:00 PM Daily',
          '• High-Speed Campus Wi-Fi Active in All Wings',
          '• Warden Desk & Study Lounge Open 24x7',
        ],
        '#1e293b',
        '#b45309',
        '#fbbf24',
      );
    }
    if (buildingId === 'workshop') {
      return createBoardTexture(
        'MECHANICAL WORKSHOP & TECHNICAL LABS',
        [
          '• BAY 01: CNC Vertical Milling & Turning Centers',
          '• BAY 02: Fitting, Welding & Sheet Metal Bench',
          '• MANDATORY: Safety Goggles & Closed Workshop Boots',
          '• Sanskar Educational Group · North Technical Block',
        ],
        '#18181b',
        '#3f3f46',
        '#eab308',
      );
    }
    return createSignTexture(
      spec.interiorTitle.toUpperCase(),
      spec.interiorSubtitle,
      '#1e293b',
      '#d97706',
    );
  }, [buildingId, spec]);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      featureBoardTex.dispose();
    };
  }, [floorTex, featureBoardTex]);

  return (
    <group name={`interior-${buildingId}`}>
      <hemisphereLight args={['#f8fafc', '#94a3b8', 0.95]} />
      <directionalLight position={[10, 14, 8]} intensity={1.35} color="#fff7e8" castShadow />
      <pointLight position={[0, h - 0.6, 0]} intensity={12} distance={30} decay={2} color="#fff9ee" />

      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial map={floorTex} roughness={0.42} metalness={0.05} />
      </mesh>

      {/* Ceiling & Recessed Daylight LED Light Panels */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, h, 0]}>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.9} />
      </mesh>
      {[-w * 0.25, w * 0.25].map((lx) =>
        [-d * 0.22, d * 0.22].map((lz) => (
          <mesh key={`${lx}-${lz}`} position={[lx, h - 0.04, lz]}>
            <boxGeometry args={[2.6, 0.06, 1.4]} />
            <meshStandardMaterial color="#ffffff" emissive="#fffbeb" emissiveIntensity={1.1} />
          </mesh>
        )),
      )}

      {/* Perimeter Architectural Walls */}
      <mesh position={[0, h / 2, -d / 2]} material={materials.stuccoWarmWhite} receiveShadow>
        <boxGeometry args={[w, h, 0.35]} />
      </mesh>
      <mesh position={[-w / 2, h / 2, 0]} material={materials.stuccoCream} receiveShadow>
        <boxGeometry args={[0.35, h, d]} />
      </mesh>
      <mesh position={[w / 2, h / 2, 0]} material={materials.stuccoCream} receiveShadow>
        <boxGeometry args={[0.35, h, d]} />
      </mesh>
      <mesh position={[-(w / 4 + 0.9), h / 2, d / 2]} material={materials.stuccoWarmWhite}>
        <boxGeometry args={[w / 2 - 1.8, h, 0.35]} />
      </mesh>
      <mesh position={[w / 4 + 0.9, h / 2, d / 2]} material={materials.stuccoWarmWhite}>
        <boxGeometry args={[w / 2 - 1.8, h, 0.35]} />
      </mesh>
      <mesh position={[0, h - (h - 3.1) / 2, d / 2]} material={materials.stuccoWarmWhite}>
        <boxGeometry args={[3.6, Math.max(0.4, h - 3.1), 0.35]} />
      </mesh>

      {/* Sunlit Interior Windows */}
      {[-d * 0.24, d * 0.24].map((wz, idx) => (
        <group key={idx}>
          <mesh position={[-w / 2 + 0.22, h * 0.52, wz]}>
            <boxGeometry args={[0.1, h * 0.48, d * 0.34]} />
            <meshStandardMaterial color="#bae6fd" emissive="#e0f2fe" emissiveIntensity={0.65} roughness={0.15} />
          </mesh>
          <mesh position={[w / 2 - 0.22, h * 0.52, wz]}>
            <boxGeometry args={[0.1, h * 0.48, d * 0.34]} />
            <meshStandardMaterial color="#bae6fd" emissive="#e0f2fe" emissiveIntensity={0.65} roughness={0.15} />
          </mesh>
        </group>
      ))}

      {/* === INTERACTIVE EXIT DOORWAY === */}
      <group
        position={[0, 0, d / 2 - 0.12]}
        onClick={(e) => {
          e.stopPropagation();
          onExit();
        }}
      >
        <mesh position={[0, 1.55, 0]} material={materials.metalCharcoal}>
          <boxGeometry args={[3.6, 3.1, 0.25]} />
        </mesh>
        <mesh position={[0, 1.5, -0.05]}>
          <boxGeometry args={[3.1, 2.85, 0.12]} />
          <meshPhysicalMaterial
            color={nearExit ? '#38bdf8' : '#7dd3fc'}
            emissive="#0284c7"
            emissiveIntensity={nearExit ? 0.55 : 0.28}
            roughness={0.1}
          />
        </mesh>
        <FasciaSignPlaque
          title="EXIT TO CAMPUS"
          subtitle="PRESS E OR CLICK DOOR"
          width={2.8}
          height={0.58}
          position={[0, 3.38, -0.15]}
          rotationY={Math.PI}
          bgColor="#065f46"
          accentColor="#34d399"
        />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -1.6]}>
          <ringGeometry args={[0.9, 1.2, 28]} />
          <meshStandardMaterial
            color={nearExit ? '#10b981' : '#94a3b8'}
            emissive={nearExit ? '#059669' : '#000000'}
            emissiveIntensity={nearExit ? 0.8 : 0}
          />
        </mesh>
      </group>

      {/* 1. ADMINISTRATION & CENTRAL LIBRARY */}
      {buildingId === 'admin-library' && (
        <group>
          <mesh position={[0, 3.2, -d / 2 + 0.35]} material={materials.sandstone} castShadow>
            <boxGeometry args={[12, 6.4, 0.45]} />
          </mesh>
          <FasciaSignPlaque
            title="SANSKAR EDUCATIONAL GROUP"
            subtitle="ADMINISTRATION · ADMISSIONS · CENTRAL LIBRARY"
            width={9.6}
            height={1.6}
            position={[0, 4.4, -d / 2 + 0.62]}
            bgColor="#0f172a"
            accentColor="#d97706"
          />

          {/* Grand Reception Counter */}
          <group position={[0, 0, -3.7]}>
            <mesh position={[0, 0.56, 0]} material={materials.woodPergola} castShadow receiveShadow>
              <boxGeometry args={[7.8, 1.12, 1.8]} />
            </mesh>
            <mesh position={[0, 1.15, 0.08]} material={materials.granitePlinth}>
              <boxGeometry args={[8.1, 0.1, 2.0]} />
            </mesh>
            {[-2.2, 2.2].map((mx) => (
              <mesh key={mx} position={[mx, 1.44, -0.25]} material={materials.metalCharcoal}>
                <boxGeometry args={[0.68, 0.42, 0.08]} />
              </mesh>
            ))}
          </group>

          {/* West Wing Library Bookshelves */}
          {[-2.5, 2.3].map((sz, rowIdx) => (
            <group key={sz} position={[-8.9, 0, sz]}>
              <mesh position={[0, 1.5, 0]} material={materials.woodPergola} castShadow>
                <boxGeometry args={[4.6, 3.0, 0.92]} />
              </mesh>
              {[0.55, 1.15, 1.75, 2.35].map((by, shelfIdx) => (
                <mesh key={by} position={[0, by, 0]}>
                  <boxGeometry args={[4.3, 0.38, 0.98]} />
                  <meshStandardMaterial
                    color={
                      (rowIdx + shelfIdx) % 3 === 0
                        ? '#991b1b'
                        : (rowIdx + shelfIdx) % 3 === 1
                          ? '#1e3a8a'
                          : '#065f46'
                    }
                    roughness={0.78}
                  />
                </mesh>
              ))}
            </group>
          ))}

          {/* East Wing Oak Library Reading Table with Warm Desk Lamps */}
          <group position={[8.7, 0, 0]}>
            <mesh position={[0, 0.78, 0]} material={materials.woodPergola} castShadow receiveShadow>
              <boxGeometry args={[4.2, 0.12, 4.0]} />
            </mesh>
            {[-1.4, 1.4].map((lz) => (
              <group key={lz} position={[0, 0.85, lz]}>
                <mesh position={[0, 0.22, 0]} material={materials.metalBronze}>
                  <cylinderGeometry args={[0.04, 0.1, 0.44, 8]} />
                </mesh>
                <mesh position={[0, 0.48, 0]}>
                  <coneGeometry args={[0.26, 0.22, 10]} />
                  <meshStandardMaterial color="#15803d" emissive="#fef08a" emissiveIntensity={0.45} />
                </mesh>
              </group>
            ))}
          </group>

          <IndoorPlanter position={[-5.2, 0, -3.7]} />
          <IndoorPlanter position={[5.2, 0, -3.7]} />
        </group>
      )}

      {/* 2. ENGINEERING & TECHNOLOGY LAB */}
      {buildingId === 'engineering' && (
        <group>
          <mesh position={[0, 2.55, -d / 2 + 0.28]}>
            <planeGeometry args={[8.4, 3.6]} />
            <meshStandardMaterial map={featureBoardTex} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.22, -6.3]} material={materials.woodPergola} receiveShadow>
            <boxGeometry args={[8.8, 0.44, 2.4]} />
          </mesh>
          <mesh position={[-2.2, 0.96, -5.9]} material={materials.metalCharcoal} castShadow>
            <boxGeometry args={[1.1, 1.15, 0.72]} />
          </mesh>
          {[-2.0, 2.2].map((rz) =>
            [-8.0, -5.8, -3.6, 3.6, 5.8, 8.0].map((rx) => (
              <DeskWorkstation key={`${rx}-${rz}`} position={[rx, 0, rz]} materials={materials} />
            )),
          )}
        </group>
      )}

      {/* 3. ARCHITECTURE & PLANNING DESIGN STUDIO */}
      {buildingId === 'architecture' && (
        <group>
          <mesh position={[0, 2.45, -d / 2 + 0.28]}>
            <planeGeometry args={[8.4, 3.6]} />
            <meshStandardMaterial map={featureBoardTex} roughness={0.6} />
          </mesh>
          <group position={[0, 0, -0.5]}>
            <mesh position={[0, 0.44, 0]} material={materials.concreteDark} castShadow>
              <boxGeometry args={[4.8, 0.88, 3.2]} />
            </mesh>
            <mesh position={[0, 0.92, 0]} material={materials.stuccoWarmWhite} receiveShadow>
              <boxGeometry args={[5.2, 0.1, 3.6]} />
            </mesh>
            <mesh position={[0, 1.15, -0.8]} material={materials.sandstone}>
              <boxGeometry args={[1.6, 0.36, 0.65]} />
            </mesh>
            <mesh position={[-1.4, 1.12, 0.4]} material={materials.stuccoCream}>
              <boxGeometry args={[1.1, 0.32, 0.75]} />
            </mesh>
            <mesh position={[1.4, 1.12, 0.4]} material={materials.terracotta}>
              <boxGeometry args={[1.1, 0.28, 0.75]} />
            </mesh>
            <mesh position={[0, 1.0, 0.3]}>
              <cylinderGeometry args={[0.35, 0.35, 0.06, 16]} />
              <meshStandardMaterial color="#38bdf8" />
            </mesh>
          </group>
          {[-7.8, 7.8].map((dx) =>
            [-3.4, -0.8, 1.8].map((dz) => (
              <group key={`${dx}-${dz}`} position={[dx, 0, dz]}>
                <mesh position={[0, 0.45, 0]} material={materials.metalCharcoal}>
                  <boxGeometry args={[2.2, 0.9, 1.2]} />
                </mesh>
                <mesh position={[0, 0.98, 0]} rotation={[0.2, 0, 0]} material={materials.stuccoWarmWhite} castShadow>
                  <boxGeometry args={[2.4, 0.08, 1.4]} />
                </mesh>
              </group>
            )),
          )}
        </group>
      )}

      {/* 4. PHARMACY & MANAGEMENT LABORATORY */}
      {buildingId === 'pharmacy-mgmt' && (
        <group>
          <FasciaSignPlaque
            title="PHARMACEUTICAL CHEMISTRY LAB"
            subtitle="PHARMACY & MANAGEMENT BLOCK · SEG"
            width={8.6}
            height={1.15}
            position={[0, 3.6, -d / 2 + 0.25]}
            bgColor="#134e4a"
            accentColor="#2dd4bf"
          />
          {[-7.1, 0, 7.1].map((bx, bIdx) => (
            <group key={bx} position={[bx, 0, -1.0]}>
              <mesh position={[0, 0.44, 0]} material={materials.stuccoWarmWhite} castShadow receiveShadow>
                <boxGeometry args={[2.8, 0.88, 6.4]} />
              </mesh>
              <mesh position={[0, 0.92, 0]} material={materials.granitePlinth} castShadow>
                <boxGeometry args={[3.1, 0.1, 6.6]} />
              </mesh>
              <mesh position={[0, 1.52, 0]} material={materials.metalCharcoal} castShadow>
                <boxGeometry args={[0.55, 0.08, 5.6]} />
              </mesh>
              {[-2.4, 0, 2.4].map((pz) => (
                <mesh key={pz} position={[0, 1.24, pz]} material={materials.metalCharcoal}>
                  <boxGeometry args={[0.1, 0.56, 0.1]} />
                </mesh>
              ))}
              {[-2.0, 0, 2.0].map((gz, gIdx) => (
                <group key={gz} position={[0.75, 0.98, gz]}>
                  <mesh position={[0, 0.18, 0]} material={materials.metalCharcoal}>
                    <boxGeometry args={[0.24, 0.36, 0.28]} />
                  </mesh>
                  <mesh position={[-1.4, 0.16, 0.2]}>
                    <coneGeometry args={[0.14, 0.32, 10]} />
                    <meshPhysicalMaterial
                      color={(bIdx + gIdx) % 2 === 0 ? '#0ea5e9' : '#10b981'}
                      roughness={0.1}
                      clearcoat={1}
                    />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* 5. PHARMACY COURTYARD WING — RESEARCH & SEMINAR SUITE */}
      {buildingId === 'pharmacy-courtyard' && (
        <group>
          <mesh position={[0, 2.6, -d / 2 + 0.28]}>
            <planeGeometry args={[8.0, 3.4]} />
            <meshStandardMaterial map={featureBoardTex} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.76, -4.2]} material={materials.woodPergola} castShadow receiveShadow>
            <boxGeometry args={[10.8, 0.12, 1.5]} />
          </mesh>
          <mesh position={[-5.4, 0.76, -0.8]} material={materials.woodPergola} castShadow receiveShadow>
            <boxGeometry args={[1.5, 0.12, 6.8]} />
          </mesh>
          <mesh position={[5.4, 0.76, -0.8]} material={materials.woodPergola} castShadow receiveShadow>
            <boxGeometry args={[1.5, 0.12, 6.8]} />
          </mesh>
          {[-3.2, -1.2, 1.2, 3.2].map((cx) => (
            <mesh key={`top-${cx}`} position={[cx, 0.55, -5.5]} material={materials.concreteDark} castShadow>
              <boxGeometry args={[0.62, 0.9, 0.62]} />
            </mesh>
          ))}
          {[-2.4, -0.6, 1.2].map((cz) => (
            <group key={`side-${cz}`}>
              <mesh position={[-6.8, 0.55, cz]} material={materials.concreteDark} castShadow>
                <boxGeometry args={[0.62, 0.9, 0.62]} />
              </mesh>
              <mesh position={[6.8, 0.55, cz]} material={materials.concreteDark} castShadow>
                <boxGeometry args={[0.62, 0.9, 0.62]} />
              </mesh>
            </group>
          ))}
          {[-6, -3, 0, 3, 6].map((sz) => (
            <mesh key={sz} position={[0, h - 0.18, sz]} material={materials.woodPergola}>
              <boxGeometry args={[16, 0.14, 0.32]} />
            </mesh>
          ))}
          <IndoorPlanter position={[-8.8, 0, -6.5]} />
          <IndoorPlanter position={[8.8, 0, -6.5]} />
        </group>
      )}

      {/* 6. HOSTEL BLOCK · STUDENT LIVING QUARTERS & LOUNGE */}
      {buildingId === 'hostel' && (
        <group>
          <mesh position={[0, 2.35, -d / 2 + 0.28]}>
            <planeGeometry args={[7.4, 3.0]} />
            <meshStandardMaterial map={featureBoardTex} roughness={0.45} />
          </mesh>

          {/* Left & Right Furnished Student Dorm Beds + Study Desks */}
          {[-7.8, 7.8].map((sideX) =>
            [-4.2, -0.2].map((bedZ, bIdx) => (
              <group key={`${sideX}-${bedZ}`} position={[sideX, 0, bedZ]}>
                {/* Wooden Bed Frame */}
                <mesh position={[0, 0.28, 0]} material={materials.woodPergola} castShadow receiveShadow>
                  <boxGeometry args={[2.2, 0.42, 1.35]} />
                </mesh>
                {/* Mattress & Colored Quilt */}
                <mesh position={[0, 0.56, 0]} castShadow>
                  <boxGeometry args={[2.08, 0.22, 1.24]} />
                  <meshStandardMaterial color={bIdx === 0 ? '#1d4ed8' : '#b45309'} roughness={0.85} />
                </mesh>
                {/* White Pillow */}
                <mesh position={[sideX < 0 ? -0.74 : 0.74, 0.72, 0]}>
                  <boxGeometry args={[0.42, 0.14, 0.82]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.85} />
                </mesh>
                {/* Steel Wardrobe Locker beside Bed */}
                <mesh position={[sideX < 0 ? -1.4 : 1.4, 1.05, 1.05]} material={materials.stuccoStoneGrey} castShadow>
                  <boxGeometry args={[0.75, 2.1, 0.65]} />
                </mesh>
              </group>
            )),
          )}

          {/* Central Student Common Lounge Table & Seating */}
          <group position={[0, 0, -3.1]}>
            <mesh position={[0, 0.72, 0]} material={materials.woodPergola} castShadow>
              <boxGeometry args={[4.4, 0.1, 2.0]} />
            </mesh>
            {[-1.7, 1.7].map((lx) => (
              <mesh key={lx} position={[lx, 0.35, 0]} material={materials.metalCharcoal}>
                <boxGeometry args={[0.14, 0.7, 1.6]} />
              </mesh>
            ))}
          </group>

          <IndoorPlanter position={[-4.5, 0, -5.8]} />
          <IndoorPlanter position={[4.5, 0, -5.8]} />
        </group>
      )}

      {/* 7. WORKSHOP & TECHNICAL LABS (INDUSTRIAL HIGH-BAY HALL) */}
      {buildingId === 'workshop' && (
        <group>
          <mesh position={[0, 2.8, -d / 2 + 0.28]}>
            <planeGeometry args={[8.4, 3.2]} />
            <meshStandardMaterial map={featureBoardTex} roughness={0.45} />
          </mesh>

          {/* Yellow Industrial Safety Walkway Lines */}
          {[-2.4, 2.4].map((wx) => (
            <mesh key={wx} rotation={[-Math.PI / 2, 0, 0]} position={[wx, 0.02, 0]}>
              <planeGeometry args={[0.16, d - 2.5]} />
              <meshStandardMaterial color="#eab308" roughness={0.6} />
            </mesh>
          ))}

          {/* Overhead Yellow Steel Gantry Crane Beam */}
          <mesh position={[0, h - 0.85, -1.2]} castShadow>
            <boxGeometry args={[w - 1.5, 0.42, 0.55]} />
            <meshStandardMaterial color="#eab308" roughness={0.45} metalness={0.5} />
          </mesh>

          {/* Left & Right Industrial Lathe & CNC Machine Benches */}
          {[-6.2, 6.2].map((mx, side) => (
            <group key={mx} position={[mx, 0, -1.3]}>
              {/* Heavy Steel Workbench */}
              <mesh position={[0, 0.48, 0]} material={materials.concreteDark} castShadow receiveShadow>
                <boxGeometry args={[4.4, 0.96, 6.4]} />
              </mesh>
              {/* CNC Enclosure & Lathe Headstocks */}
              {[-2.0, 0.6, 2.4].map((mz, idx) => (
                <group key={mz} position={[0, 0.96, mz]}>
                  <mesh position={[0, 0.52, 0]} castShadow>
                    <boxGeometry args={[2.1, 1.04, 1.25]} />
                    <meshStandardMaterial
                      color={(side + idx) % 2 === 0 ? '#15803d' : '#1d4ed8'}
                      roughness={0.45}
                      metalness={0.45}
                    />
                  </mesh>
                  <mesh position={[side === 0 ? 1.08 : -1.08, 0.56, 0]} material={materials.glassAtrium}>
                    <boxGeometry args={[0.08, 0.62, 0.88]} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* 8. CENTRAL LAWN GAZEBO CAFÉ */}
      {buildingId === 'gazebo' && (
        <group>
          <mesh position={[0, 2.8, -d / 2 + 0.3]}>
            <planeGeometry args={[8.6, 2.6]} />
            <meshStandardMaterial map={featureBoardTex} roughness={0.4} />
          </mesh>
          <group position={[0, 0, -4.4]}>
            <mesh position={[0, 0.56, 0]} material={materials.sandstone} castShadow receiveShadow>
              <boxGeometry args={[15.4, 1.12, 1.5]} />
            </mesh>
            <mesh position={[0, 1.16, 0]} material={materials.granitePlinth}>
              <boxGeometry args={[15.8, 0.1, 1.7]} />
            </mesh>
            {[-4.2, 0, 4.2].map((gx) => (
              <mesh key={gx} position={[gx, 1.58, 0.1]} material={materials.glassAtrium}>
                <boxGeometry args={[2.6, 0.78, 0.95]} />
              </mesh>
            ))}
          </group>
          {[-5.2, 0, 5.2].map((tx) =>
            [0.2, 3.2].map((tz) => (
              <group key={`${tx}-${tz}`} position={[tx, 0, tz]}>
                <mesh position={[0, 0.4, 0]} material={materials.metalCharcoal}>
                  <cylinderGeometry args={[0.08, 0.28, 0.8, 10]} />
                </mesh>
                <mesh position={[0, 0.82, 0]} material={materials.stuccoWarmWhite} castShadow>
                  <boxGeometry args={[1.6, 0.08, 1.2]} />
                </mesh>
                {[-1.05, 1.05].map((sx) => (
                  <mesh key={sx} position={[sx, 0.28, 0]} material={materials.terracotta}>
                    <boxGeometry args={[0.42, 0.56, 0.42]} />
                  </mesh>
                ))}
              </group>
            )),
          )}
        </group>
      )}

      {/* 9. MAIN GATE SECURITY CONTROL CABIN */}
      {buildingId === 'main-gate' && (
        <group>
          <mesh position={[0, 2.15, -d / 2 + 0.28]}>
            <planeGeometry args={[5.2, 2.2]} />
            <meshStandardMaterial map={featureBoardTex} roughness={0.35} />
          </mesh>
          <group position={[0, 0, -2.2]}>
            <mesh position={[0, 0.45, 0]} material={materials.concreteDark} castShadow>
              <boxGeometry args={[5.8, 0.9, 1.4]} />
            </mesh>
            <mesh position={[0, 0.94, 0]} material={materials.woodPergola}>
              <boxGeometry args={[6.1, 0.08, 1.55]} />
            </mesh>
            <mesh position={[-1.4, 1.02, 0.25]}>
              <boxGeometry args={[0.75, 0.08, 0.55]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.8} />
            </mesh>
            <mesh position={[1.5, 1.06, 0.1]} material={materials.metalCharcoal}>
              <boxGeometry args={[0.6, 0.18, 0.42]} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
}
