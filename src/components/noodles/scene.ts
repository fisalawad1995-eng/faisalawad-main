/**
 * Pure three.js scene builders for the noodle bowl. Nothing in here touches React.
 * Geometry and positions are unchanged from the original single-file component;
 * the only differences are quality tiers for low-power devices and safer disposal.
 */
import {
  BoxGeometry,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Material,
} from "three";
import { NOODLE_RECIPES, type RecipeKey } from "./recipes";

export type Quality = "high" | "low";

/** Segment counts per quality tier. "high" matches the original desktop scene exactly. */
export const QUALITY_SEGMENTS = {
  high: { moundTubular: 72, liftTubular: 80, tubeRadial: 14, lathe: 128, round: 96, rim: 128, sphere: [48, 32], disc: 64 },
  low: { moundTubular: 40, liftTubular: 48, tubeRadial: 8, lathe: 64, round: 48, rim: 64, sphere: [24, 16], disc: 32 },
} as const;

export interface DishMaterials {
  noodle: MeshStandardMaterial;
  broth: MeshStandardMaterial;
  bowl: MeshStandardMaterial;
  rim: MeshStandardMaterial;
}

export interface DishParts {
  bowlMesh: Mesh;
  brothMesh: Mesh;
  chopsticksGroup: Group;
  eggGroup: Group;
  chashuMesh: Mesh;
  noriMesh: Mesh;
  narutoGroup: Group;
  scallionsGroup: Object3D;
}

export interface NoodleParts {
  mound: Group;
  lifted: Group;
}

function disposeMaterial(material: Material | Material[]) {
  if (Array.isArray(material)) material.forEach((m) => m.dispose());
  else material.dispose();
}

/**
 * Frees GPU resources under `obj`. Pass `keepMaterials` for materials that are shared
 * across rebuilds (the noodle material), so they are not torn down and recompiled.
 */
export function disposeHierarchy(obj: Object3D, keepMaterials: ReadonlySet<Material> = new Set()) {
  obj.traverse((child) => {
    if (child instanceof Mesh) {
      if (child instanceof InstancedMesh) child.dispose();
      child.geometry?.dispose();
      const mat = child.material as Material | Material[];
      if (Array.isArray(mat)) disposeMaterial(mat.filter((m) => !keepMaterials.has(m)));
      else if (mat && !keepMaterials.has(mat)) mat.dispose();
    }
  });
}

/** Persistent materials that cross-fade between recipes instead of being rebuilt. */
export function createMaterials(recipeKey: RecipeKey): DishMaterials {
  const r = NOODLE_RECIPES[recipeKey];
  return {
    noodle: new MeshStandardMaterial({
      color: new Color(r.noodleColor),
      roughness: r.noodleRoughness,
      metalness: r.noodleMetalness,
    }),
    broth: new MeshStandardMaterial({
      color: new Color(r.brothColor),
      roughness: 0.06,
      metalness: 0.18,
      transparent: true,
      opacity: r.brothOpacity,
    }),
    bowl: new MeshStandardMaterial({
      color: new Color(r.bowlColor),
      roughness: 0.2,
      metalness: 0.08,
      side: DoubleSide,
    }),
    rim: new MeshStandardMaterial({
      color: new Color(r.bowlRimColor),
      roughness: 0.22,
      metalness: 0.22,
    }),
  };
}

