# TODO

## 0. 项目决策冻结
- [x] 确认 npm scope、包名与发布顺序
- [x] 确认 workspace 目录结构：`packages/sdk-core`、`packages/sdk-web`、`packages/sdk-react-native`、`apps/demo-web`、`apps/demo-native`
- [x] 确认资源分发路线：`sdk-web`/`sdk-react-native` 各自带资源，或新增独立 `ocr-assets` 包
- [x] 确认首期发布范围：只发 `sdk-core` + `sdk-web`，还是同步准备 `sdk-react-native`
- [x] 冻结对外最小 API：`initOCR`、`recognize`、`destroyOCR`、`getVersion`、`isInitialized`
- [x] 冻结模板类型与结果字段命名，避免后续 breaking change

## 1. 仓库工程化改造
- [x] 将当前单包仓库改为 workspace/monorepo
- [x] 新建 `packages/sdk-core`
- [x] 新建 `packages/sdk-web`
- [x] 新建 `packages/sdk-react-native`
- [x] 新建 `apps/demo-web`
- [x] 新建 `apps/demo-native`
- [x] 整理根目录脚本：`build`、`clean`、`lint`、`test`、`typecheck`、`release:check`
- [x] 统一 TypeScript、Lint、测试、构建配置
- [x] 清理当前 `uni-app` 工程与新 workspace 的边界，避免旧目录影响新包构建

## 2. sdk-core 抽离
- [x] 梳理 `uni_modules/lf-OCR/js_sdk/templates/*.js` 中可直接迁移的纯逻辑
- [x] 梳理 `uni_modules/lf-OCR/js_sdk/utils/*.js` 中可直接迁移的纯逻辑
- [x] 抽离 `general` 模板解析逻辑
- [x] 抽离 `idCard` 模板解析逻辑
- [x] 抽离 `bankCard` 模板解析逻辑
- [x] 抽离 `driverLicense` 模板解析逻辑
- [x] 抽离校验器与格式化工具
- [x] 移除 `sdk-core` 中对 `uni`、DOM、WebView、RN 模块的依赖
- [x] 定义统一结果类型：`OCRResultBase`、`IdCardResult`、`BankCardResult`、`DriverLicenseResult`、`GeneralTextResult`
- [x] 定义统一错误类型：`OCRError`
- [x] 导出稳定入口，禁止依赖内部深层路径
- [x] 为解析器与工具函数补类型声明

## 3. OCR 运行时资源整理
- [x] 盘点现有 OCR 资源：`onnx`、`wasm`、`txt`、`ocr.html`、配套脚本
- [x] 确认哪些资源可直接复用，哪些需要改造
- [x] 确定构建后资源目录结构
- [x] 设计资源定位方式：`assetBaseUrl` / `assetResolver` / 固定相对路径
- [x] 设计模型、字典、wasm 路径配置结构
- [x] 确认 `npm pack` 后资源会被带入 tarball
- [x] 避免继续写死 `uni_modules/lf-OCR/hybrid/html` 路径

## 4. sdk-web 实现
- [x] 评估现有 `ocr.html` 是否可改造为模块化引擎
- [x] 若不能模块化，设计 iframe + `postMessage` 方案
- [x] 实现 Web 侧 `initOCR`
- [x] 实现 Web 侧 `recognize`
- [x] 实现 Web 侧 `destroyOCR`
- [x] 实现初始化进度回调
- [x] 实现错误码映射：资源加载失败、初始化失败、识别超时等
- [x] 实现图片输入适配：文件对象、URL、base64 等
- [x] 对接 `sdk-core` 解析结果
- [x] 输出浏览器环境稳定入口与类型声明
- [ ] 视需要补充 React 封装层：`OCRProvider` / `useOCR`

## 5. demo-web 实现
- [x] 使用 React + Vite 初始化 demo-web
- [x] 实现模板切换 UI
- [x] 实现本地图片选择
- [x] 实现 OCR 初始化状态展示
- [x] 实现识别中加载态
- [x] 实现结构化结果展示
- [x] 实现复制结果
- [x] 使用 demo-web 验证 `sdk-web` 的资源加载和对外 API

## 6. sdk-react-native 实现
- [x] 设计 RN 包对外入口
- [x] 确认 `peerDependencies`：`react`、`react-native`、`react-native-webview`
- [x] 设计 WebView 容器与桥接服务层
- [x] 实现统一桥接协议：
- [x] 支持 `OCR_READY`
- [x] 支持 `OCR_PROGRESS`
- [x] 支持 `OCR_RESULT`
- [x] 支持 `OCR_ERROR`
- [x] 支持 `RECOGNIZE_REQUEST`
- [x] 处理 RN 本地图片输入到 WebView 的传递方式
- [x] 评估并实现 base64 / 临时 URI 方案
- [x] 对接 `sdk-core` 解析结果
- [x] 输出 RN 侧服务层接口
- [x] 输出 RN 侧可复用组件层接口

