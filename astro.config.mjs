import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

// External links inside articles open safely in a new tab.
function rehypeExternalLinks() {
  const walk = (n) => {
    if (n.type === 'element' && n.tagName === 'a' && /^https?:\/\//.test(n.properties?.href ?? '')) {
      n.properties.target = '_blank';
      n.properties.rel = ['noopener', 'noreferrer'];
    }
    n.children?.forEach(walk);
  };
  return (tree) => walk(tree);
}

// Every picture inside an article loads only when it is about to be seen (also images from /public and raw <img> tags).
function rehypeLazyImages() {
  const walk = (n) => {
    if (n.type === 'element' && n.tagName === 'img') {
      n.properties ??= {};
      n.properties.loading ??= 'lazy';
      n.properties.decoding ??= 'async';
    }
    n.children?.forEach(walk);
  };
  return (tree) => walk(tree);
}

// Wrap every markdown table in a scrollable container (keeps wide tables from breaking layout).
function rehypeWrapTables() {
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      if (child.type === 'element' && child.tagName === 'table') {
        return {
          type: 'element',
          tagName: 'div',
          properties: { className: ['table-wrap'], tabindex: 0, role: 'region', 'aria-label': 'Table' },
          children: [child],
        };
      }
      walk(child);
      return child;
    });
  };
  return (tree) => walk(tree);
}

// GitHub-style callouts:  > [!NOTE] Optional title   (NOTE, TIP, IMPORTANT, WARNING, CAUTION, DANGER, INFO)
function remarkCallouts() {
  const RE = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION|DANGER|INFO)\][ \t]*([^\n]*)\n?/i;
  const walk = (node) => {
    node.children?.forEach(walk);
    if (node.type !== 'blockquote') return;
    const p = node.children?.[0];
    const t = p?.type === 'paragraph' ? p.children?.[0] : null;
    const m = t?.type === 'text' ? t.value.match(RE) : null;
    if (!m) return;
    const kind = m[1].toLowerCase();
    t.value = t.value.slice(m[0].length);
    if (!t.value) p.children.shift();
    if (p.children.length === 0) node.children.shift();
    const title = (m[2] || '').trim() || kind[0].toUpperCase() + kind.slice(1);
    node.data = { hName: 'div', hProperties: { className: ['callout', `callout-${kind}`], role: 'note' } };
    node.children.unshift({ type: 'paragraph', data: { hName: 'p', hProperties: { className: ['callout-title'] } }, children: [{ type: 'text', value: title }] });
  };
  return (tree) => walk(tree);
}

// SITE_URL (your real domain) is read from the environment. Cloudflare Pages also provides CF_PAGES_URL automatically.
export default defineConfig({
  site: process.env.SITE_URL || process.env.CF_PAGES_URL || 'https://example.pages.dev', // set SITE_URL in Cloudflare Pages → Settings → Variables
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [mdx()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
      wrap: false,
      // ```js title="app.js"  → the file name is shown in the code block header
      transformers: [{ name: 'meta-title', pre(node) { const m = (this.options.meta?.__raw ?? '').match(/title=["']([^"']+)["']/); if (m) node.properties['data-title'] = m[1]; } }],
    },
    remarkPlugins: [remarkCallouts],
    rehypePlugins: [rehypeWrapTables, rehypeExternalLinks, rehypeLazyImages],
  },
  image: { service: { entrypoint: 'astro/assets/services/sharp' } },
});
