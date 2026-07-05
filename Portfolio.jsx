import React, { useState, useEffect, useRef } from 'react';
import NeuralBackground from './NeuralBackground';

// --- STYLES & CONFIGS ---
const CC = {
  NLP: { m: '#00ffcc', bg: 'rgba(0,255,204,.08)', br: 'rgba(0,255,204,.25)' },
  CV: { m: '#7b2ff7', bg: 'rgba(123,47,247,.08)', br: 'rgba(123,47,247,.25)' },
  GenAI: { m: '#ff2d78', bg: 'rgba(255,45,120,.08)', br: 'rgba(255,45,120,.25)' }
};

const TICKER = [
  '⬤ EPOCH 142/200', 'TRAIN_LOSS: 0.0187', 'VAL_ACC: 97.4%', 'GPU_UTIL: 98.2%', 
  'LR: 2.4e-5', 'BATCH: 1024', 'PARAMS: 16.2B', '⬤ INFERENCE: 38ms P99', 
  'THROUGHPUT: 2.1k tok/s', 'VRAM: 78.4GB/80GB', '⬤ NODES: 32 × H100', 'OPTIMIZER: AdamW'
];

const SKILLS = [
  { name: 'Neural Nets', cat: 'core', em: '🧠', c: '#00ffcc' },
  { name: 'Reinforcement\nLearning', cat: 'core', em: '⚡', c: '#00ffcc' },
  { name: 'NLP &\nTransformers', cat: 'core', em: '💬', c: '#00ffcc' },
  { name: 'Computer\nVision', cat: 'core', em: '👁', c: '#00ffcc' },
  { name: 'Bayesian\nMethods', cat: 'core', em: '∑', c: '#00ffcc' },
  { name: 'PyTorch', cat: 'fw', em: '🔥', c: '#7b2ff7' },
  { name: 'TensorFlow', cat: 'fw', em: '■', c: '#7b2ff7' },
  { name: 'Hugging\nFace', cat: 'fw', em: '🤗', c: '#7b2ff7' },
  { name: 'JAX/Flax', cat: 'fw', em: '⚡', c: '#7b2ff7' },
  { name: 'Scikit\nLearn', cat: 'fw', em: '🔬', c: '#7b2ff7' },
  { name: 'Kubeflow', cat: 'ops', em: '☸', c: '#ff2d78' },
  { name: 'W&B', cat: 'ops', em: '📈', c: '#ff2d78' },
  { name: 'Docker', cat: 'ops', em: '🐳', c: '#ff2d78' },
  { name: 'Triton\nServer', cat: 'ops', em: '🚀', c: '#ff2d78' },
  { name: 'SageMaker', cat: 'ops', em: '☁', c: '#ff2d78' },
];

const PROJECTS = [
  { id: 1, title: 'NeuroTranslate', sub: 'Sparse MoE Translation LLM', cat: 'NLP', tags: ['PyTorch', 'MoE', 'Transformers', 'LLMOps'], metric: '-42% latency', stats: { accuracy: 96.8, f1: 94.2, tput: 87 }, desc: 'Sparse MoE architecture scaling to 16B params with dynamic load-balanced gating. Cuts inference cost while preserving SOTA translation quality.', links: { gh: '#', demo: '#' } },
  { id: 2, title: 'AuraGen', sub: 'Diffusion-Based Video Synthesis', cat: 'GenAI', tags: ['Diffusion', 'FlashAttn2', 'CUDA', 'VRAM-opt'], metric: '24fps @ 1080p', stats: { accuracy: 92.4, f1: 89.7, tput: 74 }, desc: 'Temporal-consistent video diffusion pipeline integrating FlashAttention-2 for photorealistic 1080p generation in under 8 seconds.', links: { gh: '#', demo: '#' } },
  { id: 3, title: 'VisionFlow', sub: 'Zero-Shot Multi-Object Tracker', cat: 'CV', tags: ['YOLOv8', 'DeepSORT', 'TensorRT', 'C++'], metric: '98.4% MOTA', stats: { accuracy: 98.4, f1: 97.1, tput: 92 }, desc: 'Real-time zero-shot tracking using vision-language models. Maintains 98.4% MOTA accuracy in low-visibility adverse conditions.', links: { gh: '#', demo: '#' } },
  { id: 4, title: 'LlamaFineTune', sub: 'Distributed RLHF Platform', cat: 'GenAI', tags: ['RLHF', 'DeepSpeed', 'FSDP', 'Ray'], metric: '3.2× throughput', stats: { accuracy: 91.2, f1: 88.6, tput: 82 }, desc: 'PyTorch RLHF training across multi-node H100 clusters using FSDP + ZeRO-3. 3.2× throughput vs baseline single-node setup.', links: { gh: '#', demo: '#' } },
  { id: 5, title: 'SynthSpeech', sub: 'Multi-Speaker Expressive TTS', cat: 'NLP', tags: ['Tacotron2', 'VITS', 'WaveGlow'], metric: 'MOS 4.35', stats: { accuracy: 95.1, f1: 93.8, tput: 88 }, desc: 'End-to-end voice cloning pipeline with fine-grained pitch, emotion, accent, and rhythm morphing using custom vocoder.', links: { gh: '#', demo: '#' } },
  { id: 6, title: 'EdgeVision', sub: 'Ultra-Low-Power Object Detection', cat: 'CV', tags: ['TF Lite', 'ONNX', 'Edge TPU', 'INT8'], metric: '12mW @ 30fps', stats: { accuracy: 94.6, f1: 92.3, tput: 78 }, desc: 'INT8-quantized vision models for Edge TPU. 12mW power consumption at sustained 30fps with sub-3ms latency per frame.', links: { gh: '#', demo: '#' } },
];

