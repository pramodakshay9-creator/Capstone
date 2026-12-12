import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, RotateCcw, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import type { SavedConfiguration, Vehicle } from '../types/vanta';
import { formatCurrency, vantaImageUrl } from '../utils/vantaAssets';

const HUBS: [number, number][] = [
  [477, 545],
  [1343, 535],
  [2200, 525],
];
const SLOTS: [number, number][] = [
  [903, 1333],
  [2920, 1333],
];
const FRONT = SLOTS[1];
const DISC = (220 * 340) / 322;
const TABS = ['Power', 'Aero', 'Colours', 'Wheels', 'Interior', 'Finish'];
const FRAMES: [number, number, number][] = [
  [1, 50, 50],
  [1.55, 28, 38],
  [1.45, 72, 62],
];
const WIPE: [number, number][] = [
  [0, 0],
  [0.03, 0.03],
  [0.086, 0.26],
  [0.157, 0.53],
  [0.229, 0.68],
  [0.3, 0.77],
  [0.371, 0.85],
  [0.443, 0.895],
  [0.57, 0.945],
  [0.72, 0.975],
  [1, 1],
];
const DISC_TB: [number, number][] = [
  [0, 9],
  [0.07, 14],
  [0.15, 19],
  [0.22, 25],
  [0.28, 29],
  [0.37, 38],
  [0.43, 62],
  [0.52, 110],
  [0.58, 200],
  [0.65, 330],
];
const MAT_TB: [number, number][] = [
  [0, 2.6],
  [0.15, 5],
  [0.22, 9],
  [0.3, 14],
  [0.39, 21],
  [0.45, 28],
  [0.54, 40],
  [0.62, 57],
  [0.69, 80],
  [0.77, 130],
  [0.84, 190],
  [0.92, 260],
  [0.99, 350],
];

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const linear = (t: number) => t;
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const inOutQuart = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const f = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const m = (lo + hi) / 2;
      if (f(x1, x2, m) < x) lo = m;
      else hi = m;
    }
    return f(y1, y2, (lo + hi) / 2);
  };
}
const tickEase = bezier(0.6, 0, 0.2, 1);

function table(tb: [number, number][], x: number, log = false): number {
  if (x <= tb[0][0]) return tb[0][1];
  for (let i = 1; i < tb.length; i++) {
    if (x <= tb[i][0]) {
      const [a, va] = tb[i - 1];
      const [b, vb] = tb[i];
      const t = (x - a) / (b - a);
      return log ? Math.exp(lerp(Math.log(va), Math.log(vb), t)) : lerp(va, vb, t);
    }
  }
  return tb[tb.length - 1][1];
}
const wipe = (t: number) => table(WIPE, t);

function tween(
  dur: number,
  fn: (eased: number, raw: number) => void,
  ease: (t: number) => number = linear,
  delay = 0
): Promise<void> {
  return new Promise((done) => {
    const t0 = performance.now() + delay * 1000;
    function tick() {
      const e = (performance.now() - t0) / 1000;
      if (e < 0) {
        requestAnimationFrame(tick);
        return;
      }
      const p = dur ? clamp(e / dur) : 1;
      fn(ease(p), p);
      if (p < 1) requestAnimationFrame(tick);
      else done();
    }
    requestAnimationFrame(tick);
  });
}
const wait = (s: number) => tween(s, () => {});

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => ok(i);
    i.onerror = () => no(new Error(src));
    i.src = src;
  });
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function toBlobURL(c: HTMLCanvasElement, type: string, q?: number): Promise<string> {
  return new Promise((ok, no) =>
    c.toBlob(
      (b) => {
        c.width = c.height = 0;
        if (b) ok(URL.createObjectURL(b));
        else no(new Error('canvas export failed'));
      },
      type,
      q
    )
  );
}

