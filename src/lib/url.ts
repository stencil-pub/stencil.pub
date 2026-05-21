// Prefix an internal absolute path with Astro's BASE_URL.
// Use this for every `<a href="...">` to an internal page so the link works
// whether deployed at https://stencil.pub/ or https://stencil-pub.github.io/stencil.pub/.

const RAW_BASE = import.meta.env.BASE_URL;
const BASE = RAW_BASE.endsWith('/') ? RAW_BASE : RAW_BASE + '/';

export function url(path: string): string {
  return BASE + path.replace(/^\//, '');
}
