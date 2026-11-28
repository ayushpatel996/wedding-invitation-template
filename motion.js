(() => {
  function setupMotion() {
    const { gsap, ScrollTrigger } = window;
    if (!gsap || !ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      const coverTransition = gsap.timeline({
        scrollTrigger: { trigger: ".cover", start: "top top", end: "bottom 35%", scrub: 0.65 },
      });
      coverTransition.to(".portrait-image img", { yPercent: 8, scale: 1.16, ease: "none" }, 0);
      coverTransition.to(".cover-copy", { y: -24, opacity: 0.48, ease: "none" }, 0);

      gsap.from(".invitation-content > *", {
        y: 20, opacity: 0.3, stagger: 0.12, ease: "none",
        scrollTrigger: { trigger: ".invitation-content", start: "top 96%", end: "center 64%", scrub: 0.5 },
      });

      const eventList = document.querySelector("#event-list");
      const markers = Array.from(eventList.querySelectorAll(".event-marker"));
      if (markers.length > 1) {
        gsap.to(eventList, {
          "--line-progress": 1, ease: "none",
          scrollTrigger: { trigger: markers[0], endTrigger: markers.at(-1), start: "center 78%", end: "center 67%", scrub: 0.5 },
        });
      }
      for (const card of eventList.querySelectorAll(".event-card")) {
        gsap.from(card, {
          y: 22, opacity: 0.35, ease: "none",
          scrollTrigger: { trigger: card, start: "top 98%", end: "top 67%", scrub: 0.5 },
        });
      }
      gsap.from(".closing-content > :is(h2, .closing-copy)", {
        y: 22, opacity: 0.45, stagger: 0.15, ease: "none",
        scrollTrigger: { trigger: ".closing-content", start: "top 97%", end: "top 54%", scrub: 0.5 },
      });
    });
    function refreshLayout() {
      ScrollTrigger.refresh();
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
    }

    document.addEventListener("invitation:layout", refreshLayout);
    refreshLayout();
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const gsapBase = "https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/";
    Promise.all([loadScript(gsapBase + "gsap.min.js"), loadScript(gsapBase + "ScrollTrigger.min.js")])
      .then(setupMotion)
      .catch(() => { /* All content and links render independently of animation. */ });
  }
})();
