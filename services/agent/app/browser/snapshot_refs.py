"""Shared ref indexing for snapshots and click execution."""

# Keep in sync: snapshot listing and Playwright ref resolution use this logic.
EXTRACT_INTERACTABLES_JS = """
(maxRefs) => {
  const skipPhrases = [
    'jump to content',
    'skip to content',
    'skip to main content',
    'skip to page content',
    'skip navigation',
    'skip to search',
    'main menu',
    'donate',
    'create account',
    'log in',
    'sign in',
    'sign up',
    'login/signup',
    'search wikipedia',
    'personal tools',
    'toggle the table of contents',
    'privacy policy',
    'terms of use',
    'terms of service',
    'terms and conditions',
    'cookie policy',
    'manage cookies',
    'accept cookies',
    'accept all',
    'do not sell',
  ];

  const getLabel = (el) => {
    let t = (el.innerText || el.getAttribute('aria-label') ||
      el.getAttribute('title') || el.getAttribute('placeholder') || el.getAttribute('name') || '').trim();
    if (!t && el.tagName.toLowerCase() === 'a') {
      const img = el.querySelector('img');
      if (img) {
        t = (img.getAttribute('alt') || img.getAttribute('title') || '').trim();
      }
    }
    return t;
  };

  const shouldSkip = (label, href) => {
    const t = (label || '').toLowerCase().trim();
    const h = (href || '').toLowerCase().trim();
    if (h.includes('#main') || h.includes('#content') || h.includes('#skip')) return true;
    if (!t) return true;
    return skipPhrases.some((p) => t.includes(p));
  };

  const selector = [
    'a[href]',
    'button',
    'input:not([type=hidden])',
    'textarea',
    'select',
    '[role="button"]',
    '[role="link"]',
  ].join(',');

  const nodes = Array.from(document.querySelectorAll(selector));
  const visible = nodes.filter((el) => {
    const style = window.getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const href = el.href || el.getAttribute('href') || '';
    const text = getLabel(el);
    if (shouldSkip(text, href)) return false;
    return true;
  });

  const isSearchField = (el) => {
    const tag = el.tagName.toLowerCase();
    if (tag !== 'input' && tag !== 'textarea') return false;
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    const id = (el.id || '').toLowerCase();
    const name = (el.getAttribute('name') || '').toLowerCase();
    const placeholder = (el.getAttribute('placeholder') || '').toLowerCase();
    return (
      type === 'search' ||
      type === 'text' ||
      id.includes('search') ||
      name.includes('keyword') ||
      name.includes('search') ||
      placeholder.includes('search')
    );
  };

  const searchFields = visible.filter(isSearchField);
  const otherInputs = visible.filter(
    (el) => !searchFields.includes(el) &&
      (el.tagName.toLowerCase() === 'input' || el.tagName.toLowerCase() === 'textarea'),
  );
  const rest = visible.filter((el) => !searchFields.includes(el) && !otherInputs.includes(el));
  const ordered = [...searchFields, ...otherInputs, ...rest];

  return ordered.slice(0, maxRefs).map((el, index) => {
    const tag = el.tagName.toLowerCase();
    const text = getLabel(el);
    const href = el.href || el.getAttribute('href') || null;
    let role = el.getAttribute('role') || tag;
    if (tag === 'a' && href) role = 'link';
    if (tag === 'button') role = 'button';
    return {
      ref: index + 1,
      tag,
      role,
      name: text.slice(0, 120),
      href: href ? String(href).slice(0, 500) : null,
      input_type: el.getAttribute('type'),
    };
  });
}
"""

RESOLVE_REF_ELEMENT_JS = """
([ref, maxRefs]) => {
  const skipPhrases = [
    'jump to content',
    'skip to content',
    'skip to main content',
    'skip to page content',
    'skip navigation',
    'skip to search',
    'main menu',
    'donate',
    'create account',
    'log in',
    'sign in',
    'sign up',
    'login/signup',
    'search wikipedia',
    'personal tools',
    'toggle the table of contents',
    'privacy policy',
    'terms of use',
    'terms of service',
    'terms and conditions',
    'cookie policy',
    'manage cookies',
    'accept cookies',
    'accept all',
    'do not sell',
  ];

  const getLabel = (el) => {
    let t = (el.innerText || el.getAttribute('aria-label') ||
      el.getAttribute('title') || el.getAttribute('placeholder') || el.getAttribute('name') || '').trim();
    if (!t && el.tagName.toLowerCase() === 'a') {
      const img = el.querySelector('img');
      if (img) {
        t = (img.getAttribute('alt') || img.getAttribute('title') || '').trim();
      }
    }
    return t;
  };

  const shouldSkip = (label, href) => {
    const t = (label || '').toLowerCase().trim();
    const h = (href || '').toLowerCase().trim();
    if (h.includes('#main') || h.includes('#content') || h.includes('#skip')) return true;
    if (!t) return true;
    return skipPhrases.some((p) => t.includes(p));
  };

  const selector = [
    'a[href]',
    'button',
    'input:not([type=hidden])',
    'textarea',
    'select',
    '[role="button"]',
    '[role="link"]',
  ].join(',');

  const nodes = Array.from(document.querySelectorAll(selector));
  const visible = nodes.filter((el) => {
    const style = window.getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') return false;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    const href = el.href || el.getAttribute('href') || '';
    const text = getLabel(el);
    if (shouldSkip(text, href)) return false;
    return true;
  });

  const isSearchField = (el) => {
    const tag = el.tagName.toLowerCase();
    if (tag !== 'input' && tag !== 'textarea') return false;
    const type = (el.getAttribute('type') || 'text').toLowerCase();
    const id = (el.id || '').toLowerCase();
    const name = (el.getAttribute('name') || '').toLowerCase();
    const placeholder = (el.getAttribute('placeholder') || '').toLowerCase();
    return (
      type === 'search' ||
      type === 'text' ||
      id.includes('search') ||
      name.includes('keyword') ||
      name.includes('search') ||
      placeholder.includes('search')
    );
  };

  const searchFields = visible.filter(isSearchField);
  const otherInputs = visible.filter(
    (el) => !searchFields.includes(el) &&
      (el.tagName.toLowerCase() === 'input' || el.tagName.toLowerCase() === 'textarea'),
  );
  const rest = visible.filter((el) => !searchFields.includes(el) && !otherInputs.includes(el));
  const ordered = [...searchFields, ...otherInputs, ...rest];

  return ordered.slice(0, maxRefs)[ref - 1] || null;
}
"""
