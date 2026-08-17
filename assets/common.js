/* P.Rangsan Stainless Steel — shared site behavior (nav, mobile menu, scroll fade-in) */
document.addEventListener('DOMContentLoaded', () => {
  // Scroll nav shadow
  const nav = document.getElementById('mainNav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Hamburger / mobile menu
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    const closeMobile = () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    };
    hamburger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.contains('open');
      if (isOpen) {
        closeMobile();
      } else {
        hamburger.classList.add('open');
        mobileMenu.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
    document.querySelectorAll('.mob-link').forEach((a) => {
      a.addEventListener('click', closeMobile);
    });
  }

  // Fade-in on scroll
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
  );
  document
    .querySelectorAll(
      '.about-grid, .products-header, .b2b-section, .contact-grid, .stat-item, .shop-header'
    )
    .forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
      observer.observe(el);
    });

  // B2B enquiry form (export.html) — client-side confirmation only, no backend wired up
  const b2bForm = document.getElementById('b2bForm');
  if (b2bForm) {
    b2bForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = document.getElementById('b2bFormMsg');
      const name = b2bForm.querySelector('[name="name"]').value.trim();
      msg.style.display = 'block';
      msg.style.color = '#8AAACE';
      msg.textContent = `ขอบคุณคุณ${name || ''} เราจะติดต่อกลับโดยเร็วที่สุด · Thanks — our team will be in touch shortly.`;
      b2bForm.reset();
    });
  }
});