/** Tangled noodle mound in the bowl plus the bundle lifted by the chopsticks. */
export function buildNoodles(
  noodleMat: MeshStandardMaterial,
  thickness: number,
  quality: Quality,
  castShadows: boolean
): NoodleParts {
  const seg = QUALITY_SEGMENTS[quality];

  // 1. TANGLED NOODLE MOUND IN THE BOWL
  const mound = new Group();
  const strandCount = 32;
  for (let i = 0; i < strandCount; i++) {
    const points: Vector3[] = [];
    const baseRadius = 0.35 + (i / strandCount) * 1.5;
    const angleOffset = i * 1.618033 * Math.PI * 2;
    const numPts = 22;

    for (let j = 0; j < numPts; j++) {
      const u = j / (numPts - 1);
      const theta = angleOffset + u * Math.PI * 3.4;
      const wave = Math.sin(u * 14.0 + i) * 0.12;
      const rad = Math.min(1.9, baseRadius + wave);
      const x = Math.cos(theta) * rad;
      const z = Math.sin(theta) * rad;
      // Organic dome profile centred around (0, 1.45, 0)
      const dome = Math.max(0.0, 1.0 - (rad / 1.95) ** 2) * 0.72;
      const y = 1.38 + dome + Math.cos(u * 12.0 + i * 2.0) * 0.09;
      points.push(new Vector3(x, y, z));
    }

    const curve = new CatmullRomCurve3(points);
    curve.curveType = "catmullrom";
    curve.tension = 0.5;
    const tubeGeo = new TubeGeometry(curve, seg.moundTubular, thickness, seg.tubeRadial, false);
    const mesh = new Mesh(tubeGeo, noodleMat);
    mesh.castShadow = castShadows;
    mesh.receiveShadow = castShadows;
    mound.add(mesh);
  }

  // 2. LIFTED NOODLE STRANDS (anchored in soup, looping over chopsticks).
  // Built once at full height; the render loop scales it in Y for the lift slider.
  const lifted = new Group();
  lifted.position.set(0, 1.48, 0);

  const fullApexY = 3.5;
  const apexRelY = fullApexY - 1.48;
  const apexX = 0.25;
  const apexZ = 0.05;

  const liftedStrandCount = 9;
  for (let k = 0; k < liftedStrandCount; k++) {
    const points: Vector3[] = [];
    const strandAngle = (k / liftedStrandCount) * Math.PI * 2;
    const rootX = Math.cos(strandAngle) * 0.42 + 0.1;
    const rootZ = Math.sin(strandAngle) * 0.42;

    const ptCount = 34;
    for (let j = 0; j < ptCount; j++) {
      const u = j / (ptCount - 1);

      if (u <= 0.65) {
        // Rising from the soup to the chopsticks
        const t = u / 0.65;
        const x = rootX + (apexX - rootX) * t + Math.sin(t * Math.PI) * 0.08 * Math.cos(k);
        const z = rootZ + (apexZ - rootZ) * t + Math.sin(t * Math.PI) * 0.08 * Math.sin(k);
        const y = apexRelY * t ** 1.15;
        const wigX = Math.sin(t * 18.0 + k) * 0.035;
        const wigZ = Math.cos(t * 16.0 + k) * 0.035;
        points.push(new Vector3(x + wigX, y, z + wigZ));
      } else {
        // Draping down past the chopsticks
        const t = (u - 0.65) / 0.35;
        const drapeLength = apexRelY * 0.72;
        const y = apexRelY - t * drapeLength;
        const x = apexX + Math.sin(t * 2.8 + k) * 0.14 + t * 0.1;
        const z = apexZ + Math.cos(t * 2.5 + k) * 0.14;
        points.push(new Vector3(x, y, z));
      }
    }

    const curve = new CatmullRomCurve3(points);
    curve.curveType = "catmullrom";
    curve.tension = 0.5;
    const tubeGeo = new TubeGeometry(curve, seg.liftTubular, thickness * 0.95, seg.tubeRadial, false);
    const mesh = new Mesh(tubeGeo, noodleMat);
    mesh.castShadow = castShadows;
    lifted.add(mesh);
  }

  return { mound, lifted };
}

