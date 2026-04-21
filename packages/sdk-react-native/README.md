# @lf-ocr/sdk-react-native

React Native runtime package for `lf-OCR`.

## What it provides

- `ReactNativeOCR` controller with the same public lifecycle as `sdk-web`
- `OCRWebView` reusable hidden WebView container
- OCR runtime assets bundled inside the package
- bridge protocol aligned with `sdk-web`:
  - `OCR_READY`
  - `OCR_PROGRESS`
  - `OCR_RESULT`
  - `OCR_ERROR`
  - `RECOGNIZE_REQUEST`

## Peer dependencies

- `react`
- `react-native`
- `react-native-webview`

## Metro setup

Because the runtime includes `onnx`, `wasm`, `mjs`, `txt`, and `html` assets, the host app must add them to Metro `assetExts`.

See `apps/demo-native/metro.config.cjs` for the expected setup.

## Minimal usage

```jsx
import React from "react";
import { OCRWebView, createReactNativeOCR } from "@lf-ocr/sdk-react-native";

const ocr = createReactNativeOCR();

export default function Screen() {
  return <OCRWebView controller={ocr} />;
}
```
