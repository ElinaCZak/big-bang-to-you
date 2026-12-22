/**
 * The 3D view. Three.js does the drawing; this file decides what is where.
 *
 * What the library does for us, compared with doing it by hand:
 *
 * 1. VIEW MATRIX. camera.lookAt() builds three unit vectors: forward (camera to target), right
 *    (forward x up) and the camera's own up (right x forward). Put them in the rows of a matrix
 *    and multiplying by it rotates the world so that the camera looks down its own -z axis.
 * 2. PROJECTION. Things twice as far away look half as big, so x and y are divided by depth and
 *    scaled by 1 / tan(half the field of view). That is camera.projectionMatrix, followed by the
 *    division by w. Afterwards, everything in view has x and y between -1 and 1.
 * 3. SCREEN. (x + 1) / 2 of the width, (1 - y) / 2 of the height. We do this one ourselves, in
 *    place(), to put the HTML labels over the drawing.
 */
import {
  AmbientLight, BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, Group, LinearFilter, Line,
  LineBasicMaterial, Mesh, MeshBasicMaterial, MeshLambertMaterial, PerspectiveCamera, PointLight, Quaternion,
  RingGeometry, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { WORLDS, type World } from '../../data/planets';
import { skyDirection } from '../../science/orbit';
import { spanPixels, subtract, type Body, type Frame, type Placed, type View } from './scene';

const HALF_FOV = (20 * Math.PI) / 180;
const ORBIT = new Color('#565c65');
const ORBIT_SELECTED = new Color('#ecebe6');

/** Stripes by latitude, made from a short list of colours. No photograph is involved. */
function bandTexture(colours: readonly string[]): DataTexture {
  const pixels = new Uint8Array(colours.length * 4);
  colours.forEach((hex, i) => pixels.set([...[1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)), 255], i * 4));
  const texture = new DataTexture(pixels, 1, colours.length);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** The globe has radius 1 and is scaled when drawn. Its axis points where the real one does. */
function buildGlobe(world: World): Group {
  const material = world.id === 'sun'
    ? new MeshBasicMaterial({ color: world.colour }) // gives out light, so it has no dark side
    : new MeshLambertMaterial(world.bands ? { map: bandTexture(world.bands) } : { color: world.colour });
  const group = new Group();
  group.add(new Mesh(new SphereGeometry(1, 64, 32), material));
  for (const ring of world.rings ?? []) {
    const mesh = new Mesh(
      new RingGeometry(ring.innerKm / world.radiusKm, ring.outerKm / world.radiusKm, 128),
      new MeshBasicMaterial({ color: world.colour, side: DoubleSide, transparent: true, opacity: ring.opacity, depthWrite: false }),
    );
    mesh.rotation.x = Math.PI / 2; // from the xy plane to the globe's equator, since its poles are on y
    group.add(mesh);
  }
  // The rotation that carries the globe's own axis (y) onto the published pole direction.
  const pole = world.pole ? skyDirection(world.pole.ra, world.pole.dec) : ([0, 0, 1] as const);
  group.quaternion.copy(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...pole)));
  return group;
}

/** Throws if the browser cannot draw in 3D; the page then shows the flat map. */
export function createView3d(onRestored: () => void): View {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { antialias: true });
  if (!context) throw new Error('WebGL 2 is not available');
  canvas.setAttribute('aria-hidden', 'true'); // the container has the name and description
  canvas.addEventListener('webglcontextrestored', onRestored);

  // The depth of a point decides what hides what. In true scale depths run from a planet's radius
  // to a million times that, too much for ordinary depth values, so store their logarithm.
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, logarithmicDepthBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor('#08090a');

  const scene = new Scene();
  const camera = new PerspectiveCamera((2 * HALF_FOV * 180) / Math.PI, 1, 1e-6, 1e5);
  camera.up.set(0, 0, 1); // ecliptic north is up; the ecliptic is the xy plane

  // Sunlight comes from the Sun's position, so the lit halves are the real ones. It does not fade
  // with distance here (it really does, as 1/r squared), and a little light fills the night side.
  const sunlight = new PointLight('#ffffff', 3, 0, 0);
  scene.add(sunlight, new AmbientLight('#ffffff', 0.35));

  const globes = new Map(WORLDS.map((w) => [w.id, buildGlobe(w)]));
  const orbits = new Map(WORLDS.filter((w) => w.orbit).map((w) => [w.id, new Line(new BufferGeometry(), new LineBasicMaterial())]));
  for (const line of orbits.values()) line.frustumCulled = false;
  scene.add(...globes.values(), ...orbits.values());

  function drawOrbit(body: Body, frame: Frame): void {
    const line = orbits.get(body.world.id);
    if (!line) return;
    const size = body.path.length * 3;
    let attribute = line.geometry.getAttribute('position') as BufferAttribute | undefined;
    if (!attribute || attribute.array.length !== size) {
      attribute = new BufferAttribute(new Float32Array(size), 3);
      line.geometry.setAttribute('position', attribute);
    }
    body.path.forEach((p, i) => attribute.setXYZ(i, ...subtract(p, body.at)));
    attribute.needsUpdate = true;
    line.position.set(...subtract(body.at, frame.focus));
    line.material.color = body === frame.selected ? ORBIT_SELECTED : ORBIT;
  }

  /** Step 3 above: from the -1 to 1 square to pixels. */
  function place(body: Body, frame: Frame, width: number, height: number): Placed {
    const point = new Vector3(...subtract(body.at, frame.focus));
    const depth = -point.clone().applyMatrix4(camera.matrixWorldInverse).z;
    point.project(camera);
    const screen = height / 2 / Math.tan(HALF_FOV);
    // The edge we see on a ball is where our line of sight just touches it. From nearby that is a
    // little wider than radius / depth: by Pythagoras, radius / sqrt(depth^2 - radius^2).
    const seen = (radius: number) => (depth > radius ? (radius * screen) / Math.sqrt(depth ** 2 - radius ** 2) : 0);
    return {
      body,
      x: ((point.x + 1) / 2) * width,
      y: ((1 - point.y) / 2) * height,
      r: seen(body.radius),
      reach: seen(body.reach),
      visible: depth > 0,
    };
  }

  return {
    element: canvas,
    render(frame, width, height) {
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      // Graphics cards work with about 7 significant digits, too few to hold a planet's radius
      // and its distance from the Sun together. So the middle of the view is always the origin:
      // we subtract it here, in JavaScript's 16 digits, before the card sees any number.
      for (const body of frame.bodies) {
        const globe = globes.get(body.world.id);
        globe?.position.set(...subtract(body.at, frame.focus));
        globe?.scale.setScalar(body.radius);
        drawOrbit(body, frame);
      }
      sunlight.position.set(...subtract([0, 0, 0], frame.focus));

      // The camera sits on a sphere around the origin: spherical coordinates turned into x, y, z.
      // At its distance, half the height of the view covers distance x tan(half the field of view).
      const unitsPerPixel = frame.extent / spanPixels(width, height, false);
      const distance = ((height / 2) * unitsPerPixel) / Math.tan(HALF_FOV);
      const { azimuth, elevation } = frame;
      camera.position.set(
        distance * Math.cos(elevation) * Math.cos(azimuth),
        distance * Math.cos(elevation) * Math.sin(azimuth),
        distance * Math.sin(elevation),
      );
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      return frame.bodies.map((b) => place(b, frame, width, height));
    },
    dispose() { renderer.dispose(); },
  };
}
