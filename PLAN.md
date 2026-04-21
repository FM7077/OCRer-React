# `plan.md` 规划草案：`uni-app lf-OCR` 迁移为 React 双端版本

## 摘要
本规划面向一个当前基于 `uni-app + WebView/HTML OCR 引擎 + JS 证件解析模板` 的离线 OCR 项目，目标是迁移为 React 双端方案，覆盖 `React Web` 与 `React Native`，并尽量完整保留现有能力：离线 OCR、通用文字识别、身份证/银行卡/驾驶证结构化解析、图片选择、识别结果展示、复制结果。

默认采用“两层拆分”实施：
1. 抽离与宿主无关的核心能力为共享 `core`。
2. 分别实现 `web` 与 `native` 两个宿主层，保证同一套模板解析和结果结构。

规划按阶段推进，先保证共享能力和 Web 可落地，再接入 React Native 宿主层，以降低风险并尽早验证 OCR 资产可复用性。

## 关键实现方案
### 1. 总体架构
- 建立单仓或工作区结构：`packages/core`、`apps/web`、`apps/native`。
- `core` 负责纯 JS 逻辑：模板解析、校验器、格式化工具、统一 OCR 结果类型、识别服务接口定义。
- `web` 负责 React Web UI、图片上传、Web 侧 OCR 引擎接入、结果展示。
- `native` 负责 React Native UI、图片选择、WebView/桥接层、复制能力、结果展示。
- 不再沿用 `uni.*`、`plus.webview` 等平台 API；所有平台能力改为宿主层适配。

### 2. 共享核心能力抽离
- 从现有 `uni_modules/lf-OCR/js_sdk/templates/*.js`、`utils/*.js` 中抽离纯函数逻辑到 `core`。
- 保持现有模板能力与字段语义不变，包括：
  - `general`
  - `idCard`
  - `bankCard`
  - `driverLicense`
- 统一公开接口：
  - `initOCR(options)`
  - `recognize(imageSource, template)`
  - `destroyOCR()`
  - `parseIdCard / parseBankCard / parseDriverLicense / parseGeneral`
- 明确统一返回结构，确保双端字段一致，至少保留：
  - `text`
  - `rawText`
  - `lines`
  - `duration`
  - `valid`
  - 模板专属结构化字段
- 对现有“是否身份证/银行卡/驾驶证”“是否过期”“正反面/主页副页”等判定保留原逻辑。

### 3. React Web 宿主方案
- 使用 React + Vite 作为 Web 端实现基线。
- 复用现有 `hybrid/html` 内的 ONNX、字典、OCR HTML/JS 资源，优先改造为可由 Web React 页面直接调用的引擎模块。
- 若现有 `ocr.html` 不适合作为模块直接复用，则保留隐藏 `iframe` 方案，但消息协议改为标准 `postMessage`，不再依赖 `uni` 或特定容器行为。
- Web 端页面能力需覆盖：
  - 模板切换
  - 本地图片选择
  - OCR 初始化进度展示
  - 识别执行与加载态
  - 结构化结果展示
  - 复制结果
- Web 端需优先完成，用于验证 OCR 模型、字典、前处理和模板解析是否可在 React 体系下稳定运行。

### 4. React Native 宿主方案
- 使用 React Native + `react-native-webview` 承载 OCR HTML 引擎。
- 使用宿主库替换平台能力：
  - 图片选择：相机/相册选择库
  - 剪贴板：RN 剪贴板库
  - Toast/Loading：应用内组件或宿主库
- Native 端 OCR 不直接重写为原生推理，默认继续复用 HTML/JS OCR 引擎，通过 WebView 与 RN 通信。
- 设计统一桥接协议：
  - `OCR_READY`
  - `OCR_PROGRESS`
  - `OCR_RESULT`
  - `OCR_ERROR`
  - `RECOGNIZE_REQUEST`
