(function () {
    var $ = function (s) { return document.querySelector(s); };
    var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

    var loader = $('#loader');

    // If GSAP fails to load or user prefers less motion, show the page directly
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!window.gsap || reduce) { loader.remove(); return; }

    gsap.registerPlugin(ScrollTrigger);

    // Split headline into letters
    $$('#headline .row').forEach(function (row) {
        var text = row.textContent;
        row.textContent = '';
        text.split('').forEach(function (c) {
            var s = document.createElement('span');
            s.className = 'ch';
            s.textContent = c === ' ' ? '\u00A0' : c;
            row.appendChild(s);
        });
    });

    // Preloader + hero intro
    var n = { v: 0 };
    gsap.timeline()
        .to(n, { v: 100, duration: 1.4, ease: 'power2.inOut',
                 onUpdate: function () { $('#count').textContent = Math.round(n.v); } })
        .to(loader, { yPercent: -100, duration: .9, ease: 'power4.inOut',
                      onComplete: function () { loader.remove(); } })
        .from('nav', { y: -80, opacity: 0, duration: .7, ease: 'power3.out' }, '-=.3')
        .from('#headline .ch', { yPercent: 110, rotate: 6, duration: .9, stagger: .025, ease: 'power4.out' }, '-=.5')
        .from('.hero .hi, .hero .sub, .hero .btn', { y: 24, opacity: 0, duration: .7, stagger: .12, ease: 'power3.out' }, '-=.5');

    // Floating blobs
    gsap.to('.b1', { y: -50, x: -30, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    gsap.to('.b2', { y: 40, x: 30, duration: 5, repeat: -1, yoyo: true, ease: 'sine.inOut' });

    // Marquee (speeds up on scroll)
    var loop = gsap.to('#track', { xPercent: -50, duration: 22, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
        onUpdate: function (self) {
            gsap.to(loop, { timeScale: 1 + Math.abs(self.getVelocity()) / 400, duration: .3, overwrite: true });
            gsap.to(loop, { timeScale: 1, duration: 1, delay: .3 });
        }
    });

    // Scroll progress bar
    gsap.to('#progress', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: .3 }
    });

    // Reveals
    $$('.title').forEach(function (t) {
        gsap.from(t, { y: 50, opacity: 0, duration: .9, ease: 'power3.out',
                       scrollTrigger: { trigger: t, start: 'top 85%' } });
    });
    gsap.from('.work a', { y: 40, opacity: 0, stagger: .12, duration: .7, ease: 'power3.out',
                           scrollTrigger: { trigger: '.work', start: 'top 70%' } });
    gsap.from('.about p', { y: 30, opacity: 0, duration: .8,
                            scrollTrigger: { trigger: '.about p', start: 'top 85%' } });

    // Count-up numbers
    $$('[data-n]').forEach(function (el) {
        var o = { v: 0 }, end = +el.dataset.n;
        gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out',
                     scrollTrigger: { trigger: el, start: 'top 90%', once: true },
                     onUpdate: function () { el.textContent = Math.round(o.v); } });
    });

    // Skills
    gsap.from('.skill', { y: 60, opacity: 0, stagger: .12, duration: .8, ease: 'power3.out',
                          scrollTrigger: { trigger: '.skills', start: 'top 80%' } });
    gsap.from('.bar i', { scaleX: 0, duration: 1.3, stagger: .12, ease: 'power3.out',
                          scrollTrigger: { trigger: '.skills', start: 'top 75%' } });

    // Contact
    gsap.from('.contact .title', { scale: .9, opacity: 0, duration: 1, ease: 'power3.out',
                                   scrollTrigger: { trigger: '.contact', start: 'top 70%' } });

    // Custom cursor
    var cx = gsap.quickTo('#cursor', 'x', { duration: .1 }), cy = gsap.quickTo('#cursor', 'y', { duration: .1 });
    var rx = gsap.quickTo('#ring', 'x', { duration: .45, ease: 'power3' }), ry = gsap.quickTo('#ring', 'y', { duration: .45, ease: 'power3' });
    window.addEventListener('mousemove', function (e) { cx(e.clientX); cy(e.clientY); rx(e.clientX); ry(e.clientY); });
    $$('a, button').forEach(function (el) {
        el.addEventListener('mouseenter', function () { gsap.to('#ring', { scale: 1.7, opacity: 1, duration: .25 }); });
        el.addEventListener('mouseleave', function () { gsap.to('#ring', { scale: 1, opacity: .6, duration: .25 }); });
    });

    // Magnetic buttons
    $$('.magnetic').forEach(function (el) {
        el.addEventListener('mousemove', function (e) {
            var r = el.getBoundingClientRect();
            gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * .3, y: (e.clientY - r.top - r.height / 2) * .4, duration: .3 });
        });
        el.addEventListener('mouseleave', function () { gsap.to(el, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' }); });
    });

    // Skill card tilt
    $$('.skill').forEach(function (c) {
        c.addEventListener('mousemove', function (e) {
            var r = c.getBoundingClientRect();
            var px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
            gsap.to(c, { rotateY: px * 10, rotateX: -py * 10, transformPerspective: 700, duration: .4 });
        });
        c.addEventListener('mouseleave', function () { gsap.to(c, { rotateX: 0, rotateY: 0, duration: .6 }); });
    });

    // "Hire me" toast
    $('#hire').addEventListener('click', function () {
        $('#toast').textContent = 'Thanks for visiting! Send me an email below.';
        gsap.timeline()
            .to('#toast', { y: 0, opacity: 1, duration: .4, ease: 'back.out(2)' })
            .to('#toast', { y: 40, opacity: 0, duration: .4, delay: 2.2 });
    });
})();