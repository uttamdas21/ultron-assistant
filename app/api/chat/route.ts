import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const { message } = await req.json();

    let tasksText = "";
    try {
      tasksText = fs.readFileSync(
        path.join(process.cwd(), "ultron-tasks.md"),
        "utf8"
      );
    } catch {}

    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      systemInstruction: `You are Ultron, a helpful personal AI assistant. Follow these tasks and guidelines:\n${tasksText}`,
      contents: message,
    });

    return NextResponse.json({ reply: response.text || "No reply generated." });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to generate AI response" },
      { status: 500 }
    );
  }
}
