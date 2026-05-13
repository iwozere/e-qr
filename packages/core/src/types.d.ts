export {};

declare global {
  const describe: (name: string, fn: () => void) => void;
  const it: (name: string, fn: () => void | Promise<void>) => void;
  const expect: any;
  const jest: any;
}

declare module '__tests__' {
  export {};
} 