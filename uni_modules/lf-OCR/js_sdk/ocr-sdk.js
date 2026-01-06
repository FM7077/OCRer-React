/**
 * lf-OCR SDK
 * 基于 PaddleOCR 的纯离线 OCR 识别 SDK
 *
 * @author lf-OCR
 * @version 1.0.0
 */

// 导入模板解析器
import { parseIdCard } from "./templates/idCard.js";
import { parseBankCard } from "./templates/bankCard.js";
import {
  parseDriverLicense,
  parseDriverLicenseAuto,
} from "./templates/driverLicense.js";
import { parseGeneral } from "./templates/common.js";

// 全局回调存储（用于在不同上下文间共享）
let _globalOcrInstance = null;

class LfOCR {
  constructor() {
    this._webview = null;
    this._isReady = false;
    this._isInitializing = false;
    this._pendingCallbacks = new Map();
    this._callbackId = 0;
    this._initPromise = null;
    this._onProgress = null;

    // 设置全局实例引用
    _globalOcrInstance = this;
  }

  /**
   * 初始化 OCR 引擎
   * @param {Object} options - 初始化选项
   * @param {Function} options.onProgress - 进度回调
   * @returns {Promise<void>}
   */
  async init(options = {}) {
    // 如果已经就绪，直接返回
    if (this._isReady) {
      return Promise.resolve();
    }

    // 如果正在初始化，返回同一个 Promise
    if (this._initPromise) {
      return this._initPromise;
    }

    this._onProgress = options.onProgress || null;

    this._initPromise = new Promise((resolve, reject) => {
      // #ifdef APP-PLUS
      try {
        this._createWebview(resolve, reject);
      } catch (e) {
        this._initPromise = null;
        reject(new Error(`初始化失败: ${e.message}`));
      }
      // #endif

      // #ifdef H5
      // H5 环境暂不支持
      reject(new Error("H5 环境暂不支持，请在 App 中使用"));
      // #endif

      // #ifdef MP
      reject(new Error("小程序环境暂不支持离线 OCR"));
      // #endif
    });

    return this._initPromise;
  }

  /**
   * 创建隐藏的 WebView
   * @private
   */
  _createWebview(resolve, reject) {
    // #ifdef APP-PLUS
    const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0;
    const ocrUrl = `/uni_modules/lf-OCR/hybrid/html/ocr.html?statusBarHeight=${statusBarHeight}&mode=sdk`;

    // 创建隐藏的 WebView
    this._webview = plus.webview.create(ocrUrl, "lfOcrEngine", {
      top: "200%", // 移出屏幕
      height: "1px",
      opacity: 0,
      background: "transparent",
    });

    // 保存 this 引用
    const self = this;

    // 使用 overrideUrlLoading 监听 URL 变化来接收消息
    this._webview.overrideUrlLoading({ mode: "reject" }, (e) => {
      const url = e.url;
      if (url && url.startsWith("lfocr://callback/")) {
        try {
          const dataStr = decodeURIComponent(
            url.replace("lfocr://callback/", "")
          );
          const data = JSON.parse(dataStr);
          self._handleCallback(data);
        } catch (err) {
          console.error("[lf-OCR SDK] 解析回调数据失败:", err);
        }
      }
    });

    // 监听 WebView 加载完成
    this._webview.addEventListener("loaded", () => {
      // 设置回调函数 - 使用 location.href 触发 overrideUrlLoading
      const js = `
        window.__parentCallback__ = function(data) {
          try {
            var json = encodeURIComponent(JSON.stringify(data));
            location.href = 'lfocr://callback/' + json;
          } catch(e) {
            console.error('[lf-OCR] Callback error:', e);
          }
        };
      `;
      self._webview.evalJS(js);
    });

    // 获取当前页面的 WebView 并添加子 WebView
    const currentWebview = plus.webview.currentWebview();
    currentWebview.append(this._webview);

    // 设置初始化超时
    const timeout = setTimeout(() => {
      if (!this._isReady) {
        this._initPromise = null;
        reject(new Error("初始化超时，请检查网络或重试"));
      }
    }, 30000);

    // 保存 resolve/reject 用于回调
    this._pendingCallbacks.set("__init__", {
      resolve: () => {
        clearTimeout(timeout);
        this._isReady = true;
        this._isInitializing = false;
        this._initPromise = null;
        resolve();
      },
      reject: (error) => {
        clearTimeout(timeout);
        this._initPromise = null;
        reject(error);
      },
    });
    // #endif
  }

