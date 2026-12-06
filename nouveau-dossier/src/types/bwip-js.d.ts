// Minimal typing for the Node build of bwip-js. Its package `exports` map does
// not expose a condition TypeScript's "bundler" resolution matches, so the
// bare import fails to resolve; this declares just the one call the invoice
// renderer uses. At runtime Node loads dist/bwip-js-node.js (toBuffer present).
declare module "bwip-js" {
  export interface ToBufferOptions {
    bcid: string;
    text: string;
    scale?: number;
    height?: number;
    width?: number;
    includetext?: boolean;
    backgroundcolor?: string;
    [key: string]: unknown;
  }
  export function toBuffer(options: ToBufferOptions): Promise<Buffer>;
  const bwipjs: { toBuffer: typeof toBuffer };
  export default bwipjs;
}
