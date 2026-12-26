import * as THREE from "three";
import { clamp01 } from "../interpolation";
import { createBall } from "../objects/ball";
import { addMesh, drawTexture } from "../objects/helpers";
import { createFader, drawGlow } from "./fade";
import { GOAL_Z, PITCH_HEIGHT, PITCH_X, PITCH_Z } from "./height";

export const BALL_Z = PITCH_Z + 34;
const BALL_RADIUS = 8.5;
const BALL_SCALE = 0.36;
const ROLL_DISTANCE = 26;
const GOAL = { width: 34, height: 13, depth: 9 };
const LIGHT_HEIGHT = 34;
/** Las torres flanquean el arco: más afuera quedarían detrás del título. */
const TOWER_OFFSET = 24;

/** Arco: tres caños y una red hecha de líneas. */
function createGoal() {
  const goal = new THREE.Group();
  const { width, height, depth } = GOAL;
  const paint = new THREE.MeshStandardMaterial({
    color: "#e9e7e1",
    emissive: "#e9e7e1",
    emissiveIntensity: 0.45,
    roughness: 0.5,
  });
  const post = new THREE.CylinderGeometry(0.45, 0.45, height, 12);
  addMesh(goal, post, paint, -width / 2, height / 2);
  addMesh(goal, post, paint, width / 2, height / 2);
  addMesh(goal, new THREE.CylinderGeometry(0.45, 0.45, width + 0.9, 12), paint, 0, height).rotation.z =
    Math.PI / 2;

  const points: number[] = [];
  const line = (...ends: number[]) => points.push(...ends);
  const step = 1.7;
  // La red baja en diagonal desde el travesaño hasta el piso, atrás.
  for (let x = -width / 2; x <= width / 2 + 0.01; x += step) line(x, height, 0, x, 0, -depth);
  for (let t = 0; t <= 1.001; t += step / Math.hypot(height, depth)) {
    const y = height * (1 - t);
    line(-width / 2, y, -depth * t, width / 2, y, -depth * t);
    // Los costados se cierran con la misma altura.
    for (const side of [-width / 2, width / 2]) line(side, y, 0, side, y, -depth * t);
  }
  const net = new THREE.BufferGeometry();
  net.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  goal.add(
    new THREE.LineSegments(
      net,
      new THREE.LineBasicMaterial({ color: "#c9ccce", transparent: true, opacity: 0.3 })
    )
  );
  return goal;
}

/** Torre de luz con cuatro focos y un halo suave. */
function createFloodlight(glow: THREE.Texture) {
  const tower = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: "#5c6268", roughness: 0.6 });
  const bulb = new THREE.MeshBasicMaterial({ color: "#fff6e0", toneMapped: false });
  addMesh(tower, new THREE.CylinderGeometry(0.3, 0.5, LIGHT_HEIGHT, 10), steel, 0, LIGHT_HEIGHT / 2);
  addMesh(tower, new THREE.BoxGeometry(7, 3.6, 0.6), steel, 0, LIGHT_HEIGHT);
  const lens = new THREE.CircleGeometry(0.72, 20);
  for (const x of [-2.4, -0.8, 0.8, 2.4]) {
    for (const y of [-0.85, 0.85]) addMesh(tower, lens, bulb, x, LIGHT_HEIGHT + y, 0.35);
  }
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glow,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.scale.setScalar(26);
  halo.position.set(0, LIGHT_HEIGHT, 1);
  tower.add(halo);
  return tower;
}

/** Una canchita iluminada en medio del campo. El piso y las líneas los pinta el suelo. */
export function createPitch(ballSpot: THREE.Vector2) {
  const object = new THREE.Group();

  const goal = createGoal();
  goal.position.set(PITCH_X, PITCH_HEIGHT, GOAL_Z);
  object.add(goal);

  const glow = drawTexture(128, 128, drawGlow);
  for (const side of [-1, 1]) {
    const tower = createFloodlight(glow);
    tower.position.set(PITCH_X + side * TOWER_OFFSET, PITCH_HEIGHT, GOAL_Z - 14);
    object.add(tower);
  }

  // Arco y torres aparecen de a poco: desde el poste estorbarían la lectura.
  const { fade, textures } = createFader(object);

  const ball = createBall();
  ball.scale.setScalar(BALL_SCALE);
  object.add(ball);

  /** La pelota llega rodando con el scroll y frena en su lugar. */
  function update(arrival: number, leaving: number, restX: number) {
    object.visible = arrival > 0.02 && leaving < 0.6;
    fade(
      THREE.MathUtils.smoothstep(arrival, 0.05, 0.3) *
        (1 - THREE.MathUtils.smoothstep(leaving, 0.1, 0.4))
    );

    const left = (1 - clamp01((arrival - 0.45) / 0.55)) ** 2;
    const x = restX + left * ROLL_DISTANCE;
    const radius = BALL_RADIUS * BALL_SCALE;
    ball.position.set(x, PITCH_HEIGHT + radius, BALL_Z);
    // Gira justo lo que avanza, así no parece que patina.
    ball.rotation.set(0.35, 0.5, -(left * ROLL_DISTANCE) / radius);
    ballSpot.set(x, BALL_Z);
  }

  return { object, textures: ball.material.map ? [...textures, ball.material.map] : textures, update };
}
