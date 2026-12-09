// @vitest-environment happy-dom
import { beforeEach, it, expect } from 'vitest';
import { captureAttribution, getAttribution } from '../src/lib/attribution';

beforeEach(() => sessionStorage.clear());

it.each([
  ['fbclid=123', 'meta'],
  ['ttclid=456', 'tiktok'],
  ['fbclid=123&utm_source=newsletter', 'newsletter'],
])('retains the source of %s through navigation to the form', (query, expected) => {
  history.replaceState(null, '', '/');
  captureAttribution();
  history.replaceState(null, '', '/photovoltaik?' + query);
  captureAttribution();
  history.replaceState(null, '', '/anfrage-photovoltaik');
  captureAttribution();
  expect(getAttribution().utm_source).toBe(expected);
});