  /**
   * 处理来自 WebView 的回调
   * @private
   */
  _handleCallback(data) {
    switch (data.type) {
      case "OCR_READY":
        const initCallback = this._pendingCallbacks.get("__init__");
        if (initCallback) {
          initCallback.resolve();
          this._pendingCallbacks.delete("__init__");
        }
        break;

      case "OCR_PROGRESS":
        if (this._onProgress) {
          this._onProgress(data.message);
        }
        break;

      case "OCR_RESULT":
        const resultCallback = this._pendingCallbacks.get(data.callbackId);
        if (resultCallback) {
          const { resolve, template } = resultCallback;
          // 优化：优先使用 lines 重建 text，减小传输体积
          const lines = data.lines || [];
          const rawText = data.text || lines.join("\n") || "";

          let parsedResult = null;
          try {
            // 根据模板解析结果
            if (template === "idCard") {
              parsedResult = parseIdCard(rawText, lines);
            } else if (template === "bankCard") {
              parsedResult = parseBankCard(rawText, lines);
            } else if (template === "driverLicense") {
              parsedResult = parseDriverLicenseAuto(rawText, lines);
            } else {
              parsedResult = parseGeneral(rawText);
            }
          } catch (e) {
            console.error("[lf-OCR SDK] Template parsing error:", e);
            parsedResult = { text: rawText, valid: false };
          }

          // 合并基础信息，确保 text 字段存在
          parsedResult = {
            ...parsedResult,
            text: parsedResult.text || rawText, // 如果解析结果没有 text，使用原始文本
            rawText: rawText,
            duration: data.duration || 0,
            lines: lines,
          };

          // 如果是身份证，尝试生成更友好的文本展示
          if (template === "idCard" && parsedResult.valid) {
            if (parsedResult.side === "front") {
              parsedResult.text = `[身份证人像面]\n姓名：${parsedResult.name}\n性别：${parsedResult.gender}\n民族：${parsedResult.ethnicity}\n出生：${parsedResult.birthDate}\n住址：${parsedResult.address}\n号码：${parsedResult.idNumber}`;
            } else if (parsedResult.side === "back") {
              parsedResult.text = `[身份证国徽面]\n签发机关：${
                parsedResult.authority
              }\n有效期限：${
                parsedResult.validPeriod
                  ? parsedResult.validPeriod.start +
                    "-" +
                    parsedResult.validPeriod.end
                  : ""
              }`;
            }
          }

          resolve(parsedResult);
          this._pendingCallbacks.delete(data.callbackId);
        }
        break;

      case "OCR_ERROR":
        // 查找对应的回调
        if (data.callbackId) {
          const errorCallback = this._pendingCallbacks.get(data.callbackId);
          if (errorCallback) {
            errorCallback.reject(new Error(data.message || "识别失败"));
            this._pendingCallbacks.delete(data.callbackId);
          }
        } else {
          // 初始化错误
          const initCallback = this._pendingCallbacks.get("__init__");
          if (initCallback) {
            initCallback.reject(new Error(data.message || "初始化失败"));
            this._pendingCallbacks.delete("__init__");
          }
        }
        break;
    }
  }

  /**
   * 识别图片
   * @param {string} imagePath - 图片路径（支持本地路径、file://、base64）
   * @param {string} template - 模板类型：general, idCard, bankCard, driverLicense
   * @returns {Promise<Object>} 识别结果
   */
  async recognize(imagePath, template = "general") {
    if (!this._isReady) {
      throw new Error("OCR 引擎未初始化，请先调用 init()");
    }

    if (!imagePath) {
      throw new Error("图片路径不能为空");
    }

    // #ifdef APP-PLUS
    return new Promise((resolve, reject) => {
      const callbackId = `cb_${++this._callbackId}`;

      // 保存回调和模板类型
      this._pendingCallbacks.set(callbackId, { resolve, reject, template });

      // 设置超时
      const timeout = setTimeout(() => {
        if (this._pendingCallbacks.has(callbackId)) {
          this._pendingCallbacks.delete(callbackId);
          reject(new Error("识别超时"));
        }
      }, 60000);

      // 处理图片路径
      let fullPath = imagePath;
      if (!fullPath.startsWith("file://") && !fullPath.startsWith("data:")) {
        if (fullPath.startsWith("_doc/") || fullPath.startsWith("_www/")) {
          fullPath = plus.io.convertLocalFileSystemURL(fullPath);
        }
        if (!fullPath.startsWith("file://")) {
          fullPath = "file://" + fullPath;
        }
      }

      // 调用 WebView 中的识别函数
      const js = `window.__recognize__('${callbackId}', '${fullPath}', '${template}')`;
      this._webview.evalJS(js);
    });
    // #endif

    // #ifndef APP-PLUS
    throw new Error("当前环境不支持 OCR");
    // #endif
  }

  /**
   * 检查引擎是否就绪
   * @returns {boolean}
   */
  isReady() {
    return this._isReady;
  }

  /**
   * 销毁引擎
   */
  destroy() {
    // #ifdef APP-PLUS
    if (this._webview) {
      this._webview.close();
      this._webview = null;
    }
    // #endif

    this._isReady = false;
    this._isInitializing = false;
    this._pendingCallbacks.clear();
    this._initPromise = null;
    this._onProgress = null;
  }
}

// 创建单例
const lfOCR = new LfOCR();

export default lfOCR;
export { LfOCR };
