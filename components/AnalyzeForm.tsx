"use client";

import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Clock,
  Eraser,
  FileAudio,
  FileText,
  Loader2,
  Play,
  Radio,
  Scissors,
  Trash2,
  UploadCloud,
  WandSparkles
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AnalyzeRequest, InputSource } from "@/lib/types";

const scenes = ["企业产品发布会", "招聘宣讲", "课程直播", "技术分享", "客户培训", "其他"];
const platforms = ["小红书", "公众号", "B站", "企业微信", "朋友圈", "全平台"];
const clipPlatforms = ["小红书", "B站", "抖音", "公众号", "社群"];
const frameUseCases = ["封面候选", "小红书配图", "B站封面", "产品展示", "金句画面"];
const loadingTexts = ["正在理解直播内容……", "正在提炼高价值片段……", "正在生成多平台运营文案……"];
const uploadSteps = ["已读取媒体文件", "正在解析媒体信息", "正在准备截图与切片工作区", "正在请求转写服务", "正在生成内容结构", "准备进入 AI 内容分析"];
const acceptedExtensions = [".mp4", ".mov", ".webm", ".mp3", ".wav", ".m4a"];
const acceptedMimeTypes = ["video/mp4", "video/quicktime", "video/webm", "audio/mpeg", "audio/wav", "audio/x-wav", "audio/mp4", "audio/x-m4a", "audio/webm"];
const asrSegmentSeconds = 25;
const largeMediaSegmentMs = asrSegmentSeconds * 1000;

type AnalyzeTab = "upload" | "text" | "live";
type MediaKind = "video" | "audio";
type TranscribeSource = "asr" | "mock" | "mock_error" | "mock_size_limit";

interface MediaFileInfo {
  name: string;
  size: string;
  sizeBytes: number;
  type: string;
}

interface CapturedFrame {
  id: string;
  time: number;
  image: string;
  label: string;
  useCase: string;
}

interface ClipMarker {
  id: string;
  start: number;
  end: number;
  title: string;
  platform: string;
  note: string;
}

interface TranscribeResponse {
  transcript: string;
  source: TranscribeSource;
  empty?: boolean;
  warning?: string;
  file?: {
    name: string;
    size: number;
    type: string;
  };
}

interface AnalyzeFormProps {
  initialInput: AnalyzeRequest;
  loading: boolean;
  onSubmit: (payload: AnalyzeRequest, source?: InputSource) => void;
  onExample: () => void;
  onClear: () => void;
}

