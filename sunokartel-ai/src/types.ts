declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
  interface ImportMeta {
    readonly env: {
      readonly [key: string]: string | undefined;
    };
  }
}
export {};
