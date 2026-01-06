<template>
  <view class="page">
    <!-- Header -->
    <view class="header">
      <view class="title-wrapper">
        <text class="title">lf-OCR</text>
        <view class="status-badge" :class="{ ready: isEngineReady }">
          {{ isEngineReady ? "引擎就绪" : loadingText }}
        </view>
      </view>
      <text class="subtitle">本地离线文字识别</text>
    </view>

    <!-- Template Selector -->
    <view class="templates">
      <view
        v-for="item in templates"
        :key="item.value"
        class="template-item"
        :class="{ active: currentTemplate === item.value }"
        @click="selectTemplate(item.value)"
      >
        <text class="icon">{{ item.icon }}</text>
        <text class="name">{{ item.name }}</text>
      </view>
    </view>

    <!-- Image Upload -->
    <view class="card upload-card">
      <view v-if="!imagePath" class="upload-empty" @click="chooseImage">
        <text class="upload-icon">📷</text>
        <text class="upload-text">点击选择图片</text>
      </view>
      <view v-else class="upload-has-image">
        <image :src="imagePath" mode="aspectFit" class="image" />
        <view class="actions">
          <button class="btn btn-secondary" @click="chooseImage">重选</button>
          <button
            class="btn btn-primary"
            :class="{ disabled: !isEngineReady || loading }"
            @click="startRecognition"
          >
            {{ loading ? "识别中..." : "开始识别" }}
          </button>
        </view>
      </view>
    </view>

    <!-- Result -->
    <view v-if="result" class="card result-card">
      <view class="result-header">
        <text class="result-title">识别结果</text>
        <text class="result-time">耗时 {{ result.duration }}ms</text>
      </view>

      <scroll-view class="result-content" scroll-y>
        <!-- 身份证展示 -->
        <view v-if="currentTemplate === 'idCard'" class="structured-result">
          <view class="result-tag" :class="result.side || 'front'">{{
            result.side === "front"
              ? "人像面"
              : result.side === "back"
              ? "国徽面"
              : "自动识别"
          }}</view>

          <!-- 识别结果严重错误 (不是身份证) -->
          <view
            v-if="result.isIdCard === false"
            class="warning-box error"
            style="
              background-color: #fee2e2;
              border: 1px solid #fc8181;
              padding: 10rpx;
              border-radius: 8rpx;
              margin-bottom: 20rpx;
            "
          >
            <text
              class="warning-text"
              style="color: #c53030; font-size: 26rpx; font-weight: bold"
              >⛔ 未检测到有效身份证，请上传正确的证件</text
            >
          </view>

          <!-- 识别结果可能不完整 -->
          <!-- 识别结果不完整 (视为无效证件) -->
          <view
            v-else-if="!result.valid"
            class="warning-box error"
            style="
              background-color: #fee2e2;
              border: 1px solid #fc8181;
              padding: 10rpx;
              border-radius: 8rpx;
              margin-bottom: 20rpx;
            "
          >
            <text
              class="warning-text"
              style="color: #c53030; font-size: 26rpx; font-weight: bold"
              >⛔ 证件无效：住址/号码等关键信息缺失或有误</text
            >
          </view>

          <block v-if="result.side === 'front' || !result.side">
            <view class="field-row">
              <text class="field-label">姓名</text>
              <text class="field-value">{{ result.name || "未识别" }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">性别</text>
              <text class="field-value">{{ result.gender || "未识别" }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">民族</text>
              <text class="field-value">{{
                result.ethnicity || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">出生</text>
              <text class="field-value">{{
                result.birthDate || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">住址</text>
              <text class="field-value">{{ result.address || "未识别" }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">号码</text>
              <text class="field-value highlight">{{
                result.idNumber || "未识别"
              }}</text>
            </view>
          </block>

          <block v-else>
            <view class="field-row">
              <text class="field-label">签发机关</text>
              <text class="field-value">{{
                result.authority || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">有效期限</text>
              <text class="field-value" :class="{ expired: result.isExpired }">
                {{
                  result.validPeriod
                    ? result.validPeriod.start + " - " + result.validPeriod.end
                    : "未识别"
                }}
                {{ result.isExpired ? "(已过期)" : "" }}
              </text>
            </view>
          </block>
        </view>

        <!-- 银行卡展示 -->
        <view
          v-else-if="currentTemplate === 'bankCard'"
          class="structured-result"
        >
          <!-- 非银行卡 -->
          <view
            v-if="result.isBankCard === false"
            class="warning-box error"
            style="
              background-color: #fee2e2;
              border: 1px solid #fc8181;
              padding: 10rpx;
              border-radius: 8rpx;
              margin-bottom: 20rpx;
            "
          >
            <text
              class="warning-text"
              style="color: #c53030; font-size: 26rpx; font-weight: bold"
              >⛔ 未检测到有效银行卡，请确认图片</text
            >
          </view>

          <!-- 无效银行卡 (有效期缺失等) -->
          <view
            v-else-if="!result.valid"
            class="warning-box error"
            style="
              background-color: #fee2e2;
              border: 1px solid #fc8181;
              padding: 10rpx;
              border-radius: 8rpx;
              margin-bottom: 20rpx;
            "
          >
            <text
              class="warning-text"
              style="color: #c53030; font-size: 26rpx; font-weight: bold"
              >⛔ 银行卡视为无效：卡号或有效期缺失</text
            >
          </view>
          <view class="field-row">
            <text class="field-label">卡号</text>
            <text class="field-value highlight">{{
              result.cardNumber || "未识别"
            }}</text>
          </view>
          <view class="field-row">
            <text class="field-label">银行</text>
            <text class="field-value">{{ result.bankName || "未识别" }}</text>
          </view>
          <view class="field-row">
            <text class="field-label">类型</text>
            <text class="field-value">{{ result.cardType || "未识别" }}</text>
          </view>
          <view class="field-row">
            <text class="field-label">有效期</text>
            <text class="field-value">{{ result.expiryDate || "未识别" }}</text>
          </view>
        </view>

        <!-- 驾驶证展示 -->
        <view
          v-else-if="currentTemplate === 'driverLicense'"
          class="structured-result"
        >
          <!-- 非驾驶证 -->
          <view
            v-if="result.isDriverLicense === false"
            class="warning-box error"
            style="
              background-color: #fee2e2;
              border: 1px solid #fc8181;
              padding: 10rpx;
              border-radius: 8rpx;
              margin-bottom: 20rpx;
            "
          >
            <text
              class="warning-text"
              style="color: #c53030; font-size: 26rpx; font-weight: bold"
              >⛔ 未检测到有效驾驶证，请确认图片</text
            >
          </view>

          <!-- 无效驾驶证 -->
          <view
            v-else-if="!result.valid"
            class="warning-box error"
            style="
              background-color: #fee2e2;
              border: 1px solid #fc8181;
              padding: 10rpx;
              border-radius: 8rpx;
              margin-bottom: 20rpx;
            "
          >
            <text
              class="warning-text"
              style="color: #c53030; font-size: 26rpx; font-weight: bold"
              >⛔ 驾驶证视为无效：关键信息缺失</text
            >
          </view>

          <!-- 副页展示 -->
          <block v-if="result.page === 'sub'">
            <view class="field-row">
              <text class="field-label">类型</text>
              <text class="field-value">驾驶证副页</text>
            </view>
            <view class="field-row">
              <text class="field-label">证号</text>
              <text class="field-value highlight">{{
                result.licenseNumber || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">档案编号</text>
              <text class="field-value highlight">{{
                result.archiveNumber || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">姓名</text>
              <text class="field-value">{{ result.name || "未识别" }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">记录</text>
              <text class="field-value">{{ result.record || "无记录" }}</text>
            </view>
          </block>

          <!-- 主页展示 -->
          <block v-else>
            <view class="field-row">
              <text class="field-label">证号</text>
              <text class="field-value highlight">{{
                result.licenseNumber || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">姓名</text>
              <text class="field-value">{{ result.name || "未识别" }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">性别</text>
              <text class="field-value">{{ result.gender || "未识别" }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">国籍</text>
              <text class="field-value">{{
                result.nationality || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">住址</text>
              <text class="field-value">{{ result.address || "未识别" }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">出生日期</text>
              <text class="field-value">{{
                result.birthDate || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">领证日期</text>
              <text class="field-value">{{
                result.firstIssueDate || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">准驾车型</text>
              <text class="field-value">{{
                result.licenseClass || "未识别"
              }}</text>
            </view>
            <view class="field-row">
              <text class="field-label">有效期</text>
              <text class="field-value" :class="{ expired: result.isExpired }">
                {{
                  result.validPeriod
                    ? result.validPeriod.start + " - " + result.validPeriod.end
                    : "未识别"
                }}
                {{ result.isExpired ? "(已过期)" : "" }}
              </text>
            </view>
          </block>
        </view>

        <!-- 通用展示 (含实体提取) -->
        <view v-else>
          <text class="result-text" selectable>{{
            result.extracted && result.extracted.cleanText
              ? result.extracted.cleanText
              : result.text
          }}</text>

          <view
            v-if="result.extracted && result.extracted.extracted"
            class="entities-section"
          >
            <view class="divider"></view>
            <text class="entities-title">提取信息</text>

            <view
              v-if="
                result.extracted.extracted.phones &&
                result.extracted.extracted.phones.length
              "
              class="entity-group"
            >
              <text class="entity-label">电话</text>
              <view class="entity-list">
                <text
                  v-for="(p, i) in result.extracted.extracted.phones"
                  :key="'p' + i"
                  class="entity-tag"
                  >{{ p.number }}</text
                >
              </view>
            </view>

            <view
              v-if="
                result.extracted.extracted.emails &&
                result.extracted.extracted.emails.length
              "
              class="entity-group"
            >
              <text class="entity-label">邮箱</text>
              <view class="entity-list">
                <text
                  v-for="(e, i) in result.extracted.extracted.emails"
                  :key="'e' + i"
                  class="entity-tag"
                  >{{ e }}</text
                >
              </view>
            </view>

            <view
              v-if="
                result.extracted.extracted.dates &&
                result.extracted.extracted.dates.length
              "
              class="entity-group"
            >
              <text class="entity-label">日期</text>
              <view class="entity-list">
                <text
                  v-for="(d, i) in result.extracted.extracted.dates"
                  :key="'d' + i"
                  class="entity-tag"
                  >{{ d.formatted || d.original }}</text
                >
              </view>
            </view>
          </view>
        </view>
      </scroll-view>
      <button class="btn btn-copy" @click="copyText">复制结果</button>
    </view>
  </view>
</template>

<script>
// 导入 OCR SDK
import lfOCR from "@/uni_modules/lf-OCR";

export default {
  data() {
    return {
      templates: [
        { value: "general", name: "通用", icon: "📝" },
        { value: "idCard", name: "身份证", icon: "🪪" },
        { value: "bankCard", name: "银行卡", icon: "💳" },
        { value: "driverLicense", name: "驾驶证", icon: "🚗" },
      ],
      currentTemplate: "general",
      imagePath: null,
      result: null,
      isEngineReady: false,
      loading: false,
      loadingText: "引擎加载中...",
    };
  },

  onLoad() {
    this.initOCR();
  },

  onUnload() {
    // 销毁引擎
    lfOCR.destroy();
  },

  methods: {
    /**
     * 初始化 OCR 引擎
     */
    async initOCR() {
      try {
        console.log("[Demo] 开始初始化 OCR...");

        await lfOCR.init({
          onProgress: (msg) => {
            this.loadingText = msg;
          },
        });

        this.isEngineReady = true;
        console.log("[Demo] OCR 引擎初始化成功");

        uni.showToast({
          title: "引擎已就绪",
          icon: "none",
          position: "bottom",
        });
      } catch (e) {
        console.error("[Demo] OCR 初始化失败:", e);
        this.loadingText = "初始化失败";
        uni.showToast({
          title: e.message || "初始化失败",
          icon: "none",
        });
      }
    },

    selectTemplate(value) {
      this.currentTemplate = value;
      this.result = null;
    },

    async chooseImage() {
      try {
        const res = await uni.chooseImage({
          count: 1,
          sizeType: ["compressed"],
          sourceType: ["album", "camera"],
        });
        this.imagePath = res.tempFilePaths[0];
        this.result = null;
      } catch (e) {
        console.error("选择图片失败", e);
      }
    },

    /**
     * 开始识别
     */
    async startRecognition() {
      if (!this.imagePath) return;

      if (!this.isEngineReady) {
        uni.showToast({
          title: "引擎未就绪",
          icon: "none",
        });
        return;
      }

      this.loading = true;
      this.result = null;

      // 显示加载动画，阻止用户交互
      uni.showLoading({
        title: "识别中...",
        mask: true,
      });

      try {
        console.log("[Demo] 开始识别...");
        const startTime = Date.now();

        // 调用 SDK 识别
        const result = await lfOCR.recognize(
          this.imagePath,
          this.currentTemplate
        );

        console.log("[Demo] 识别完成:", result);

        // 直接使用 SDK 返回的结果对象
        this.result = result;

        if (result && result.valid !== false) {
          uni.showToast({
            title: `识别成功`,
            icon: "success",
          });
        }
      } catch (e) {
        console.error("[Demo] 识别失败:", e);
        uni.showToast({
          title: e.message || "识别失败",
          icon: "none",
        });
      } finally {
        this.loading = false;
        uni.hideLoading();
      }
    },

    async copyText() {
      if (!this.result) return;
      await uni.setClipboardData({ data: this.result.text });
    },
  },
};
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #0a0a0a;
  padding: calc(var(--status-bar-height) + 40rpx) 30rpx 60rpx;
}

/* Header */
.header {
  margin-bottom: 50rpx;
}

.title-wrapper {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-bottom: 12rpx;
}

.title {
  font-size: 60rpx;
  font-weight: 700;
  color: #ffffff;
}

.status-badge {
  font-size: 22rpx;
  padding: 6rpx 16rpx;
  border-radius: 20rpx;
  background: #2a2a2a;
  color: #666;
  transition: all 0.3s;
}

.status-badge.ready {
  background: rgba(0, 212, 255, 0.15);
  color: #00d4ff;
}

.subtitle {
  font-size: 26rpx;
  color: #666666;
}

/* Templates */
.templates {
  display: flex;
  gap: 20rpx;
  margin-bottom: 40rpx;
  overflow-x: auto;
  padding-bottom: 10rpx;
}

.template-item {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
  padding: 24rpx 32rpx;
  background: #151515;
  border: 1px solid #222;
  border-radius: 16rpx;
  transition: all 0.2s;
}

.template-item.active {
  background: rgba(0, 212, 255, 0.08);
  border-color: rgba(0, 212, 255, 0.3);
}

.icon {
  font-size: 36rpx;
}

.name {
  font-size: 24rpx;
  color: #888;
}

.template-item.active .name {
  color: #00d4ff;
}

/* Card */
.card {
  background: #151515;
  border: 1px solid #222;
  border-radius: 24rpx;
  overflow: hidden;
  margin-bottom: 30rpx;
}

/* Upload */
.upload-empty {
  padding: 100rpx 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20rpx;
}

.upload-icon {
  font-size: 64rpx;
  opacity: 0.5;
}

.upload-text {
  font-size: 28rpx;
  color: #666;
}

.upload-has-image {
  padding: 30rpx;
}

.image {
  width: 100%;
  height: 400rpx;
  border-radius: 12rpx;
  background: #000;
  margin-bottom: 30rpx;
}

.actions {
  display: flex;
  gap: 20rpx;
}

.btn {
  flex: 1;
  height: 88rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  border: none;
}

.btn::after {
  border: none;
}

.btn-secondary {
  background: #2a2a2a;
  color: #fff;
}

.btn-primary {
  background: #00d4ff;
  color: #000;
  font-weight: 600;
}

.btn.disabled {
  opacity: 0.5;
  background: #333;
  color: #888;
}

/* Result */
.result-card {
  padding: 30rpx;
}

.result-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
  padding-bottom: 20rpx;
  border-bottom: 1px solid #2a2a2a;
}

.result-title {
  color: #fff;
  font-weight: 600;
}

.result-time {
  color: #00d4ff;
  font-size: 24rpx;
}

.result-content {
  max-height: 500rpx;
  margin-bottom: 24rpx;
}

.result-text {
  color: #ccc;
  font-size: 28rpx;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
}

/* 结构化结果样式 */
.structured-result {
  padding: 10rpx 0;
}

.result-tag {
  display: inline-block;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
  margin-bottom: 20rpx;
}

.result-tag.front {
  background: rgba(66, 153, 225, 0.2);
  color: #63b3ed;
  border: 1px solid rgba(66, 153, 225, 0.3);
}

.result-tag.back {
  background: rgba(236, 201, 75, 0.2);
  color: #ecc94b;
  border: 1px solid rgba(236, 201, 75, 0.3);
}

.field-row {
  display: flex;
  margin-bottom: 16rpx;
  align-items: baseline;
}

.field-label {
  color: #718096;
  font-size: 26rpx;
  width: 140rpx;
  flex-shrink: 0;
}

.field-value {
  color: #e2e8f0;
  font-size: 28rpx;
  flex: 1;
  word-break: break-all;
}

.field-value.highlight {
  color: #63b3ed;
  font-weight: bold;
  font-size: 32rpx;
}

.field-value.expired {
  color: #f56565;
}

/* 实体提取样式 */
.entities-section {
  margin-top: 30rpx;
  border-top: 1px solid #2d3748;
  padding-top: 20rpx;
}

.entities-title {
  font-size: 26rpx;
  color: #a0aec0;
  margin-bottom: 20rpx;
  display: block;
}

.entity-group {
  margin-bottom: 20rpx;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}

.entity-label {
  font-size: 24rpx;
  color: #718096;
  margin-right: 20rpx;
  width: 60rpx;
}

.entity-list {
  flex: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.entity-tag {
  background: rgba(72, 187, 120, 0.15);
  color: #68d391;
  font-size: 24rpx;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  border: 1px solid rgba(72, 187, 120, 0.2);
}

.btn-copy {
  margin-top: 20rpx;
  background: rgba(0, 212, 255, 0.1);
  color: #00d4ff;
}
</style>
