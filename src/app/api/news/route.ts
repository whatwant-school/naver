import { GoogleGenAI, Type } from "@google/genai";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");
  const period = searchParams.get("period"); // 'today', 'week', 'custom'

  if (!query) {
    return NextResponse.json({ error: "검색어를 입력해주세요." }, { status: 400 });
  }

  try {
    const naverClientId = process.env.NAVER_CLIENT_ID;
    const naverClientSecret = process.env.NAVER_CLIENT_SECRET;
    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (!naverClientId || !naverClientSecret || !geminiApiKey) {
      return NextResponse.json({ error: "서버 설정(API 키)이 누락되었습니다." }, { status: 500 });
    }

    // Naver News API call
    let naverQuery = query;
    let display = 20;
    let sort = "sim"; // sim: 유사도, date: 날짜순

    if (period === "today" || period === "week") {
      sort = "date"; // 최신 뉴스 위주로 조회
    }

    const naverUrl = `https://openapi.naver.com/v1/search/news.json?query=${encodeURIComponent(naverQuery)}&display=${display}&sort=${sort}`;
    const naverResponse = await fetch(naverUrl, {
      headers: {
        "X-Naver-Client-Id": naverClientId,
        "X-Naver-Client-Secret": naverClientSecret,
      },
    });

    if (!naverResponse.ok) {
      const err = await naverResponse.text();
      console.error("Naver API Error:", err);
      return NextResponse.json({ error: "네이버 뉴스 검색 중 오류가 발생했습니다." }, { status: naverResponse.status });
    }

    const naverData = await naverResponse.json();
    
    if (!naverData.items || naverData.items.length === 0) {
      return NextResponse.json({ error: "검색된 뉴스가 없습니다." }, { status: 404 });
    }

    // Remove HTML tags and combine content
    const cleanHtml = (str: string) => 
      str.replace(/<[^>]*>?/gm, "")
         .replace(/&quot;/g, '"')
         .replace(/&amp;/g, '&')
         .replace(/&lt;/g, '<')
         .replace(/&gt;/g, '>')
         .replace(/&apos;/g, "'")
         .replace(/<b>/g, "")
         .replace(/<\/b>/g, "");
    
    const combinedNews = naverData.items.map((item: any) => {
      return `제목: ${cleanHtml(item.title)}\n요약: ${cleanHtml(item.description)}`;
    }).join("\n\n");

    // Initialize Gemini
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `
다음은 '${query}'와 관련된 최신 뉴스 기사들입니다. 이 내용들을 바탕으로 다음 정보를 분석해 주세요:
1. 전체 뉴스 요약 (주요 사건이나 흐름을 중심으로 포괄적으로)
2. 가장 중요한 핵심 키워드 5~10개 (단어만)
3. 전체 뉴스의 맥락을 볼 때 감정 상태 (긍정, 부정, 중립)
4. 뉴스가 속한 주요 카테고리들 (예: 경제, 정치, 사회, IT/과학 등)
5. 트렌드 인사이트 (이 뉴스들이 시사하는 바와 향후 전망)

뉴스 데이터:
${combinedNews}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "뉴스 전체 내용을 아우르는 종합 요약문" },
            keywords: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "핵심 키워드 리스트"
            },
            sentiment: { 
              type: Type.STRING, 
              description: "뉴스들의 전체적인 감정: '긍정', '부정', '중립' 중 하나"
            },
            categories: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "뉴스 카테고리 (예: 경제, IT/과학 등)"
            },
            trendInsight: {
              type: Type.STRING,
              description: "뉴스를 통해 알 수 있는 트렌드 및 향후 전망 인사이트"
            }
          },
          required: ["summary", "keywords", "sentiment", "categories", "trendInsight"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Gemini returned empty text");
    }

    const aiAnalysis = JSON.parse(resultText);

    return NextResponse.json({
      originalNews: naverData.items.map((i: any) => ({
        title: cleanHtml(i.title),
        link: i.link,
        pubDate: i.pubDate,
      })),
      analysis: aiAnalysis
    });

  } catch (error: any) {
    console.error("API Route Error:", error);
    return NextResponse.json({ error: "분석 중 오류가 발생했습니다.", details: error.message }, { status: 500 });
  }
}
