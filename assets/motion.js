/* ============================================================
   P.RANGSAN — Motion & luxury interaction layer
   Runs on every page. Depends on GSAP (loaded via CDN before this file).
   Degrades gracefully if GSAP fails to load or reduced-motion is set.
   ============================================================ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = typeof window.gsap !== 'undefined';
  var isFinePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;

  if (reduceMotion) {
    document.documentElement.classList.add('no-motion');
  }

  /* ---------------- Page enter / exit curtain ---------------- */
  function initPageTransitions() {
    var curtain = document.getElementById('pageCurtain');
    if (!curtain) return;

    // Reveal current page
    if (hasGSAP && !reduceMotion) {
      gsap.to(curtain, {
        yPercent: -100,
        duration: 0.9,
        ease: 'power4.inOut',
        delay: 0.05,
      });
    } else {
      curtain.style.display = 'none';
    }

    // Intercept internal same-origin .html links for a smooth exit transition
    document.querySelectorAll('a[href$=".html"], a[href="index.html"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href');
        if (!href || href.startsWith('http') || link.target === '_blank') return;
        e.preventDefault();
        if (hasGSAP && !reduceMotion) {
          gsap.set(curtain, { yPercent: 0, y: '-100%' });
          gsap.to(curtain, {
            y: '0%',
            duration: 0.55,
            ease: 'power3.inOut',
            onComplete: function () {
              window.location.href = href;
            },
          });
        } else {
          window.location.href = href;
        }
      });
    });
  }

  /* ---------------- Custom cursor ---------------- */
  function initCursor() {
    if (!isFinePointer || reduceMotion) return;
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    var ring = document.createElement('div');
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    // Note: we do NOT hide the native cursor (or add .cursor-ready) yet.
    // Right after a page navigation the mouse is stationary — we have no way
    // to know where it is until the browser gives us a real pointer event.
    // Hiding the native arrow before that point leaves the user with no
    // visible cursor at all until they nudge the mouse. So: keep the native
    // cursor showing, and only swap to the custom one once we've received
    // a real position.
    var armed = false;
    var mx = 0,
      my = 0;
    var rx = 0,
      ry = 0;

    function arm(x, y) {
      mx = rx = x;
      my = ry = y;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      document.body.classList.add('cursor-ready');
      armed = true;
    }

    window.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      if (!armed) arm(mx, my);
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
    });

    // If the pointer leaves the viewport (or the window loses it), drop back
    // to the native cursor so it's never left hidden with nothing standing in.
    document.addEventListener('mouseleave', function () {
      document.body.classList.remove('cursor-ready');
      armed = false;
    });

    function loop() {
      if (armed) {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) translate(-50%,-50%)';
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    var hoverables = 'a, button, input, textarea, select, .product-card, .catalog-card, .pay-opt';
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest(hoverables)) ring.classList.add('hovering');
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest(hoverables)) ring.classList.remove('hovering');
    });
  }

  /* ---------------- Magnetic buttons ---------------- */
  function initMagnetic() {
    if (!isFinePointer || reduceMotion) return;
    var targets = document.querySelectorAll('.btn-primary, .btn-outline, .nav-cta');
    targets.forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        var strength = 0.28;
        if (hasGSAP) {
          gsap.to(el, { x: x * strength, y: y * strength, duration: 0.4, ease: 'power3.out' });
        } else {
          el.style.transform = 'translate(' + x * strength + 'px,' + y * strength + 'px)';
        }
      });
      el.addEventListener('mouseleave', function () {
        if (hasGSAP) {
          gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
        } else {
          el.style.transform = 'translate(0,0)';
        }
      });
    });
  }

  /* ---------------- Hero: title curtain-wipe reveal + orb parallax ----------------
     Note: the hero title uses a gradient background-clip:text effect. Splitting its
     text into per-letter <span> elements breaks that clip (each span would need its
     own background), so instead of a letter stagger we reveal the whole word with a
     clip-path wipe + rise — same "curtain" feel, gradient stays intact. */
  function initHero() {
    var title = document.querySelector('.hero-title');
    if (title && hasGSAP && !reduceMotion) {
      gsap.fromTo(
        title,
        { clipPath: 'inset(0 0 100% 0)', y: 40 },
        { clipPath: 'inset(0 0 0% 0)', y: 0, duration: 1.3, ease: 'power4.out', delay: 0.45 }
      );
    }

    var hero = document.querySelector('.hero');
    if (hero && !document.querySelector('.hero-orbs')) {
      var orbWrap = document.createElement('div');
      orbWrap.className = 'hero-orbs';
      orbWrap.innerHTML =
        '<div class="hero-orb hero-orb--1"></div><div class="hero-orb hero-orb--2"></div><div class="hero-orb hero-orb--3"></div>';
      hero.insertBefore(orbWrap, hero.firstChild.nextSibling);

      if (isFinePointer && !reduceMotion) {
        var orbs = orbWrap.querySelectorAll('.hero-orb');
        hero.addEventListener('mousemove', function (e) {
          var r = hero.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          orbs.forEach(function (orb, i) {
            var depth = (i + 1) * 14;
            if (hasGSAP) {
              gsap.to(orb, { x: px * depth, y: py * depth, duration: 1.2, ease: 'power3.out' });
            }
          });
        });
      }
    }
  }

  /* ---------------- 3D spoon reveal banner ----------------
     Same idea as a macro-to-full-reveal product shot: start tight in on the
     engraved wordmark, pull back + settle into a tilted 3D display pose the
     moment the section scrolls into view, then keep it alive with a slow
     idle turntable rotation plus mouse-parallax tilt. */
  function initSpoonBanner() {
    var stage = document.getElementById('spoonBanner');
    var orbit = document.getElementById('spoonOrbit');
    var inner = document.getElementById('spoon3d');
    if (!stage || !orbit || !inner) return;

    // Resting 3D pose
    var restX = -8,
      restY = 22,
      restZ = -4;

    if (hasGSAP) {
      gsap.set(orbit, { rotateX: restX, rotateY: restY, rotateZ: restZ, transformPerspective: 1400 });
    }

    if (!reduceMotion && hasGSAP) {
      // Entrance: from an extreme macro crop on the handle wordmark, pulling
      // back + rotating up into the resting display pose.
      gsap.set(inner, {
        scale: 4.2,
        y: '32%',
        rotateX: 68,
        rotateY: -6,
        opacity: 0.001,
      });

      var played = false;
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !played) {
              played = true;
              gsap.to(inner, {
                scale: 1,
                y: '0%',
                rotateX: 0,
                rotateY: 0,
                opacity: 1,
                duration: 1.8,
                ease: 'power4.out',
              });
              io.unobserve(stage);
            }
          });
        },
        { threshold: 0.35 }
      );
      io.observe(stage);

      // Slow perpetual turntable drift, independent of the entrance tween.
      gsap.to(orbit, {
        rotateY: restY + 26,
        duration: 7,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
        delay: 1.8,
      });
    } else {
      // Reduced motion / no GSAP: just show the resting pose, no animation.
      inner.style.opacity = 1;
    }

    // Mouse parallax tilt (desktop only) — layered on top of the orbit's
    // idle rotation via a second, independently-animated element.
    if (isFinePointer && !reduceMotion) {
      stage.addEventListener('mousemove', function (e) {
        var r = stage.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        if (hasGSAP) {
          gsap.to(inner, { rotateY: px * 22, rotateX: -py * 16, duration: 1, ease: 'power3.out' });
        }
      });
      stage.addEventListener('mouseleave', function () {
        if (hasGSAP) {
          gsap.to(inner, { rotateY: 0, rotateX: 0, duration: 1.2, ease: 'power3.out' });
        }
      });
    }
  }

  /* ---------------- Scroll reveal (IntersectionObserver) ---------------- */
  function initReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (reduceMotion) {
      els.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var delay = entry.target.getAttribute('data-reveal-delay') || 0;
            setTimeout(function () {
              entry.target.classList.add('is-revealed');
            }, Number(delay));
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -80px 0px' }
    );
    els.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* Auto-tag common grids/sections with stagger for a richer feel */
  function autoTagReveal() {
    function tagGroup(selector, delayStep) {
      document.querySelectorAll(selector).forEach(function (group) {
        Array.prototype.forEach.call(group.children, function (child, i) {
          if (!child.hasAttribute('data-reveal')) {
            child.setAttribute('data-reveal', '');
            child.setAttribute('data-reveal-delay', String(i * delayStep));
          }
        });
      });
    }
    tagGroup('.products-grid', 90);
    tagGroup('.catalog-grid', 60);
    tagGroup('.about-stats', 100);
    tagGroup('.b2b-features', 90);
    tagGroup('.stats-grid', 100);
    tagGroup('.quality-strip', 70);

    ['.about-grid', '.contact-grid', '.b2b-section', '.shop-header', '.products-header'].forEach(
      function (sel) {
        document.querySelectorAll(sel).forEach(function (el) {
          if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
        });
      }
    );
    document.querySelectorAll('.section-title, .quote-band').forEach(function (el) {
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
    });
  }

  /* ---------------- Animated counters ---------------- */
  function initCounters() {
    var counters = document.querySelectorAll('.stat-count[data-count]');
    if (!counters.length) return;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var target = parseFloat(el.getAttribute('data-count'));
          observer.unobserve(el);
          if (reduceMotion || !hasGSAP) {
            el.textContent = target;
            return;
          }
          var obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.8,
            ease: 'power2.out',
            onUpdate: function () {
              el.textContent = Math.round(obj.val);
            },
          });
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach(function (c) {
      observer.observe(c);
    });
  }

  /* ---------------- Marquee: duplicate content for seamless loop ---------------- */
  function initMarquee() {
    document.querySelectorAll('.marquee-track').forEach(function (track) {
      if (track.dataset.doubled) return;
      track.innerHTML += track.innerHTML;
      track.dataset.doubled = 'true';
    });
  }

  /* ---------------- Init ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    initPageTransitions();
    initCursor();
    initHero();
    initSpoonBanner();
    autoTagReveal();
    initReveal();
    initCounters();
    initMarquee();
    // Magnetic buttons after hero split so nav-cta etc. already in DOM
    initMagnetic();
  });
})();
