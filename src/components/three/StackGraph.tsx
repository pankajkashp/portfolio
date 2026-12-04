'use client';

/**
 * Interactive 3D map of the stack, written with plain three.js.
 * (@react-three/fiber v8 targets React 18; the Next 16 App Router runs React 19.)
 */
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { stackGroups, stackProjects, stackSkills, type StackSkill } from '@/data/stack';

export type StackFocus = { kind: 'project' | 'group'; id: string } | null;

interface StackGraphProps {
  focus: StackFocus;
  hovered: string | null;
  onHover: (skillId: string | null) => void;
  onFocus: (focus: StackFocus) => void;
  /** Pause rendering while the section is off screen. */
  running: boolean;
}

const ACCENT = new THREE.Color('#a855f7');
const HUB = new THREE.Color('#d8b4fe');
const BONE = new THREE.Color('#ece8f3');
const DIM = new THREE.Color('#34313f');
const EDGE_IDLE = new THREE.Color('#221f2c');

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Even spread of n points on a unit sphere. */
function fibonacci(i: number, n: number) {
  const y = n === 1 ? 0 : 1 - ((i + 0.5) * 2) / n;
  const r = Math.sqrt(1 - y * y);
  const phi = i * Math.PI * (3 - Math.sqrt(5));
  return new THREE.Vector3(Math.cos(phi) * r, y, Math.sin(phi) * r);
}

function layout() {
  const groupCenter = new Map<string, THREE.Vector3>();
  stackGroups.forEach((g, i) => {
    const a = (i / stackGroups.length) * Math.PI * 2;
    groupCenter.set(g.id, new THREE.Vector3(Math.cos(a) * 3.6, Math.sin(a * 2) * 0.95, Math.sin(a) * 3.6));
  });

  const skillPos = new Map<string, THREE.Vector3>();
  stackGroups.forEach((g) => {
    const members = stackSkills.filter((s) => s.group === g.id);
    const radius = 0.7 + members.length * 0.07;
    members.forEach((s, j) => {
      skillPos.set(s.id, fibonacci(j, members.length).multiplyScalar(radius).add(groupCenter.get(g.id)!));
    });
  });

  const projectPos = new Map<string, THREE.Vector3>();
  stackProjects.forEach((p, k) => {
    const a = (k / stackProjects.length) * Math.PI * 2 + Math.PI / stackProjects.length;
    projectPos.set(p.id, new THREE.Vector3(Math.cos(a) * 1.55, k % 2 ? 0.45 : -0.45, Math.sin(a) * 1.55));
  });

  return { groupCenter, skillPos, projectPos };
}

function skillLit(skill: StackSkill, focus: StackFocus, hovered: string | null) {
  if (hovered === skill.id) return true;
  if (!focus) return false;
  return focus.kind === 'project' ? skill.usedIn.includes(focus.id) : skill.group === focus.id;
}

/** A zero-size anchor at the 3D point; the button inside is positioned relative to it. */
function makeLabel(text: string, className: string, buttonStyle: Partial<CSSStyleDeclaration>) {
  const anchor = document.createElement('div');
  anchor.style.width = '0';
  anchor.style.height = '0';
  const button = document.createElement('button');
  button.type = 'button';
  button.tabIndex = -1;
  button.textContent = text;
  button.className = className;
  Object.assign(button.style, { position: 'absolute', pointerEvents: 'auto', whiteSpace: 'nowrap' }, buttonStyle);
  anchor.appendChild(button);
  return { anchor, button };
}

