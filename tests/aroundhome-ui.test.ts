import { it, expect } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import AroundhomeConsent from '../src/components/react/AroundhomeConsent';
import { CONSENT_TEXT } from '../src/lib/aroundhome/shared';

function render(checked: boolean) {
  return renderToStaticMarkup(createElement(AroundhomeConsent, { checked, onChange: () => {} }));
}

it('renders the optional Aroundhome consent unchecked, unrequired and with privacy link', () => {
  const html = render(false);
  expect(html).toContain(CONSENT_TEXT);
  expect(html).toContain('type="checkbox"');
  expect(html).not.toContain('checked=""');
  expect(html).not.toContain('required');
  expect(html).toContain('/datenschutz#aroundhome');
});

it('labels the checkbox with the consent text itself', () => {
  // Kein aria-label: Der sichtbare Einwilligungstext ist der zugängliche Name.
  expect(render(true)).not.toContain('aria-label');
  expect(render(true)).toContain('checked=""');
});
