import '@testing-library/jest-dom';

// jsdom implements neither matchMedia nor scrollIntoView, both of which real
// browsers provide. Shim them so component tests exercise the same paths.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});

Element.prototype.scrollIntoView = () => {};
