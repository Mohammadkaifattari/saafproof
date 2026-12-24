export {};

declare global {
  interface Window {
    ScrollCraft?: { mount(root: Element): { destroy(): void } };
  }
}
