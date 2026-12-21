// three.js layer: shards, beacons, ship and dust, drawn into a buffer the terrain shader depth-tests against.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/libs/meshopt_decoder.module.js';

export class Models {
  constructor(R) {
    this.R = R;
    const r = this.r = new THREE.WebGLRenderer({ canvas: R.canvas, context: R.gl });
    r.autoClear = false; r.setClearColor(0, 0);
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(60, 1, .01, 2000);
    this.cam.matrixAutoUpdate = false; this.cam.matrixWorldAutoUpdate = false;
    this.sun = new THREE.DirectionalLight(0xffdcae, 4); this.scene.add(this.sun, this.sun.target);
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: R.qn === 'low' ? 0 : 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType), generateMipmaps: false });
    this.proto = {}; this.dust();
  }
  async load() {
    const l = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const tex = await new THREE.TextureLoader().loadAsync('assets/sky_env.webp');
    tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(this.r);
    this.scene.environment = pm.fromEquirectangular(tex).texture; this.scene.environmentIntensity = 2.2; tex.dispose();
    await Promise.all(['ship', 'shard', 'relic'].map(async n => {
      try {
        const g = (await l.loadAsync(`assets/${n}.glb`)).scene;
        const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
        const o = new THREE.Group(), h = new THREE.Group();
        g.position.sub(c); h.add(g); h.scale.setScalar(1 / Math.max(s.x, s.y, s.z)); if (n === 'ship') h.rotation.y = Math.PI / 2; o.add(h); this.proto[n] = o;
        this.size ??= {}; this.size[n] = s.toArray();
        g.traverse(m => {
          if (!m.isMesh || n === 'ship') return;
          m.material.emissive = new THREE.Color(n === 'shard' ? 0x37e8dc : 0x2ab8d8);
          m.material.emissiveMap = m.material.map; m.material.emissiveIntensity = n === 'shard' ? 1.3 : .5;
        });
      } catch (e) { console.warn('model', n, e); }
    }));
    if (this.proto.ship) {
      this.ship = this.proto.ship; this.ship.visible = false; this.scene.add(this.ship);
      const gm = new THREE.SpriteMaterial({ map: this.glow(), color: new THREE.Color(.5, 2.4, 3), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
      this.jets = [-1, 1].map(k => { const s = new THREE.Sprite(gm); s.userData.k = k; this.ship.add(s); return s; });
    }
  }
  glow() {
    if (this.glowT) return this.glowT;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return this.glowT = new THREE.CanvasTexture(c);
  }
  make(n, color) {                       // children[0] is the model, children[1] its halo
    const g = new THREE.Group(); g.add(this.proto[n] ? this.proto[n].clone() : new THREE.Group());
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glow(), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .5 }));
    s.scale.setScalar(n === 'shard' ? 1.5 : 1.9); g.add(s); this.scene.add(g); return g;
  }
  drop(g) { this.scene.remove(g); g.children[1]?.material.dispose(); }
  dust() {
    const n = this.n = 260;
    this.dp = new Float32Array(n * 3).map(() => (Math.random() - .5) * 4);
    this.da = new Float32Array(n * 6); this.dc = new Float32Array(n * 6);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.da, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.dc, 3));
    this.dl = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.dl.frustumCulled = false; this.scene.add(this.dl);
  }
  moveDust(v, dt, k) {                   // v: velocity in ship-scale units
    const L = .035, S = 4, tint = [.5, .75, 1];
    for (let i = 0; i < this.n; i++) {
      let r = 0;
      for (let a = 0; a < 3; a++) {
        let q = this.dp[i * 3 + a] - v[a] * dt; q = ((q + S / 2) % S + S) % S - S / 2;
        this.dp[i * 3 + a] = q; r += q * q; this.da[i * 6 + a] = q; this.da[i * 6 + 3 + a] = q + v[a] * L + .002;
      }
      const f = k * Math.max(0, 1 - Math.sqrt(r) / 2) * Math.min(1, r * 6);
      for (let a = 0; a < 3; a++) { this.dc[i * 6 + a] = f * tint[a]; this.dc[i * 6 + 3 + a] = 0; }
    }
    this.dl.geometry.attributes.position.needsUpdate = this.dl.geometry.attributes.color.needsUpdate = true;
  }
  render(w, h, jit, c) {
    const r = this.r, rt = this.rt, m = c.cam, n = .01, f = 2000;
    r.resetState(); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    this.cam.matrixWorld.set(m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, 0, 0, 0, 1);
    this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert();
    const e = this.cam.projectionMatrix.elements; e.fill(0);
    e[0] = 1 / c.fov[0]; e[5] = 1 / c.fov[1]; e[8] = 2 * jit[0] / w; e[9] = 2 * jit[1] / h;
    e[10] = -(f + n) / (f - n); e[11] = -1; e[14] = -2 * f * n / (f - n);
    this.cam.projectionMatrixInverse.copy(this.cam.projectionMatrix).invert();
    this.sun.position.set(...c.sun).multiplyScalar(10);
    r.setRenderTarget(rt); r.clear(); r.render(this.scene, this.cam); r.setRenderTarget(null);
    const g = t => r.properties.get(t).__webglTexture, o = { c: g(rt.texture), z: g(rt.depthTexture) };
    r.resetState(); return o.c && o.z ? o : null;
  }
}