const PHRASES = [
  'Large Language Models.', 'Transformer Architectures.', 
  'Multi-Modal AI Systems.', 'Distributed MLOps Pipelines.', 
  'RLHF Fine-Tuning at Scale.', 'Diffusion Model Research.'
];

// Helper to render static SVG Icons for Zero-Dependency reliability
const SVGIcon = ({ name, className = "w-5 h-5" }) => {
  const paths = {
    github: <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" />,
    external: <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6 M15 3h6v6 M10 14L21 3" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" />,
    terminal: <><polyline points="4 17 10 11 4 5" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" /><line x1="12" y1="19" x2="20" y2="19" strokeWidth="2" stroke="currentColor" fill="none" /></>,
    play: <polygon points="5 3 19 12 5 21 5 3" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  };
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || <circle cx="12" cy="12" r="10" strokeWidth="2"/>}
    </svg>
  );
};

// --- PRECISE SUB-COMPONENTS ---

function useType(phrases) {
  const [i, si] = useState(0);
  const [txt, st] = useState('');
  const [del, sd] = useState(false);
  const [speed, sSp] = useState(100);

  useEffect(() => {
    const ph = phrases[i];
    let t;
    if (!del) {
      if (txt.length < ph.length) {
        t = setTimeout(() => st(ph.slice(0, txt.length + 1)), 72);
      } else {
        t = setTimeout(() => sd(true), 2200);
      }
    } else {
      if (txt.length > 0) {
        t = setTimeout(() => st(txt.slice(0, -1)), 42);
      } else {
        sd(false);
        si(p => (p + 1) % phrases.length);
      }
    }
    return () => clearTimeout(t);
  }, [txt, del, i, phrases]);
  return txt;
}

function Stat({ val, suf, label }) {
  const [cur, sc] = useState(0);
  useEffect(() => {
    const n = parseFloat(val);
    const step = n / 60;
    let c = 0;
    const t = setInterval(() => {
      c += step;
      if (c >= n) {
        sc(n);
        clearInterval(t);
      } else {
        sc(Math.round(c * 10) / 10);
      }
    }, 22);
    return () => clearInterval(t);
  }, [val]);

  return (
    <div className="text-center">
      <div className="text-[38px] font-mono font-extrabold leading-none bg-gradient-to-r from-[#00ffcc] to-[#7b2ff7] bg-clip-text text-transparent">
        {String(val).includes('.') ? cur.toFixed(1) : Math.floor(cur)}
        {suf}
      </div>
      <div className="mt-2 text-[10px] font-mono text-[#c8d8e8]/40 tracking-widest uppercase">
        {label}
      </div>
    </div>
  );
}

