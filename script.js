(() => {
  const $ = (s) => document.querySelector(s);
  const c = $("#fx");
  const x = c.getContext("2d");

  let W,
    H,
    party = false,
    fr = 0;

  const R = (a, b) => a + Math.random() * (b - a);

  function rs() {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth;
    H = innerHeight;
    c.width = W * d;
    c.height = H * d;
    x.setTransform(d, 0, 0, d, 0, 0);
  }

  addEventListener("resize", rs);
  rs();

  const stars = Array.from({ length: 90 }, () => ({
    x: R(0, 1),
    y: R(0, 1),
    r: R(0.4, 1.6),
    p: R(0, 6),
  }));

  const dust = Array.from({ length: 60 }, () => ({
    x: R(0, 1),
    y: R(0, 1),
    r: R(0.8, 2.6),
    v: R(0.1, 0.5),
    p: R(0, 6),
  }));

  const rockets = [],
    sparks = [],
    conf = [];

  const fly = Array.from({ length: 7 }, (_, i) => ({
    x: R(0, 1),
    y: R(0.2, 0.9),
    t: R(0, 6),
    ph: R(0, 6),
    h: [320, 45, 280, 190, 330, 50, 260][i],
  }));

  const COL = [
    "#ffd86b",
    "#ff5fa2",
    "#fff3c4",
    "#c77dff",
    "#ff9ec8",
    "#7df9ff",
  ];

  function launch() {
    rockets.push({
      x: R(0.15, 0.85) * W,
      y: H,
      ty: R(0.12, 0.5) * H,
      vy: -R(7, 10),
    });
  }

  function burst(px, py) {
    const h = R(0, 360);

    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * 6.283;
      const s = R(1, 5.5);

      sparks.push({
        x: px,
        y: py,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        l: 1,
        h: h + R(-25, 25),
      });
    }
  }

  function confetti(n) {
    for (let i = 0; i < n; i++) {
      conf.push({
        x: R(0, W),
        y: R(-60, -10),
        vx: R(-1, 1),
        vy: R(1.5, 4),
        w: R(6, 11),
        h: R(4, 7),
        r: R(0, 6),
        vr: R(-0.2, 0.2),
        c: COL[i % 6],
      });
    }
  }

  function wing(s, h, flip) {
    x.save();
    x.scale(flip, 1);
    x.fillStyle = `hsla(${h},90%,68%,.85)`;
    x.shadowColor = `hsl(${h},100%,70%)`;
    x.shadowBlur = 14;

    x.beginPath();
    x.ellipse(9 * s, -7 * s, 12 * s, 8 * s, -0.6, 0, 6.3);
    x.fill();

    x.beginPath();
    x.ellipse(7 * s, 6 * s, 8 * s, 6 * s, 0.5, 0, 6.3);
    x.fill();

    x.restore();
  }

  function loop() {
    fr++;
    x.clearRect(0, 0, W, H);

    for (const s of stars) {
      x.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(fr / 50 + s.p));
      x.fillStyle = "#fff";
      x.beginPath();
      x.arc(s.x * W, s.y * H, s.r, 0, 6.3);
      x.fill();
    }

    for (const d of dust) {
      d.y -= d.v / H;
      d.x += Math.sin(fr / 80 + d.p) * 0.0003;

      if (d.y < -0.02) d.y = 1.02;

      x.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(fr / 40 + d.p));
      x.fillStyle = "#ffd86b";
      x.shadowColor = "#ffd86b";
      x.shadowBlur = 10;
      x.beginPath();
      x.arc(d.x * W, d.y * H, d.r, 0, 6.3);
      x.fill();
    }

    x.shadowBlur = 0;
    x.globalAlpha = 1;

    if (party) {
      if (fr % 55 == 0) launch();
      if (fr % 4 == 0 && conf.length < 140) confetti(1);

      for (const f of fly) {
        f.t += 0.02;
        f.ph += 0.25;
        f.x += Math.cos(f.t) * 0.0012;
        f.y += Math.sin(f.t * 1.3) * 0.0016;

        const px = (((f.x % 1) + 1) % 1) * W;
        const py = Math.min(0.95, Math.max(0.1, f.y)) * H;
        const fl = Math.abs(Math.sin(f.ph)) * 0.8 + 0.2;

        x.save();
        x.translate(px, py);
        x.rotate(Math.cos(f.t) * 0.4);
        x.scale(fl, 1);

        wing(1.1, f.h, 1);
        wing(1.1, f.h, -1);

        x.restore();

        x.fillStyle = "#fff";
        x.fillRect(px - 1, py - 8, 2, 16);
      }
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.y += r.vy;
      r.vy *= 0.985;

      x.fillStyle = "#fff3c4";
      x.fillRect(r.x, r.y, 2, 8);

      if (r.y <= r.ty || r.vy > -1.5) {
        burst(r.x, r.y);
        rockets.splice(i, 1);
      }
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];

      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      p.vx *= 0.985;
      p.l -= 0.011;

      if (p.l <= 0) {
        sparks.splice(i, 1);
        continue;
      }

      x.globalAlpha = p.l;
      x.fillStyle = `hsl(${p.h},100%,65%)`;
      x.shadowColor = x.fillStyle;
      x.shadowBlur = 8;
      x.beginPath();
      x.arc(p.x, p.y, 2, 0, 6.3);
      x.fill();
    }

    x.shadowBlur = 0;

    for (let i = conf.length - 1; i >= 0; i--) {
      const p = conf[i];

      p.x += p.vx + Math.sin(p.y / 30);
      p.y += p.vy;
      p.r += p.vr;

      if (p.y > H + 20) {
        conf.splice(i, 1);
        continue;
      }

      x.save();
      x.globalAlpha = 1;
      x.translate(p.x, p.y);
      x.rotate(p.r);
      x.scale(1, Math.cos(p.r * 2));
      x.fillStyle = p.c;
      x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      x.restore();
    }

    x.globalAlpha = 1;
    requestAnimationFrame(loop);
  }

  loop();

  /* Music: Happy Birthday synthesized with Web Audio */

  const N = {
    G4: 392,
    A4: 440,
    B4: 494,
    C5: 523,
    D5: 587,
    E5: 659,
    F5: 698,
    G5: 784,
  };

  const tune = [
    ["G4", 0.75],
    ["G4", 0.25],
    ["A4", 1],
    ["G4", 1],
    ["C5", 1],
    ["B4", 2],
    ["G4", 0.75],
    ["G4", 0.25],
    ["A4", 1],
    ["G4", 1],
    ["D5", 1],
    ["C5", 2],
    ["G4", 0.75],
    ["G4", 0.25],
    ["G5", 1],
    ["E5", 1],
    ["C5", 1],
    ["B4", 1],
    ["A4", 2],
    ["F5", 0.75],
    ["F5", 0.25],
    ["E5", 1],
    ["C5", 1],
    ["D5", 1],
    ["C5", 2],
  ];

  let ac = null,
    mt = null,
    on = false;

  function play() {
    if (!on || !ac) return;

    let t = ac.currentTime + 0.1;
    const b = 0.5;

    for (const [n, d] of tune) {
      const o = ac.createOscillator();
      const g = ac.createGain();

      o.type = "triangle";
      o.frequency.value = N[n];

      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.16, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + d * b * 0.95);

      o.connect(g).connect(ac.destination);
      o.start(t);
      o.stop(t + d * b);

      t += d * b;
    }

    mt = setTimeout(play, (t - ac.currentTime + 1.2) * 1000);
  }

  function music(v) {
    on = v;

    const m = $("#mu");
    m.textContent = v ? "🔊" : "🔇";

    clearTimeout(mt);

    if (v) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        play();
      } catch (e) {}
    } else if (ac) {
      ac.close();
      ac = null;
    }
  }

  $("#mu").onclick = () => music(!on);

  /* Flow */

  function balloons() {
    for (let i = 0; i < 14; i++) {
      const b = document.createElement("div");
      b.className = "bl";

      const h = COL[i % 6];

      b.style.cssText = `
        left:${R(0, 95)}vw;
        background:radial-gradient(circle at 30% 30%,#fff8,${h} 45%,${h}99);
        animation-duration:${R(9, 17)}s;
        animation-delay:${R(0, 8)}s;
        transform:scale(${R(0.7, 1.2)})
      `;

      document.body.appendChild(b);
    }
  }

  function reveal() {
    document.querySelectorAll(".msg p").forEach((p, i) => {
      setTimeout(() => p.classList.add("show"), 2500 + i * 2600);
    });
  }

  $("#heart").onclick = () => {
    $("#s1").classList.add("gone");
    $("#s2").classList.add("on");
    $("#mu").style.display = "block";

    music(true);
    party = true;
    balloons();
    confetti(120);

    for (let i = 0; i < 4; i++) {
      setTimeout(launch, i * 350);
    }

    reveal();
  };

  $("#blow").onclick = () => {
    $("#cake").classList.add("out");
    confetti(160);

    for (let i = 0; i < 6; i++) {
      setTimeout(launch, i * 250);
    }
  };

  $("#more").onclick = () => {
    confetti(200);

    for (let i = 0; i < 9; i++) {
      setTimeout(launch, i * 220);
    }
  };

  /* 3D tilt */

  document.querySelectorAll(".tilt").forEach((el) => {
    if (el.id !== "fr") return;

    el.addEventListener("pointermove", (e) => {
      const b = el.getBoundingClientRect();

      el.style.transform = `
        rotateY(${((e.clientX - b.left) / b.width - 0.5) * 24}deg)
        rotateX(${-((e.clientY - b.top) / b.height - 0.5) * 24}deg)
      `;
    });

    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });

  $("#s1").addEventListener("pointermove", (e) => {
    const h = $("#heart");

    h.style.transform = `
      rotateY(${(e.clientX / W - 0.5) * 40}deg)
      rotateX(${-(e.clientY / H - 0.5) * 30}deg)
    `;
  });
})();
