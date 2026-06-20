import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 120;

const DEFAULT_ASR_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_ASR_MODEL = "gpt-4o-mini-transcribe";
const DEFAULT_MAX_FILE_MB = 25;
const DEFAULT_TIMEOUT_MS = 120000;

const supportedExtensions = [".mp3", ".mp4", ".mpeg", ".mpga", ".m4a", ".wav", ".webm", ".flac", ".ogg", ".mov"];

function jsonError(message: string, status = 400, detail?: string) {
  return NextResponse.json({ error: message, detail }, { status });
}

function buildMockTranscript(fileName: string) {
  const title = fileName.replace(/\.[^.]+$/, "") || "直播回放";
  return `本次直播回放《${title}》介绍企业如何通过 AI 提升内容运营效率，包括视频摘要生成、关键片段提取、关键帧封面选择、多平台内容分发与运营分析能力。讲解重点覆盖直播内容沉淀、短视频切片、FAQ 复用、销售线索跟进和团队协作流程，适合在小红书、B站、公众号和社群进行二次传播。`;
}

function mockTranscribeResponse(
  file: File,
  source: "mock" | "mock_error" | "mock_size_limit",
  warning?: string
) {
  const extension = getFileExtension(file.name);
  return NextResponse.json({
    transcript: buildMockTranscript(file.name),
    source,
    warning,
    file: {
      name: file.name,
      size: file.size,
      type: file.type || extension.replace(".", "").toUpperCase()
    }
  });
}

function getFileExtension(fileName: string) {
  const index = fileName.lastIndexOf(".");
  return index >= 0 ? fileName.slice(index).toLowerCase() : "";
}

function normalizeTranscriptResponse(payload: unknown) {
  if (typeof payload === "string") return payload.trim();
  if (!payload || typeof payload !== "object") return "";
  const data = payload as {
    text?: unknown;
    transcript?: unknown;
    transcription?: unknown;
    result?: unknown;
    output_text?: unknown;
    data?: unknown;
    choices?: Array<{ message?: { content?: unknown }; text?: unknown }>;
    segments?: Array<{ text?: unknown }>;
  };
  const candidates = [
    data.text,
    data.transcript,
    data.transcription,
    data.result,
    data.output_text,
    data.data && typeof data.data === "object" ? (data.data as { text?: unknown; result?: unknown }).text : undefined,
    data.data && typeof data.data === "object" ? (data.data as { text?: unknown; result?: unknown }).result : undefined,
    data.choices?.[0]?.message?.content,
    data.choices?.[0]?.text,
    Array.isArray(data.segments) ? data.segments.map((segment) => segment.text).filter(Boolean).join("\n") : undefined
  ];
  const text = candidates.find((item) => typeof item === "string" && item.trim());
  if (typeof text === "string") return text.trim();

  const recursiveText = findTextLikeValue(payload);
  return recursiveText;
}

