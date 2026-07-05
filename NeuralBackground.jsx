import React, { useEffect, useRef } from 'react';

export default function NeuralBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    // Custom layer design for the neural topology visualization
    const LAYERS = [
      { n: 5, xR: 0.07, c: [0, 210, 160] }, // Input Layer (Cyan-green)
      { n: 8, xR: 0.22, c: [40, 80, 230] },  // Hidden Layer 1 (Blue)
      { n: 11, xR: 0.42, c: [110, 40, 230] }, // Hidden Layer 2 (Indigo)
      { n: 8, xR: 0.60, c: [160, 20, 220] },  // Hidden Layer 3 (Purple)
      { n: 4, xR: 0.78, c: [0, 255, 204] },  // Output Layer (Cyan)
    ];

    // Mathematical symbols to float upwards
    const MATH = [
      '∇L', 'θ', '∑', '∂w', 'σ(x)', 'tanh', 'ReLU', 'softmax', 'argmax', 
      'ŷ', 'KL(p||q)', '||w||₂', 'GELU', 'LayerNorm', 'P(y|x)', 
      'Attn(Q,K,V)', 'WᵀX+b', '∈ℝⁿ', 'μ±σ', 'dL/dW'
    ];

    let nodes = [];
    let parts = [];
    let pulses = [];
    let lastPass = 0;
    let phase = -1;
    let phaseT = 0;
    let animId;

    const buildNodesAndParticles = () => {
      nodes = [];
      LAYERS.forEach((L, li) => {
        for (let i = 0; i < L.n; i++) {
          nodes.push({
            xR: L.xR + (Math.random() - 0.5) * 0.015,
            yR: (i + 1) / (L.n + 1) + (Math.random() - 0.5) * 0.01,
            li,
            c: L.c,
            r: li === 0 || li === 4 ? 5 : 3.5,
            fire: 0
          });
        }
      });

      parts = MATH.map(s => ({
        x: Math.random(),
        y: Math.random(),
        vy: -(0.00006 + Math.random() * 0.00006),
        vx: (Math.random() - 0.5) * 0.00003,
        s,
        a: 0.035 + Math.random() * 0.045,
        sz: 11 + Math.random() * 9
      }));
    };

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
      buildNodesAndParticles();
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const draw = (ts) => {
      const W = window.innerWidth;
      const H = window.innerHeight;

      // Dark background fill
      ctx.fillStyle = '#020208';
      ctx.fillRect(0, 0, W, H);

      // Deep radial ambient glow to create depth
      const radialGlow = ctx.createRadialGradient(W * 0.42, H * 0.5, 0, W * 0.42, H * 0.5, W * 0.52);
      radialGlow.addColorStop(0, 'rgba(60, 0, 120, 0.13)');
      radialGlow.addColorStop(1, 'transparent');
      ctx.fillStyle = radialGlow;
      ctx.fillRect(0, 0, W, H);

      // Trigger a network forward pass wave every 5 seconds
      if (ts - lastPass > 5000) {
        lastPass = ts;
        phase = 0;
        phaseT = ts;
      }

      if (phase >= 0 && ts - phaseT > 380) {
        phase++;
        phaseT = ts;
        if (phase >= LAYERS.length) {
          phase = -1;
        } else if (phase > 0) {
          const fn = nodes.filter(n => n.li === phase - 1);
          const tn = nodes.filter(n => n.li === phase);
          // Spawn pulses traversing connections between adjacent layers
          for (let i = 0; i < Math.min(5, fn.length); i++) {
            const f = fn[Math.floor(Math.random() * fn.length)];
            const t = tn[Math.floor(Math.random() * tn.length)];
            pulses.push({
              fx: f.xR,
              fy: f.yR,
              tx: t.xR,
              ty: t.yR,
              p: 0,
              sp: 0.018 + Math.random() * 0.008,
              c: f.c
            });
          }
        }
      }

      // Update node activation firing animations
      nodes.forEach(n => {
        n.fire = n.li === phase ? Math.min(1, n.fire + 0.06) : Math.max(0, n.fire - 0.025);
      });

      // Draw Connection Synapses between consecutive layers
      for (let li = 0; li < LAYERS.length - 1; li++) {
        const fn = nodes.filter(n => n.li === li);
        const tn = nodes.filter(n => n.li === li + 1);
        fn.forEach(f => tn.forEach(t => {
          const isActive = li === phase - 1 || li === phase;
          const opacity = isActive ? 0.13 : 0.03;
          const synapseGradient = ctx.createLinearGradient(f.xR * W, f.yR * H, t.xR * W, t.yR * H);
          synapseGradient.addColorStop(0, `rgba(${f.c.join(',')}, ${opacity})`);
          synapseGradient.addColorStop(1, `rgba(${t.c.join(',')}, ${opacity})`);
          
          ctx.beginPath();
          ctx.moveTo(f.xR * W, f.yR * H);
          ctx.lineTo(t.xR * W, t.yR * H);
          ctx.strokeStyle = synapseGradient;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }));
      }

      // Draw Nodes with custom glowing corona rings when activated
      nodes.forEach(n => {
        const x = n.xR * W;
        const y = n.yR * H;
        const glowRadius = n.r * (2.5 + n.fire * 5);
        
        const nodeGlow = ctx.createRadialGradient(x, y, 0, x, y, glowRadius);
        nodeGlow.addColorStop(0, `rgba(${n.c.join(',')}, ${0.28 + n.fire * 0.6})`);
        nodeGlow.addColorStop(0.6, `rgba(${n.c.join(',')}, ${0.06 + n.fire * 0.1})`);
        nodeGlow.addColorStop(1, `rgba(${n.c.join(',')}, 0)`);
        
        ctx.beginPath();
        ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = nodeGlow;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.c.join(',')}, ${0.7 + n.fire * 0.3})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, n.r * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.22 + n.fire * 0.78})`;
        ctx.fill();
      });

      // Update and Draw Synaptic Data Pulses
      pulses = pulses.filter(p => {
        p.p += p.sp;
        if (p.p >= 1) return false;
        
        const x = (p.fx + (p.tx - p.fx) * p.p) * W;
        const y = (p.fy + (p.ty - p.fy) * p.p) * H;
        
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c.join(',')}, 0.95)`;
        ctx.shadowColor = `rgb(${p.c.join(',')})`;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
        
        return true;
      });

      // Render Floating Mathematical Formula particles
      parts.forEach(p => {
        p.y += p.vy;
        p.x += p.vx;
        
        if (p.y < -0.05) p.y = 1.05;
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;

        ctx.save();
        ctx.font = `italic ${p.sz}px 'JetBrains Mono', monospace`;
        ctx.fillStyle = `rgba(0, 255, 204, ${p.a})`;
        ctx.fillText(p.s, p.x * W, p.y * H);
        ctx.restore();
      });

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  return (
    <canvas
      id="neural-canvas"
      ref={canvasRef}
      className="fixed inset-0 w-screen h-screen block pointer-events-none -z-20 bg-[#020208]"
    />
  );
}
