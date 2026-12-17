import * as stylex from '@stylexjs/stylex';
import { base } from './base.stylex.js';
import { hud } from './hud.stylex.js';
import { panels } from './panels.stylex.js';
import { intro } from './intro.stylex.js';

const registry = { ...base, ...hud, ...panels, ...intro };

/** Apply StyleX classes to the static HTML shell via data-sx keys. */
export function applyStaticStyles(root = document) {
  root.querySelectorAll('[data-sx]').forEach((el) => {
    const keys = el.dataset.sx.split(/\s+/);
    const styles = keys.map((key) => {
      const style = registry[key];
      if (!style) throw new Error(`Unknown StyleX key: ${key}`);
      return style;
    });
    el.setAttribute('class', stylex.props(...styles).className ?? '');
  });
}