## 7. demo-native 实现
- [x] 初始化 React Native demo
- [x] 接入 `react-native-webview`
- [x] 实现图片选择
- [x] 实现识别主流程 UI
- [x] 实现结果展示
- [x] 实现复制结果
- [ ] 在 Android 跑通主流程
- [ ] 在 iOS 跑通主流程
- [ ] 使用 demo-native 验证 `sdk-react-native` 资源打包与桥接协议

## 8. API、错误模型与兼容性收口
- [x] 冻结初始化参数结构
- [x] 冻结 `recognize` 的输入输出结构
- [x] 冻结错误码枚举：
- [x] `ASSET_LOAD_FAILED`
- [x] `ENGINE_INIT_FAILED`
- [x] `UNSUPPORTED_IMAGE_SOURCE`
- [x] `RECOGNIZE_TIMEOUT`
- [x] `BRIDGE_ERROR`
- [x] `PARSE_ERROR`
- [ ] 约定 semver 规则：新增字段、删除字段、重命名字段的兼容边界
- [ ] 统一 Web 与 RN 返回字段结构
- [x] 验证 `valid`、`isExpired`、`side/page` 等关键字段不回退

## 9. 构建与包配置
- [x] 为 `sdk-core` 配置 `package.json`
- [x] 为 `sdk-web` 配置 `package.json`
- [ ] 为 `sdk-react-native` 配置 `package.json`
- [x] 配置 `main`
- [x] 配置 `module`
- [x] 配置 `types`
- [x] 配置 `exports`
- [x] 配置 `files`
- [x] 配置 `sideEffects`
- [x] 明确 `dependencies` 与 `peerDependencies` 边界
- [x] 产出 ESM 构建
- [x] 产出 CJS 构建，或明确声明仅 ESM
- [x] 产出 `.d.ts`
- [x] 产出 source map
- [x] 确保资源文件随包构建输出

## 10. 测试与回归
- [x] 为 `sdk-core` 补单元测试
- [x] 覆盖身份证正面解析测试
- [x] 覆盖身份证反面解析测试
- [x] 覆盖银行卡解析与有效期测试
- [x] 覆盖驾驶证主页/副页解析测试
- [x] 覆盖通用文本电话、邮箱、日期提取测试
- [x] 为 `sdk-web` 补集成测试
- [ ] 为 `sdk-react-native` 补桥接与集成测试
- [x] 为每种模板准备至少 3 组回归样本：正常、模糊、错误类型
- [x] 验证 OCR 初始化成功/失败流程
- [x] 验证图片选择后识别成功流程
- [x] 验证模型加载失败、识别超时的错误提示
- [x] 验证复制结果在 Web/RN 均可用
- [ ] 验证同一张样本图在双端输出字段结构一致
- [x] 验证不依赖联网即可完成 OCR

## 11. npm 发布准备
- [ ] 确认包名可用
- [x] 确认版本号策略与首发版本
- [x] 核对 `repository`、`license`、`author` 等元信息
- [ ] 核对第三方资源再分发许可：模型、WASM、字典、依赖
- [x] 为每个包编写 README
- [x] 编写快速开始文档
- [x] 编写 API 文档
- [x] 编写资源配置说明
- [x] 编写 Web 最小示例
- [ ] 编写 RN 最小示例
- [x] 编写常见错误排查文档
- [x] 编写 CHANGELOG

## 12. 发布前验收
- [ ] 执行 workspace 全量构建
- [ ] 执行 lint、typecheck、test
- [ ] 对每个包执行 `npm pack`
- [x] 检查 tarball 是否包含 JS、类型、OCR 资源
- [x] 将本地 tarball 安装到独立 Web demo 验证
- [ ] 将本地 tarball 安装到独立 RN demo 验证
- [ ] 验证 README 中最小示例可运行
- [ ] 输出正式发布 checklist
- [ ] 满足条件后执行 `npm publish`

## 13. 发布策略建议
- [ ] 第一阶段优先交付 `sdk-core` + `sdk-web`
- [ ] 第二阶段在 RN 资源与桥接稳定后发布 `sdk-react-native`
- [ ] 如 RN 方案风险仍高，首发时将 `sdk-react-native` 标记为 beta
