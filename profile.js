// Draws the decorative lidar profile at the top of the page.
// Nothing here needs editing when the page content changes.
{
  const svg = document.getElementById('profile');

  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight;
    if (!W || !H) return;
    let seed = 20260;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

    // Rolling terrain: base line in the lower part of the box.
    const base = H * 0.78, amp = H * 0.12;
    const z = x => base - amp * (0.6 * Math.sin(x / W * 5.1 + 0.4) + 0.3 * Math.sin(x / W * 13.7 + 1.9) + 0.1 * Math.sin(x / W * 41 + 0.7));

    const ground = [], veg = [], bldg = [];
    const step = Math.max(1.4, W / 900);
    for (let x = 0; x < W; x += step) {
      const n = 1 + (rnd() < 0.5 ? 1 : 0);
      for (let i = 0; i < n; i++) ground.push([x + rnd() * step, z(x) + gauss() * 3 + rnd() * H * 0.03]);
    }

    // Buildings: a few boxes sitting on the terrain, roof points dense, walls sparse.
    const sites = [0.16, 0.47, 0.71].map(f => f * W);
    const boxes = sites.map(cx => {
      const w = Math.max(44, W * (0.05 + rnd() * 0.04)), h = H * (0.18 + rnd() * 0.14);
      const top = Math.min(z(cx - w / 2), z(cx + w / 2)) - h;
      return { x0: cx - w / 2, x1: cx + w / 2, top };
    });
    for (const b of boxes) {
      for (let x = b.x0; x <= b.x1; x += step * 0.8) {
        const pitch = (1 - Math.abs((x - (b.x0 + b.x1) / 2) / ((b.x1 - b.x0) / 2))) * 10;
        bldg.push([x, b.top - pitch + gauss() * 1.2]);
      }
      for (const wx of [b.x0, b.x1]) for (let y = b.top; y < z(wx); y += 9) if (rnd() < 0.6) bldg.push([wx + gauss() * 1.5, y]);
    }
    const onBuilding = x => boxes.some(b => x > b.x0 - 14 && x < b.x1 + 14);

    // Trees: elliptical crowns of points, a few under-canopy returns.
    const trees = Math.round(W / 34);
    for (let t = 0; t < trees; t++) {
      const cx = rnd() * W;
      if (onBuilding(cx)) continue;
      const r = H * (0.05 + rnd() * 0.07), cy = z(cx) - r * (1.3 + rnd() * 0.6);
      const pts = Math.round(r * r * 0.09 * Math.max(1, 900 / W));
      for (let i = 0; i < pts; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
        veg.push([cx + Math.cos(a) * d * r * 0.85, cy + Math.sin(a) * d * r]);
      }
      for (let y = cy + r; y < z(cx) - 4; y += 7) if (rnd() < 0.5) veg.push([cx + gauss() * 3, y]);
    }

    const keepGround = ground.filter(([x]) => !boxes.some(b => x > b.x0 && x < b.x1));
    const dots = pts => pts.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join('');

    // Bare-earth line, the ground filter's answer.
    let line = '';
    for (let x = 0; x <= W; x += 6) line += `${x ? 'L' : 'M'}${x} ${(z(x) + H * 0.012).toFixed(1)}`;

    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = `
      <path d="${dots(veg)}" stroke="var(--veg)" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
      <path d="${dots(bldg)}" stroke="var(--bldg)" stroke-width="2.6" stroke-linecap="round"/>
      <path d="${dots(keepGround)}" stroke="var(--ground)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="2.5"/>`;
  };

  const profileObserver = new ResizeObserver(draw);
  profileObserver.observe(svg);
}