export function AnalyzeForm({ initialInput, loading, onSubmit, onExample, onClear }: AnalyzeFormProps) {
  const [input, setInput] = useState<AnalyzeRequest>(initialInput);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([initialInput.platform || "全平台"]);
  const [activeTab, setActiveTab] = useState<AnalyzeTab>("upload");
  const [mediaFile, setMediaFile] = useState<MediaFileInfo | null>(null);
  const [mediaKind, setMediaKind] = useState<MediaKind | null>(null);
  const [objectUrl, setObjectUrl] = useState("");
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [uploadProcessing, setUploadProcessing] = useState(false);
  const [uploadStepIndex, setUploadStepIndex] = useState(-1);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const [uploadDetail, setUploadDetail] = useState("");
  const [transcribeSource, setTranscribeSource] = useState<TranscribeSource | null>(null);
  const [transcribeWarning, setTranscribeWarning] = useState("");
  const [capturedFrames, setCapturedFrames] = useState<CapturedFrame[]>([]);
  const [clipMarkers, setClipMarkers] = useState<ClipMarker[]>([]);
  const [clipDraft, setClipDraft] = useState({
    start: "0",
    end: "15",
    title: "高价值片段",
    platform: "B站",
    note: "适合二次剪辑分发"
  });
  const [liveDraft, setLiveDraft] = useState({ url: "", id: "", cdn: "" });
  const [loadingIndex, setLoadingIndex] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef("");

  const hasTranscript = input.transcript.trim().length > 0;
  const canSubmitText = hasTranscript && !loading && !uploadProcessing;
  const canSubmitUpload = hasTranscript && Boolean(mediaFile) && !loading && !uploadProcessing;

  useEffect(() => {
    setInput(initialInput);
    setSelectedPlatforms(initialInput.platform ? initialInput.platform.split("、") : ["全平台"]);
    if (initialInput.transcript.trim()) {
      setActiveTab("text");
    }
  }, [initialInput]);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setInterval(() => {
      setLoadingIndex((current) => (current + 1) % loadingTexts.length);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const platformValue = useMemo(() => {
    if (selectedPlatforms.includes("全平台")) return "全平台";
    return selectedPlatforms.join("、") || "全平台";
  }, [selectedPlatforms]);

  const update = (field: keyof AnalyzeRequest, value: string) => {
    setInput((current) => ({ ...current, [field]: value }));
  };

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms((current) => {
      if (platform === "全平台") return ["全平台"];
      const withoutAll = current.filter((item) => item !== "全平台");
      const next = withoutAll.includes(platform)
        ? withoutAll.filter((item) => item !== platform)
        : [...withoutAll, platform];
      return next.length ? next : ["全平台"];
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  const formatTime = (seconds: number) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const rest = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
  };

  const getMediaKind = (file: File): MediaKind | null => {
    const lowerName = file.name.toLowerCase();
    if (file.type.startsWith("video") || [".mp4", ".mov", ".webm"].some((extension) => lowerName.endsWith(extension))) return "video";
    if (file.type.startsWith("audio") || [".mp3", ".wav", ".m4a"].some((extension) => lowerName.endsWith(extension))) return "audio";
    return null;
  };

  const isAcceptedFile = (file: File) => {
    const lowerName = file.name.toLowerCase();
    return acceptedMimeTypes.includes(file.type) || acceptedExtensions.some((extension) => lowerName.endsWith(extension));
  };

  const wait = (durationMs: number) =>
    new Promise((resolve) => {
      window.setTimeout(resolve, durationMs);
    });

  const buildFallbackTitle = (fileName: string) => `${fileName.replace(/\.[^.]+$/, "") || "直播回放"} 内容运营分析`;

  const transcribeMediaFile = async (file: File): Promise<TranscribeResponse> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("language", "zh");

    const response = await fetch("/api/transcribe", {
      method: "POST",
      body: formData
    });

    const data = (await response.json().catch(() => null)) as (Partial<TranscribeResponse> & { error?: string; detail?: string }) | null;

    if (!response.ok || !data) {
      throw new Error(data?.detail ? `${data.error || "转写服务失败"}：${data.detail}` : data?.error || "转写服务不可用，未获得真实识别结果。");
    }

    if (data.source !== "asr") {
      throw new Error(data.warning || "ASR 未返回真实识别结果，请检查 ASR_API_KEY、ASR_BASE_URL、ASR_MODEL 或文件格式。");
    }

    if (data.empty) {
      return {
        transcript: "",
        source: "asr",
        empty: true,
        warning: data.warning
      };
    }

    if (!data.transcript?.trim()) {
      throw new Error("ASR 返回为空，请确认媒体中包含清晰人声。");
    }

    return {
      transcript: data.transcript.trim(),
      source: "asr",
      empty: false,
      warning: data.warning
    };
  };

  const waitForMediaMetadata = (media: HTMLMediaElement) =>
    new Promise<void>((resolve, reject) => {
      if (Number.isFinite(media.duration) && media.duration > 0) {
        resolve();
        return;
      }

      const cleanup = () => {
        media.removeEventListener("loadedmetadata", handleLoadedMetadata);
        media.removeEventListener("error", handleError);
      };
      const handleLoadedMetadata = () => {
        cleanup();
        resolve();
      };
      const handleError = () => {
        cleanup();
        reject(new Error("浏览器无法读取该媒体文件。请换成 mp4、mov、webm、mp3、wav 或 m4a。"));
      };
      media.addEventListener("loadedmetadata", handleLoadedMetadata);
      media.addEventListener("error", handleError);
    });

  const downsampleBuffer = (buffer: Float32Array, inputSampleRate: number, outputSampleRate: number) => {
    if (outputSampleRate === inputSampleRate) return buffer;
    if (outputSampleRate > inputSampleRate) {
      throw new Error("输出采样率不能高于输入采样率。");
    }

    const sampleRateRatio = inputSampleRate / outputSampleRate;
    const newLength = Math.round(buffer.length / sampleRateRatio);
    const result = new Float32Array(newLength);
    let offsetResult = 0;
    let offsetBuffer = 0;

    while (offsetResult < result.length) {
      const nextOffsetBuffer = Math.round((offsetResult + 1) * sampleRateRatio);
      let accumulator = 0;
      let count = 0;

      for (let index = offsetBuffer; index < nextOffsetBuffer && index < buffer.length; index += 1) {
        accumulator += buffer[index];
        count += 1;
      }

      result[offsetResult] = count ? accumulator / count : 0;
      offsetResult += 1;
      offsetBuffer = nextOffsetBuffer;
    }

    return result;
  };

  const encodeWav = (samples: Float32Array, sampleRate: number) => {
    const bytesPerSample = 2;
    const blockAlign = bytesPerSample;
    const buffer = new ArrayBuffer(44 + samples.length * bytesPerSample);
    const view = new DataView(buffer);

    const writeString = (offset: number, value: string) => {
      for (let index = 0; index < value.length; index += 1) {
        view.setUint8(offset + index, value.charCodeAt(index));
      }
    };

    writeString(0, "RIFF");
    view.setUint32(4, 36 + samples.length * bytesPerSample, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, samples.length * bytesPerSample, true);

    let offset = 44;
    for (let index = 0; index < samples.length; index += 1) {
      const sample = Math.max(-1, Math.min(1, samples[index]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }

    return new Blob([view], { type: "audio/wav" });
  };

  const recordWavSegment = (media: HTMLMediaElement, audioContext: AudioContext, source: MediaElementAudioSourceNode, durationMs: number) =>
    new Promise<Blob>((resolve, reject) => {
      const chunks: Float32Array[] = [];
      const processor = audioContext.createScriptProcessor(4096, 2, 1);
      const silentGain = audioContext.createGain();
      let stopped = false;

      silentGain.gain.value = 0;

      const stopRecorder = () => {
        if (stopped) return;
        stopped = true;
        media.pause();
        try {
          source.disconnect(processor);
        } catch {
          // The node may already be disconnected when the media element ends.
        }
        processor.disconnect();
        silentGain.disconnect();
        media.removeEventListener("ended", stopRecorder);
      };

      processor.onaudioprocess = (event) => {
        if (stopped) return;
        const inputBuffer = event.inputBuffer;
        const channelCount = inputBuffer.numberOfChannels;
        const frameCount = inputBuffer.length;
        const mixed = new Float32Array(frameCount);

        for (let channel = 0; channel < channelCount; channel += 1) {
          const data = inputBuffer.getChannelData(channel);
          for (let index = 0; index < frameCount; index += 1) {
            mixed[index] += data[index] / channelCount;
          }
        }

        chunks.push(mixed);
      };

      source.connect(processor);
      processor.connect(silentGain);
      silentGain.connect(audioContext.destination);
      media.addEventListener("ended", stopRecorder, { once: true });

      const timer = window.setTimeout(() => {
        stopRecorder();
        try {
          const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
          const merged = new Float32Array(totalLength);
          let offset = 0;

          for (const chunk of chunks) {
            merged.set(chunk, offset);
            offset += chunk.length;
          }

          const outputSampleRate = Math.min(16000, audioContext.sampleRate);
          const downsampled = downsampleBuffer(merged, audioContext.sampleRate, outputSampleRate);
          resolve(encodeWav(downsampled, outputSampleRate));
        } catch (error) {
          reject(error);
        } finally {
          window.clearTimeout(timer);
        }
      }, durationMs);

      media.play().catch(() => {
        window.clearTimeout(timer);
        stopRecorder();
        reject(new Error("浏览器阻止了自动播放，无法抽取音频。请点击媒体播放器播放一次后重新选择文件或重试。"));
      });
    });

  const transcribeLargeMediaFile = async (file: File, kind: MediaKind) => {
    const AudioContextClass =
      window.AudioContext ||
      (window as Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextClass) {
      throw new Error("当前浏览器不支持 Web Audio，无法在本地抽取音频分段。请使用 Chrome 或 Edge。");
    }

    const media = document.createElement(kind === "video" ? "video" : "audio");
    const objectUrlForAsr = URL.createObjectURL(file);
    const audioContext = new AudioContextClass();
    const transcripts: string[] = [];

    media.src = objectUrlForAsr;
    media.preload = "metadata";
    media.volume = 1;
    media.style.position = "fixed";
    media.style.left = "-9999px";
    media.style.width = "1px";
    media.style.height = "1px";
    if (media instanceof HTMLVideoElement) {
      media.playsInline = true;
    }
    document.body.appendChild(media);

    try {
      await waitForMediaMetadata(media);
      const mediaDuration = media.duration;

      if (!Number.isFinite(mediaDuration) || mediaDuration <= 0) {
        throw new Error("无法识别媒体时长，不能进行真实分段转写。");
      }

      await audioContext.resume();
      const source = audioContext.createMediaElementSource(media);
      const totalSegments = Math.ceil((mediaDuration * 1000) / largeMediaSegmentMs);
      let segmentIndex = 0;

      while (media.currentTime < mediaDuration - 0.5) {
        segmentIndex += 1;
        const remainingMs = Math.max(1000, Math.min(largeMediaSegmentMs, (mediaDuration - media.currentTime) * 1000));
        const startSecond = Math.round(media.currentTime);
        const endSecond = Math.min(Math.round(media.currentTime + remainingMs / 1000), Math.round(mediaDuration));

        setUploadDetail(`正在本地抽取第 ${segmentIndex}/${totalSegments} 段音频（${startSecond}s-${endSecond}s），并发送真实 ASR。`);
        setUploadProgress(Math.min(76, Math.round(46 + (segmentIndex / totalSegments) * 28)));

        const blob = await recordWavSegment(media, audioContext, source, remainingMs);
        if (blob.size < 500) {
          throw new Error("抽取到的音频片段为空，请确认文件包含可播放人声。");
        }

        const chunkFile = new File([blob], `${file.name.replace(/\.[^.]+$/, "")}_part_${String(segmentIndex).padStart(3, "0")}.wav`, {
          type: "audio/wav"
        });
        const transcribeResult = await transcribeMediaFile(chunkFile);
        if (transcribeResult.empty || !transcribeResult.transcript.trim()) {
          setUploadDetail(`第 ${segmentIndex}/${totalSegments} 段未识别到有效人声，已跳过并继续后续片段。`);
        } else {
          transcripts.push(`【第 ${segmentIndex} 段 ${startSecond}s-${endSecond}s】\n${transcribeResult.transcript}`);
        }
        setUploadProgress(Math.min(82, Math.round(52 + (segmentIndex / totalSegments) * 30)));
      }

      if (!transcripts.length) {
        throw new Error("真实 ASR 已完成，但所有分段都未识别到有效文本。请确认视频中有人声、音量足够，或检查 ASR 模型是否支持该语言/音频格式。");
      }

      return {
        transcript: transcripts.join("\n\n"),
        duration: mediaDuration
      };
    } finally {
      media.pause();
      media.remove();
      URL.revokeObjectURL(objectUrlForAsr);
      void audioContext.close();
    }
  };

  const buildAutoClips = (transcript: string, mediaDuration: number) => {
    const clipTypes = [
      { title: "核心痛点开场", platform: "抖音", note: "自动识别到痛点表达，适合短视频开头建立共鸣" },
      { title: "产品能力展示", platform: "B站", note: "自动识别到能力/方案说明，适合做功能讲解切片" },
      { title: "数据价值亮点", platform: "小红书", note: "自动识别到效率、成本或结果表达，适合做传播钩子" },
      { title: "客户问题回应", platform: "社群", note: "自动识别到用户关切，适合沉淀 FAQ 和私域答疑" },
      { title: "转化行动建议", platform: "公众号", note: "自动识别到总结和行动方向，适合复盘长文引用" },
      { title: "高光观点片段", platform: "B站", note: "自动识别到观点密度较高，建议作为高光候选" }
    ];
    const scoreKeywords = ["核心", "重点", "痛点", "问题", "价值", "效率", "产品", "能力", "方案", "用户", "客户", "建议", "总结", "转化", "分发", "提升"];
    const segments = Array.from(transcript.matchAll(/【第\s*\d+\s*段\s*(\d+)s-(\d+)s】\s*([\s\S]*?)(?=【第\s*\d+\s*段|\s*$)/g)).map((match, index) => {
      const text = match[3].replace(/\s+/g, "");
      const keywordScore = scoreKeywords.reduce((score, keyword) => score + (text.includes(keyword) ? 1 : 0), 0);
      return {
        start: Number(match[1]),
        end: Number(match[2]),
        text,
        score: keywordScore + Math.min(4, Math.floor(text.length / 60)) + (index === 0 ? 1 : 0)
      };
    });

    if (segments.length) {
      const selected = segments
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .sort((a, b) => a.start - b.start);

      return selected.map((segment, index) => {
        const type = clipTypes[index % clipTypes.length];
        return {
          id: crypto.randomUUID(),
          start: Math.max(0, segment.start),
          end: Math.max(segment.start + 8, segment.end),
          title: type.title,
          platform: type.platform,
          note: `${type.note}。识别依据：${segment.text.slice(0, 34)}${segment.text.length > 34 ? "..." : ""}`
        };
      });
    }

    const normalizedDuration = Math.max(60, Math.round(mediaDuration || 180));
    const segment = Math.max(18, Math.floor(normalizedDuration / (clipTypes.length + 1)));
    const transcriptHint = transcript.replace(/\s+/g, "");

    return clipTypes.map((item, index) => {
      const start = Math.max(0, Math.min(normalizedDuration - 12, index * segment));
      const end = Math.min(normalizedDuration, start + Math.min(45, Math.max(18, segment)));
      return {
        id: crypto.randomUUID(),
        start,
        end,
        title: transcriptHint ? item.title : `自动切片 ${index + 1}`,
        platform: item.platform,
        note: item.note
      };
    });
  };

  const processMediaFile = async (file: File, kind: MediaKind) => {
    setUploadProcessing(true);
    setUploadError("");
    setUploadDetail("媒体已进入浏览器本地工作区，正在初始化视频内容运营流程。");
    setUploadProgress(6);
    setUploadStepIndex(0);
    setTranscribeSource(null);
    setTranscribeWarning("");

    try {
      await wait(450);
      setUploadStepIndex(1);
      setUploadProgress(22);
      setUploadDetail("正在解析媒体信息，读取时长、类型与可预览能力。");
      await wait(650);

      setUploadStepIndex(2);
      setUploadProgress(40);
      setUploadDetail(kind === "video" ? "视频工作区已准备，可截图当前帧并标记高价值片段。" : "音频工作区已准备，可标记高价值时间片段。");
      await wait(650);

      setUploadStepIndex(3);
      setUploadProgress(58);
      setUploadDetail("正在本地抽取音频并分段请求真实 ASR，不再使用预置文本冒充识别结果。");
      const result = await transcribeLargeMediaFile(file, kind);

      setTranscribeSource("asr");
      setTranscribeWarning("");
      setInput((current) => ({
        ...current,
        title: current.title.trim() || buildFallbackTitle(file.name),
        scene: current.scene || "企业产品发布会",
        platform: platformValue,
        transcript: result.transcript
      }));
      setClipMarkers((current) => (current.length ? current : buildAutoClips(result.transcript, result.duration)));

      setUploadStepIndex(4);
      setUploadProgress(82);
      setUploadDetail("真实 ASR 转写完成，已自动生成高光切片候选和内容结构提示。");
      await wait(650);

      setUploadStepIndex(5);
      setUploadProgress(100);
      setUploadDetail("视频结构化工作区已就绪，可以微调截图/切片后生成内容资产。");
    } catch (error) {
      setTranscribeSource("mock_error");
      setTranscribeWarning(error instanceof Error ? error.message : "真实 ASR 未完成，请检查转写服务配置。");
      setInput((current) => ({
        ...current,
        title: current.title.trim() || buildFallbackTitle(file.name),
        platform: platformValue,
        transcript: ""
      }));
      setUploadStepIndex(3);
      setUploadProgress(58);
      setUploadDetail("未获得真实识别结果，已停止自动分析。请检查 ASR 配置或换一个可识别的媒体文件。");
    } finally {
      setUploadProcessing(false);
    }
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!isAcceptedFile(file)) {
      setUploadError("请上传 mp4、mov、webm、mp3、wav 或 m4a 媒体文件。");
      setMediaFile(null);
      setMediaKind(null);
      return;
    }

    const kind = getMediaKind(file);
    if (!kind) {
      setUploadError("无法识别该文件为视频或音频，请更换媒体文件。");
      return;
    }

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    const nextObjectUrl = URL.createObjectURL(file);
    objectUrlRef.current = nextObjectUrl;

    setObjectUrl(nextObjectUrl);
    setMediaKind(kind);
    setMediaFile({
      name: file.name,
      size: formatFileSize(file.size),
      sizeBytes: file.size,
      type: file.type || file.name.split(".").pop()?.toUpperCase() || "未知类型"
    });
    setDuration(0);
    setCurrentTime(0);
    setCapturedFrames([]);
    setClipMarkers([]);
    setActiveTab("upload");
    void processMediaFile(file, kind);
  };

  const handleMetadataLoaded = (element: HTMLMediaElement) => {
    const nextDuration = Number.isFinite(element.duration) ? element.duration : 0;
    setDuration(nextDuration);
    setClipDraft((current) => ({
      ...current,
      start: "0",
      end: String(Math.min(15, Math.max(1, Math.round(nextDuration || 15))))
    }));
    if (element instanceof HTMLVideoElement) {
      window.setTimeout(() => {
        void captureAutoFrames(element, nextDuration);
      }, 350);
    }
  };

  const captureFrameAt = (video: HTMLVideoElement, time: number) =>
    new Promise<CapturedFrame>((resolve, reject) => {
      const previousTime = video.currentTime;
      const cleanup = () => {
        video.removeEventListener("seeked", handleSeeked);
        video.removeEventListener("error", handleError);
      };
      const handleError = () => {
        cleanup();
        reject(new Error("自动关键帧截图失败，视频 seek 失败。"));
      };
      const handleSeeked = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const context = canvas.getContext("2d");
          if (!context) throw new Error("浏览器无法创建 canvas 上下文。");
          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const image = canvas.toDataURL("image/png");
          cleanup();
          video.currentTime = previousTime;
          resolve({
            id: crypto.randomUUID(),
            time,
            image,
            label: `自动关键帧 ${formatTime(time)}`,
            useCase: time < Math.max(1, (duration || video.duration) / 3) ? "封面候选" : "产品展示"
          });
        } catch (error) {
          cleanup();
          reject(error);
        }
      };

      if (!video.videoWidth || !video.videoHeight) {
        reject(new Error("视频画面尚未加载完成，无法自动截图。"));
        return;
      }

      video.addEventListener("seeked", handleSeeked, { once: true });
      video.addEventListener("error", handleError, { once: true });
      video.currentTime = Math.max(0, Math.min(time, Math.max(0, video.duration - 0.2)));
    });

  const captureAutoFrames = async (video: HTMLVideoElement, mediaDuration: number) => {
    if (!mediaDuration || capturedFrames.length > 0 || mediaKind !== "video") return;
    const times = [0.18, 0.5, 0.78].map((ratio) => Math.max(0.5, Math.min(mediaDuration - 0.3, mediaDuration * ratio)));

    try {
      const frames: CapturedFrame[] = [];
      for (const time of times) {
        frames.push(await captureFrameAt(video, time));
      }
      setCapturedFrames((current) => (current.length ? current : frames));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "自动关键帧截图失败，可手动点击截图当前帧。");
    }
  };

  const captureCurrentFrame = () => {
    const video = videoRef.current;
    if (!video || mediaKind !== "video") {
      setUploadError("音频文件暂无画面截图能力。");
      return;
    }

    if (!video.videoWidth || !video.videoHeight) {
      setUploadError("视频画面尚未加载完成，请播放或等待 metadata 加载后再截图。");
      return;
    }

    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("浏览器无法创建 canvas 上下文。");
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const image = canvas.toDataURL("image/png");
      const time = video.currentTime || 0;

      setCapturedFrames((current) => [
        {
          id: crypto.randomUUID(),
          time,
      image,
          label: `关键帧 ${current.length + 1}`,
          useCase: current.length % 2 === 0 ? "封面候选" : "小红书配图"
        },
        ...current
      ]);
      setUploadError("");
    } catch (error) {
      setUploadError(error instanceof Error ? `截图失败：${error.message}` : "截图失败，请确认视频可播放。");
    }
  };

  const updateCapturedFrame = (id: string, field: "label" | "useCase", value: string) => {
    setCapturedFrames((current) => current.map((frame) => (frame.id === id ? { ...frame, [field]: value } : frame)));
  };

  const removeCapturedFrame = (id: string) => {
    setCapturedFrames((current) => current.filter((frame) => frame.id !== id));
  };

  const addClipMarker = () => {
    const start = Number(clipDraft.start);
    const end = Number(clipDraft.end);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
      setUploadError("请填写有效的切片起止时间，结束时间必须大于开始时间。");
      return;
    }

    setClipMarkers((current) => [
      {
        id: crypto.randomUUID(),
        start,
        end,
        title: clipDraft.title.trim() || `内容切片 ${current.length + 1}`,
        platform: clipDraft.platform,
        note: clipDraft.note.trim() || "适合二次分发"
      },
      ...current
    ]);
    setUploadError("");
  };

  const jumpToClip = async (clip: ClipMarker) => {
    const media = mediaKind === "video" ? videoRef.current : audioRef.current;
    if (!media) return;
    media.currentTime = clip.start;
    setCurrentTime(clip.start);
    try {
      await media.play();
    } catch {
      // Some browsers require a fresh user gesture; positioning still works.
    }
  };

  const removeClip = (id: string) => {
    setClipMarkers((current) => current.filter((clip) => clip.id !== id));
  };

  const setClipTimeFromCurrent = (field: "start" | "end") => {
    const media = mediaKind === "video" ? videoRef.current : audioRef.current;
    const time = media?.currentTime ?? currentTime;
    setClipDraft((current) => ({ ...current, [field]: String(Math.max(0, Math.round(time))) }));
  };

  const buildEnrichedTranscript = () => {
    const frameLines = capturedFrames.length
      ? capturedFrames
          .slice()
          .reverse()
          .map((frame) => `- ${formatTime(frame.time)}：${frame.useCase}，${frame.label}${frame.image ? "" : "（自动关键帧候选，待截图确认）"}`)
          .join("\n")
      : "- 暂无截图标记";

    const clipLines = clipMarkers.length
      ? clipMarkers
          .slice()
          .reverse()
          .map((clip) => `- ${formatTime(clip.start)}-${formatTime(clip.end)}：${clip.title}，适合${clip.platform}，${clip.note}`)
          .join("\n")
      : "- 暂无切片标记";

    return `原始转写文本：\n${input.transcript.trim()}\n\n视频截图信息：\n${frameLines}\n\n视频切片标记：\n${clipLines}`;
  };

  const getUploadSource = (): InputSource => {
    if (mediaKind === "audio") return "audio_asr";
    return "video_asr";
  };

  const runTextAnalyze = () => {
    if (!canSubmitText) return;
    onSubmit({ ...input, platform: platformValue }, "text");
  };

  const runUploadAnalyze = () => {
    if (!canSubmitUpload) {
      setUploadError("需要先完成转写或填写转写文本，才能生成内容资产。");
      return;
    }
    onSubmit(
      {
        ...input,
        platform: platformValue,
        transcript: buildEnrichedTranscript()
      },
      getUploadSource()
    );
  };

  const tabClass = (tab: AnalyzeTab) =>
    `focus-ring flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
      activeTab === tab
        ? "bg-brand-gradient text-white shadow-soft"
        : "border border-line bg-white text-muted hover:border-blue-200 hover:bg-cloud hover:text-ink"
    }`;

  const transcribeSourceLabel =
    transcribeSource === "asr"
      ? "真实 ASR 转写"
      : transcribeSource === "mock_size_limit"
        ? "未获得真实 ASR"
        : transcribeSource === "mock_error"
          ? "真实 ASR 失败"
          : transcribeSource === "mock"
            ? "未配置 ASR"
            : "等待转写";

  return (
    <section id="analyze" className="section-shell py-14">
      <div className="card overflow-hidden rounded-[28px]">
        <div className="border-b border-line bg-gradient-to-r from-blue-50 via-white to-violet-50 px-5 py-6 md:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand-blue">Try It Now</p>
          <h2 className="mt-3 text-3xl font-black text-ink md:text-4xl">视频内容运营工作台</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-muted">
            上传直播回放后可预览媒体、自动生成关键帧候选和高光切片候选，并通过真实 ASR 进入 AI 内容运营分析。
          </p>
        </div>

        <form
          className="grid gap-5 p-5 md:p-8"
          onSubmit={(event) => {
            event.preventDefault();
            if (activeTab === "upload") {
              runUploadAnalyze();
            } else {
              runTextAnalyze();
            }
          }}
        >
          <div className="grid gap-2 rounded-2xl bg-cloud p-2 md:grid-cols-3">
            <button type="button" className={tabClass("upload")} onClick={() => setActiveTab("upload")}>
              <UploadCloud size={17} />
              上传视频/音频
            </button>
            <button type="button" className={tabClass("text")} onClick={() => setActiveTab("text")}>
              <FileText size={17} />
              粘贴转写文本
            </button>
            <button type="button" className={tabClass("live")} onClick={() => setActiveTab("live")}>
              <Radio size={17} />
              直播流接入
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-[1.2fr_0.8fr]">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">直播标题</span>
              <input
                className="focus-ring w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink transition focus:border-brand-blue"
                value={input.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="例如：企业直播如何用 AI 提升内容复用和转化效率"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">直播场景</span>
              <select
                className="focus-ring w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink transition focus:border-brand-blue"
                value={input.scene}
                onChange={(event) => update("scene", event.target.value)}
              >
                {scenes.map((scene) => (
                  <option key={scene}>{scene}</option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <span className="mb-2 block text-sm font-semibold text-ink">目标平台</span>
            <div className="flex flex-wrap gap-2">
              {platforms.map((platform) => {
                const active = selectedPlatforms.includes(platform);
                return (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => togglePlatform(platform)}
                    className={`focus-ring rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? "border-transparent bg-brand-gradient text-white shadow-soft"
                        : "border-line bg-white text-muted hover:border-blue-200 hover:text-ink"
                    }`}
                  >
                    {platform}
                  </button>
                );
              })}
            </div>
          </div>

          {activeTab === "upload" ? (
            <div className="grid items-start gap-5 xl:grid-cols-[1.05fr_0.95fr]">
              <div className="grid content-start gap-5">
                <label
                  className={`focus-ring flex cursor-pointer rounded-2xl border border-dashed border-blue-200 bg-gradient-to-br from-blue-50 via-white to-violet-50 px-5 text-center transition hover:border-brand-blue ${
                    mediaFile ? "min-h-[88px] flex-row items-center justify-start gap-4 py-4 text-left" : "min-h-[170px] flex-col items-center justify-center py-7"
                  }`}
                >
                  <UploadCloud size={mediaFile ? 26 : 36} className="shrink-0 text-brand-blue" />
                  <span className={mediaFile ? "grid gap-1" : ""}>
                    <span className={`${mediaFile ? "text-base" : "mt-4 text-lg"} block font-black text-ink`}>
                      {mediaFile ? "更换视频或音频文件" : "选择视频或音频文件"}
                    </span>
                    <span className={`${mediaFile ? "mt-0" : "mt-2"} block text-sm leading-6 text-muted`}>
                      {mediaFile ? "当前文件已载入，可继续预览、截图和切片；点击这里重新选择。" : "支持 mp4 / mov / webm / mp3 / wav / m4a，选择后会立即生成本地预览。"}
                    </span>
                  </span>
                  <input
                    className="sr-only"
                    type="file"
                    accept=".mp4,.mov,.webm,.mp3,.wav,.m4a,video/mp4,video/quicktime,video/webm,audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/x-m4a,audio/webm"
                    disabled={loading || uploadProcessing}
                    onChange={(event) => handleFileChange(event.target.files?.[0])}
                  />
                </label>

                <div className="rounded-2xl border border-line bg-white p-4">
                  {objectUrl && mediaKind === "video" ? (
                    <video
                      ref={videoRef}
                      src={objectUrl}
                      controls
                      playsInline
                      className="aspect-video w-full rounded-xl bg-slate-950 object-contain"
                      onLoadedMetadata={(event) => handleMetadataLoaded(event.currentTarget)}
                      onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                      onError={() => setUploadError("视频 metadata 加载失败，请更换浏览器可播放的媒体文件。")}
                    />
                  ) : objectUrl && mediaKind === "audio" ? (
                    <div className="rounded-xl bg-slate-950 p-5">
                      <div className="mb-4 flex items-center gap-3 text-white">
                        <FileAudio size={22} />
                        <span className="font-bold">音频预览</span>
                      </div>
                      <audio
                        ref={audioRef}
                        src={objectUrl}
                        controls
                        className="w-full"
                        onLoadedMetadata={(event) => handleMetadataLoaded(event.currentTarget)}
                        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
                        onError={() => setUploadError("音频 metadata 加载失败，请更换浏览器可播放的媒体文件。")}
                      />
                    </div>
                  ) : (
                    <div className="flex min-h-[260px] items-center justify-center rounded-xl bg-cloud text-center text-sm leading-6 text-muted">
                      上传视频后这里会显示真实播放器，支持播放、暂停和拖动进度条。
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
                    <span>
                      当前时间 {formatTime(currentTime)} / {duration ? formatTime(duration) : "--:--"}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={captureCurrentFrame}
                        disabled={mediaKind !== "video"}
                        className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2 font-semibold text-ink transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted"
                      >
                        <Camera size={16} />
                        截图当前帧
                      </button>
                      <button
                        type="button"
                        onClick={() => setClipTimeFromCurrent("start")}
                        disabled={!mediaFile}
                        className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2 font-semibold text-ink transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted"
                      >
                        <Clock size={16} />
                        设为 start
                      </button>
                      <button
                        type="button"
                        onClick={() => setClipTimeFromCurrent("end")}
                        disabled={!mediaFile}
                        className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-4 py-2 font-semibold text-ink transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-muted"
                      >
                        <Clock size={16} />
                        设为 end
                      </button>
                    </div>
                  </div>
                  {mediaKind === "audio" ? (
                    <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-700">音频文件暂无画面截图能力。</p>
                  ) : null}
                </div>

                <div className="rounded-2xl border border-line bg-white p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                      <Scissors size={19} />
                    </span>
                    <h3 className="font-black text-ink">时间切片标记器</h3>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold text-muted">Start time（秒）</span>
                      <input
                        type="number"
                        min="0"
                        className="focus-ring w-full rounded-xl border border-line px-3 py-2 text-sm"
                        value={clipDraft.start}
                        onChange={(event) => setClipDraft((current) => ({ ...current, start: event.target.value }))}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold text-muted">End time（秒）</span>
                      <input
                        type="number"
                        min="0"
                        className="focus-ring w-full rounded-xl border border-line px-3 py-2 text-sm"
                        value={clipDraft.end}
                        onChange={(event) => setClipDraft((current) => ({ ...current, end: event.target.value }))}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold text-muted">切片标题</span>
                      <input
                        className="focus-ring w-full rounded-xl border border-line px-3 py-2 text-sm"
                        value={clipDraft.title}
                        onChange={(event) => setClipDraft((current) => ({ ...current, title: event.target.value }))}
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-bold text-muted">推荐平台</span>
                      <select
                        className="focus-ring w-full rounded-xl border border-line px-3 py-2 text-sm"
                        value={clipDraft.platform}
                        onChange={(event) => setClipDraft((current) => ({ ...current, platform: event.target.value }))}
                      >
                        {clipPlatforms.map((platform) => (
                          <option key={platform}>{platform}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block md:col-span-2">
                      <span className="mb-1 block text-xs font-bold text-muted">简短说明</span>
                      <input
                        className="focus-ring w-full rounded-xl border border-line px-3 py-2 text-sm"
                        value={clipDraft.note}
                        onChange={(event) => setClipDraft((current) => ({ ...current, note: event.target.value }))}
                      />
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={addClipMarker}
                    disabled={!mediaFile}
                    className="focus-ring mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-4 py-3 text-sm font-semibold text-white shadow-soft disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Scissors size={17} />
                    添加切片
                  </button>
                </div>

                <div className="rounded-2xl border border-line bg-white p-5">
                  <h3 className="mb-4 font-black text-ink">切片列表</h3>
                  {clipMarkers.length ? (
                    <div className="grid gap-3">
                      {clipMarkers.map((clip) => (
                        <article key={clip.id} className="rounded-xl border border-line p-4">
                          <button type="button" onClick={() => jumpToClip(clip)} className="focus-ring block w-full text-left">
                            <span className="text-xs font-bold text-brand-blue">
                              {formatTime(clip.start)} - {formatTime(clip.end)}
                            </span>
                            <h4 className="mt-1 font-black text-ink">{clip.title}</h4>
                            <p className="mt-2 text-sm leading-6 text-muted">
                              推荐平台：{clip.platform}。{clip.note}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeClip(clip.id)}
                            className="focus-ring mt-3 inline-flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-muted transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={14} />
                            删除
                          </button>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl bg-cloud p-4 text-sm leading-6 text-muted">添加切片后，可点击任一切片将播放器定位到片段起点。</p>
                  )}
                </div>
              </div>

              <div className="grid content-start gap-5">
                <div className="rounded-2xl border border-line bg-white p-5">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                      <FileAudio size={19} />
                    </span>
                    <h3 className="font-black text-ink">文件信息</h3>
                  </div>
                  {mediaFile ? (
                    <div className="grid gap-3 text-sm">
                      <InfoRow label="文件名" value={mediaFile.name} />
                      <InfoRow label="文件大小" value={mediaFile.size} />
                      <InfoRow label="文件类型" value={mediaFile.type} />
                    </div>
                  ) : (
                    <p className="rounded-xl bg-cloud p-4 text-sm leading-6 text-muted">选择媒体文件后会展示 name / size / type，并创建本地可播放预览。</p>
                  )}
                </div>

                <div className="rounded-2xl border border-line bg-white p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="font-black text-ink">处理流程</h3>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand-blue">{transcribeSourceLabel}</span>
                  </div>
                  <div className="mb-4 h-2 overflow-hidden rounded-full bg-cloud">
                    <div className="h-full rounded-full bg-brand-gradient transition-all duration-500" style={{ width: `${uploadProgress}%` }} />
                  </div>
                  {uploadDetail ? <p className="mb-4 rounded-xl bg-blue-50 p-3 text-sm font-semibold leading-6 text-brand-blue">{uploadDetail}</p> : null}
                  {transcribeWarning ? (
                    <p className="mb-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm font-semibold leading-6 text-amber-700">
                      <AlertTriangle className="mt-0.5 shrink-0" size={16} />
                      {transcribeWarning}
                    </p>
                  ) : null}
                  <div className="space-y-2">
                    {uploadSteps.map((step, index) => {
                      const done = uploadStepIndex > index;
                      const active = uploadStepIndex === index && uploadProcessing;
                      return (
                        <div
                          key={step}
                          className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm ${
                            active || done ? "border-blue-100 bg-blue-50/60 text-ink" : "border-line bg-white text-muted"
                          }`}
                        >
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-black ${
                              done ? "bg-brand-gradient text-white" : active ? "bg-white text-brand-blue" : "bg-slate-100 text-muted"
                            }`}
                          >
                            {active ? <Loader2 size={14} className="animate-spin" /> : done ? <CheckCircle2 size={14} /> : index + 1}
                          </span>
                          {step}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-line bg-white p-5">
                  <h3 className="mb-4 font-black text-ink">关键帧截图列表</h3>
                  {capturedFrames.length ? (
                    <div className="grid gap-3">
                      {capturedFrames.map((frame) => (
                        <article key={frame.id} className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-[108px_1fr]">
                          <img src={frame.image} alt={frame.label} className="aspect-video w-full rounded-lg bg-slate-100 object-cover" />
                          <div className="grid gap-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-brand-blue">{formatTime(frame.time)}</span>
                              <button
                                type="button"
                                onClick={() => removeCapturedFrame(frame.id)}
                                className="focus-ring inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-xs font-semibold text-muted transition hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 size={13} />
                                删除
                              </button>
                            </div>
                            <input
                              className="focus-ring rounded-lg border border-line px-3 py-2 text-sm"
                              value={frame.label}
                              onChange={(event) => updateCapturedFrame(frame.id, "label", event.target.value)}
                            />
                            <select
                              className="focus-ring rounded-lg border border-line px-3 py-2 text-sm"
                              value={frame.useCase}
                              onChange={(event) => updateCapturedFrame(frame.id, "useCase", event.target.value)}
                            >
                              {frameUseCases.map((useCase) => (
                                <option key={useCase}>{useCase}</option>
                              ))}
                            </select>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-xl bg-cloud p-4 text-sm leading-6 text-muted">点击“截图当前帧”后，缩略图会出现在这里，并作为内容结构提示参与 AI 分析。</p>
                  )}
                </div>

              </div>

              <div className="xl:col-span-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-ink">转写文本预览</span>
                  <textarea
                    className="focus-ring min-h-[190px] w-full resize-y rounded-2xl border border-line bg-white px-4 py-4 text-sm leading-7 text-ink transition focus:border-brand-blue"
                    value={input.transcript}
                    onChange={(event) => update("transcript", event.target.value)}
                    placeholder="上传媒体后会自动填入真实 ASR 转写，也可以在这里手动修订。"
                  />
                </label>
                {uploadError ? <p className="mt-3 break-words rounded-xl bg-red-50 p-3 text-sm font-semibold leading-6 text-red-600">{uploadError}</p> : null}
              </div>
            </div>
          ) : null}

          {activeTab === "text" ? (
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-ink">直播转写文本</span>
              <textarea
                className="focus-ring min-h-[260px] w-full resize-y rounded-2xl border border-line bg-white px-4 py-4 text-sm leading-7 text-ink transition focus:border-brand-blue"
                value={input.transcript}
                onChange={(event) => update("transcript", event.target.value)}
                placeholder="请粘贴直播、会议、宣讲或课程转写文本。文本为空时不会提交。"
              />
            </label>
          ) : null}

          {activeTab === "live" ? (
            <div className="rounded-2xl border border-line bg-white p-5">
              <div className="grid gap-5 md:grid-cols-3">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-ink">直播 URL</span>
                  <input
                    className="focus-ring w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink"
                    value={liveDraft.url}
                    onChange={(event) => setLiveDraft((current) => ({ ...current, url: event.target.value }))}
                    placeholder="https://live.example.com/stream/..."
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-ink">直播 ID</span>
                  <input
                    className="focus-ring w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink"
                    value={liveDraft.id}
                    onChange={(event) => setLiveDraft((current) => ({ ...current, id: event.target.value }))}
                    placeholder="live_session_id"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold text-ink">CDN 回放地址</span>
                  <input
                    className="focus-ring w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink"
                    value={liveDraft.cdn}
                    onChange={(event) => setLiveDraft((current) => ({ ...current, cdn: event.target.value }))}
                    placeholder="https://cdn.example.com/replay.mp4"
                  />
                </label>
              </div>
              <div className="mt-5 rounded-2xl bg-gradient-to-r from-blue-50 to-violet-50 p-5 text-sm leading-7 text-ink">
                后续将接入百度智能云直播云 / RTC / CDN，实现实时直播分析
              </div>
              <button
                type="button"
                disabled
                className="mt-5 inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-5 py-3 font-semibold text-slate-500"
              >
                <Radio size={18} />
                直播流接入 Coming Soon
              </button>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-h-6 text-sm text-muted">
              {uploadProcessing ? (
                <span className="inline-flex items-center gap-2 text-brand-blue">
                  <Loader2 size={16} className="animate-spin" />
                  正在转写并构建视频内容结构……
                </span>
              ) : loading ? (
                <span className="inline-flex items-center gap-2 text-brand-blue">
                  <Loader2 size={16} className="animate-spin" />
                  {loadingTexts[loadingIndex]}
                </span>
              ) : hasTranscript ? (
                `已输入约 ${input.transcript.trim().length} 个字符`
              ) : (
                "上传视频/音频或粘贴转写文本后即可生成内容资产。"
              )}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={activeTab === "upload" ? !canSubmitUpload : !canSubmitText}
                className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gradient px-5 py-3 font-semibold text-white shadow-soft transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : activeTab === "upload" ? <Play size={18} /> : <WandSparkles size={18} />}
                {activeTab === "upload" ? "基于转写结果生成内容资产" : "生成内容资产"}
              </button>
              <button
                type="button"
                onClick={onExample}
                className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 py-3 font-semibold text-ink shadow-sm transition hover:bg-cloud"
              >
                <FileText size={18} />
                填入示例
              </button>
              <button
                type="button"
                onClick={onClear}
                className="focus-ring inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 py-3 font-semibold text-muted shadow-sm transition hover:bg-cloud hover:text-ink"
              >
                <Eraser size={18} />
                清空内容
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-cloud p-3">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-1 break-all font-bold text-ink">{value}</p>
    </div>
  );
}
