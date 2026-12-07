import { useEffect } from 'react';

// Fades elements marked with `data-reveal` into view once they enter the viewport.
// Content stays visible when the browser lacks IntersectionObserver or the visitor
// prefers reduced motion: the hiding class is only added when animation will run.
export default function useReveal(routeKey) {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || typeof IntersectionObserver === 'undefined') {
      root.classList.remove('js-reveal');
      return undefined;
    }
    root.classList.add('js-reveal');

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    const watch = scope => {
      const nodes = scope.querySelectorAll ? scope.querySelectorAll('[data-reveal]:not(.is-revealed)') : [];
      nodes.forEach(node => io.observe(node));
      if (scope.matches?.('[data-reveal]:not(.is-revealed)')) io.observe(scope);
    };
    watch(document);

    // Catalog filters and route changes add new cards: observe them as they mount.
    const mo = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => node.nodeType === 1 && watch(node)));
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => { io.disconnect(); mo.disconnect(); };
  }, [routeKey]);
}