export function ConfiguratorPage() {
  const { modelSlug, configId } = useParams<{ modelSlug?: string; configId?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [existingConfig, setExistingConfig] = useState<SavedConfiguration | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Active configurator step: 0=Power, 1=Aero, 2=Colours, 3=Wheels, 4=Interior, 5=Finish
  const [step, setStep] = useState<number>(2);
  const [powerIdx, setPowerIdx] = useState<number>(0);
  const [aeroIdx, setAeroIdx] = useState<number>(0);
  const [paintIdx, setPaintIdx] = useState<number>(0);
  const [wheelIdx, setWheelIdx] = useState<number>(0);
  const [matIdx, setMatIdx] = useState<number>(0);
  const [intColourIdx, setIntColourIdx] = useState<number>(0);
  const [selectedPackageIds, setSelectedPackageIds] = useState<string[]>([]);
  const [buildTitle, setBuildTitle] = useState<string>('');

  const [assetsReady, setAssetsReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // DOM refs for original VANTA R animation stage
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const darkRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<HTMLDivElement>(null);
  const rimboxRef = useRef<HTMLDivElement>(null);
  const tickerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const wheelBoxRef = useRef<HTMLDivElement>(null);
  const interiorRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const matBoxRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLElement>(null);
  const topboxRef = useRef<HTMLDivElement>(null);
  const specsRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<SVGSVGElement>(null);
  const darkTabsRef = useRef<HTMLElement>(null);
  const lightTabsRef = useRef<HTMLElement>(null);

  const layerElsRef = useRef<HTMLDivElement[]>([]);
  const slotRefs = useRef<Array<{ stacks: HTMLDivElement[]; dip: HTMLElement }>>([]);
  const tickElsRef = useRef<HTMLButtonElement[]>([]);
  const wheelCardElsRef = useRef<HTMLButtonElement[]>([]);
  const shotElsRef = useRef<HTMLDivElement[]>([]);
  const matCardElsRef = useRef<HTMLButtonElement[]>([]);
  const topElsRef = useRef<HTMLImageElement[]>([]);
  const thumbsRef = useRef<string[]>([]);
  const swatchesRef = useRef<string[]>([]);
  const blobUrlsRef = useRef<string[]>([]);

  // Mutable animation state matching original engine
  const animRef = useRef({
    step: 2,
    paint: 0,
    wheel: 0,
    mat: 0,
    tick: 0,
    zoom: 0,
    push: 0,
    frame: 0,
    angle: 0,
    ghost: 1,
    layerZ: 1,
    shotZ: 1,
    spinId: 0,
    busy: false,
    pending: null as null | { type: string; to?: number | string; dir?: number },
    ready: false,
    pillDark: 2,
    pillLight: 5,
    L: {
      vw: 1440,
      vh: 900,
      mob: false,
      tab: false,
      hdr: 100,
      k: 0.25,
      cy: 414,
      hubX: 600,
      hubY: 500,
      ox: 600,
      oy: 560,
      space: 242,
      slide: 450,
    },
  });

  // Load vehicles (and existing configuration if editing)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const vData = await apiRequest<{ vehicles: Vehicle[] }>('/api/vehicles');
        if (!active) return;
        setVehicles(vData.vehicles);

        let chosenVehicle =
          vData.vehicles.find((v) => v.slug === (modelSlug || 'vanta-r')) ||
          vData.vehicles[0] ||
          null;

        if (configId) {
          const cData = await apiRequest<{ configuration: SavedConfiguration }>(
            `/api/configurations/${configId}`
          );
          if (!active) return;
          const cfg = cData.configuration;
          setExistingConfig(cfg);
          const cfgVehicleId =
            typeof cfg.vehicleId === 'string' ? cfg.vehicleId : cfg.vehicleId._id;
          const matchedVehicle =
            vData.vehicles.find((v) => v._id === cfgVehicleId) || chosenVehicle;
          if (matchedVehicle) {
            chosenVehicle = matchedVehicle;
            const pIdx = Math.max(
              0,
              matchedVehicle.powerOptions.findIndex((p) => p.name === cfg.selectedPower?.name)
            );
            const aIdx = Math.max(
              0,
              matchedVehicle.aeroOptions.findIndex((a) => a.name === cfg.selectedAero?.name)
            );
            const cIdx = Math.max(
              0,
              matchedVehicle.availableColours.findIndex(
                (c) => c.name === cfg.selectedColour?.name
              )
            );
            const wIdx = Math.max(
              0,
              matchedVehicle.availableWheels.findIndex(
                (w) => w.name === cfg.selectedWheel?.name
              )
            );
            const mIdx = Math.max(
              0,
              matchedVehicle.interiorOptions.findIndex(
                (m) => m.name === cfg.selectedInterior?.name
              )
            );
            const icIdx = Math.max(
              0,
              matchedVehicle.interiorColours.findIndex(
                (ic) => ic.name === cfg.selectedInteriorColour?.name
              )
            );
            setPowerIdx(pIdx);
            setAeroIdx(aIdx);
            setPaintIdx(cIdx);
            setWheelIdx(wIdx);
            setMatIdx(mIdx);
            setIntColourIdx(icIdx);
            setSelectedPackageIds((cfg.selectedPackages || []).map((p) => p.id));
            setBuildTitle(cfg.title || '');
            animRef.current.paint = cIdx;
            animRef.current.tick = cIdx;
            animRef.current.wheel = wIdx;
            animRef.current.mat = mIdx;
          }
        }

        if (!chosenVehicle) {
          setLoadError('No vehicle models found in the catalog.');
          return;
        }
        setVehicle(chosenVehicle);
      } catch (err) {
        if (active) {
          setLoadError(err instanceof Error ? err.message : 'Unable to load configurator.');
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [modelSlug, configId]);

  // Dynamic price calculation
  const selectedOptions = useMemo(() => {
    if (!vehicle) return null;
    const power = vehicle.powerOptions[powerIdx] || vehicle.powerOptions[0];
    const aero = vehicle.aeroOptions[aeroIdx] || vehicle.aeroOptions[0];
    const paint = vehicle.availableColours[paintIdx] || vehicle.availableColours[0];
    const wheel = vehicle.availableWheels[wheelIdx] || vehicle.availableWheels[0];
    const interior = vehicle.interiorOptions[matIdx] || vehicle.interiorOptions[0];
    const intColour =
      vehicle.interiorColours[intColourIdx] || vehicle.interiorColours[0];
    const pkgs = vehicle.packages.filter((p) => selectedPackageIds.includes(p.id));

    const totalPrice =
      vehicle.basePrice +
      (power?.priceDelta || 0) +
      (aero?.priceDelta || 0) +
      (paint?.priceDelta || 0) +
      (wheel?.priceDelta || 0) +
      (interior?.priceDelta || 0) +
      (intColour?.priceDelta || 0) +
      pkgs.reduce((acc, p) => acc + p.priceDelta, 0);

    return { power, aero, paint, wheel, interior, intColour, pkgs, totalPrice };
  }, [vehicle, powerIdx, aeroIdx, paintIdx, wheelIdx, matIdx, intColourIdx, selectedPackageIds]);

  const applyCamera = useCallback(() => {
    const S = animRef.current;
    const world = worldRef.current;
    if (!world) return;
    const sc = 1 + 1.23 * S.zoom + S.push;
    world.style.transform = `translate(${S.L.ox}px,${S.L.oy}px) scale(${sc}) translate(${-S.L.ox}px,${-S.L.oy}px)`;
  }, []);

  const applyTicker = useCallback(() => {
    const S = animRef.current;
    const track = trackRef.current;
    if (!track) return;
    track.style.transform = `translateX(${S.L.vw / 2 - S.tick * S.L.space}px)`;
    tickElsRef.current.forEach((t, i) => {
      if (!t) return;
      const d = Math.min(1, Math.abs(i - S.tick));
      t.style.opacity = String(lerp(1, 0.38, d));
      t.style.transform = `scale(${lerp(1, 0.86, d)})`;
      t.classList.toggle('cur', d < 0.5);
    });
  }, []);

  const placePills = useCallback(() => {
    const S = animRef.current;
    const syncNav = (nav: HTMLElement | null, idx: number) => {
      if (!nav) return;
      const btns = nav.querySelectorAll('button');
      const pill = nav.querySelector('.pill') as HTMLElement | null;
      const target = btns[idx];
      if (!pill || !target) return;
      pill.style.left = `${target.offsetLeft}px`;
      pill.style.width = `${target.offsetWidth}px`;
      btns.forEach((b, n) => b.classList.toggle('on', n === idx));
    };
    syncNav(darkTabsRef.current, S.pillDark);
    syncNav(lightTabsRef.current, S.pillLight);
  }, []);

  const movePill = useCallback((kind: 'dark' | 'light', i: number, delay = 0) => {
    const S = animRef.current;
    const nav = kind === 'dark' ? darkTabsRef.current : lightTabsRef.current;
    if (!nav) return Promise.resolve();
    const btns = nav.querySelectorAll('button');
    const pill = nav.querySelector('.pill') as HTMLElement | null;
    const prevIdx = kind === 'dark' ? S.pillDark : S.pillLight;
    const prevBtn = btns[prevIdx];
    const nextBtn = btns[i];
    if (!pill || !prevBtn || !nextBtn) return Promise.resolve();
    const x0 = prevBtn.offsetLeft;
    const w0 = prevBtn.offsetWidth;
    if (kind === 'dark') S.pillDark = i;
    else S.pillLight = i;

    return tween(
      0.6,
      (t) => {
        const x = nextBtn.offsetLeft;
        const w = nextBtn.offsetWidth;
        pill.style.left = `${lerp(x0, x, t)}px`;
        pill.style.width = `${lerp(w0, w, t)}px`;
        if (t > 0) {
          btns.forEach((b, n) => b.classList.toggle('on', n === i));
        }
      },
      outCubic,
      delay
    );
  }, []);

  const layoutAll = useCallback(() => {
    const S = animRef.current;
    const darkHeader = darkRef.current?.querySelector('header.cfg-header') as HTMLElement | null;
    const lightHeader = lightRef.current?.querySelector('header.cfg-header') as HTMLElement | null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mob = vw <= 600;
    const tab = vw <= 1100;
    const hdr = darkHeader?.offsetHeight || 100;
    const avail = (mob ? 0.36 : tab ? 0.34 : 0.42) * vh;
    const carW = Math.min((mob ? 0.94 : tab ? 0.8 : 0.55) * vw, (avail * 3296) / 961);
    const k = carW / 3296;
    const cy = mob ? hdr + 0.38 * (vh - hdr) : tab ? hdr + 0.43 * (vh - hdr) : 0.46 * vh;
    const left = vw / 2 - 1878 * k;
    const top = cy - 1104 * k;
    const hubX = left + FRONT[0] * k;
    const hubY = top + FRONT[1] * k;
    const oy = top + 1601 * k;
    const ox = (2.23 * hubX - (tab ? 0.5 : 0.36) * vw) / 1.23;
    const space = mob ? 130 : 242;

    S.L = {
      vw,
      vh,
      mob,
      tab,
      hdr,
      k,
      cy,
      hubX,
      hubY,
      ox,
      oy,
      space,
      slide: (tab ? 0.16 : 0.3125) * vw,
    };

    rootRef.current?.querySelectorAll('.carbox').forEach((b) => {
      const el = b as HTMLElement;
      Object.assign(el.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${3840 * k}px`,
        height: `${2160 * k}px`,
      });
    });

    if (tickerRef.current) {
      const tt = mob
        ? oy + 60
        : tab
          ? oy + 70
          : vh * 0.57 + Math.max(0, oy - 0.57 * vh) + 40;
      tickerRef.current.style.top = `${Math.min(tt, vh - (mob ? 110 : 130))}px`;
    }

    tickElsRef.current.forEach((t, i) => {
      if (t) t.style.left = `${i * space}px`;
    });

    if (wheelBoxRef.current) {
      wheelBoxRef.current.style.top = tab ? 'auto' : `${Math.max(hdr + 20, 0.5 * vh - 176)}px`;
    }

    // Light summary layout
    const lhdr = lightHeader?.offsetHeight || 100;
    const lCarW = !tab ? 0.41 * vw : mob ? 0.86 * vw : Math.min(0.7 * vw, vh - lhdr);
    const lcx = tab ? vw / 2 : 0.305 * vw;
    const lcy = !tab ? 0.56 * vh : lhdr + (mob ? 0.2 : 0.24) * (vh - lhdr) + 10;
    const lw = lCarW / ((2476 - 208) / 2688);
    const lh = (lw * 1131) / 2000;

    if (topboxRef.current) {
      Object.assign(topboxRef.current.style, {
        width: `${lw}px`,
        height: `${lh}px`,
        left: `${lcx - lw * (1342 / 2688)}px`,
        top: `${lcy - lh / 2}px`,
      });
    }

    if (specsRef.current) {
      if (!tab) {
        Object.assign(specsRef.current.style, {
          width: `${0.4 * vw}px`,
          left: 'auto',
          right: `${0.038 * vw}px`,
          top: `${Math.max(lhdr + 24, 0.14 * vh)}px`,
          transform: 'none',
          paddingBottom: '40px',
        });
      } else {
        const sw = Math.min(680, vw - (mob ? 32 : 56));
        Object.assign(specsRef.current.style, {
          width: `${sw}px`,
          right: 'auto',
          left: `${(vw - sw) / 2}px`,
          top: `${lcy + lCarW * 0.25 + 24}px`,
          transform: 'none',
          paddingBottom: '36px',
        });
      }
    }

    applyCamera();
    applyTicker();
    placePills();
  }, [applyCamera, applyTicker, placePills]);

  // Helper DOM animation primitives
  const tickerVis = (v: number) => {
    if (!tickerRef.current) return;
    tickerRef.current.style.opacity = String(v);
    tickerRef.current.style.visibility = v ? 'visible' : 'hidden';
  };

  const setWheelCardOpacity = (v: number) => {
    wheelCardElsRef.current.forEach((c) => {
      if (!c) return;
      c.style.opacity = String(v);
      c.style.visibility = v ? 'visible' : 'hidden';
    });
  };

  const setMatCardOpacity = (v: number) => {
    matCardElsRef.current.forEach((c) => {
      if (!c) return;
      c.style.opacity = String(v);
      c.style.visibility = v ? 'visible' : 'hidden';
    });
  };

  const fadeCards = (
    cards: HTMLButtonElement[],
    to: number,
    delays: number[],
    dur: number,
    ease = outCubic
  ) =>
    Promise.all(
      cards.map((c, i) => {
        if (!c) return Promise.resolve();
        let from: number | null = null;
        return tween(
          dur,
          (t) => {
            if (from === null) from = +(c.style.opacity || 0);
            c.style.opacity = String(lerp(from, to, t));
            c.style.visibility = +c.style.opacity > 0 ? 'visible' : 'hidden';
          },
          ease,
          delays[i] || 0
        );
      })
    );

  const rimAngle = (wIdx: number, a: number) => {
    slotRefs.current.forEach((slot) => {
      const stack = slot.stacks[wIdx];
      if (stack?.firstChild) {
        (stack.firstChild as HTMLElement).style.transform = `rotate(${a}deg)`;
      }
    });
  };

  const showWheel = (wIdx: number) => {
    slotRefs.current.forEach((slot) => {
      slot.stacks.forEach((r, n) => {
        if (!r) return;
        r.style.opacity = n === wIdx ? '1' : '0';
        const rim = r.firstChild as HTMLElement | null;
        const cal = r.lastChild as HTMLElement | null;
        if (rim) rim.style.filter = '';
        if (cal) cal.style.filter = '';
      });
    });
  };

  const landingSpin = async () => {
    const S = animRef.current;
    const id = ++S.spinId;
    const w = S.wheel;
    const a0 = S.angle;
    await tween(3.2, (_, p) => {
      if (id !== S.spinId) return;
      const t = p * 3.2;
      const u = t - 0.3;
      const a = t < 0.3 ? (95 * t * t) / 0.6 : 14.25 + 95 * u - (95 * u * u) / 5.8;
      S.angle = a0 - a;
      rimAngle(w, S.angle);
    });
  };

  const applyFrame = () => {
    const [s, x, y] = FRAMES[animRef.current.frame] || FRAMES[0];
    shotElsRef.current.forEach((sh) => {
      if (sh?.firstChild) {
        const img = sh.firstChild as HTMLElement;
        img.style.transformOrigin = `${x}% ${y}%`;
        img.style.transform = `scale(${s})`;
      }
    });
  };

  const showShot = (idx: number) => {
    shotElsRef.current.forEach((s, n) => {
      if (!s) return;
      s.style.visibility = n === idx ? 'visible' : 'hidden';
      s.style.clipPath = '';
    });
  };

  const hubDisc = (time: number, shrink = 1) => {
    const S = animRef.current;
    const val = table(DISC_TB, time, true);
    const sc = 1 + 1.23 * S.zoom + S.push;
    const x = S.L.ox + sc * (S.L.hubX - S.L.ox);
    const y = S.L.oy + sc * (S.L.hubY - S.L.oy);
    const r =
      Math.min((val / 25) * 220 * S.L.k * sc, 1.2 * Math.hypot(S.L.vw, S.L.vh)) * shrink;
    if (interiorRef.current) {
      interiorRef.current.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
    }
    if (frameRef.current) {
      frameRef.current.style.transformOrigin = `${x}px ${y}px`;
      frameRef.current.style.transform = `scale(${Math.max(1, 330 / val) ** 0.45})`;
    }
  };

  const zoomTo = (z: number, delay = 0) => {
    const S = animRef.current;
    let a: number | null = null;
    return tween(
      1.25,
      (t) => {
        if (a === null) a = S.zoom;
        S.zoom = lerp(a, z, t);
        applyCamera();
      },
      inOutQuart,
      delay
    );
  };

  // Core animations
  const runColour = async (to: number) => {
    if (!vehicle) return;
    const S = animRef.current;
    const max = vehicle.availableColours.length - 1;
    if (to === S.paint || to < 0 || to > max) return;
    const from = S.paint;
    const t0 = S.tick;
    S.paint = to;
    setPaintIdx(to);

    const l = layerElsRef.current[to];
    const fromLayer = layerElsRef.current[from];
    if (!l || !fromLayer) return;

    await Promise.all([
      tween(0.55, (_, p) => (S.ghost = 1 - 0.75 * Math.sin(Math.PI * p)), linear, 0.05),
      tween(
        0.62,
        (t) => {
          S.tick = lerp(t0, to, t);
          applyTicker();
        },
        tickEase
      ),
      (async () => {
        await wait(0.1);
        const cx = S.L.vw / 2;
        const cy = S.L.cy;
        const far = Math.hypot(Math.max(cx, S.L.vw - cx), Math.max(cy, S.L.vh - cy));
        const clip = (t: number) => {
          l.style.clipPath = `circle(${
            (table(
              [
                [0, 15],
                [0.25, 64],
                [0.53, 316],
              ],
              t,
              true
            ) /
              316) *
            far
          }px at ${cx}px ${cy}px)`;
        };
        clip(0);
        l.style.zIndex = String(++S.layerZ);
        l.style.visibility = 'visible';
        await tween(0.53, (_, p) => clip(p * 0.53));
        l.style.clipPath = '';
        fromLayer.style.visibility = 'hidden';
        if (darkRef.current) {
          darkRef.current.style.background = vehicle.availableColours[to].tone;
        }
      })(),
    ]);
  };

  const runWheel = async (to: number) => {
    if (!vehicle) return;
    const S = animRef.current;
    const max = vehicle.availableWheels.length - 1;
    if (to === S.wheel || to < 0 || to > max) return;
    const from = S.wheel;
    S.wheel = to;
    setWheelIdx(to);
    S.spinId++;

    const sc = 1 + 1.23 * S.zoom + S.push;
    const b = (2 * DISC * S.L.k * sc) / 680 / 0.55;
    const blur = (3.2 * b) / sc;
    const a0 = S.angle;

    slotRefs.current.forEach((slot) => {
      if (slot.stacks[to]) slot.stacks[to].style.opacity = '0';
    });

    await Promise.all([
      tween(
        0.22,
        (_, p) => {
          const t = p * 0.22;
          rimAngle(from, a0 - 700 * t * t);
          slotRefs.current.forEach((slot) => {
            const r = slot.stacks[from];
            if (!r) return;
            const rim = r.firstChild as HTMLElement | null;
            if (rim) rim.style.filter = `blur(${blur * p}px) brightness(${1 - 0.7 * p})`;
            r.style.opacity = String(1 - clamp((p - 0.6) / 0.4));
          });
        },
        linear,
        0.12
      ),
      tween(
        0.36,
        (_, p) =>
          slotRefs.current.forEach((s) => {
            if (s.dip) s.dip.style.opacity = String(0.85 * Math.sin(Math.PI * p));
          }),
        linear,
        0.05
      ),
      (async () => {
        await wait(0.17);
        await tween(0.3, (_, p) => {
          rimAngle(to, 210 * (1 - p) ** 2);
          slotRefs.current.forEach((slot) => {
            const r = slot.stacks[to];
            if (!r) return;
            r.style.opacity = String(clamp(p / 0.25));
            const rim = r.firstChild as HTMLElement | null;
            const cal = r.lastChild as HTMLElement | null;
            if (rim)
              rim.style.filter = `blur(${blur * (1 - p)}px) brightness(${0.3 + 0.7 * p})`;
            if (cal) cal.style.filter = `brightness(${0.3 + 0.7 * p})`;
          });
        });
      })(),
    ]);

    S.angle = 0;
    rimAngle(to, 0);
    showWheel(to);
  };

  const runMat = async (to: number) => {
    if (!vehicle) return;
    const S = animRef.current;
    const max = vehicle.interiorOptions.length - 1;
    if (to === S.mat || to < 0 || to > max) return;
    const from = S.mat;
    S.mat = to;
    setMatIdx(to);

    const card = matCardElsRef.current[to];
    if (card && S.L.tab && matBoxRef.current) {
      matBoxRef.current.scrollTo({
        left: card.offsetLeft - (matBoxRef.current.clientWidth - card.offsetWidth) / 2,
        behavior: 'smooth',
      });
    }

    const s = shotElsRef.current[to];
    const prev = shotElsRef.current[from];
    if (!s || !prev) return;

    s.style.clipPath = 'circle(0px at 50% 50%)';
    s.style.zIndex = String(++S.shotZ);
    s.style.visibility = 'visible';

    await wait(0.13);
    S.frame = S.frame === 1 ? 2 : 1;
    applyFrame();
    await wait(0.23);

    const half = Math.hypot(S.L.vw, S.L.vh) / 2;
    await tween(0.99, (_, p) => {
      s.style.clipPath = `circle(${(table(MAT_TB, p * 0.99, true) / 316) * half}px at 50% 50%)`;
    });
    s.style.clipPath = '';
    prev.style.visibility = 'hidden';
  };

  const goStep = useCallback(
    async (rawTo: number | string) => {
      const S = animRef.current;
      const to = rawTo === 'next' ? Math.min(5, S.step + 1) : Number(rawTo);
      if (to === S.step || Number.isNaN(to)) return;

      const finishReveal = async () => {
        if (lightRef.current) lightRef.current.scrollTop = 0;
        layoutAll();
        S.pillLight = S.pillDark;
        placePills();
        topElsRef.current.forEach((t, i) => {
          if (t) t.style.opacity = i === S.paint ? '1' : '0';
        });
        await Promise.all([
          movePill('light', 5, 0.05),
          tween(
            1.4,
            (t) => {
              if (lightRef.current) {
                lightRef.current.style.clipPath = `inset(0 0 0 ${100 * (1 - t)}%)`;
              }
            },
            wipe
          ),
          tween(
            1.8,
            (t) => {
              if (topboxRef.current) {
                topboxRef.current.style.transform = `translateX(${-S.L.slide * (1 - t)}px)`;
              }
            },
            outCubic
          ),
        ]);
        S.step = 5;
        setStep(5);
      };

      const leaveFinish = async (target: number) => {
        S.step = target;
        setStep(target);
        S.spinId++;
        S.zoom = target >= 3 ? 1 : 0;
        S.push = target === 4 ? 0.22 : 0;
        applyCamera();
        tickerVis(target === 2 ? 1 : 0);
        setWheelCardOpacity(target === 3 ? 1 : 0);
        setMatCardOpacity(target === 4 ? 1 : 0);
        S.frame = 0;
        applyFrame();
        showShot(S.mat);
        if (frameRef.current) frameRef.current.style.transform = '';
        if (interiorRef.current) {
          interiorRef.current.style.clipPath =
            target === 4 ? 'none' : 'circle(0px at 50% 50%)';
        }
        S.pillDark = target;
        placePills();

        const moving = [
          worldRef.current,
          tickerRef.current,
          wheelBoxRef.current,
          interiorRef.current,
          matBoxRef.current,
        ].filter(Boolean) as HTMLElement[];

        await Promise.all([
          tween(
            1.4,
            (t) => {
              if (lightRef.current) {
                lightRef.current.style.clipPath = `inset(0 ${100 * t}% 0 0)`;
              }
            },
            wipe
          ),
          tween(
            1.8,
            (t) =>
              moving.forEach((m) => {
                m.style.translate = `${S.L.slide * (1 - t)}px 0`;
              }),
            outCubic
          ),
        ]);
        moving.forEach((m) => {
          m.style.translate = '';
        });
        if (lightRef.current) {
          lightRef.current.style.clipPath = 'inset(0 0 0 100%)';
        }
      };

      if (to === 5) {
        await finishReveal();
        return;
      }
      if (S.step === 5) {
        await leaveFinish(to);
        return;
      }

      // Moving between dark stage steps (0=Power, 1=Aero, 2=Colours, 3=Wheels, 4=Interior)
      while (S.step !== to) {
        if (S.step < 2) {
          if (to < 2) {
            S.step = to;
            setStep(to);
            await movePill('dark', to);
            break;
          }
          // Power/Aero -> Colours
          S.step = 2;
          setStep(2);
          await Promise.all([movePill('dark', 2), tween(0.5, (t) => tickerVis(t))]);
        } else if (S.step === 2) {
          if (to < 2) {
            // Colours -> Power/Aero
            S.step = to;
            setStep(to);
            await Promise.all([movePill('dark', to), tween(0.45, (t) => tickerVis(1 - t))]);
          } else {
            // Colours -> Wheels
            S.step = 3;
            setStep(3);
            const jobs = [
              movePill('dark', 3),
              tween(0.6, (t) => tickerVis(1 - t)),
              zoomTo(1, 0.6),
              fadeCards(wheelCardElsRef.current, 1, [0.71, 0.81, 0.88], 0.5),
            ];
            if (to === 3) {
              wait(1.58).then(() => {
                if (animRef.current.step === 3) landingSpin();
              });
            }
            await Promise.all(jobs);
          }
        } else if (S.step === 3) {
          if (to < 3) {
            // Wheels -> Colours
            S.step = 2;
            setStep(2);
            S.spinId++;
            await Promise.all([
              movePill('dark', 2),
              fadeCards(wheelCardElsRef.current, 0, [0.2, 0.13, 0], 0.5),
              zoomTo(0, 0.25),
            ]);
            await tween(0.6, (t) => tickerVis(t));
          } else {
            // Wheels -> Interior
            S.step = 4;
            setStep(4);
            S.spinId++;
            S.frame = 0;
            applyFrame();
            showShot(S.mat);
            if (interiorRef.current) {
              interiorRef.current.style.clipPath = 'circle(0px at 50% 50%)';
            }
            await Promise.all([
              fadeCards(wheelCardElsRef.current, 0, [0, 0.13, 0.2], 0.5),
              movePill('dark', 4, 0.1),
              tween(
                1.3,
                (t) => {
                  S.push = 0.22 * t;
                  applyCamera();
                },
                outCubic
              ),
              (async () => {
                await tween(0.65, (_, p) => hubDisc(p * 0.65), linear, 0.42);
                if (interiorRef.current) interiorRef.current.style.clipPath = 'none';
                if (frameRef.current) {
                  frameRef.current.style.transformOrigin = '50% 50%';
                  await tween(
                    0.2,
                    (t) => {
                      if (frameRef.current) {
                        frameRef.current.style.transform = `scale(${lerp(1.02, 1, t)})`;
                      }
                    },
                    outCubic
                  );
                }
              })(),
              fadeCards(
                matCardElsRef.current,
                1,
                [0, 1, 2, 3, 4].map((i) => 0.5 + i * 0.075),
                0.2
              ),
            ]);
          }
        } else if (S.step === 4) {
          // Interior -> Wheels
          S.step = 3;
          setStep(3);
          await Promise.all([
            movePill('dark', 3),
            fadeCards(
              matCardElsRef.current,
              0,
              [4, 3, 2, 1, 0].map((i) => i * 0.075),
              0.2
            ),
            tween(0.65, (_, p) => hubDisc(0.65 * (1 - p), Math.min(1, (1 - p) / 0.15))).then(
              () => {
                if (interiorRef.current) {
                  interiorRef.current.style.clipPath = 'circle(0px at 50% 50%)';
                }
              }
            ),
            tween(
              1.1,
              (t) => {
                S.push = 0.22 * (1 - t);
                applyCamera();
              },
              inOutCubic,
              0.3
            ),
            fadeCards(wheelCardElsRef.current, 1, [0.7, 0.8, 0.87], 0.5),
          ]);
        }
      }
    },
    [applyCamera, layoutAll, movePill, placePills]
  );

  const requestAction = useCallback(
    async (r: { type: string; to?: number | string; dir?: number }) => {
      const S = animRef.current;
      if (!S.ready) return;
      if (S.busy) {
        S.pending = r;
        return;
      }
      S.busy = true;
      try {
        if (r.type === 'step' && r.to !== undefined) await goStep(r.to);
        else if (r.type === 'colour' && S.step === 2 && typeof r.to === 'number')
          await runColour(r.to);
        else if (r.type === 'wheel' && S.step === 3 && typeof r.to === 'number')
          await runWheel(r.to);
        else if (r.type === 'mat' && S.step === 4 && typeof r.to === 'number')
          await runMat(r.to);
        else if (r.type === 'scroll' && typeof r.dir === 'number') {
          if (S.step === 2) await runColour(S.paint + r.dir);
          else if (S.step === 3) await runWheel(S.wheel + r.dir);
          else if (S.step === 4) await runMat(S.mat + r.dir);
        }
      } finally {
        S.busy = false;
        if (S.pending) {
          const next = S.pending;
          S.pending = null;
          requestAction(next);
        }
      }
    },
    [goStep]
  );

  // Build canvas car & wheel assets once vehicle is loaded
  useEffect(() => {
    if (!vehicle) return;
    let cancelled = false;
    setAssetsReady(false);
    animRef.current.ready = false;

    const buildAllAssets = async () => {
      try {
        // Initialize initial layer visibility
        const initialPaint = animRef.current.paint;
        layerElsRef.current.forEach((l, i) => {
          if (!l) return;
          l.style.visibility = i === initialPaint ? 'visible' : 'hidden';
          l.style.zIndex = i === initialPaint ? '1' : '0';
          l.style.clipPath = '';
        });
        if (darkRef.current && vehicle.availableColours[initialPaint]) {
          darkRef.current.style.background = vehicle.availableColours[initialPaint].tone;
        }
        setWheelCardOpacity(0);
        setMatCardOpacity(0);
        showWheel(animRef.current.wheel);
        showShot(animRef.current.mat);
        layoutAll();

        // Build wheel rims + calipers + thumbnails
        const buildWheels = async () => {
          const img = await loadImg(vantaImageUrl(vehicle.images.wheelSheet, 2688));
          if (cancelled) return;
          const k = img.naturalWidth / 2688;
          const N = 680;
          for (let w = 0; w < vehicle.availableWheels.length; w++) {
            const hubIndex = vehicle.availableWheels[w].hubIndex ?? w;
            const [hx, hy] = HUBS[hubIndex] || HUBS[0];
            const c = makeCanvas(N, N);
            const x = c.getContext('2d', { willReadFrequently: true });
            if (!x) continue;
            x.drawImage(img, (hx - 340) * k, (hy - 340) * k, N * k, N * k, 0, 0, N, N);
            const src = x.getImageData(0, 0, N, N).data;
            const grown = new Float32Array(N * N);

            for (let y = 0; y < N; y++) {
              for (let u = 0; u < N; u++) {
                const p = (y * N + u) * 4;
                const red = clamp((src[p] - 1.5 * Math.max(src[p + 1], src[p + 2]) - 25) / 40);
                if (!red) continue;
                for (let dy = -3; dy <= 3; dy++) {
                  for (let dx = -3; dx <= 3; dx++) {
                    const X = u + dx;
                    const Y = y + dy;
                    if (X < 0 || Y < 0 || X >= N || Y >= N) continue;
                    const v = red * (1 - 0.12 * Math.max(Math.abs(dx), Math.abs(dy)));
                    const q = Y * N + X;
                    if (v > grown[q]) grown[q] = v;
                  }
                }
              }
            }

            const rim = x.createImageData(N, N);
            const cal = x.createImageData(N, N);
            const disc = [34, 33, 34];
            for (let y = 0; y < N; y++) {
              for (let u = 0; u < N; u++) {
                const q = y * N + u;
                const p = q * 4;
                const round = clamp((330 - Math.hypot(u + 0.5 - 340, y + 0.5 - 340)) / 6);
                const g = grown[q];
                for (let ch = 0; ch < 3; ch++) {
                  rim.data[p + ch] = lerp(src[p + ch], disc[ch], g);
                  cal.data[p + ch] = src[p + ch];
                }
                rim.data[p + 3] = round * 255;
                cal.data[p + 3] = round * g * 255;
              }
            }

            for (const [cls, data] of [
              ['rim', rim],
              ['cal', cal],
            ] as const) {
              const o = makeCanvas(N, N);
              o.getContext('2d')?.putImageData(data, 0, 0);
              const url = await toBlobURL(o, 'image/webp', 0.9);
              blobUrlsRef.current.push(url);
              if (cancelled) return;
              slotRefs.current.forEach((slot) => {
                const imgEl = slot.stacks[w]?.querySelector(`.${cls}`) as HTMLImageElement | null;
                if (imgEl) imgEl.src = url;
              });
            }

            // Thumbnail
            const t = makeCanvas(780, 780);
            const tx = t.getContext('2d', { willReadFrequently: true });
            if (tx) {
              tx.drawImage(
                img,
                (hx - 390) * k,
                (hy - 390) * k,
                780 * k,
                780 * k,
                0,
                0,
                780,
                780
              );
              const td = tx.getImageData(0, 0, 780, 780);
              for (let y = 0; y < 780; y++) {
                for (let u = 0; u < 780; u++) {
                  td.data[(y * 780 + u) * 4 + 3] =
                    255 * clamp((382 - Math.hypot(u + 0.5 - 390, y + 0.5 - 390)) / 4);
                }
              }
              tx.putImageData(td, 0, 0);
              const s = makeCanvas(300, 300);
              const sx = s.getContext('2d');
              if (sx) {
                sx.imageSmoothingQuality = 'high';
                sx.drawImage(t, 0, 0, 300, 300);
                const thumbUrl = await toBlobURL(s, 'image/webp');
                blobUrlsRef.current.push(thumbUrl);
                thumbsRef.current[w] = thumbUrl;
                const cardImg = wheelCardElsRef.current[w]?.querySelector('img');
                if (cardImg) cardImg.src = thumbUrl;
              }
            }
          }
        };

        // Build interior mats & swatches
        const buildMats = vehicle.interiorOptions.map(async (m, i) => {
          const url = vantaImageUrl(m.assetId, 2688);
          const img = await loadImg(url);
          if (cancelled) return;
          const k = img.naturalWidth / 2688;
          const shotImg = shotElsRef.current[i]?.firstChild as HTMLImageElement | null;
          if (shotImg) shotImg.src = url;
          const c = makeCanvas(240, 240);
          c.getContext('2d')?.drawImage(img, 380 * k, 560 * k, 700 * k, 700 * k, 0, 0, 240, 240);
          const swUrl = await toBlobURL(c, 'image/webp');
          blobUrlsRef.current.push(swUrl);
          swatchesRef.current[i] = swUrl;
          matCardElsRef.current[i]?.querySelectorAll('b').forEach((b) => {
            (b as HTMLElement).style.backgroundImage = `url(${swUrl})`;
          });
        });

        // Load top views
        const buildTops = vehicle.availableColours.map(async (p, i) => {
          const el = topElsRef.current[i];
          if (!el) return;
          el.crossOrigin = 'anonymous';
          el.src = vantaImageUrl(p.top, 2000);
        });

        // Build side views one at a time to constrain memory
        const buildSides = async () => {
          for (let i = 0; i < vehicle.availableColours.length; i++) {
            const p = vehicle.availableColours[i];
            const img = await loadImg(vantaImageUrl(p.side, 3840));
            if (cancelled) return;
            const c = makeCanvas(3840, 2160);
            const x = c.getContext('2d', { willReadFrequently: true });
            if (!x) continue;
            x.drawImage(img, 0, 0, 3840, 2160);
            const d = x.getImageData(0, 0, 3840, 2160);
            const a = d.data;
            const lut = new Uint8ClampedArray(256);
            for (let v = 0; v < 256; v++) lut[v] = Math.round(((v - 10) * 255) / 245);
            for (let idx = 0; idx < a.length; idx += 4) {
              a[idx] = lut[a[idx]];
              a[idx + 1] = lut[a[idx + 1]];
              a[idx + 2] = lut[a[idx + 2]];
            }
            x.putImageData(d, 0, 0);
            const blobUrl = await toBlobURL(c, 'image/jpeg', 0.92);
            blobUrlsRef.current.push(blobUrl);
            const layerImg = layerElsRef.current[i]?.querySelector('img');
            if (layerImg) {
              layerImg.src = blobUrl;
              await layerImg.decode().catch(() => {});
            }
          }
        };

        await Promise.all([buildWheels(), ...buildMats, ...buildTops, buildSides()]);
        if (cancelled) return;
        layoutAll();
        animRef.current.ready = true;
        setAssetsReady(true);
      } catch (err) {
        console.error('Asset pipeline warning:', err);
        if (!cancelled) {
          layoutAll();
          animRef.current.ready = true;
          setAssetsReady(true);
        }
      }
    };

    buildAllAssets();

    return () => {
      cancelled = true;
      blobUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      blobUrlsRef.current = [];
    };
  }, [vehicle, layoutAll]);

  // Input handlers (wheel, keyboard, touch, arrow cursor)
  useEffect(() => {
    let queuedDir = 0;
    let lastFire = -1e9;
    let pumpTimer = 0;
    let lastT = 0;
    let lastDir = 0;
    let lastMag = 0;
    let gStart = 0;
    let touchStart: [number, number] | null = null;
    let rafId = 0;

    const pump = () => {
      window.clearTimeout(pumpTimer);
      if (!queuedDir) return;
      const left = lastFire + 1100 - performance.now();
      if (animRef.current.busy || left > 0) {
        pumpTimer = window.setTimeout(pump, Math.max(left, 40));
        return;
      }
      const dir = queuedDir;
      queuedDir = 0;
      lastFire = performance.now();
      requestAction({ type: 'scroll', dir });
    };

    const oneStep = (dir: number) => {
      if (animRef.current.step >= 2 && animRef.current.step <= 4) {
        queuedDir = dir;
        pump();
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (animRef.current.step === 5 || animRef.current.step < 2) return;
      e.preventDefault();
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!d) return;
      const now = performance.now();
      const dir = Math.sign(d);
      const mag = Math.abs(d);
      const fresh =
        now - lastT > 180 ||
        dir !== lastDir ||
        (mag >= 12 && mag > 1.6 * lastMag && now - gStart >= 250);
      lastT = now;
      lastDir = dir;
      lastMag = mag;
      if (fresh) {
        gStart = now;
        oneStep(dir);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (animRef.current.step === 5 || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      let d = 0;
      if (['ArrowDown', 'PageDown'].includes(e.key)) d = 1;
      else if (['ArrowUp', 'PageUp'].includes(e.key)) d = -1;
      else if (animRef.current.step === 2 && e.key === 'ArrowRight') d = 1;
      else if (animRef.current.step === 2 && e.key === 'ArrowLeft') d = -1;
      if (d) {
        e.preventDefault();
        oneStep(d);
      }
    };

    const darkEl = darkRef.current;
    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      touchStart = target?.closest('#matCards,header,.cfg-side-panel')
        ? null
        : [e.touches[0].clientX, e.touches[0].clientY];
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touchStart) return;
      const dx = e.changedTouches[0].clientX - touchStart[0];
      const dy = e.changedTouches[0].clientY - touchStart[1];
      touchStart = null;
      if (Math.abs(dy) >= 50 && Math.abs(dy) > 1.2 * Math.abs(dx)) {
        oneStep(dy < 0 ? 1 : -1);
      }
    };

    // Arrow cursor follower
    const P = { x: -100, y: -100, ax: -100, ay: -100, rot: 0, vis: 0, seen: false };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      P.x = e.clientX;
      P.y = e.clientY;
      if (!P.seen) {
        P.seen = true;
        P.ax = P.x + 16;
        P.ay = P.y + 14;
      }
    };
    const onPointerLeave = () => {
      P.seen = false;
    };
    const follow = () => {
      P.ax += (P.x + 16 - P.ax) * 0.22;
      P.ay += (P.y + 14 - P.ay) * 0.22;
      P.rot += ((P.x < window.innerWidth / 2 ? 180 : 0) - P.rot) * 0.18;
      P.vis += ((animRef.current.step === 2 && P.seen ? 1 : 0) - P.vis) * 0.12;
      if (arrowRef.current) {
        arrowRef.current.style.transform = `translate(${P.ax}px,${P.ay}px) rotate(${P.rot}deg)`;
        arrowRef.current.style.opacity = String(P.vis * animRef.current.ghost);
      }
      rafId = requestAnimationFrame(follow);
    };

    window.addEventListener('resize', layoutAll);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointermove', onPointerMove);
    document.documentElement.addEventListener('pointerleave', onPointerLeave);
    darkEl?.addEventListener('touchstart', onTouchStart, { passive: true });
    darkEl?.addEventListener('touchend', onTouchEnd);
    rafId = requestAnimationFrame(follow);

    return () => {
      window.clearTimeout(pumpTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', layoutAll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
      darkEl?.removeEventListener('touchstart', onTouchStart);
      darkEl?.removeEventListener('touchend', onTouchEnd);
    };
  }, [layoutAll, requestAction]);

  const handleReset = () => {
    setPowerIdx(0);
    setAeroIdx(0);
    setIntColourIdx(0);
    setSelectedPackageIds([]);
    setBuildTitle('');
    setSaveMessage(null);
    if (animRef.current.paint !== 0) {
      requestAction({ type: 'colour', to: 0 });
    }
    if (animRef.current.wheel !== 0) {
      requestAction({ type: 'wheel', to: 0 });
    }
    if (animRef.current.mat !== 0) {
      requestAction({ type: 'mat', to: 0 });
    }
    setPaintIdx(0);
    setWheelIdx(0);
    setMatIdx(0);
  };

  const togglePackage = (pkgId: string) => {
    setSelectedPackageIds((prev) =>
      prev.includes(pkgId) ? prev.filter((id) => id !== pkgId) : [...prev, pkgId]
    );
  };

  const handleSaveConfiguration = async () => {
    if (!vehicle || !selectedOptions) return;
    if (!user) {
      navigate('/login', { state: { from: window.location.pathname } });
      return;
    }

    setSaving(true);
    setSaveMessage(null);
    try {
      const payload = {
        vehicleId: vehicle._id,
        title:
          buildTitle.trim() ||
          `${vehicle.name} · ${selectedOptions.paint.name}`,
        colourName: selectedOptions.paint.name,
        wheelName: selectedOptions.wheel.name,
        interiorName: selectedOptions.interior.name,
        interiorColourName: selectedOptions.intColour?.name,
        powerName: selectedOptions.power?.name,
        aeroName: selectedOptions.aero?.name,
        packageIds: selectedPackageIds,
      };

      if (existingConfig) {
        await apiRequest(`/api/configurations/${existingConfig._id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSaveMessage({ type: 'ok', text: 'Configuration updated in your garage.' });
      } else {
        const res = await apiRequest<{ configuration: SavedConfiguration }>(
          '/api/configurations',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );
        setExistingConfig(res.configuration);
        setSaveMessage({ type: 'ok', text: 'Configuration saved to your garage.' });
      }
    } catch (err) {
      setSaveMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not save configuration.',
      });
    } finally {
      setSaving(false);
    }
  };

  const switchModel = (slug: string) => {
    if (slug && slug !== vehicle?.slug) {
      navigate(`/configurator/${slug}`);
    }
  };

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#070505] text-white flex flex-col items-center justify-center p-8 text-center gap-4">
        <p className="text-[#a89c9c] text-sm">{loadError}</p>
        <Link
          to="/models"
          className="px-6 py-3 border border-[#c42a2a] text-[#c42a2a] text-xs uppercase tracking-widest"
        >
          Return to Models
        </Link>
      </div>
    );
  }

  return (
    <div className="vanta-configurator-root" ref={rootRef}>
      {!assetsReady && (
        <div className="fixed inset-0 z-50 bg-[#070505] flex flex-col items-center justify-center gap-4 text-[#a89c9c]">
          <div className="text-[20px] font-light tracking-[0.25em] text-white">VANTA R</div>
          <div className="w-48 h-[1px] bg-[#2a2525] overflow-hidden relative">
            <div className="absolute inset-y-0 left-0 w-1/2 bg-[#c42a2a] animate-pulse" />
          </div>
          <p className="text-[11px] tracking-[0.16em] uppercase">Preparing Studio Stage</p>
        </div>
      )}

      <div id="app-stage" ref={stageRef} className={assetsReady ? 'ready' : ''}>
        {/* DARK STAGE */}
        <section
          id="dark"
          ref={darkRef}
          onClick={(e) => {
            const target = e.target as HTMLElement;
            if (
              animRef.current.step !== 2 ||
              target.closest('header,#ticker,button,.cfg-side-panel')
            )
              return;
            requestAction({
              type: 'scroll',
              dir: e.clientX < animRef.current.L.vw / 2 ? -1 : 1,
            });
          }}
        >
          <header className="cfg-header dark">
            <div
              className="brand flex items-center gap-3"
              onClick={() => navigate('/')}
              title="Return to VANTA R Home"
            >
              <ArrowLeft className="w-4 h-4 text-[#a89c9c] hover:text-white transition-colors" />
              <span>VANTA R</span>
            </div>
            <nav className="tabs" ref={darkTabsRef}>
              <i className="pill" />
              {TABS.map((t, i) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => requestAction({ type: 'step', to: i })}
                >
                  {t}
                </button>
              ))}
            </nav>
            <div className="price">
              {selectedOptions ? formatCurrency(selectedOptions.totalPrice) : '$ 189,000'}
            </div>
            <button
              type="button"
              className="next"
              onClick={() => requestAction({ type: 'step', to: 'next' })}
            >
              <span>Next step</span>
              <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M1 6h10M7 2l4 4-4 4" />
              </svg>
            </button>
          </header>

          {/* World Layers + Wheels */}
          <div id="world" ref={worldRef}>
            <div id="layers" ref={layersRef}>
              {vehicle?.availableColours.map((p, i) => (
                <div
                  key={p.name}
                  className="layer"
                  style={{ background: p.tone }}
                  ref={(el) => {
                    if (el) layerElsRef.current[i] = el;
                  }}
                >
                  <div className="carbox">
                    <img alt={`${p.name} ${vehicle.name} side view`} />
                  </div>
                </div>
              ))}
            </div>

            <div className="carbox" id="rimbox" ref={rimboxRef}>
              {SLOTS.map(([x, y], sIdx) => (
                <div
                  key={sIdx}
                  className="slot"
                  style={{
                    left: `${((x - DISC) / 3840) * 100}%`,
                    top: `${((y - DISC) / 2160) * 100}%`,
                    width: `${((2 * DISC) / 3840) * 100}%`,
                    height: `${((2 * DISC) / 2160) * 100}%`,
                  }}
                >
                  <i
                    className="dip"
                    ref={(el) => {
                      if (el) {
                        if (!slotRefs.current[sIdx]) {
                          slotRefs.current[sIdx] = { stacks: [], dip: el };
                        } else {
                          slotRefs.current[sIdx].dip = el;
                        }
                      }
                    }}
                  />
                  {vehicle?.availableWheels.map((w, wIdx) => (
                    <div
                      key={w.name}
                      className="rs"
                      ref={(el) => {
                        if (el) {
                          if (!slotRefs.current[sIdx]) {
                            slotRefs.current[sIdx] = {
                              stacks: [],
                              dip: el,
                            };
                          }
                          slotRefs.current[sIdx].stacks[wIdx] = el;
                        }
                      }}
                    >
                      <img className="rim" alt="" />
                      <img className="cal" alt="" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* Step 0: Powertrain & Model Variant Cards */}
          {step === 0 && vehicle && (
            <div
              id="powerCards"
              className="cfg-side-panel"
              style={{
                top: '132px',
                pointerEvents: 'auto',
                maxHeight: 'calc(100vh - 160px)',
                overflowY: 'auto',
              }}
            >
              {vehicles.length > 1 && (
                <div className="w-[365px] bg-[#1e1818] border border-[#2a2424] p-4 mb-1">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                    Model Series
                  </p>
                  <div className="flex gap-2">
                    {vehicles.map((v) => (
                      <button
                        key={v._id}
                        type="button"
                        onClick={() => switchModel(v.slug)}
                        className={`flex-1 py-2 px-2 text-[11px] text-center transition-colors cursor-pointer ${
                          v.slug === vehicle.slug
                            ? 'bg-[#f0ece9] text-[#c42a2a] font-medium'
                            : 'bg-[#2a2525] text-[#e8e2e0] hover:bg-[#342c2c]'
                        }`}
                      >
                        {v.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {vehicle.powerOptions.map((opt, idx) => (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => setPowerIdx(idx)}
                  className={`wc ${powerIdx === idx ? 'sel' : ''}`}
                  style={{ opacity: 1, visibility: 'visible', height: 'auto', padding: '18px 22px' }}
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="t">
                        <i>0{idx + 1}</i>
                        {opt.name}
                      </span>
                      <span className="text-[12px] tabular-nums">
                        {opt.priceDelta === 0 ? 'Included' : `+ ${formatCurrency(opt.priceDelta)}`}
                      </span>
                    </div>
                    <div className="s !ml-[30px]">
                      {opt.output} · 0–100 in {opt.zeroToSixty} · {opt.range}
                    </div>
                    <p
                      className={`text-[11px] mt-2 ml-[30px] leading-relaxed ${
                        powerIdx === idx ? 'text-[#5b524f]' : 'text-[#8e8282]'
                      }`}
                    >
                      {opt.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Step 1: Aero & Chassis Cards */}
          {step === 1 && vehicle && (
            <div
              id="aeroCards"
              className="cfg-side-panel"
              style={{
                top: '132px',
                pointerEvents: 'auto',
                maxHeight: 'calc(100vh - 160px)',
                overflowY: 'auto',
              }}
            >
              {vehicle.aeroOptions.map((opt, idx) => (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => setAeroIdx(idx)}
                  className={`wc ${aeroIdx === idx ? 'sel' : ''}`}
                  style={{ opacity: 1, visibility: 'visible', height: 'auto', padding: '18px 22px' }}
                >
                  <div className="w-full">
                    <div className="flex items-center justify-between gap-2">
                      <span className="t">
                        <i>0{idx + 1}</i>
                        {opt.name}
                      </span>
                      <span className="text-[12px] tabular-nums">
                        {opt.priceDelta === 0 ? 'Included' : `+ ${formatCurrency(opt.priceDelta)}`}
                      </span>
                    </div>
                    <div className="s !ml-[30px]">{opt.effect}</div>
                    <p
                      className={`text-[11px] mt-2 ml-[30px] leading-relaxed ${
                        aeroIdx === idx ? 'text-[#5b524f]' : 'text-[#8e8282]'
                      }`}
                    >
                      {opt.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Paint Ticker */}
          <div id="ticker" ref={tickerRef}>
            <div id="track" ref={trackRef}>
              {vehicle?.availableColours.map((p, i) => (
                <button
                  key={p.name}
                  type="button"
                  className={`tk ${paintIdx === i ? 'cur' : ''}`}
                  ref={(el) => {
                    if (el) tickElsRef.current[i] = el;
                  }}
                  onClick={() => requestAction({ type: 'colour', to: i })}
                >
                  <span className="n">0{i + 1}</span>
                  <span className="nm">{p.name}</span>
                  <span className="dot" style={{ background: p.dot }} />
                  <span className="text-[10px] text-[#a89c9c] mt-2 tracking-[0.06em]">
                    {p.priceDelta === 0 ? 'Included' : `+ ${formatCurrency(p.priceDelta)}`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Forged Alloy Wheel Cards */}
          <div id="wheelCards" ref={wheelBoxRef}>
            {vehicle?.availableWheels.map((w, i) => (
              <button
                key={w.name}
                type="button"
                className={`wc ${wheelIdx === i ? 'sel' : ''}`}
                aria-pressed={wheelIdx === i}
                ref={(el) => {
                  if (el) wheelCardElsRef.current[i] = el;
                }}
                onClick={() => requestAction({ type: 'wheel', to: i })}
              >
                <span>
                  <span className="t">
                    <i>0{i + 1}</i>
                    {w.name}
                  </span>
                  <div className="s">
                    {w.subtitle} ·{' '}
                    {w.priceDelta === 0 ? 'Included' : `+ ${formatCurrency(w.priceDelta)}`}
                  </div>
                </span>
                <img alt={w.name} />
              </button>
            ))}
          </div>

          {/* Step 4: Interior Viewport & Material Cards */}
          <div id="interior" ref={interiorRef}>
            <div id="frame" ref={frameRef}>
              {vehicle?.interiorOptions.map((m, i) => (
                <div
                  key={m.name}
                  className="shot"
                  style={{ visibility: 'hidden' }}
                  ref={(el) => {
                    if (el) shotElsRef.current[i] = el;
                  }}
                >
                  <img alt={`${m.name} interior`} />
                </div>
              ))}
            </div>

            {step === 4 && vehicle && vehicle.interiorColours.length > 0 && (
              <div className="cfg-side-panel absolute top-28 right-6 md:right-14 z-10 bg-[#070505]/85 border border-[#2a2424] px-4 py-3 flex items-center gap-4">
                <span className="text-[10px] uppercase tracking-[0.14em] text-[#a89c9c]">
                  Cabin Stitch
                </span>
                <div className="flex items-center gap-2.5">
                  {vehicle.interiorColours.map((ic, idx) => (
                    <button
                      key={ic.name}
                      type="button"
                      onClick={() => setIntColourIdx(idx)}
                      title={`${ic.name} (${
                        ic.priceDelta === 0 ? 'Included' : `+${formatCurrency(ic.priceDelta)}`
                      })`}
                      className={`w-6 h-6 rounded-full border transition-transform cursor-pointer ${
                        intColourIdx === idx
                          ? 'border-white scale-110'
                          : 'border-[#4a4040] opacity-75 hover:opacity-100'
                      }`}
                      style={{
                        background: `linear-gradient(135deg, ${ic.swatch} 55%, ${ic.stitch} 55%)`,
                      }}
                    />
                  ))}
                </div>
                <span className="text-[12px] text-white hidden sm:inline">
                  {vehicle.interiorColours[intColourIdx]?.name}
                </span>
              </div>
            )}
          </div>

          <div id="matCards" ref={matBoxRef}>
            {vehicle?.interiorOptions.map((m, i) => (
              <button
                key={m.name}
                type="button"
                className={`mc ${matIdx === i ? 'sel' : ''}`}
                aria-pressed={matIdx === i}
                ref={(el) => {
                  if (el) matCardElsRef.current[i] = el;
                }}
                onClick={() => requestAction({ type: 'mat', to: i })}
              >
                <span className="t">
                  0{i + 1} {m.name}
                  <br />
                  <span className="text-[11px] opacity-75">{m.trim}</span>
                </span>
                <span className="sw">
                  <b />
                  <b />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Directional Arrow Cursor */}
        <svg
          id="arrow"
          ref={arrowRef}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="M3 12h18M14 5l7 7-7 7" />
        </svg>

        {/* LIGHT FINISH STAGE */}
        <section id="light" ref={lightRef}>
          <header className="cfg-header light">
            <div className="brand" onClick={() => navigate('/')}>
              VANTA R
            </div>
            <nav className="tabs" ref={lightTabsRef}>
              <i className="pill" />
              {TABS.map((t, i) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => requestAction({ type: 'step', to: i })}
                >
                  {t}
                </button>
              ))}
            </nav>
            <div className="price">
              {selectedOptions ? formatCurrency(selectedOptions.totalPrice) : '$ 189,000'}
            </div>
            <button
              type="button"
              className="next"
              disabled={saving}
              onClick={handleSaveConfiguration}
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {saving
                  ? 'Saving...'
                  : existingConfig
                    ? 'Update Build'
                    : user
                      ? 'Save Build'
                      : 'Sign In to Save'}
              </span>
            </button>
          </header>

          <div id="topbox" ref={topboxRef}>
            {vehicle?.availableColours.map((p, i) => (
              <img
                key={p.name}
                alt={`${p.name} ${vehicle.name} top view`}
                ref={(el) => {
                  if (el) topElsRef.current[i] = el;
                }}
              />
            ))}
          </div>

          <div id="specs" ref={specsRef}>
            <div className="spec">
              <div>
                <label>Powertrain & Range</label>
                <p>
                  {selectedOptions?.power?.output || vehicle?.specifications.horsepower} ·{' '}
                  {selectedOptions?.power?.range || vehicle?.specifications.range}
                </p>
                <small>{selectedOptions?.power?.name}</small>
              </div>
            </div>

            <div className="spec">
              <div>
                <label>Aerodynamics</label>
                <p>{selectedOptions?.aero?.name || 'Track Handling Package'}</p>
                <small>{selectedOptions?.aero?.effect || '+15 hp / −20 kg'}</small>
              </div>
            </div>

            <div className="spec">
              <div>
                <label>Colour</label>
                <p>{selectedOptions?.paint?.name}</p>
                <small>{selectedOptions?.paint?.finishType}</small>
              </div>
              <span
                className="fade"
                id="cDot"
                style={{ background: selectedOptions?.paint?.dot }}
              />
            </div>

            <div className="spec">
              <div>
                <label>Wheels</label>
                <p>{selectedOptions?.wheel?.name}</p>
                <small>{selectedOptions?.wheel?.size}</small>
              </div>
              {thumbsRef.current[wheelIdx] && (
                <img
                  className="fade"
                  id="wThumb"
                  src={thumbsRef.current[wheelIdx]}
                  alt={selectedOptions?.wheel?.name || ''}
                />
              )}
            </div>

            <div className="spec wide">
              <div>
                <label>Interior & Cabin Stitch</label>
                <p>
                  {selectedOptions?.interior?.name} {selectedOptions?.interior?.trim}
                </p>
                <small>{selectedOptions?.intColour?.name}</small>
              </div>
              <span className="fade sw" id="mSw">
                <b
                  style={{
                    backgroundImage: swatchesRef.current[matIdx]
                      ? `url(${swatchesRef.current[matIdx]})`
                      : undefined,
                  }}
                />
                <b
                  style={{
                    backgroundImage: swatchesRef.current[matIdx]
                      ? `url(${swatchesRef.current[matIdx]})`
                      : undefined,
                  }}
                />
              </span>
            </div>

            {/* Additional Bespoke Packages */}
            {vehicle && vehicle.packages.length > 0 && (
              <div className="spec wide !block">
                <label>Optional Engineering Packages</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                  {vehicle.packages.map((pkg) => {
                    const active = selectedPackageIds.includes(pkg.id);
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => togglePackage(pkg.id)}
                        className={`p-3 border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                          active
                            ? 'border-[#c42a2a] bg-white'
                            : 'border-[#dcd5d1] bg-[#f0ece9]/60 hover:bg-white'
                        }`}
                      >
                        <div>
                          <div className="text-[12px] font-medium text-[#342c2c]">
                            {pkg.name}
                          </div>
                          <div className="text-[11px] text-[#7c726f] mt-0.5 tabular-nums">
                            + {formatCurrency(pkg.priceDelta)}
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 mt-0.5 border flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#c42a2a] border-[#c42a2a] text-white'
                              : 'border-[#b8aca8]'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Commission Name & Actions */}
            <div className="spec wide !block">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end justify-between">
                <div className="flex-1">
                  <label htmlFor="build-title">Commission Label</label>
                  <input
                    id="build-title"
                    type="text"
                    value={buildTitle}
                    onChange={(e) => setBuildTitle(e.target.value)}
                    placeholder={`${vehicle?.name || 'VANTA R'} · ${selectedOptions?.paint?.name || 'Crimson'}`}
                    className="w-full h-10 px-3 bg-white border border-[#dcd5d1] text-[13px] text-[#342c2c] focus:outline-none focus:border-[#c42a2a]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="h-10 px-4 border border-[#dcd5d1] text-[#342c2c] hover:border-[#342c2c] text-[12px] flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                  {user && (
                    <Link
                      to="/configurations"
                      className="h-10 px-4 bg-[#342c2c] text-white text-[12px] flex items-center whitespace-nowrap"
                    >
                      My Builds
                    </Link>
                  )}
                </div>
              </div>

              {saveMessage && (
                <div
                  className={`mt-3 text-[12px] px-3 py-2 border ${
                    saveMessage.type === 'ok'
                      ? 'border-[#342c2c] bg-white text-[#342c2c]'
                      : 'border-[#c42a2a] bg-[#fff5f5] text-[#c42a2a]'
                  }`}
                >
                  {saveMessage.text}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
