import type { OCRResult, OCRTemplate, OCRErrorCode } from "@lf-ocr/sdk-core";

export interface WebOCRInitOptions {
  assetBaseUrl?: string;
  assetResolver?: (input: {
    type: "runtime";
    path: string;
    defaultUrl: string;
  }) => string;
  initTimeout?: number;
  recognizeTimeout?: number;
  onProgress?: (message: string) => void;
}

export interface RuntimeAssetManifest {
  engineHtml: string;
  scripts: string[];
  wasm: string[];
  models: string[];
}

export declare const SDK_WEB_VERSION: string;
export declare const DEFAULT_TEMPLATE: OCRTemplate;
export declare const runtimeAssets: RuntimeAssetManifest;

export declare class WebOCR {
  constructor(options?: WebOCRInitOptions);
  init(options?: WebOCRInitOptions): Promise<void>;
  recognize(input: string | File | Blob, template?: OCRTemplate): Promise<OCRResult>;
  destroy(): void;
  getVersion(): string;
  isInitialized(): boolean;
}

export declare function createWebOCR(options?: WebOCRInitOptions): WebOCR;
export declare function initOCR(options?: WebOCRInitOptions): Promise<void>;
export declare function recognize(
  input: string | File | Blob,
  template?: OCRTemplate,
  options?: { recognizeTimeout?: number }
): Promise<OCRResult>;
export declare function destroyOCR(): void;
export declare function getVersion(): string;
export declare function isInitialized(): boolean;

declare const defaultWebOCR: WebOCR;
export default defaultWebOCR;
