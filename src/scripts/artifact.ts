interface ArtifactNode {
  angle: number;
  radius: number;
  depth: number;
  speed: number;
}

/** Interactive topology drawn in the hero canvas. */
export function initArtifact(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#artifact');
  const wrap = canvas?.parentElement;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !wrap || !ctx) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let pointerX = 0;
  let pointerY = 0;
  let targetX = 0;
  let targetY = 0;
  let scrollPhase = 0;
  let frame = 0;

  const nodes: ArtifactNode[] = Array.from({ length: 38 }, (_, index) => {
    const ring = index % 4;
    const angle = (index / 38) * Math.PI * 2 + ring * 0.32;
    return {
      angle,
      radius: 0.16 + ring * 0.075 + ((index * 17) % 9) * 0.007,
      depth: Math.sin(angle * 2.3 + index) * 0.5 + 0.5,
      speed: 0.25 + (index % 7) * 0.035
    };
  });

  const resize = () => {
    const bounds = wrap.getBoundingClientRect();
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    targetX = width * 0.5;
    targetY = height * 0.5;
    pointerX = targetX;
    pointerY = targetY;
  };

  const onPointer = (event: PointerEvent) => {
    const bounds = wrap.getBoundingClientRect();
    targetX = event.clientX - bounds.left;
    targetY = event.clientY - bounds.top;
  };
  wrap.addEventListener('pointermove', onPointer, { passive: true });
  wrap.addEventListener('pointerleave', () => {
    targetX = width * 0.5;
    targetY = height * 0.5;
  });
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('scroll', () => {
    const bounds = wrap.getBoundingClientRect();
    scrollPhase = (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height);
  }, { passive: true });

  const pointAt = (node: ArtifactNode, time: number) => {
    const tiltX = (pointerX / Math.max(1, width) - 0.5) * 0.55;
    const tiltY = (pointerY / Math.max(1, height) - 0.5) * 0.35;
    const angle = node.angle + time * node.speed + scrollPhase * Math.PI * 1.6;
    const radial = Math.min(width, height) * node.radius;
    const wave = Math.sin(angle * 3 + node.depth * 5 + scrollPhase * 4) * radial * 0.14;
    const x = width * 0.5 + Math.cos(angle) * (radial + wave) + Math.sin(angle * 1.7) * tiltX * 75;
    const y = height * 0.5 + Math.sin(angle) * (radial * 1.25 + wave) + Math.cos(angle * 1.4) * tiltY * 65;
    return { x, y, depth: node.depth };
  };

  const draw = (timestamp: number) => {
    frame = requestAnimationFrame(draw);
    pointerX += (targetX - pointerX) * 0.055;
    pointerY += (targetY - pointerY) * 0.055;
    const time = reducedMotion ? 0 : timestamp * 0.00018;
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    ctx.translate(width * 0.5, height * 0.5);
    ctx.rotate(scrollPhase * 0.25);
    ctx.translate(-width * 0.5, -height * 0.5);

    const points = nodes.map((node) => pointAt(node, time));
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(13,13,12,0.16)';
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      for (let j = i + 1; j < points.length; j += 1) {
        const b = points[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance < Math.min(width, height) * 0.18) {
          ctx.globalAlpha = 1 - distance / (Math.min(width, height) * 0.18);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    points.forEach((point, index) => {
      const size = index % 9 === 0 ? 6 : 2.2 + point.depth * 1.6;
      ctx.fillStyle = index % 9 === 0 ? '#0d0d0c' : 'rgba(13,13,12,0.72)';
      ctx.beginPath();
      if (index % 9 === 0) {
        ctx.rect(point.x - size / 2, point.y - size / 2, size, size);
      } else {
        ctx.arc(point.x, point.y, size / 2, 0, Math.PI * 2);
      }
      ctx.fill();
    });

    const coreX = width * 0.5 + (pointerX - width * 0.5) * 0.06;
    const coreY = height * 0.5 + (pointerY - height * 0.5) * 0.06;
    const coreSize = Math.min(width, height) * (0.15 + Math.sin(scrollPhase * Math.PI) * 0.025);
    ctx.strokeStyle = '#0d0d0c';
    ctx.lineWidth = 1.2;
    ctx.save();
    ctx.translate(coreX, coreY);
    ctx.rotate(time * 1.6 - scrollPhase * 1.2);
    ctx.strokeRect(-coreSize / 2, -coreSize / 2, coreSize, coreSize);
    ctx.rotate(Math.PI / 4 + scrollPhase * 0.6);
    ctx.strokeRect(-coreSize * 0.32, -coreSize * 0.32, coreSize * 0.64, coreSize * 0.64);
    ctx.restore();

    ctx.font = '700 9px Arial';
    ctx.letterSpacing = '1px';
    ctx.fillStyle = 'rgba(13,13,12,0.58)';
    ctx.fillText(`SYS ${String(Math.round(scrollPhase * 100)).padStart(3, '0')}`, 18, height - 20);
    ctx.restore();
  };

  resize();
  frame = requestAnimationFrame(draw);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(frame);
    else frame = requestAnimationFrame(draw);
  });
}
