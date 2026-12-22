export interface RubricItem {
  input: HTMLInputElement;
  label: HTMLLabelElement;
  row: HTMLElement;
  description: HTMLElement;
  score: HTMLElement;
  groupName: string | null;
  prefixLength: number;
  originalKey: string | null;
  originalBadge: HTMLElement | null;
  originalBadgeText: string | null;
  shortLabel: string;
}
export interface Lifecycle {
  start(): void | boolean;
  stop(): void;
}

export interface BootstrapModal {
  show(): void;
  hide(): void;
  dispose(): void;
}

declare global {
  interface Window {
    bootstrap?: {
      Dropdown?: unknown;
      Modal?: new (element: Element) => BootstrapModal;
    };
  }
  const __VERSION__: string;
}
