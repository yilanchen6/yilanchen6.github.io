(() => {
  const navigation = document.querySelector('.nav-sections');
  const header = document.querySelector('.site-header');
  if (!navigation || !header) return;

  const sections = Array.from(navigation.querySelectorAll('a[href^="#"]'))
    .map(link => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter(section => section.target);
  if (!sections.length) return;

  let currentLink;
  let viewportWidth;
  let scheduled = false;

  // Scroll the link rail, never the page, until the link is clear of both rail edges:
  // 40px leaves room for its focus ring and lets the next label show.
  function reveal(link) {
    const rail = navigation.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    if (box.left < rail.left + 40) navigation.scrollLeft += box.left - rail.left - 40;
    else if (box.right > rail.right - 40) navigation.scrollLeft += box.right - rail.right + 40;
  }

  function update() {
    scheduled = false;
    const resized = window.innerWidth !== viewportWidth;
    viewportWidth = window.innerWidth;
    const horizontal = window.matchMedia('(max-width: 1199px)').matches;
    const offset = horizontal ? header.getBoundingClientRect().height + 16 : 40;
    document.documentElement.style.setProperty('--section-offset', `${offset}px`);

    let current = sections[0];
    for (const section of sections) {
      if (section.target.getBoundingClientRect().top <= offset + 8) current = section;
    }
    // Short final sections cannot reach the top before the page ends. There, keep the
    // section named in the URL (a nav link or a deep link) unless the reader is past it.
    const pageHeight = document.documentElement.scrollHeight;
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= pageHeight - 2) {
      const requested = sections.find(section => section.link.hash === window.location.hash);
      current = sections.indexOf(requested) >= sections.indexOf(current) ? requested : sections[sections.length - 1];
    }
    if (current.link === currentLink && !resized) return;

    for (const section of sections) section.link.removeAttribute('aria-current');
    current.link.setAttribute('aria-current', 'location');
    currentLink = current.link;
    if (horizontal) reveal(currentLink);
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(update);
  }

  // Keyboard focus only: scrolling the rail under a mouse press would move the link away from the pointer.
  navigation.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) reveal(event.target);
  });
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('hashchange', scheduleUpdate);
  window.addEventListener('load', scheduleUpdate);
  update();
})();
