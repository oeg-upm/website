/** Build Design 01-c — One-page Editorial in the logo colours, with news and events:  node oeg_onepage_editorial_c/build.mjs [--base=/sub/] [--out=dir] */
import path from 'node:path';
import { buildDesign } from './lib/build-design.mjs';
import { render } from './src/templates.mjs';

buildDesign({ dir: path.dirname(new URL(import.meta.url).pathname), name: 'editorial-c', render, fonts: ['source-serif-4', 'inter'], theme: '#ffffff' });
