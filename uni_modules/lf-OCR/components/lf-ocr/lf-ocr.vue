<template>
  <view class="lf-ocr-container">
    <!-- #ifdef H5 -->
    <iframe
      ref="ocrFrame"
      :src="ocrPageUrl"
      class="lf-ocr-frame"
      @load="onFrameLoad"
    />
    <!-- #endif -->

    <!-- #ifdef APP-PLUS -->
    <web-view :src="ocrPageUrl" @message="onWebViewMessage" />
    <!-- #endif -->

    <!-- #ifdef MP -->
    <view class="lf-ocr-unsupported">
      <text class="lf-ocr-unsupported-text">⚠️ 小程序暂不支持离线 OCR</text>
    </view>
    <!-- #endif -->
  </view>
</template>

<script>
export default {
  name: "lf-ocr",

  props: {
    // OCR 页面 URL（可选，默认使用内置页面）
    src: {
      type: String,
      default: "",
    },
  },

  emits: ["ready", "result", "error"],

  data() {
    return {
      isReady: false,
      result: null,
    };
  },

  computed: {
    ocrPageUrl() {
      if (this.src) return this.src;

      // 获取状态栏高度
      const sysInfo = uni.getSystemInfoSync();
      const statusBarHeight = sysInfo.statusBarHeight || 0;
      const params = `?statusBarHeight=${statusBarHeight}`;

      // #ifdef H5
      // H5 环境使用相对路径
      return `/uni_modules/lf-OCR/hybrid/html/ocr.html${params}`;
      // #endif

      // #ifdef APP-PLUS
      // App 环境
      return `/uni_modules/lf-OCR/hybrid/html/ocr.html${params}`;
      // #endif

      // #ifdef MP
      return "";
      // #endif
    },
  },

  methods: {
    /**
     * H5 iframe 加载完成
     */
    onFrameLoad() {
      // #ifdef H5
      this.setupH5MessageListener();
      // #endif
    },

    /**
     * H5 环境设置消息监听
     */
    setupH5MessageListener() {
      // #ifdef H5
      window.addEventListener("message", (event) => {
        this.handleMessage(event.data);
      });
      // #endif
    },

    /**
     * App web-view 消息
     */
    onWebViewMessage(event) {
      const data = event.detail?.data?.[0] || event.detail?.data;
      this.handleMessage(data);
    },

    /**
     * 处理来自 OCR 页面的消息
     */
    handleMessage(data) {
      if (!data || !data.type) return;

      switch (data.type) {
        case "OCR_READY":
          this.isReady = true;
          this.$emit("ready");
          break;
        case "OCR_RESULT":
          this.result = data.data;
          this.$emit("result", data.data);
          break;
        case "OCR_ERROR":
          this.$emit("error", new Error(data.data?.message || "识别失败"));
          break;
      }
    },

    /**
     * 获取识别结果
     */
    getResult() {
      return this.result;
    },

    /**
     * 是否就绪
     */
    isOCRReady() {
      return this.isReady;
    },
  },
};
</script>

<style scoped>
.lf-ocr-container {
  width: 100%;
  height: 100%;
  min-height: 600rpx;
}

.lf-ocr-frame {
  width: 100%;
  height: 100%;
  min-height: 600rpx;
  border: none;
}

.lf-ocr-unsupported {
  width: 100%;
  height: 400rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border-radius: 16rpx;
}

.lf-ocr-unsupported-text {
  font-size: 28rpx;
  color: #999;
}
</style>
