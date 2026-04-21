# TODO

## 0. 项目决策冻结
- [ ] 确认 npm scope、包名与发布顺序
- [ ] 确认 workspace 目录结构：`packages/sdk-core`、`packages/sdk-web`、`packages/sdk-react-native`、`apps/demo-web`、`apps/demo-native`
- [ ] 确认资源分发路线：`sdk-web`/`sdk-react-native` 各自带资源，或新增独立 `ocr-assets` 包
- [ ] 确认首期发布范围：只发 `sdk-core` + `sdk-web`，还是同步准备 `sdk-react-native`
- [ ] 冻结对外最小 API：`initOCR`、`recognize`、`destroyOCR`、`getVersion`、`isInitialized`
- [ ] 冻结模板类型与结果字段命名，避免后续 breaking change

## 1. 仓库工程化改造
- [ ] 将当前单包仓库改为 workspace/monorepo
- [ ] 新建 `packages/sdk-core`
- [ ] 新建 `packages/sdk-web`
- [ ] 新建 `packages/sdk-react-native`
- [ ] 新建 `apps/demo-web`
- [ ] 新建 `apps/demo-native`
- [ ] 整理根目录脚本：`build`、`clean`、`lint`、`test`、`typecheck`、`release:check`
- [ ] 统一 TypeScript、Lint、测试、构建配置
- [ ] 清理当前 `uni-app` 工程与新 workspace 的边界，避免旧目录影响新包构建

## 2. sdk-core 抽离
- [ ] 梳理 `uni_modules/lf-OCR/js_sdk/templates/*.js` 中可直接迁移的纯逻辑
- [ ] 梳理 `uni_modules/lf-OCR/js_sdk/utils/*.js` 中可直接迁移的纯逻辑
- [ ] 抽离 `general` 模板解析逻辑
- [ ] 抽离 `idCard` 模板解析逻辑
- [ ] 抽离 `bankCard` 模板解析逻辑
- [ ] 抽离 `driverLicense` 模板解析逻辑
- [ ] 抽离校验器与格式化工具
- [ ] 移除 `sdk-core` 中对 `uni`、DOM、WebView、RN 模块的依赖
- [ ] 定义统一结果类型：`OCRResultBase`、`IdCardResult`、`BankCardResult`、`DriverLicenseResult`、`GeneralTextResult`
- [ ] 定义统一错误类型：`OCRError`
- [ ] 导出稳定入口，禁止依赖内部深层路径
- [ ] 为解析器与工具函数补类型声明

## 3. OCR 运行时资源整理
- [ ] 盘点现有 OCR 资源：`onnx`、`wasm`、`txt`、`ocr.html`、配套脚本
- [ ] 确认哪些资源可直接复用，哪些需要改造
- [ ] 确定构建后资源目录结构
- [ ] 设计资源定位方式：`assetBaseUrl` / `assetResolver` / 固定相对路径
- [ ] 设计模型、字典、wasm 路径配置结构
- [ ] 确认 `npm pack` 后资源会被带入 tarball
- [ ] 避免继续写死 `uni_modules/lf-OCR/hybrid/html` 路径

## 4. sdk-web 实现
- [ ] 评估现有 `ocr.html` 是否可改造为模块化引擎
- [ ] 若不能模块化，设计 iframe + `postMessage` 方案
- [ ] 实现 Web 侧 `initOCR`
- [ ] 实现 Web 侧 `recognize`
- [ ] 实现 Web 侧 `destroyOCR`
- [ ] 实现初始化进度回调
- [ ] 实现错误码映射：资源加载失败、初始化失败、识别超时等
- [ ] 实现图片输入适配：文件对象、URL、base64 等
- [ ] 对接 `sdk-core` 解析结果
- [ ] 输出浏览器环境稳定入口与类型声明
- [ ] 视需要补充 React 封装层：`OCRProvider` / `useOCR`

## 5. demo-web 实现
- [ ] 使用 React + Vite 初始化 demo-web
- [ ] 实现模板切换 UI
- [ ] 实现本地图片选择
- [ ] 实现 OCR 初始化状态展示
- [ ] 实现识别中加载态
- [ ] 实现结构化结果展示
- [ ] 实现复制结果
- [ ] 使用 demo-web 验证 `sdk-web` 的资源加载和对外 API

## 6. sdk-react-native 实现
- [ ] 设计 RN 包对外入口
- [ ] 确认 `peerDependencies`：`react`、`react-native`、`react-native-webview`
- [ ] 设计 WebView 容器与桥接服务层
- [ ] 实现统一桥接协议：
- [ ] 支持 `OCR_READY`
- [ ] 支持 `OCR_PROGRESS`
- [ ] 支持 `OCR_RESULT`
- [ ] 支持 `OCR_ERROR`
- [ ] 支持 `RECOGNIZE_REQUEST`
- [ ] 处理 RN 本地图片输入到 WebView 的传递方式
- [ ] 评估并实现 base64 / 临时 URI 方案
- [ ] 对接 `sdk-core` 解析结果
- [ ] 输出 RN 侧服务层接口
- [ ] 输出 RN 侧可复用组件层接口

