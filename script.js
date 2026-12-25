(function () {
  "use strict";

  var root = document.querySelector(".kryvon");
  if (!root) return;

  var reduce =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  /* the "motion" class is added only when the reveal observer is ready
     (see below), so content stays visible when JS is off or fails */

  /* mobile menu */
  var toggle = root.querySelector("#kryvon-toggle");
  var nav = root.querySelector("#kryvon-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        toggle.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* active nav link */
  var links = [].slice.call(root.querySelectorAll(".nav a"));
  var sections = links.map(function (a) {
    return root.querySelector(a.getAttribute("href"));
  });
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.remove("is-active");
          });
          var i = sections.indexOf(en.target);
          if (i > -1) links[i].classList.add("is-active");
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) {
      if (s) spy.observe(s);
    });
  }

  /* reveal on scroll, with stagger inside [data-stagger] */
  root.querySelectorAll("[data-stagger]").forEach(function (group) {
    [].slice.call(group.children).forEach(function (child, i) {
      if (!child.hasAttribute("data-reveal")) child.setAttribute("data-reveal", "");
      if (!child.style.getPropertyValue("--d")) {
        child.style.setProperty("--d", i * 90 + "ms");
      }
    });
  });

  var reveals = [].slice.call(root.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && !reduce) {
    var ro = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            ro.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    reveals.forEach(function (el) {
      ro.observe(el);
    });
    root.classList.add("motion");
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* lightbox */
  var lb = root.querySelector("#kryvon-lb");
  var lbImg = root.querySelector("#kryvon-lb-img");
  var lbClose = root.querySelector("#kryvon-lb-close");

  var lastFocus = null;

  function closeLb() {
    if (!lb) return;
    lb.classList.remove("is-open");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }

  function openLb(img, opener) {
    if (!lb || !img) return;
    lastFocus = opener || document.activeElement;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lb.classList.add("is-open");
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  root.querySelectorAll(".grid figure").forEach(function (fig) {
    fig.addEventListener("click", function () {
      openLb(fig.querySelector("img"), fig);
    });
    fig.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        openLb(fig.querySelector("img"), fig);
      }
    });
  });

  /* keep Tab inside the open lightbox */
  if (lb) {
    lb.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = lb.querySelectorAll("button, [href], [tabindex]:not([tabindex='-1'])");
      if (!f.length) return;
      var first = f[0];
      var last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  if (lbClose) lbClose.addEventListener("click", closeLb);
  if (lb) {
    lb.addEventListener("click", function (e) {
      if (e.target === lb) closeLb();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLb();
  });

  /* scroll driven motion */
  var progressBar = root.querySelector("#kryvon-progress i");
  var header = root.querySelector(".site-header");
  var hero = root.querySelector(".hero");
  var heroMedia = root.querySelector(".hero__media img");
  var heroInner = root.querySelector(".hero__inner");
  var stage = root.querySelector(".stage");
  var stageCar = root.querySelector(".stage__car");
  var stageCopy = root.querySelector(".stage__copy");
  var stageGrid = root.querySelector(".stage__grid");
  var ticking = false;

  function frame() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + clamp(max > 0 ? y / max : 0, 0, 1) + ")";
    }
    if (header) header.classList.toggle("is-scrolled", y > 30);

    if (reduce) return;

    if (heroMedia && y < vh * 1.4) {
      heroMedia.style.transform =
        "translate3d(0," + y * 0.2 + "px,0) scale(" + (1.06 + y * 0.00014) + ")";
    }
    if (heroInner && y < vh) {
      heroInner.style.transform = "translate3d(0," + y * -0.14 + "px,0) scale(" + (1 - y / vh * 0.04) + ")";
      heroInner.style.opacity = String(clamp(1 - y / (vh * 0.8), 0, 1));
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(frame);
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();

  /* 3D stage: short travel, small angles, eased so the motion stays calm */
  if (stage && stageCar && !reduce) {
    var st = { y: -8, x: 6, s: 0.94, z: 24, g: 0, gs: 1, co: 1, last: 0 };
    var stRaf = 0;
    var ease = function (a, b, t) { return a + (b - a) * t; };

    var stFrame = function () {
      stRaf = 0;
      var now = performance.now();
      var dt = st.last ? Math.min(now - st.last, 48) : 16.7;
      st.last = now;
      var vh = window.innerHeight;
      var r = stage.getBoundingClientRect();
      var span = r.height - vh;
      var p = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
      /* frame-rate independent easing: same feel at 30, 60 or 120 fps */
      var k = 1 - Math.pow(0.88, dt / 16.7);

      st.y = ease(st.y, -8 + p * 16, k);       /* -8° … +8° */
      st.x = ease(st.x, 6 - p * 9, k);         /* 6° … -3° */
      st.s = ease(st.s, 0.94 + p * 0.09, k);
      st.z = ease(st.z, 24 - p * 44, k);
      st.g = ease(st.g, p * 28, k);
      st.gs = ease(st.gs, 1 + p * 0.12, k);
      st.co = ease(st.co, clamp(1 - Math.max(0, p - 0.55) * 2.2, 0, 1),
        1 - Math.pow(0.84, dt / 16.7));

      stageCar.style.transform =
        "rotateX(" + st.x.toFixed(2) + "deg) rotateY(" + st.y.toFixed(2) +
        "deg) translateZ(" + st.z.toFixed(1) + "px) scale(" + st.s.toFixed(3) + ")";

      if (stageCopy) {
        stageCopy.style.transform = "translate3d(0," + (-p * 16).toFixed(1) + "px,0)";
        stageCopy.style.opacity = st.co.toFixed(3);
      }
      if (stageGrid) {
        stageGrid.style.transform =
          "perspective(700px) rotateX(74deg) translateZ(-140px) translateY(" +
          st.g.toFixed(1) + "px) scale(" + st.gs.toFixed(3) + ")";
      }

      if (r.top < vh && r.bottom > 0) stRaf = window.requestAnimationFrame(stFrame);
    };

    var stKick = function () {
      if (!stRaf) stRaf = window.requestAnimationFrame(stFrame);
    };
    window.addEventListener("scroll", stKick, { passive: true });
    window.addEventListener("resize", stKick);
    stKick();
  }
})();