function HexSkill({ sk }) {
  const [h, sh] = useState(false);
  return (
    <div
      onMouseEnter={() => sh(true)}
      onMouseLeave={() => sh(false)}
      style={{
        position: 'relative',
        width: '108px',
        height: '125px',
        cursor: 'pointer',
        transform: h ? 'scale(1.11)' : 'scale(1)',
        transition: 'transform 0.3s ease',
        filter: h ? `drop-shadow(0 0 14px ${sk.c})` : `drop-shadow(0 0 4px ${sk.c}40)`
      }}
    >
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          background: h ? sk.c : `${sk.c}28`
        }}
      />
      <div
        className="absolute top-[2px] left-[2px] right-[2px] bottom-[2px] flex flex-col items-center justify-center gap-1 transition-colors duration-300"
        style={{
          clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
          background: h ? 'linear-gradient(135deg, rgba(2,2,8,0.85), rgba(0,0,0,0.6))' : 'rgba(8,3,18,0.92)'
        }}
      >
        <span className="text-[20px] leading-none">{sk.em}</span>
        <span
          className="text-[8px] font-mono text-center font-semibold uppercase tracking-wider leading-[1.3] px-3 transition-colors duration-300"
          style={{
            color: h ? sk.c : 'rgba(200,216,232,0.7)',
            whiteSpace: 'pre-line'
          }}
        >
          {sk.name}
        </span>
      </div>
    </div>
  );
}