## 7. demo-native 实现
- [ ] 初始化 React Native demo
- [ ] 接入 `react-native-webview`
- [ ] 实现图片选择
- [ ] 实现识别主流程 UI
- [ ] 实现结果展示
- [ ] 实现复制结果
- [ ] 在 Android 跑通主流程
- [ ] 在 iOS 跑通主流程
- [ ] 使用 demo-native 验证 `sdk-react-native` 资源打包与桥接协议

## 8. API、错误模型与兼容性收口
- [ ] 冻结初始化参数结构
- [ ] 冻结 `recognize` 的输入输出结构
- [ ] 冻结错误码枚举：
- [ ] `ASSET_LOAD_FAILED`
- [ ] `ENGINE_INIT_FAILED`
- [ ] `UNSUPPORTED_IMAGE_SOURCE`
- [ ] `RECOGNIZE_TIMEOUT`
- [ ] `BRIDGE_ERROR`
- [ ] `PARSE_ERROR`
- [ ] 约定 semver 规则：新增字段、删除字段、重命名字段的兼容边界
- [ ] 统一 Web 与 RN 返回字段结构
- [ ] 验证 `valid`、`isExpired`、`side/page` 等关键字段不回退

## 9. 构建与包配置
- [ ] 为 `sdk-core` 配置 `package.json`
- [ ] 为 `sdk-web` 配置 `package.json`
- [ ] 为 `sdk-react-native` 配置 `package.json`
- [ ] 配置 `main`
- [ ] 配置 `module`
- [ ] 配置 `types`
- [ ] 配置 `exports`
- [ ] 配置 `files`
- [ ] 配置 `sideEffects`
- [ ] 明确 `dependencies` 与 `peerDependencies` 边界
- [ ] 产出 ESM 构建
- [ ] 产出 CJS 构建，或明确声明仅 ESM
- [ ] 产出 `.d.ts`
- [ ] 产出 source map
- [ ] 确保资源文件随包构建输出

## 10. 测试与回归
- [ ] 为 `sdk-core` 补单元测试
- [ ] 覆盖身份证正面解析测试
- [ ] 覆盖身份证反面解析测试
- [ ] 覆盖银行卡解析与有效期测试
- [ ] 覆盖驾驶证主页/副页解析测试
- [ ] 覆盖通用文本电话、邮箱、日期提取测试
- [ ] 为 `sdk-web` 补集成测试
- [ ] 为 `sdk-react-native` 补桥接与集成测试
- [ ] 为每种模板准备至少 3 组回归样本：正常、模糊、错误类型
- [ ] 验证 OCR 初始化成功/失败流程
- [ ] 验证图片选择后识别成功流程
- [ ] 验证模型加载失败、识别超时的错误提示
- [ ] 验证复制结果在 Web/RN 均可用
- [ ] 验证同一张样本图在双端输出字段结构一致
- [ ] 验证不依赖联网即可完成 OCR

## 11. npm 发布准备
- [ ] 确认包名可用
- [ ] 确认版本号策略与首发版本
- [ ] 核对 `repository`、`license`、`author` 等元信息
- [ ] 核对第三方资源再分发许可：模型、WASM、字典、依赖
- [ ] 为每个包编写 README
- [ ] 编写快速开始文档
- [ ] 编写 API 文档
- [ ] 编写资源配置说明
- [ ] 编写 Web 最小示例
- [ ] 编写 RN 最小示例
- [ ] 编写常见错误排查文档
- [ ] 编写 CHANGELOG

## 12. 发布前验收
- [ ] 执行 workspace 全量构建
- [ ] 执行 lint、typecheck、test
- [ ] 对每个包执行 `npm pack`
- [ ] 检查 tarball 是否包含 JS、类型、OCR 资源
- [ ] 将本地 tarball 安装到独立 Web demo 验证
- [ ] 将本地 tarball 安装到独立 RN demo 验证
- [ ] 验证 README 中最小示例可运行
- [ ] 输出正式发布 checklist
- [ ] 满足条件后执行 `npm publish`

## 13. 发布策略建议
- [ ] 第一阶段优先交付 `sdk-core` + `sdk-web`
- [ ] 第二阶段在 RN 资源与桥接稳定后发布 `sdk-react-native`
- [ ] 如 RN 方案风险仍高，首发时将 `sdk-react-native` 标记为 beta
