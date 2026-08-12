/* =============================================================
   Portfolio · Skills staggered reveal
   - IntersectionObserver dispara cuando #skills entra en viewport
   - Sin librerías externas, vanilla JS
   - Respeta prefers-reduced-motion (CSS ya lo pinta directo)
   ============================================================= */

(function () {
  const section = document.getElementById('skills');
  if (!section) return;

  const grid = section.querySelector('.skills-grid');
  if (!grid) return;

  // Fallback: si el navegador no soporta IO, mostramos todo
  if (!('IntersectionObserver' in window)) {
    grid.classList.add('is-revealed');
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          grid.classList.add('is-revealed');
          obs.unobserve(entry.target);   // one-shot: no observamos más
        }
      });
    },
    {
      threshold: 0.15,                  // 15% visible basta
      rootMargin: '0px 0px -10% 0px'    // dispara un poco antes
    }
  );

  observer.observe(section);
})();
