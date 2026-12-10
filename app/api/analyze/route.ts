import { google } from "@ai-sdk/google";
import { generateText } from "ai";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { scope, summary } = body;

    const prompt = `당신은 인천대학교 교과목 데이터 분석 전문가입니다.
아래 요약 데이터를 바탕으로 "${scope}" 범위의 교과목 및 수강 데이터를 한국어로 간결하고 통찰력 있게 분석해주세요.

[데이터 요약]
${JSON.stringify(summary, null, 2)}

[작성 형식]
### 1. 핵심 요약 (Executive Summary)
- 총 강좌 수, 총 수강인원, 평균 수강률, 원어강의 비율을 중심으로 핵심 요약

### 2. 수강 및 이수구분 특징
- 이수구분별 강좌 수와 평균 수강인원 편차, 원어강의 비율 특징

### 3. 수업 운영 및 시간표 패턴
- 요일별/시간대별 개설 현황 및 학점/수업유형 특징`;

    const { text } = await generateText({
      model: google("gemini-3.1-flash-lite-preview"),
      prompt,
    });

    return NextResponse.json({ analysis: text });
  } catch (error) {
    console.error("AI analysis error:", error);
    return NextResponse.json(
      {
        error:
          "AI 분석 중 오류가 발생했습니다. GOOGLE_GENERATIVE_AI_API_KEY 설정을 확인해주세요.",
      },
      { status: 500 }
    );
  }
}