/** Tray, bowl, broth, chopsticks and toppings. Added to `dishRoot`; returns handles for animation. */
export function buildDish(
  dishRoot: Group,
  mats: DishMaterials,
  quality: Quality,
  castShadows: boolean
): DishParts {
  const seg = QUALITY_SEGMENTS[quality];

  // 0. WOODEN SERVING TRAY
  const trayMesh = new Mesh(
    new CylinderGeometry(3.5, 3.7, 0.18, seg.round),
    new MeshStandardMaterial({ color: 0x1c1917, roughness: 0.6, metalness: 0.08 })
  );
  trayMesh.position.y = -0.09;
  trayMesh.receiveShadow = castShadows;
  dishRoot.add(trayMesh);

  // 1. CERAMIC DONBURI BOWL
  const bowlPoints: Vector2[] = [
    new Vector2(0.0, 0.0),
    new Vector2(1.15, 0.0), // Foot base
    new Vector2(1.2, 0.35), // Foot height
    new Vector2(1.85, 0.95), // Body flare
    new Vector2(2.45, 1.75),
    new Vector2(2.72, 2.38), // Lip curve start
    new Vector2(2.75, 2.44), // Outer rim peak
    new Vector2(2.68, 2.45), // Rim top
    new Vector2(2.62, 2.4), // Inner rim descent
    new Vector2(2.32, 1.75), // Inner wall
    new Vector2(1.72, 1.05),
    new Vector2(1.05, 0.5),
    new Vector2(0.0, 0.5), // Centre bottom
  ];
  const bowlMesh = new Mesh(new LatheGeometry(bowlPoints, seg.lathe), mats.bowl);
  bowlMesh.castShadow = castShadows;
  bowlMesh.receiveShadow = castShadows;
  dishRoot.add(bowlMesh);

  // Glazed decorative rim ring
  const rimMesh = new Mesh(new TorusGeometry(2.7, 0.038, 20, seg.rim), mats.rim);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = 2.44;
  bowlMesh.add(rimMesh);

  // 2. BROTH
  const brothMesh = new Mesh(new CylinderGeometry(2.32, 2.05, 0.08, seg.round), mats.broth);
  brothMesh.position.y = 1.62;
  dishRoot.add(brothMesh);

  // 3. WOODEN CHOPSTICKS WITH GOLD ACCENT BANDS
  const chopsticksGroup = new Group();
  const stickGeo = new CylinderGeometry(0.038, 0.075, 3.8, 24);
  const woodMat = new MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.35, metalness: 0.04 });

  const stick1 = new Mesh(stickGeo, woodMat);
  stick1.rotation.z = Math.PI / 3.3;
  stick1.rotation.y = 0.12;
  stick1.position.set(0.32, 0.0, -0.06);
  stick1.castShadow = castShadows;

  const stick2 = new Mesh(stickGeo, woodMat);
  stick2.rotation.z = Math.PI / 3.5;
  stick2.rotation.y = -0.12;
  stick2.position.set(0.32, 0.1, 0.08);
  stick2.castShadow = castShadows;

  const goldMat = new MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.15 });
  const tipRingGeo = new CylinderGeometry(0.077, 0.077, 0.18, 24);
  const tip1 = new Mesh(tipRingGeo, goldMat);
  tip1.position.y = 1.7;
  stick1.add(tip1);
  const tip2 = new Mesh(tipRingGeo, goldMat);
  tip2.position.y = 1.7;
  stick2.add(tip2);

  chopsticksGroup.add(stick1, stick2);
  dishRoot.add(chopsticksGroup);

  // 4. SOFT-BOILED RAMEN EGG
  const eggGroup = new Group();
  const eggWhiteMat = new MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.22, metalness: 0.04 });
  const eggWhite = new Mesh(
    new SphereGeometry(0.52, seg.sphere[0], seg.sphere[1], 0, Math.PI * 2, 0, Math.PI / 2),
    eggWhiteMat
  );
  eggWhite.scale.set(1.0, 0.52, 1.25);
  eggWhite.rotation.x = Math.PI;

  const cap = new Mesh(new CircleGeometry(0.52, seg.sphere[0]), eggWhiteMat);
  cap.rotation.x = -Math.PI / 2;
  cap.scale.set(1.0, 1.25, 1.0);
  eggGroup.add(cap);

  const yolk = new Mesh(
    new CylinderGeometry(0.32, 0.32, 0.05, seg.sphere[0]),
    new MeshStandardMaterial({ color: 0xf97316, roughness: 0.1, metalness: 0.08 })
  );
  yolk.position.y = 0.03;
  eggGroup.add(yolk);

  eggGroup.add(eggWhite);
  eggGroup.position.set(-1.05, 1.68, 0.55);
  eggGroup.rotation.z = 0.18;
  eggGroup.rotation.x = 0.12;
  eggGroup.castShadow = castShadows;
  dishRoot.add(eggGroup);

  // 5. BRAISED CHASHU PORK BELLY SLICE
  const chashuMesh = new Mesh(
    new CylinderGeometry(0.85, 0.85, 0.08, seg.disc),
    new MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.08 })
  );
  chashuMesh.position.set(-0.85, 1.65, -0.65);
  chashuMesh.rotation.x = 0.22;
  chashuMesh.rotation.z = -0.15;
  chashuMesh.scale.set(1.1, 1.0, 0.95);
  chashuMesh.castShadow = castShadows;
  dishRoot.add(chashuMesh);

  // 6. NORI SEAWEED SHEET
  const noriMesh = new Mesh(
    new BoxGeometry(0.04, 1.7, 1.25),
    new MeshStandardMaterial({ color: 0x142018, roughness: 0.72, metalness: 0.02 })
  );
  noriMesh.position.set(1.85, 2.28, -0.6);
  noriMesh.rotation.z = -0.44;
  noriMesh.rotation.y = 0.35;
  noriMesh.castShadow = castShadows;
  dishRoot.add(noriMesh);

  // 7. NARUTOMAKI (fish cake with pink spiral)
  const narutoGroup = new Group();
  const cakeMesh = new Mesh(
    new CylinderGeometry(0.42, 0.42, 0.09, seg.disc),
    new MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
  );
  const spiral = new Mesh(
    new TorusGeometry(0.2, 0.042, 12, 48, Math.PI * 1.6),
    new MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 })
  );
  spiral.rotation.x = Math.PI / 2;
  spiral.position.y = 0.052;
  narutoGroup.add(cakeMesh, spiral);
  narutoGroup.position.set(-0.25, 1.82, 1.15);
  narutoGroup.rotation.x = 0.25;
  narutoGroup.rotation.y = 0.3;
  narutoGroup.castShadow = castShadows;
  dishRoot.add(narutoGroup);

  // 8. CHOPPED SCALLIONS — one instanced draw call instead of 28 separate meshes.
  const scallionCount = 28;
  const scallions = new InstancedMesh(
    new CylinderGeometry(0.065, 0.065, 0.038, 16),
    new MeshStandardMaterial({ color: 0x22c55e, roughness: 0.35 }),
    scallionCount
  );
  const dummy = new Object3D();
  for (let sIdx = 0; sIdx < scallionCount; sIdx++) {
    const sAngle = (sIdx * 2.39996) % (Math.PI * 2);
    const sRad = 0.18 + (((sIdx * 17) % 100) / 100) * 0.95;
    dummy.position.set(
      Math.cos(sAngle) * sRad + 0.05,
      1.76 + (((sIdx * 31) % 100) / 100) * 0.12,
      Math.sin(sAngle) * sRad + 0.15
    );
    dummy.rotation.set((sIdx % 4) * 0.1, (sIdx * 0.7) % Math.PI, (sIdx % 3) * 0.1);
    dummy.updateMatrix();
    scallions.setMatrixAt(sIdx, dummy.matrix);
  }
  scallions.instanceMatrix.needsUpdate = true;
  // The scallions group is scaled for the show/hide animation, so wrap the instanced mesh.
  const scallionsGroup = new Group();
  scallionsGroup.add(scallions);
  dishRoot.add(scallionsGroup);

  return { bowlMesh, brothMesh, chopsticksGroup, eggGroup, chashuMesh, noriMesh, narutoGroup, scallionsGroup };
}