function findTextLikeValue(payload: unknown, depth = 0): string {
  if (depth > 4 || !payload) return "";
  if (typeof payload === "string") return payload.trim();
  if (Array.isArray(payload)) {
    return payload.map((item) => findTextLikeValue(item, depth + 1)).filter(Boolean).join("\n").trim();
  }
  if (typeof payload !== "object") return "";

  const data = payload as Record<string, unknown>;
  const preferredKeys = ["text", "content", "result", "transcript", "transcription", "output", "answer"];

  for (const key of preferredKeys) {
    const value = data[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  for (const value of Object.values(data)) {
    const nested = findTextLikeValue(value, depth + 1);
    if (nested) return nested;
  }

  return "";
}

function describeResponseShape(payload: unknown) {
  if (typeof payload === "string") {
    return payload.slice(0, 500);
  }

  if (!payload || typeof payload !== "object") {
    return String(payload);
  }

  const data = payload as Record<string, unknown>;
  const shape = Object.fromEntries(
    Object.entries(data).map(([key, value]) => {
      if (typeof value === "string") return [key, value.slice(0, 160)];
      if (Array.isArray(value)) return [key, `array(${value.length})`];
      if (value && typeof value === "object") return [key, Object.keys(value as Record<string, unknown>).slice(0, 12)];
      return [key, value];
    })
  );

  return JSON.stringify(shape).slice(0, 800);
}

export async function POST(request: Request) {
  const apiKey = process.env.ASR_API_KEY || process.env.LLM_API_KEY;
  const baseUrl = process.env.ASR_BASE_URL || process.env.LLM_BASE_URL || DEFAULT_ASR_BASE_URL;
  const model = process.env.ASR_MODEL || DEFAULT_ASR_MODEL;
  const maxFileMb = Number(process.env.ASR_MAX_FILE_MB || DEFAULT_MAX_FILE_MB);
  const timeoutMs = Number(process.env.ASR_TIMEOUT_MS || DEFAULT_TIMEOUT_MS);

  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return jsonError("请使用 multipart/form-data 上传媒体文件。");
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const language = String(formData.get("language") || "zh");

    if (!(file instanceof File)) {
      return jsonError("没有收到媒体文件。");
    }

    const extension = getFileExtension(file.name);

    if (!supportedExtensions.includes(extension)) {
      return jsonError("当前转写接口不支持该文件格式。请上传 mp3、mp4、m4a、wav、webm、flac 或 ogg。");
    }

    if (!apiKey || apiKey === "your_api_key") {
      return mockTranscribeResponse(file, "mock", "未配置 ASR_API_KEY，未获得真实识别结果。");
    }

    if (file.size > maxFileMb * 1024 * 1024) {
      return mockTranscribeResponse(file, "mock_size_limit", `文件超过 ${maxFileMb}MB，未进行真实转写。请通过前端分段上传或调大 ASR_MAX_FILE_MB。`);
    }

    const asrFormData = new FormData();
    asrFormData.append("file", file, file.name);
    asrFormData.append("model", model);
    asrFormData.append("response_format", "json");
    if (language) {
      asrFormData.append("language", language);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;

    try {
      response = await fetch(`${baseUrl.replace(/\/$/, "")}/audio/transcriptions`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${apiKey}`
        },
        body: asrFormData
      });
    } catch (error) {
      const message =
        error instanceof Error && error.name === "AbortError"
          ? "转写服务响应超时，请换一个更短的文件或调大 ASR_TIMEOUT_MS。"
          : "转写服务调用失败，请检查 ASR_BASE_URL、ASR_API_KEY 和网络连接。";
      return mockTranscribeResponse(file, "mock_error", `${message} 未获得真实识别结果。`);
    } finally {
      clearTimeout(timeout);
    }

    const responseContentType = response.headers.get("content-type") || "";
    const raw = responseContentType.includes("application/json") ? await response.json() : await response.text();

    if (!response.ok) {
      const detail =
        typeof raw === "string"
          ? raw
          : JSON.stringify(raw).slice(0, 1200);
      return mockTranscribeResponse(file, "mock_error", `转写服务返回错误，未获得真实识别结果。${detail ? `详情：${detail}` : ""}`);
    }

    const transcript = normalizeTranscriptResponse(raw);

    if (!transcript) {
      return NextResponse.json({
        transcript: "",
        empty: true,
        source: "asr",
        model,
        warning: `该音频片段未识别到有效文本，可能是静音、片头音乐、无清晰人声或 ASR 返回空文本。返回结构：${describeResponseShape(raw)}`,
        file: {
          name: file.name,
          size: file.size,
          type: file.type || extension.replace(".", "").toUpperCase()
        }
      });
    }

    return NextResponse.json({
      transcript,
      source: "asr",
      model,
      file: {
        name: file.name,
        size: file.size,
        type: file.type || extension.replace(".", "").toUpperCase()
      }
    });
  } catch (error) {
    console.error("[LiveInsight] transcribe failed", error);
    return jsonError("媒体转写失败，请检查文件和服务配置。", 500);
  }
}
