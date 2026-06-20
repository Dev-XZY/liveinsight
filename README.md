网站展示链接：https://liveinsight-two.vercel.app/

# LiveInsight

LiveInsight 是一个面向企业直播和视频内容场景的 AI 内容运营工作台。

它可以把直播回放、产品发布会视频、课程录播、招聘宣讲或客户培训视频，转化为可复用的内容资产，包括摘要、关键帧、切片建议、FAQ、多平台传播文案、销售/运营跟进建议和运营数据看板。

## 项目定位

很多团队已经可以比较成熟地完成视频采集、直播推流、存储、转码和分发，但真正繁琐的工作往往发生在直播结束之后：

- 哪些片段最值得二次传播？
- 哪些画面适合做封面或社交平台配图？
- 用户最关心的问题是什么？
- 小红书、B站、公众号、抖音、社群分别应该怎么发？
- 哪些信息应该交给销售、客服或客户成功团队继续跟进？

LiveInsight 聚焦的是视频基础设施之上的内容运营层：视频理解、内容拆解、资产生成和运营转化。

## 核心功能

- 视频/音频上传与本地预览
- 基于浏览器原生能力的媒体处理：File API、HTML5 video/audio、Canvas
- 当前帧截图与关键帧标签编辑
- 自动生成关键帧候选
- 手动切片标记与 AI 辅助切片候选
- 浏览器侧抽取音频并切成短 WAV 片段
- OpenAI-compatible ASR 转写接口
- 保留粘贴转写文本模式
- 直播流接入占位，预留 RTC / CDN / 直播云扩展入口
- OpenAI-compatible 大模型内容分析
- 内容输出：
  - 一句话核心价值
  - 三句话摘要
  - 时间轴回顾
  - 六个高价值切片建议
  - 用户 FAQ
  - 多平台传播文案
  - 运营建议
  - 销售/客户成功跟进建议
  - 内容质量评分
- Markdown 导出
- 当 LLM 接口不可用时，使用本地结构化结果保证演示体验稳定

## 技术栈

- Next.js 14 App Router
- TypeScript
- React Hooks
- Tailwind CSS
- lucide-react
- Next.js API Routes
- OpenAI-compatible LLM API
- OpenAI-compatible audio transcription API

## 目录结构

```text
app/
  api/
    analyze/route.ts      # AI 内容分析接口
    transcribe/route.ts   # ASR 转写接口
  page.tsx                # 首页与整体页面状态
components/
  AnalyzeForm.tsx         # 上传、预览、截图、切片、转写输入区
  ResultSection.tsx       # AI 分析结果展示
  Dashboard.tsx           # 运营数据看板
  CloudArchitecture.tsx   # 云能力协同设想
lib/
  prompt.ts               # 大模型 Prompt
  mockData.ts             # 示例数据与本地结构化兜底
  types.ts                # 共享类型
  markdown.ts             # Markdown 导出工具
```

## 本地运行

安装依赖：

```bash
npm install
```

复制环境变量模板：

```bash
cp .env.example .env.local
```

启动开发服务：

```bash
npm run dev
```

浏览器访问：

```bash
http://localhost:3000
```

## 环境变量

```bash
LLM_API_KEY=your_api_key
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini
LLM_TIMEOUT_MS=120000

ASR_API_KEY=your_asr_api_key
ASR_BASE_URL=https://api.openai.com/v1
ASR_MODEL=gpt-4o-mini-transcribe
ASR_MAX_FILE_MB=25
ASR_TIMEOUT_MS=120000
```

说明：

- `LLM_*` 用于 `/api/analyze`，负责生成运营分析结果。
- `ASR_*` 用于 `/api/transcribe`，负责真实视频/音频转写。
- `ASR_BASE_URL` 需要支持 OpenAI-compatible `/audio/transcriptions` 路径。
- 前端会先在浏览器中抽取音频，并切成短 WAV 片段后再发送给 ASR。
- 当 LLM 接口不可用时，系统会基于当前转写文本生成本地结构化结果，保证页面可继续演示。
- 媒体转写失败时不会伪造真实识别结果，会在上传区展示错误提示。

## 构建

```bash
npm run build
```

## 部署

可以部署到 Vercel 或其他支持 Next.js App Router 的平台。

Vercel 部署步骤：

1. 将项目推送到 GitHub。
2. 在 Vercel 导入该仓库。
3. Framework Preset 选择 Next.js。
4. 配置环境变量：
   - `LLM_API_KEY`
   - `LLM_BASE_URL`
   - `LLM_MODEL`
   - `LLM_TIMEOUT_MS`
   - `ASR_API_KEY`
   - `ASR_BASE_URL`
   - `ASR_MODEL`
   - `ASR_MAX_FILE_MB`
   - `ASR_TIMEOUT_MS`
5. 点击 Deploy。

## 当前实现说明

当前上传流程是一个浏览器原生 MVP：

- 不直接把原始视频上传给 ASR。
- 不依赖 ffmpeg 或复杂视频库。
- 使用浏览器播放媒体并抽取音频。
- 将音频编码为短 WAV 片段后逐段调用 ASR。
- 使用 Canvas 从 video 当前帧生成截图。
- 使用本地状态管理切片标记，不真实裁剪视频文件。

这套实现适合快速验证“视频内容运营”产品闭环。

## 生产化方向

如果进入生产环境，可以继续补充：

- 对象存储直传
- 服务端转码与音频抽取
- 异步 ASR 任务队列
- 长视频处理任务状态管理
- 内容资产库与团队协作空间
- CDN / VOD / 直播云集成
- RTC / 实时直播分析
- 多平台发布工作流
- 切片、文案、FAQ 的效果数据回流

## License

当前仓库用于产品原型、学习和演示。正式商用前建议补充明确的开源协议。