function PCard({ p }) {
  const ref = useRef(null);
  const [tilt, st] = useState({ x: 0, y: 0 });
  const [h, sh] = useState(false);
  const cc = CC[p.cat];

  const handleMouseMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    st({ x: y * -5, y: x * 5 });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => sh(true)}
      onMouseLeave={() => { st({ x: 0, y: 0 }); sh(false); }}
      className="rounded-2xl overflow-hidden relative border transition-all duration-300"
      style={{
        background: 'linear-gradient(135deg, rgba(10,4,22,0.95), rgba(4,10,26,0.95))',
        borderColor: h ? 'rgba(0,255,204,0.28)' : 'rgba(0,255,204,0.07)',
        boxShadow: h ? '0 24px 60px rgba(0,0,0,0.5), 0 0 50px rgba(0,255,204,0.05)' : 'none',
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: h ? 'transform 0.06s linear, border-color 0.3s, box-shadow 0.3s' : 'transform 0.4s ease, border-color 0.3s, box-shadow 0.3s'
      }}
    >
      {/* Interactive holographic shimmer reflection */}
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-300" 
        style={{
          opacity: h ? 1 : 0,
          background: 'linear-gradient(135deg, rgba(0,255,204,0) 0%, rgba(0,255,204,0.04) 35%, rgba(123,47,247,0.04) 65%, rgba(255,45,120,0) 100%)',
          backgroundSize: '300% 300%',
          animation: h ? 'holo 5s ease infinite' : 'none'
        }}
      />

      {/* Code window top terminal block */}
      <div className="py-2.5 px-4 border-b border-white/[0.04] bg-black/30 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {['#ff5f56', '#ffbd2e', '#27c93f'].map(c => (
            <span key={c} className="w-2.5 h-2.5 rounded-full block" style={{ background: c }} />
          ))}
          <span className="font-mono text-[11px] text-[#c8d8e8]/30 ml-2">{p.title.toLowerCase()}.py</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#27c93f] shadow-[0_0_5px_#27c93f] animate-pulse" />
          <span className="font-mono text-[10px] text-[#27c93f] tracking-widest">LIVE</span>
        </div>
      </div>

      {/* Model Contents */}
      <div className="p-[22px] grid grid-cols-1 sm:grid-cols-2 gap-[22px]">
        {/* Left */}
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span 
              className="font-mono text-[9px] px-2 py-0.5 rounded border uppercase tracking-wider font-bold"
              style={{ background: cc.bg, color: cc.m, borderColor: cc.br }}
            >
              {p.cat}
            </span>
            <span className="font-mono text-[11px] text-[#f5c518]">⚡ {p.metric}</span>
          </div>
          <h3 className="text-xl font-bold text-white transition-colors duration-300" style={{ color: h ? cc.m : 'white' }}>
            {p.title}
          </h3>
          <p className="font-mono text-[10px] text-[#c8d8e8]/40 mb-2.5">{p.sub}</p>
          <p className="text-[13px] text-[#c8d8e8]/60 leading-relaxed flex-1">{p.desc}</p>
          
          <div className="flex gap-3.5 mt-4">
            <a href="#" className="font-mono text-[11px] hover:underline" style={{ color: cc.m }}>[github]</a>
            <a href="#" className="font-mono text-[11px] text-[#c8d8e8]/35 hover:text-white transition-colors">[demo ↗]</a>
          </div>
        </div>

        {/* Right metrics sliders */}
        <div>
          <p className="font-mono text-[10px] text-[#c8d8e8]/30 mb-2.5 uppercase tracking-wide"># eval_metrics</p>
          {[{ k: 'accuracy', v: p.stats.accuracy, u: '%' }, { k: 'f1_score', v: p.stats.f1, u: '%' }, { k: 'throughput', v: p.stats.tput, u: 'x' }].map(m => (
            <div key={m.k} className="mb-2.5">
              <div className="flex justify-between mb-1">
                <span className="font-mono text-[10px]" style={{ color: cc.m }}>{m.k}</span>
                <span className="font-mono text-[10px] text-[#c8d8e8]/50">{m.v}{m.u}</span>
              </div>
              <div className="h-[3px] bg-white/[0.05] rounded overflow-hidden">
                <div 
                  className="h-full rounded transition-all duration-500" 
                  style={{ width: `${m.v}%`, background: `linear-gradient(90deg, ${cc.m}, ${cc.m}55)` }} 
                />
              </div>
            </div>
          ))}
          <p className="font-mono text-[10px] text-[#c8d8e8]/30 mt-3.5 mb-2 uppercase tracking-wide"># dependencies</p>
          <div className="flex flex-wrap gap-1">
            {p.tags.map(t => (
              <span key={t} className="font-mono text-[9px] px-2 py-0.5 rounded bg-white/[0.03] border border-white/[0.07] text-[#c8d8e8]/50">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- MAIN PORTFOLIO ROOT ASSEMBLY ---

export default function Portfolio() {
  const [scrolled, setScrolled] = useState(false);
  const [filter, setFilter] = useState('All');
  const [formData, setFormData] = useState({ name: '', email: '', obj: 'GenAI', msg: '' });
  const [formStatus, setFormStatus] = useState('idle'); // idle | running | success
  const [response, setResponse] = useState(null);
  const typedText = useType(PHRASES);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const filteredProjects = PROJECTS.filter(p => filter === 'All' || p.cat === filter);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.msg) return;
    setFormStatus('running');
    
    setTimeout(() => {
      setFormStatus('success');
      setResponse({
        status: '200 OK',
        tok: 148 + Math.floor(Math.random() * 60),
        ms: 210 + Math.floor(Math.random() * 200),
        msg: `Vector space initialized for ${formData.name}. Embedding stored. Response tensor computed. Engagement scheduled to ${formData.email}.`
      });
    }, 1600);
  };

  const coreS = SKILLS.filter(s => s.cat === 'core');
  const fwS = SKILLS.filter(s => s.cat === 'fw');
  const opsS = SKILLS.filter(s => s.cat === 'ops');
  const doubleTicker = [...TICKER, ...TICKER];

  return (
    <div className="relative min-h-screen bg-[#020208] text-[#c8d8e8] font-sans selection:bg-[#00ffcc]/20 selection:text-white overflow-x-hidden">
      {/* Custom Keyframe Styles inserted inline dynamically */}
      <style>{`
        @keyframes holo {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes tickerTravel {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .animate-tickerTravel {
          animation: tickerTravel 35s linear infinite;
        }
        .circuit-bg {
          background-image: linear-gradient(rgba(0,255,204,0.02) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(0,255,204,0.02) 1px, transparent 1px);
          background-size: 80px 80px;
        }
      `}</style>

      {/* Physics Activation Canvas */}
      <NeuralBackground />

      {/* Grid overlay */}
      <div className="circuit-bg fixed inset-0 pointer-events-none z-[-1]" />

      {/* 1. TRAINING STATUS TICKER */}
      <div className="fixed top-0 left-0 right-0 h-7 bg-[#00ffcc]/[0.045] border-b border-[#00ffcc]/10 overflow-hidden flex items-center z-[200]">
        <div className="flex gap-10 font-mono text-[10px] text-[#00ffcc]/60 animate-tickerTravel white-space-nowrap">
          {doubleTicker.map((t, idx) => (
            <span key={idx} className="tracking-wider">{t}</span>
          ))}
        </div>
      </div>

      {/* 2. GLASSMORPHIC NAVBAR */}
      <nav className={`fixed left-0 right-0 z-50 transition-all duration-300 flex items-center justify-between ${
        scrolled 
          ? 'top-7 py-3 px-12 bg-[#020208]/88 backdrop-blur-3xl border-b border-white/[0.04] shadow-lg shadow-black/40' 
          : 'top-7 py-5 px-12 bg-transparent border-b border-transparent'
      }`}>
        <a href="#hero" className="font-mono font-extrabold text-base tracking-wide bg-gradient-to-r from-[#00ffcc] to-[#7b2ff7] bg-clip-text text-transparent">
          ⬡ AG::NEURAL
        </a>
        <div className="hidden md:flex gap-8 items-center">
          <a href="#skills" className="relative text-[12px] font-mono tracking-wider text-[#c8d8e8]/65 hover:text-[#00ffcc] transition-colors">01_STACK</a>
          <a href="#projects" className="relative text-[12px] font-mono tracking-wider text-[#c8d8e8]/65 hover:text-[#00ffcc] transition-colors">02_MODELS</a>
          <a href="#contact" className="relative text-[12px] font-mono tracking-wider text-[#c8d8e8]/65 hover:text-[#00ffcc] transition-colors">03_CONNECT</a>
          <a
            href="#contact"
            className="font-mono text-[11px] px-[18px] py-2 rounded border border-[#00ffcc]/30 text-[#00ffcc] bg-transparent hover:bg-[#00ffcc]/10 hover:border-[#00ffcc] transition-all tracking-wider ml-4"
          >
            INITIATE
          </a>
        </div>
      </nav>

      {/* 3. HERO LAYER */}
      <section id="hero" className="min-h-screen flex items-center justify-center pt-[120px] relative z-10">
        <div className="text-center max-w-[880px] px-10">
          <div className="inline-flex items-center gap-2 py-1.5 px-[18px] rounded-full bg-[#00ffcc]/[0.06] border border-[#00ffcc]/20 mb-10 font-mono text-[11px] text-[#00ffcc]/80 tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00ffcc] shadow-[0_0_8px_#00ffcc] animate-pulse" />
            NEURAL INTERFACE ONLINE — BUILD 2026.07
          </div>
          
          <h1 className="text-[38px] sm:text-[7.5vw] md:text-[84px] font-extrabold tracking-tight leading-[1.04] text-white mb-6 relative">
            ARCHITECTING<br />INTELLIGENCE
          </h1>

          <div className="text-[15px] sm:text-[2vw] md:text-[21px] text-[#c8d8e8]/50 mb-12 h-[30px] flex items-center justify-center">
            <span className="mr-2">Specializing in</span>
            <span className="font-mono bg-gradient-to-r from-[#00ffcc] to-[#7b2ff7] bg-clip-text text-transparent font-semibold">
              {typedText}
            </span>
            <span className="inline-block w-[2px] h-[1.1em] bg-[#00ffcc] ml-1.5 animate-pulse" />
          </div>

          <div className="flex gap-3.5 justify-center flex-wrap mb-20">
            <a
              href="#projects"
              className="py-3 px-7 rounded-lg bg-[#00ffcc] text-[#020208] font-mono text-xs font-bold tracking-wider hover:shadow-[0_0_40px_rgba(0,255,204,0.45)] hover:-translate-y-0.5 active:translate-y-0 shadow-[0_0_22px_rgba(0,255,204,0.25)] transition-all flex items-center gap-2"
            >
              ⬡ Inspect Model Zoo
            </a>
            <a
              href="#contact"
              className="py-3 px-7 rounded-lg bg-transparent text-[#00ffcc] font-mono text-xs font-semibold tracking-wider hover:bg-[#00ffcc]/10 hover:border-[#00ffcc] hover:-translate-y-0.5 active:translate-y-0 border border-[#00ffcc]/35 transition-all flex items-center gap-2"
            >
              ∞ Run Inference →
            </a>
          </div>

          {/* Model Statistics Panel */}
          <div className="grid grid-cols-3 gap-10 py-7 px-10 bg-black/32 border border-white/[0.05] rounded-2xl backdrop-blur-2xl">
            <Stat val={16} suf="B+" label="Parameters Deployed" />
            <Stat val={99.2} suf="%" label="Peak Model Accuracy" />
            <Stat val={38} suf="ms" label="P99 Inference Latency" />
          </div>
        </div>
      </section>

      {/* SEPARATOR */}
      <div className="flex justify-center py-4 relative z-10">
        <div className="w-[1px] h-[90px] bg-gradient-to-b from-transparent via-[#00ffcc]/40 to-transparent" />
      </div>

      {/* 4. TECHNICAL SKILLS top level hex map */}
      <section id="skills" className="py-20 relative z-10">
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm border-y border-white/[0.025]" />
        <div className="max-w-[1100px] mx-auto px-10 relative">
          <div className="text-center mb-[65px]">
            <div className="font-mono text-[11px] text-[#00ffcc] tracking-widest uppercase mb-3.5">&gt;&gt; MODEL_ARCH :: CAPABILITY_LAYER</div>
            <h2 className="text-[30px] sm:text-[4vw] md:text-[52px] font-extrabold text-white leading-none mb-3 bg-gradient-to-b from-white to-[#c8d8e8]/50 bg-clip-text text-transparent">
              Neural Capability Map
            </h2>
            <p className="font-mono text-[12px] text-[#c8d8e8]/30">Hexagonal topology — each node represents a specialized domain cluster</p>
          </div>

          <div className="flex flex-col gap-0 items-center justify-center">
            {/* Core Row */}
            <div className="flex flex-col items-center">
              <div className="font-mono text-[10px] text-[#00ffcc] tracking-widest uppercase mb-2.5 opacity-65">◆ CORE ML / DEEP LEARNING</div>
              <div className="flex justify-center gap-1">
                {coreS.map(sk => <HexSkill key={sk.name} sk={sk} />)}
              </div>
            </div>

            {/* Frameworks Row */}
            <div className="flex flex-col items-center mt-[-20px] ml-[108px]">
              <div className="font-mono text-[10px] text-[#7b2ff7] tracking-widest uppercase mb-2.5 opacity-65">◆ FRAMEWORKS & RUNTIMES</div>
              <div className="flex justify-center gap-1">
                {fwS.map(sk => <HexSkill key={sk.name} sk={sk} />)}
              </div>
            </div>

            {/* MLOps Row */}
            <div className="flex flex-col items-center mt-[-20px]">
              <div className="font-mono text-[10px] text-[#ff2d78] tracking-widest uppercase mb-2.5 opacity-65">◆ MLOPS & INFRASTRUCTURE</div>
              <div className="flex justify-center gap-1">
                {opsS.map(sk => <HexSkill key={sk.name} sk={sk} />)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEPARATOR */}
      <div className="flex justify-center py-4 relative z-10">
        <div className="w-[1px] h-[90px] bg-gradient-to-b from-transparent via-[#00ffcc]/40 to-transparent" />
      </div>

      {/* 5. 3D SHIMMER MODEL CARDS PROJECTS */}
      <section id="projects" className="py-20 relative z-10">
        <div className="max-w-[1100px] mx-auto px-10">
          <div className="flex items-end justify-between mb-12 flex-wrap gap-5">
            <div>
              <div className="font-mono text-[11px] text-[#7b2ff7] tracking-widest uppercase mb-3">&gt;&gt; MODEL_ZOO :: DEPLOYED_INSTANCES</div>
              <h2 className="text-[30px] sm:text-[4vw] md:text-[52px] font-extrabold text-white bg-gradient-to-b from-white to-[#c8d8e8]/50 bg-clip-text text-transparent">Model Showcase</h2>
            </div>
            
            <div className="flex gap-1.5">
              {['All', 'NLP', 'CV', 'GenAI'].map(f => (
                <button 
                  key={f} 
                  className={`font-mono text-[11px] px-3.5 py-1.5 rounded border tracking-wider transition-all ${
                    filter === f 
                      ? 'bg-[#00ffcc] text-[#020208] border-[#00ffcc] font-bold shadow-md shadow-[#00ffcc]/10' 
                      : 'border-white/[0.07] text-[#c8d8e8]/50 hover:text-white hover:border-white/20'
                  }`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredProjects.map(p => <PCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      {/* SEPARATOR */}
      <div className="flex justify-center py-4 relative z-10">
        <div className="w-[1px] h-[90px] bg-gradient-to-b from-transparent via-[#00ffcc]/40 to-transparent" />
      </div>

      {/* 6. "MODEL INFERENCE" JSON CONTACT */}
      <section id="contact" className="py-20 pb-28 relative z-10">
        <div className="max-w-[740px] mx-auto px-10">
          <div className="text-center mb-[52px]">
            <div className="font-mono text-[11px] text-[#ff2d78] tracking-widest uppercase mb-3">&gt;&gt; INITIATE_CONNECTION :: POST /api/inference</div>
            <h2 className="text-[28px] sm:text-[4vw] md:text-[46px] font-extrabold text-white leading-none mb-2.5 bg-gradient-to-b from-white to-[#c8d8e8]/50 bg-clip-text text-transparent">
              Request Inference Session
            </h2>
            <p className="font-mono text-[12px] text-[#c8d8e8]/30">Submit your payload. Expected response latency: ~24h.</p>
          </div>

          <div className="bg-[#080312]/92 border border-[#00ffcc]/10 rounded-2xl overflow-hidden backdrop-blur-2xl shadow-2xl shadow-black/50">
            {/* Terminal bar header */}
            <div className="py-3 px-5 border-b border-white/[0.04] bg-black/32 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {['#ff5f56', '#ffbd2e', '#27c93f'].map(c => (
                  <span key={c} className="w-3 h-3 rounded-full block" style={{ background: c }} />
                ))}
              </div>
              <span className="font-mono text-[11px] text-[#c8d8e8]/30">POST /api/v1/inference/contact</span>
              <span className="font-mono text-[10px] text-[#27c93f] font-bold">HTTP/2 ● ACTIVE</span>
            </div>

            {formStatus !== 'success' ? (
              <form onSubmit={handleFormSubmit} className="p-[30px] font-mono text-sm">
                <div className="text-[#f7768e] mb-1">{'{'}</div>
                
                {/* credentials */}
                <div className="pl-[18px] mb-1.5">
                  <span className="text-[#bb9af3]">"sender"</span><span className="text-[#c8d8e8]/35">: </span><span className="text-[#f7768e]">{'{'}</span>
                  <div className="pl-[18px] mt-2 flex flex-col gap-2">
                    {/* name field */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[#7abcff] min-w-[72px] text-[12px]">"name"</span>
                      <span className="text-[#c8d8e8]/30 text-[12px]">:</span>
                      <span className="text-[#9ece6a] text-[12px]">"</span>
                      <input 
                        type="text" 
                        name="name" 
                        value={formData.name} 
                        onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} 
                        placeholder="Aleksei Vasilev" 
                        required 
                        className="flex-1 min-w-[180px] bg-white/[0.04] border border-white/[0.08] rounded px-3 py-1.5 text-[#9ece6a] font-mono text-xs outline-none focus:border-[#00ffcc]"
                      />
                      <span className="text-[#9ece6a] text-[12px]">"</span>
                    </div>
                    {/* email field */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[#7abcff] min-w-[72px] text-[12px]">"email"</span>
                      <span className="text-[#c8d8e8]/30 text-[12px]">:</span>
                      <span className="text-[#9ece6a] text-[12px]">"</span>
                      <input 
                        type="email" 
                        name="email" 
                        value={formData.email} 
                        onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} 
                        placeholder="aleksei@deepmind.io" 
                        required 
                        className="flex-1 min-w-[180px] bg-white/[0.04] border border-white/[0.08] rounded px-3 py-1.5 text-[#9ece6a] font-mono text-xs outline-none focus:border-[#00ffcc]"
                      />
                      <span className="text-[#9ece6a] text-[12px]">"</span>
                    </div>
                  </div>
                  <span className="text-[#f7768e] mt-1.5 block">{'}'}</span><span className="text-[#c8d8e8]/28">,</span>
                </div>

                {/* target objective parameter */}
                <div className="pl-[18px] mb-1.5">
                  <span className="text-[#bb9af3]">"params"</span><span className="text-[#c8d8e8]/35">: </span><span className="text-[#f7768e]">{'{'}</span>
                  <div className="pl-[18px] mt-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[#7abcff] text-[12px] min-w-[72px]">"objective"</span>
                      <span className="text-[#c8d8e8]/30 text-[12px]">:</span>
                      <span className="text-[#9ece6a] text-[12px]">"</span>
                      <select 
                        name="obj" 
                        value={formData.obj} 
                        onChange={e => setFormData(p => ({ ...p, obj: e.target.value }))} 
                        className="flex-1 min-w-[180px] bg-white/[0.04] border border-white/[0.08] rounded px-3 py-1.5 text-[#9ece6a] font-mono text-xs outline-none focus:border-[#00ffcc] cursor-pointer"
                      >
                        <option value="GenAI" className="bg-[#08041a]">Generative AI Architecture</option>
                        <option value="NLP" className="bg-[#08041a]">NLP / LLM Tuning</option>
                        <option value="CV" className="bg-[#08041a]">Computer Vision Systems</option>
                        <option value="MLOps" className="bg-[#08041a]">High-Scale MLOps</option>
                        <option value="Research" className="bg-[#08041a]">Research Collaboration</option>
                      </select>
                      <span className="text-[#9ece6a] text-[12px]">"</span>
                    </div>
                  </div>
                  <span className="text-[#f7768e] mt-1.5 block">{'}'}</span><span className="text-[#c8d8e8]/28">,</span>
                </div>

                {/* messaging block payload */}
                <div className="pl-[18px] mb-3">
                  <span className="text-[#bb9af3]">"payload"</span><span className="text-[#c8d8e8]/35">: </span><span className="text-[#f7768e]">{'{'}</span>
                  <div className="pl-[18px] mt-2">
                    <span className="text-[#7abcff] text-[12px]">"message"</span><span className="text-[#c8d8e8]/30 text-[12px]"> : </span>
                    <textarea 
                      name="msg" 
                      value={formData.msg} 
                      onChange={e => setFormData(p => ({ ...p, msg: e.target.value }))} 
                      placeholder="Describe your project, research, or collaboration intent..." 
                      required 
                      rows={4} 
                      className="w-full mt-2 bg-white/[0.04] border border-white/[0.08] rounded p-3 text-[#9ece6a] font-mono text-xs outline-none focus:border-[#00ffcc] resize-none"
                    />
                  </div>
                  <span className="text-[#f7768e] mt-1.5 block">{'}'}</span>
                </div>

                <div className="text-[#f7768e] mb-5">{'}'}</div>

                {/* footer buttons inside terminal UI */}
                <div className="flex items-center justify-between border-t border-white/[0.04] pt-4 flex-wrap gap-3">
                  <span className="text-[10px] text-[#c8d8e8]/20 font-mono">payload_bytes: {formData.msg.length} | nodes: 3</span>
                  <button 
                    type="submit" 
                    disabled={formStatus === 'running'} 
                    className="py-3 px-6 rounded-lg bg-gradient-to-r from-[#00ffcc] to-[#0088ff] text-[#020208] font-mono font-bold text-xs tracking-wide shadow-[0_0_22px_rgba(0,255,204,0.22)] hover:brightness-110 active:scale-95 duration-200 transition-all flex items-center gap-2"
                  >
                    {formStatus === 'running' ? (
                      <>
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-black/30 border-t-black animate-spin inline-block" />
                        COMPUTING...
                      </>
                    ) : (
                      <>
                        <SVGIcon name="play" className="w-3.5 h-3.5 fill-current" />
                        <span>▶ Run Inference(payload)</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            ) : (
              /* Success API Callback output */
              <div className="p-[30px] font-mono text-sm">
                <div className="flex items-center gap-2 py-2.5 px-4 rounded bg-[#27c93f]/[0.08] border border-[#27c93f]/20 text-[#27c93f] text-[12px] mb-5">
                  <span>✓ Inference complete. Response tensor successfully mapped.</span>
                </div>
                
                <div className="text-[#f7768e] mb-1">{'{"'}</div>
                <div className="pl-[18px] flex flex-col gap-1 text-[#a9b1d6] text-[12px] mb-2">
                  <div><span className="text-[#bb9af3]">"status"</span>: <span className="text-[#9ece6a]">"{response?.status}"</span>,</div>
                  <div><span className="text-[#bb9af3]">"tokens_processed"</span>: <span className="text-[#ff9e64]">{response?.tok}</span>,</div>
                  <div><span className="text-[#bb9af3]">"latency_ms"</span>: <span className="text-[#ff9e64]">{response?.ms}</span>,</div>
                  <div><span className="text-[#bb9af3]">"message"</span>: <span className="text-[#9ece6a]">"{response?.msg}"</span></div>
                </div>
                <div className="text-[#f7768e] mb-5">{'}'}</div>

                <div className="border-t border-white/[0.04] pt-4 flex justify-end">
                  <button 
                    onClick={() => {
                      setFormStatus('idle');
                      setResponse(null);
                      setFormData({ name: '', email: '', obj: 'GenAI', msg: '' });
                    }} 
                    className="py-2 px-[18px] rounded border border-white/[0.08] text-[#c8d8e8]/45 hover:text-white transition-colors text-[11px]"
                  >
                    [reset playground]
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="border-t border-white/[0.04] py-7 px-12 flex items-center justify-between flex-wrap gap-3.5 relative z-10 bg-black/18">
        <span className="font-mono text-[11px] text-[#c8d8e8]/22">© {new Date().getFullYear()} ALEKSEI VASILEV — ALL GRADIENTS RESERVED</span>
        <div className="flex gap-5">
          {['[github]', '[research]', '[system_status]'].map(lk => (
            <a 
              key={lk} 
              href="#" 
              className="font-mono text-[11px] text-[#c8d8e8]/22 hover:text-[#00ffcc] transition-colors"
            >
              {lk}
            </a>
          ))}
        </div>
      </footer>
    </div>
  );
}
