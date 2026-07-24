declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }

  interface ImportMeta {
    readonly env: Record<string, string | undefined>;
  }
}
export {};
