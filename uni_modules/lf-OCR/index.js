/**
 * lf-OCR 插件入口
 * 基于 PaddleOCR 的纯离线 OCR 识别插件
 *
 * @author lf-OCR
 * @version 1.0.0
 */

// 导入 SDK
import lfOCR, { LfOCR } from "./js_sdk/ocr-sdk.js";

// 导出模板解析器
export {
  parseIdCardFront,
  parseIdCardBack,
  parseIdCard,
  detectIdCardSide,
  mergeIdCardInfo,
  extractFromIdNumber,
} from "./js_sdk/templates/idCard.js";
export { parseBankCard } from "./js_sdk/templates/bankCard.js";
export { parseDriverLicense } from "./js_sdk/templates/driverLicense.js";
export { parseGeneral } from "./js_sdk/templates/common.js";

// 导出工具函数
export * from "./js_sdk/utils/validators.js";
export * from "./js_sdk/utils/formatters.js";

/**
 * 插件信息
 */
export const version = "1.0.0";
export const name = "lf-OCR";
export const engine = "PaddleOCR";

// 导出 SDK
export { lfOCR, LfOCR };

// 默认导出 SDK 单例
export default lfOCR;
