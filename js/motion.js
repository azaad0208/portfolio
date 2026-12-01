(function () {
  if (!document.body || !document.body.classList.contains("home-page")) {
    return;
  }

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  function isMobile() {
    return window.matchMedia("(max-width: 767.98px)").matches;
  }

  function showWithoutMotion() {
    document.documentElement.classList.remove("has-motion");
  }

  document.querySelectorAll(".journey-item[data-url]").forEach(function (item) {
    function openCompany() {
      var url = item.getAttribute("data-url");
      if (url) {
        window.open(url, "_blank", "noopener");
      }
    }
    item.addEventListener("click", openCompany);
    item.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openCompany();
      }
    });
  });

  function setupProgress() {
    var bar = document.querySelector(".page-progress span");
    if (!bar) {
      return;
    }
    function update() {
      var el = document.documentElement;
      var max = el.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = "scaleX(" + pct + ")";
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  setupProgress();

  function refreshWow() {
    return;
  }

  refreshWow();

  if (reduceMotion || typeof gsap === "undefined") {
    showWithoutMotion();
    return;
  }

  if (typeof ScrollTrigger === "undefined") {
    setupNavbar();
    heroEntrance();
    showWithoutMotion();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (ScrollTrigger.config) {
    ScrollTrigger.config({ ignoreMobileResize: true });
  }

  function setupNavbar() {
    var nav = document.querySelector(".navbar");
    if (!nav) {
      return;
    }
    gsap.fromTo(
      nav,
      { autoAlpha: 0, y: -18 },
      { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out", delay: 0.05 }
    );
  }

  function heroEntrance() {
    var heading = document.querySelector(".hero-text h1");
    var support = document.querySelector(".hero-text h2");
    var ctas = document.querySelector(".hero .hero-btn");
    var visual = document.querySelector(".hero-image");
    var tl = gsap.timeline({ defaults: { ease: "power2.out" } });

    if (heading) {
      tl.fromTo(heading, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.15);
    }
    if (support) {
      tl.fromTo(support, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0.32);
    }
    if (ctas) {
      tl.fromTo(ctas, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.55 }, 0.48);
    }
    if (visual) {
      gsap.set(visual, { autoAlpha: 1, y: 0 });
      var photo = visual.querySelector("img");
      if (photo) {
        tl.fromTo(photo, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7 }, 0.58);
      }
    }
  }

  function heroParallax() {
    var hero = document.querySelector(".hero");
    var heading = document.querySelector(".hero-text h1");
    var ctas = document.querySelector(".hero .hero-btn");
    if (!hero || !heading) {
      return;
    }

    if (ctas) {
      gsap.set(ctas, { autoAlpha: 1, y: 0, opacity: 1, visibility: "visible" });
    }

    var photo = document.querySelector(".hero-image img");
    function scrubTrigger() {
      return {
        trigger: hero,
        start: "top top",
        end: "bottom top",
        scrub: 0.35,
        invalidateOnRefresh: true,
      };
    }

    gsap.fromTo(
      heading,
      { y: 0 },
      {
        y: isMobile() ? -56 : -110,
        ease: "none",
        immediateRender: false,
        scrollTrigger: scrubTrigger(),
      }
    );

    if (photo) {
      gsap.fromTo(
        photo,
        { y: 0 },
        {
          y: isMobile() ? 36 : 84,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 0.85,
            invalidateOnRefresh: true,
          },
        }
      );
    }
  }

  function pageParallax() {
    function drift(el, fromY, toY, trigger, scrub) {
      if (!el) {
        return;
      }
      gsap.fromTo(
        el,
        { y: fromY },
        {
          y: toY,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: trigger || el,
            start: "top bottom",
            end: "bottom top",
            scrub: scrub == null ? 1.15 : scrub,
          },
        }
      );
    }

    var headingFrom = isMobile() ? 0 : 0;
    var headingTo = isMobile() ? -16 : -24;

    [
      ["#about", "#about .col-lg-6:first-child .about-content", 0, headingTo, 1.2],
      ["#about", "#about .col-lg-6:last-child .about-content", 0, headingTo, 1.2],
      [".experience", ".experience .section-header", headingFrom, headingTo, 1.15],
      ["#work", "#work .section-header", headingFrom, headingTo, 1.15],
      ["#service", "#service .section-header", headingFrom, headingTo, 1.15],
      ["#contact", "#contact .site-end-intro", 0, headingTo, 1.2],
      ["#contact", "#contact .site-end-aside", 0, headingTo, 1.2],
    ].forEach(function (item) {
      var section = document.querySelector(item[0]);
      if (!section) {
        return;
      }
      gsap.utils.toArray(item[1]).forEach(function (el) {
        drift(el, item[2], item[3], section, item[4]);
      });
    });

    window.bindWorkMediaParallax();

    gsap.utils.toArray("#service .service-item").forEach(function (el) {
      drift(el, 0, isMobile() ? -12 : -20, el, 1.05);
    });

  }

  function isDarkTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function showJourneyStatic() {
    document.querySelectorAll(".journey-body").forEach(function (body) {
      gsap.set(body, {
        autoAlpha: 1,
        x: 0,
        y: 0,
        rotationX: 0,
        rotationY: 0,
      });
    });
  }

  function setupExperience() {
    var list = document.querySelector(".journey-list");
    var items = Array.prototype.slice.call(document.querySelectorAll(".journey-item"));
    var progress = document.querySelector(".journey-progress");
    var track = document.querySelector(".journey-track");
    if (!list || !items.length) {
      return;
    }

    var railStart = 0;
    var railHeight = 0;
    var trigger = null;

    function nodeCenter(item) {
      var node = item.querySelector(".journey-node");
      if (!node) {
        return 0;
      }
      var listRect = list.getBoundingClientRect();
      var nodeRect = node.getBoundingClientRect();
      return nodeRect.top + nodeRect.height / 2 - listRect.top;
    }

    function layoutRail() {
      if (!isDarkTheme()) {
        return;
      }
      railStart = nodeCenter(items[0]);
      var last = nodeCenter(items[items.length - 1]);
      railHeight = Math.max(0, last - railStart);
      [track, progress].forEach(function (el) {
        if (!el) {
          return;
        }
        el.style.top = railStart + "px";
        el.style.bottom = "auto";
        el.style.height = railHeight + "px";
      });
    }

    function flipFrom() {
      return isMobile() ? { rotationX: -78, y: 18 } : { rotationY: 82, x: 18 };
    }

    function flipTo() {
      return isMobile() ? { rotationX: 0, y: 0 } : { rotationY: 0, x: 0 };
    }

    function bodyOf(item) {
      return item.querySelector(".journey-body");
    }

    // Light theme: everything visible, no animation at all.
    function showStatic() {
      items.forEach(function (item) {
        var body = bodyOf(item);
        if (body) {
          gsap.killTweensOf(body);
        }
        item.classList.add("is-active");
      });
      showJourneyStatic();
      if (progress) {
        gsap.set(progress, { scaleY: 0 });
      }
    }

    // Dark theme: put a card straight into its shown or hidden state, with no tween.
    function setCard(item, show) {
      var body = bodyOf(item);
      if (!body) {
        return;
      }
      gsap.killTweensOf(body);
      gsap.set(body, Object.assign({ transformPerspective: 1100, transformOrigin: isMobile() ? "center top" : "left center" },
        show ? flipTo() : flipFrom(), { autoAlpha: show ? 1 : 0 }));
    }

    function flipCard(item, show) {
      var body = bodyOf(item);
      if (!body) {
        return;
      }
      gsap.to(body, Object.assign({}, show ? flipTo() : flipFrom(), {
        autoAlpha: show ? 1 : 0,
        duration: show ? 0.55 : 0.35,
        ease: show ? "power2.out" : "power2.in",
        overwrite: "auto",
      }));
    }

    // snap = jump to the right state without animating (first paint, theme switch, resize).
    function paintRail(amount, snap) {
      if (!isDarkTheme()) {
        return;
      }
      var p = Math.min(1, Math.max(0, amount));
      if (progress) {
        gsap.set(progress, { scaleY: p });
      }
      var tip = railStart + railHeight * p;
      items.forEach(function (item, index) {
        var on = index === 0 || tip + 0.5 >= nodeCenter(item);
        var was = item.classList.contains("is-active");
        item.classList.toggle("is-active", on);
        if (snap) {
          setCard(item, on);
        } else if (on !== was) {
          flipCard(item, on);
        }
      });
    }

    // Called at start and on every theme switch.
    function applyTheme() {
      if (!isDarkTheme()) {
        showStatic();
        return;
      }
      layoutRail();
      paintRail(trigger ? trigger.progress : 0, true);
    }

    if (items.length > 1) {
      trigger = ScrollTrigger.create({
        trigger: items[0],
        start: "top 48%",
        endTrigger: items[items.length - 1],
        end: "top 48%",
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          paintRail(self.progress);
        },
        onLeave: function () {
          paintRail(1);
        },
        onLeaveBack: function () {
          paintRail(0);
        },
        onRefresh: function (self) {
          layoutRail();
          paintRail(self.progress, true);
        },
      });
    }

    window.addEventListener("resize", function () {
      layoutRail();
    });

    window.applyExperienceTheme = function () {
      if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.refresh();
      }
      applyTheme();
    };

    applyTheme();
  }

  window.bindWorkMediaParallax = function () {
    if (window._workMediaTriggers && window._workMediaTriggers.length) {
      window._workMediaTriggers.forEach(function (tween) {
        if (tween && tween.scrollTrigger) {
          tween.scrollTrigger.kill();
        }
        if (tween && tween.kill) {
          tween.kill();
        }
      });
    }
    window._workMediaTriggers = [];
    if (document.documentElement.getAttribute("data-theme") !== "dark") {
      gsap.utils.toArray(".project-card-media-shift").forEach(function (shift) {
        gsap.set(shift, { clearProps: "transform,yPercent" });
      });
      return;
    }
    gsap.utils.toArray(".project-card-media").forEach(function (media) {
      var shift = media.querySelector(".project-card-media-shift");
      if (!shift) {
        return;
      }
      gsap.set(shift, { yPercent: 0 });
      var tween = gsap.fromTo(
        shift,
        { yPercent: 6 },
        {
          yPercent: -6,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: media,
            start: "center bottom",
            end: "center top",
            scrub: 1.15,
          },
        }
      );
      window._workMediaTriggers.push(tween);
    });
  };

  setupNavbar();
  heroEntrance();
  heroParallax();
  setupExperience();
  pageParallax();

  document.documentElement.addEventListener("portfolio-theme-change", function () {
    if (typeof window.bindWorkMediaParallax === "function") {
      window.bindWorkMediaParallax();
    }
    if (typeof window.applyExperienceTheme === "function") {
      window.applyExperienceTheme();
    } else if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  });

  window.addEventListener("load", function () {
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.refresh();
    }
  });

  window.setTimeout(function () {
    var heroCtas = document.querySelector(".hero .hero-btn");
    if (heroCtas) {
      heroCtas.style.opacity = "1";
      heroCtas.style.visibility = "visible";
    }
    document.querySelectorAll(".hero-text h1, .hero-text h2, .hero .hero-btn, .hero-image, .navbar").forEach(function (el) {
      if (window.getComputedStyle(el).opacity === "0") {
        el.style.opacity = "1";
        el.style.visibility = "visible";
      }
    });
  }, 2500);
})();
