import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Nutrition lookup API - analyzes food and returns nutritional information
  app.post("/api/nutrition/lookup", async (req, res) => {
    try {
      const { foodName } = req.body;
      
      if (!foodName || typeof foodName !== "string") {
        return res.status(400).json({ error: "음식 이름을 입력해주세요" });
      }

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: `당신은 영양 정보 전문가입니다. 사용자가 음식 이름을 입력하면 해당 음식의 1인분 기준 영양 정보를 JSON 형식으로 반환합니다.
            
반드시 다음 형식으로만 응답하세요:
{
  "name": "음식 이름",
  "serving": "1인분 기준 (예: 1공기, 100g, 1개)",
  "calories": 숫자,
  "protein": 숫자,
  "carbs": 숫자,
  "fat": 숫자
}

숫자는 모두 정수로 반환하세요. calories는 kcal, protein/carbs/fat은 g 단위입니다.
음식을 인식할 수 없으면 {"error": "음식을 찾을 수 없습니다"} 형식으로 응답하세요.`
          },
          {
            role: "user",
            content: foodName
          }
        ],
        temperature: 0.3,
        max_tokens: 200,
      });

      const content = response.choices[0]?.message?.content || "";
      
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const nutritionData = JSON.parse(jsonMatch[0]);
          return res.json(nutritionData);
        }
        return res.status(500).json({ error: "영양 정보를 파싱할 수 없습니다" });
      } catch {
        return res.status(500).json({ error: "영양 정보를 파싱할 수 없습니다" });
      }
    } catch (error) {
      console.error("Nutrition lookup error:", error);
      return res.status(500).json({ error: "영양 정보를 가져오는 중 오류가 발생했습니다" });
    }
  });

  return httpServer;
}
