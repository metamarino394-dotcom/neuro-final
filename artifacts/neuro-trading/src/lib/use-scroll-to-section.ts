import { useLocation } from 'wouter';

const MAX_FRAMES = 60;

function tryScroll(id: string, attempt = 0) {
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (attempt < MAX_FRAMES) {
    requestAnimationFrame(() => tryScroll(id, attempt + 1));
  }
}

export function useScrollToSection() {
  const [location, navigate] = useLocation();

  return (id: string) => {
    const isHome = location === '/' || location === '';
    if (!isHome) {
      navigate('/');
      requestAnimationFrame(() => tryScroll(id));
    } else {
      tryScroll(id);
    }
  };
}
