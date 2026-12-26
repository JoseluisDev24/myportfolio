import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";

const LOGO_WIDTH = 100;

// Contornos de las letras J, R, D, e, v en Syne.
const GLYPHS = [
  { path: "M37.7 21.9V65H45.7V21.9Q45.7 17 44.3 12.8Q42.9 8.6 40.2 5.5Q37.4 2.4 33.4 0.7Q29.4 -1 24.2 -1Q19.7 -1 15.8 0.4Q11.9 1.7 9 4.2Q6.1 6.8 4.4 10.5Q2.6 14.2 2.4 18.8H9.7Q10.7 12.7 14.6 9.6Q18.5 6.5 24.2 6.5Q28.9 6.5 31.9 8.5Q34.8 10.5 36.2 14Q37.7 17.4 37.7 21.9Z", isBlue: false },
  { path: "M61.7 0V65H90.4Q97.2 65 102 63Q106.8 60.9 109.4 56.8Q111.9 52.7 111.9 46.5Q111.9 42.3 110.6 39.3Q109.2 36.3 106.8 34.2Q104.4 32.2 101.2 31.1Q97.9 30 94.1 29.7L93.8 30.2Q99.1 30 102.9 28.9Q106.7 27.8 108.8 24.9Q110.9 22 110.9 16.2V0H102.9V16.2Q102.9 20.2 101.6 22.5Q100.2 24.7 97.1 25.7Q93.9 26.6 88.4 26.6H69.7V0ZM69.7 34.1H90.4Q97.2 34.1 100.6 37.5Q103.9 41 103.9 46.5Q103.9 51.8 100.6 54.7Q97.2 57.5 90.4 57.5H69.7Z", isBlue: false },
  { path: "M198.9 64Q212.4 64 221.2 61.4Q230 58.8 235 54.3Q240 49.8 242.1 44.1Q244.1 38.3 244.1 32Q244.1 25.7 241.8 20Q239.5 14.2 234.2 9.7Q229 5.2 220.4 2.6Q211.7 0 198.9 0H126.9V64ZM151.9 20H197.9Q203.5 20 207.4 20.8Q211.3 21.5 213.7 23Q216 24.5 217.1 26.8Q218.1 29 218.1 32Q218.1 35 217.1 37.2Q216 39.5 213.7 41Q211.3 42.5 207.4 43.2Q203.5 44 197.9 44H151.9Z", isBlue: true },
  { path: "M322.2 17.6H345.8Q344.9 11.8 340.1 7.5Q335.2 3.2 326 0.9Q316.7 -1.5 302.4 -1.5Q287.3 -1.5 276.4 0.9Q265.4 3.3 259.5 9Q253.6 14.7 253.6 24.4Q253.6 34 259.4 39.8Q265.1 45.5 276 48Q286.9 50.5 302.4 50.5Q317.6 50.5 327.3 47.8Q337 45.1 341.6 39Q346.2 33 346 22.7H278Q278.5 20.1 280.9 17.9Q283.2 15.7 288.2 14.4Q293.1 13 301.4 13Q310 13 315.6 14.2Q321.1 15.4 322.2 17.6ZM301.4 36Q290.8 36 285.2 33.7Q279.7 31.4 278.7 29.1H322.7Q322 31.7 317.1 33.9Q312.2 36 301.4 36Z", isBlue: true },
  { path: "M400.5 9 389.1 9.2 414.3 49H440.8L405.9 0H383.3L350 49H376.4Z", isBlue: true },
];

/** El logo JRDev con volumen, centrado y de 100 unidades de ancho. */
export function createLogo(): THREE.Group {
  const loader = new SVGLoader();
  const letters = new THREE.Group();
  const white = new THREE.MeshPhysicalMaterial({
    color: "#e9e7e1",
    roughness: 0.32,
    clearcoat: 0.5,
    clearcoatRoughness: 0.25,
  });
  const blue = white.clone();
  blue.color.set("#2b83f6");

  for (const { path, isBlue } of GLYPHS) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`;
    const shapes = loader
      .parse(svg)
      .paths.flatMap((shapePath) => SVGLoader.createShapes(shapePath));
    const geometry = new THREE.ExtrudeGeometry(shapes, {
      depth: isBlue ? 17 : 13,
      bevelEnabled: true,
      bevelSize: 0.9,
      bevelThickness: 1.4,
      bevelSegments: 4,
      curveSegments: 14,
    });
    letters.add(new THREE.Mesh(geometry, isBlue ? blue : white));
  }

  const box = new THREE.Box3().setFromObject(letters);
  const scale = LOGO_WIDTH / (box.max.x - box.min.x);
  letters.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-scale);
  letters.scale.setScalar(scale);

  // El grupo exterior gira y viaja; el interior solo guarda el centrado.
  const logo = new THREE.Group();
  logo.add(letters);
  return logo;
}
