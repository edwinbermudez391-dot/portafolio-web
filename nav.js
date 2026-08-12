/* =============================================================
   Portfolio · Nav interactions
   - Toggle menú hamburguesa móvil
   - Cierra al hacer click en un link, al cambiar a desktop,
     al pulsar Escape, o al hacer click fuera.
   - Smooth scroll delegado al CSS (scroll-behavior: smooth).
   ============================================================= */

(function () {
  const toggle = document.getElementById('nav-toggle');
  const menu   = document.getElementById('nav-mobile');

  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.classList.toggle('hidden', !open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute(
      'aria-label',
      open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'
    );
    // Bloquea scroll de fondo cuando el drawer está abierto
    document.body.classList.toggle('overflow-hidden', open);
  };

  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  // Click en hamburguesa
  toggle.addEventListener('click', () => setOpen(!isOpen()));

  // Click en cualquier link → cerrar
  menu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => setOpen(false));
  });

  // Cambio a desktop → cerrar drawer
  const mq = window.matchMedia('(min-width: 768px)');
  mq.addEventListener('change', (e) => {
    if (e.matches && isOpen()) setOpen(false);
  });

  // Escape cierra y devuelve foco al botón
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Click fuera del nav → cerrar
  document.addEventListener('click', (e) => {
    if (!isOpen()) return;
    if (!menu.contains(e.target) && !toggle.contains(e.target)) {
      setOpen(false);
    }
  });
})();