- Native 端需解决本地图片路径在 WebView 中的可访问性；默认采用“转 base64 或临时可访问 URI”的方式，避免依赖 `file://` 在不同平台的不一致行为。
- iOS 与 Android 都按同一桥接协议实施，但路径处理、资源打包方式允许各自单独适配。

### 5. UI 与交互迁移
- 保持当前单页产品流程与信息架构，避免迁移阶段引入交互重设计。
- 结果展示优先保持字段和文案语义一致，不做产品层重命名。
- 将当前页面中的模板选择、上传区、识别按钮、结果卡片拆成可复用组件，便于 Web/RN 保持一致体验。
- 共享状态机至少包含：
  - `idle`
  - `initializing`
  - `ready`
  - `recognizing`
  - `success`
  - `error`

## 实施阶段与周用量估算
### 阶段 1：代码梳理与共享核心抽离
- 目标：完成模板解析、校验器、格式化工具、统一结果类型与 OCR 服务接口定义。
- 输出：`core` 可被 Web 和 Native 同时引用。
- 预计：`0.5 - 1 周`

### 阶段 2：React Web 落地
- 目标：实现 Web 页面、图片输入、OCR 引擎接入、结构化结果展示与复制。
- 输出：一个可独立运行的 React Web 版本，能力接近当前项目。
- 预计：`0.5 - 1 周`

### 阶段 3：React Native 宿主接入
- 目标：完成 RN 页面、WebView OCR 桥接、图片路径处理、复制与基础交互。
- 输出：Android/iOS 可跑通主流程。
- 预计：`1 - 2 周`

### 阶段 4：对齐、回归与稳定性处理
- 目标：统一双端结果、补边界处理、验证证件模板、优化错误提示和初始化流程。
- 输出：双端行为基本一致，可进入正式迁移实施。
- 预计：`0.5 - 1 周`

### 总体估算
- 双端完整保留当前能力的现实区间：`2.5 - 5 周用量`
- 更稳妥的对外承诺建议：`约 4 周`
- 风险最高的部分：
  - RN WebView 中本地图片访问与资源加载
  - ONNX/WASM/HTML OCR 资源在双端打包后的路径兼容
  - 双端识别结果一致性
  - 当前 `plus.webview` 方案迁移后的通信稳定性

## 测试方案
- 核心单元测试：
  - 身份证正面解析
  - 身份证反面解析
  - 银行卡解析与有效期校验
  - 驾驶证主页/副页识别与字段提取
  - 通用文本中的电话、邮箱、日期提取
- 集成测试：
  - OCR 初始化成功/失败
  - 图片选择后识别成功
  - 识别超时或模型加载失败时错误提示正确
  - 复制结果在 Web/RN 均可用
- 回归样本：
  - 每种模板至少准备 3 组样本：正常、模糊、错误类型图片
  - 验证 `valid`、`isExpired`、`side/page` 等关键字段不回退
- 验收标准：
  - Web 与 Native 都能完成完整识别流程
  - 同一张样本图在双端返回字段结构一致
  - 现有模板能力无删减
  - 不依赖联网即可完成 OCR

## 重要接口与默认决策
- 默认技术路线：
  - Web：React + Vite
  - Native：React Native + WebView
- 默认不做的事：
  - 不在本次迁移中重写 OCR 算法
  - 不把 HTML OCR 引擎改写成原生移动端推理
  - 不新增新证件类型
- 默认保留的公开能力：
  - OCR 初始化
  - OCR 识别
  - OCR 销毁
  - 四类模板解析器与现有校验/格式化工具
- 默认兼容目标：
  - Web 可用
  - RN Android/iOS 可用
  - 小程序不纳入本次迁移范围

## 假设
- “React 版本”按双端方案理解，即同时规划 React Web 与 React Native。
- 现有 OCR 模型与 HTML/JS 引擎允许在 Web 和 RN WebView 中复用，不单独采购或替换 OCR 引擎。
- 当前产品只需要延续现有单页流程，不需要新增后端服务、登录、云端 OCR 或数据存储。
- 计划文档以“可直接实施”为目标，优先保证技术路径和阶段拆分决策完整。
