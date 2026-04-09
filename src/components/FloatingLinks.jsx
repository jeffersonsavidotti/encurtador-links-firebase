// Floating animated links text in background
import { useEffect, useRef } from 'react';

const SAMPLE_LINKS = [
  'https://youtube.com/watch?v=abc123', 'https://docs.google.com/document/long-path',
  'encurta.link/r/x9k2p', 'https://github.com/user/repo/tree/main/src',
  'encurta.link/r/m5n8q', 'https://figma.com/file/KLwqXkYJ/design-system',
  'https://drive.google.com/file/d/1ABcDeFGhijKlMnO', 'encurta.link/r/b3v7w',
  'https://notion.so/workspace/very-long-page-title', 'encurta.link/r/p2q5r',
  'https://trello.com/b/board123/project-dashboard', 'https://slack.com/archives/CXYZ',
  'encurta.link/r/t4u6y', 'https://twitter.com/user/status/12345678901234567890',
];

export default function FloatingLinks() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const items = [];
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('span');
      el.className = 'floating-link-item';
      el.textContent = SAMPLE_LINKS[i % SAMPLE_LINKS.length];
      el.style.left = Math.random() * 100 + 'vw';
      el.style.top = Math.random() * 100 + 'vh';
      const duration = 18 + Math.random() * 20;
      const delay = -(Math.random() * duration);
      el.style.animationDuration = duration + 's';
      el.style.animationDelay = delay + 's';
      el.style.fontSize = (9 + Math.random() * 5) + 'px';
      el.style.opacity = (0.06 + Math.random() * 0.1).toFixed(2);
      container.appendChild(el);
      items.push(el);
    }

    return () => items.forEach(el => el.remove());
  }, []);

  return (
    <>
      <div className="bg-grid" />
      <div className="bg-canvas" />
      <div className="floating-links" ref={containerRef} />
    </>
  );
}