export function StackGraph({ focus, hovered, onHover, onFocus, running }: StackGraphProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  // Latest props for the render loop and DOM handlers, without rebuilding the scene.
  const state = useRef({ focus, hovered, onHover, onFocus, running, pointerInside: false });
  useEffect(() => {
    state.current = { ...state.current, focus, hovered, onHover, onFocus, running };
  });
  const startRef = useRef<(() => void) | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const { groupCenter, skillPos, projectPos } = layout();

    /* Renderers */
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);

    const labels = new CSS2DRenderer();
    Object.assign(labels.domElement.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
    host.appendChild(labels.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 5.7, 13.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.15, 0); // keep the map clear of the floating controls
    Object.assign(controls, {
      enableZoom: false,
      enablePan: false,
      enableDamping: true,
      rotateSpeed: 0.5,
      autoRotateSpeed: 0.55,
      minPolarAngle: Math.PI / 3,
      maxPolarAngle: (Math.PI * 2) / 3,
    });

    const root = new THREE.Group();
    root.scale.setScalar(0.15);
    scene.add(root);

    const disposables: { dispose: () => void }[] = [];

    /* Skill nodes */
    const dotGeo = new THREE.SphereGeometry(0.05, 16, 16);
    disposables.push(dotGeo);
    const skillNodes = stackSkills.map((skill) => {
      const mat = new THREE.MeshBasicMaterial({ color: BONE.clone() });
      disposables.push(mat);
      const mesh = new THREE.Mesh(dotGeo, mat);
      mesh.position.copy(skillPos.get(skill.id)!);
      const { anchor, button } = makeLabel(skill.name, 'text-[13px] leading-none transition-colors duration-300', {
        left: '10px',
        top: '-0.55em',
        color: '#ece8f3',
      });
      button.addEventListener('pointerenter', () => state.current.onHover(skill.id));
      button.addEventListener('pointerleave', () => state.current.onHover(null));
      const label = new CSS2DObject(anchor);
      mesh.add(label);
      root.add(mesh);
      return { skill, mesh, mat, button };
    });

    /* Project hubs */
    const hubGeo = new THREE.IcosahedronGeometry(0.13, 0);
    disposables.push(hubGeo);
    const hubs = stackProjects.map((p) => {
      const mat = new THREE.MeshBasicMaterial({ color: ACCENT.clone(), wireframe: true });
      disposables.push(mat);
      const mesh = new THREE.Mesh(hubGeo, mat);
      mesh.position.copy(projectPos.get(p.id)!);
      const { anchor, button } = makeLabel(
        p.title,
        'rounded-full px-2 py-0.5 text-[12px] font-semibold transition-colors duration-300',
        { left: '0', top: '16px', transform: 'translateX(-50%)', fontFamily: 'var(--font-display)' }
      );
      button.addEventListener('click', () => state.current.onFocus({ kind: 'project', id: p.id }));
      const holder = new THREE.Object3D(); // label must not spin with the hub
      holder.position.copy(mesh.position);
      holder.add(new CSS2DObject(anchor));
      root.add(mesh, holder);
      return { id: p.id, mesh, mat, button };
    });

    /* Layer names */
    const groupLabels = stackGroups.map((g) => {
      const c = groupCenter.get(g.id)!;
      const out = c.clone().setY(0).normalize().multiplyScalar(1.15);
      const { anchor, button } = makeLabel(g.name, 'text-[15px] font-bold transition-colors duration-300', {
        left: '0',
        top: '0',
        transform: 'translate(-50%, -50%)',
        fontFamily: 'var(--font-display)',
        fontVariationSettings: '"wdth" 112',
        letterSpacing: '-0.01em',
      });
      button.addEventListener('click', () => state.current.onFocus({ kind: 'group', id: g.id }));
      const obj = new CSS2DObject(anchor);
      obj.position.set(c.x + out.x, c.y + 1.15, c.z + out.z);
      root.add(obj);
      return { id: g.id, button };
    });

    /* Edges: one draw call for every skill → project link */
    const links = stackSkills.flatMap((s) => s.usedIn.map((p) => ({ skill: s, project: p })));
    const edgeGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(links.length * 6);
    links.forEach((l, i) => {
      const a = skillPos.get(l.skill.id)!;
      const b = projectPos.get(l.project)!;
      pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
    });
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const colors = new THREE.BufferAttribute(new Float32Array(links.length * 6), 3);
    edgeGeo.setAttribute('color', colors);
    const edgeMat = new THREE.LineBasicMaterial({ vertexColors: true });
    disposables.push(edgeGeo, edgeMat);
    root.add(new THREE.LineSegments(edgeGeo, edgeMat));

    /* Applying focus/hover: called whenever they change */
    let lastKey = '';
    const applyState = () => {
      const { focus: f, hovered: h } = state.current;
      const key = `${f?.kind}:${f?.id}:${h}`;
      if (key === lastKey) return;
      lastKey = key;
      const anyActive = Boolean(f || h);
      const hoveredSkill = stackSkills.find((s) => s.id === h);

      skillNodes.forEach((n) => {
        const lit = skillLit(n.skill, f, h);
        n.mesh.userData.lit = lit;
        n.mesh.userData.dimmed = anyActive && !lit;
        n.button.style.color = lit ? '#e9d5ff' : '#ece8f3';
      });
      hubs.forEach((hub) => {
        const lit = (f?.kind === 'project' && f.id === hub.id) || Boolean(hoveredSkill?.usedIn.includes(hub.id));
        hub.mesh.userData.lit = lit;
        hub.button.style.color = lit ? '#0a0910' : '#d8b4fe';
        hub.button.style.background = lit ? '#d8b4fe' : 'rgba(10,9,16,0.65)';
      });
      groupLabels.forEach((g) => {
        g.button.style.color = f?.kind === 'group' && f.id === g.id ? '#c084fc' : '#9c98ab';
      });
      links.forEach((l, i) => {
        const on =
          h === l.skill.id ||
          (f?.kind === 'project' && f.id === l.project) ||
          (f?.kind === 'group' && f.id === l.skill.group);
        const c = on ? ACCENT : EDGE_IDLE;
        colors.setXYZ(i * 2, c.r, c.g, c.b);
        colors.setXYZ(i * 2 + 1, c.r, c.g, c.b);
      });
      colors.needsUpdate = true;
    };

    /* Size */
    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h);
      labels.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // Keep the whole ring (plus labels) inside narrow stages by stepping the camera back.
      const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
      const fit = 6.1 / (Math.tan(halfFov) * camera.aspect);
      camera.position.setLength(THREE.MathUtils.clamp(fit, 13.6, 24));
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    /* Loop */
    const clock = new THREE.Clock();
    let progress = 0;
    const world = new THREE.Vector3();

    const frame = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      applyState();

      // One orchestrated entrance: the map unfolds out of the centre.
      if (progress < 1) {
        progress = Math.min(1, progress + dt / 1.8);
        const s = easeOut(progress);
        root.scale.setScalar(0.15 + 0.85 * s);
        root.rotation.y = (1 - s) * -1.4;
      }

      skillNodes.forEach((n) => {
        const { lit, dimmed } = n.mesh.userData as { lit?: boolean; dimmed?: boolean };
        n.mesh.scale.setScalar(THREE.MathUtils.lerp(n.mesh.scale.x, lit ? 1.9 : 1, 0.15));
        n.mat.color.lerp(lit ? ACCENT : dimmed ? DIM : BONE, 0.15);
        // Fade labels on the far side so the front reads clearly.
        n.mesh.getWorldPosition(world);
        const depth = THREE.MathUtils.clamp((world.distanceTo(camera.position) - (camera.position.length() - 5)) / 6.5, 0, 1);
        n.button.style.opacity = String(lit ? 1 : dimmed ? 0.22 : 0.9 - depth * 0.6);
      });

      hubs.forEach((hub) => {
        const lit = Boolean(hub.mesh.userData.lit);
        hub.mesh.rotation.y += dt * (lit ? 1.6 : 0.4);
        hub.mesh.rotation.x += dt * 0.25;
        hub.mesh.scale.setScalar(THREE.MathUtils.lerp(hub.mesh.scale.x, lit ? 1.5 : 1, 0.12));
        hub.mat.color.lerp(lit ? HUB : ACCENT, 0.12);
      });

      controls.autoRotate = !state.current.pointerInside && !state.current.focus;
      controls.update();
      renderer.render(scene, camera);
      labels.render(scene, camera);
    };

    let looping = false;
    startRef.current = () => {
      if (looping) return;
      looping = true;
      clock.getDelta();
      renderer.setAnimationLoop(frame);
    };
    stopRef.current = () => {
      looping = false;
      renderer.setAnimationLoop(null);
    };
    if (state.current.running) startRef.current();

    const enter = () => (state.current.pointerInside = true);
    const leave = () => (state.current.pointerInside = false);
    host.addEventListener('pointerenter', enter);
    host.addEventListener('pointerleave', leave);

    return () => {
      stopRef.current?.();
      startRef.current = null;
      stopRef.current = null;
      ro.disconnect();
      host.removeEventListener('pointerenter', enter);
      host.removeEventListener('pointerleave', leave);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      host.removeChild(renderer.domElement);
      host.removeChild(labels.domElement);
    };
  }, []);

  useEffect(() => {
    if (running) startRef.current?.();
    else stopRef.current?.();
  }, [running]);

  return <div ref={hostRef} className="relative h-full w-full cursor-grab active:cursor-grabbing" />;
}
