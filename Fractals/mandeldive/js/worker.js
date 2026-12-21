import { refOrbit, scanNucleus } from './orbit.js';
onmessage = ({ data: m }) => {
  if (m.t === 'orbit') {
    const o = refOrbit(m.x, m.y, m.maxIter, m.bits);
    postMessage({ t: 'orbit', id: m.id, x: m.x, y: m.y, maxIter: m.maxIter, o }, [o.buffer]);
  } else if (m.t === 'scan') {
    let r = null;
    try { r = scanNucleus(m.x, m.y, m.r, m.dx, m.dy, m.maxIter, m.minSize, m.maxSize); } catch (e) { console.warn(e); }
    postMessage({ t: 'scan', id: m.id, r });
  }
};
