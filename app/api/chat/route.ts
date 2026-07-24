import { NextResponse } from "next/server";
const API_URL = "https://api.gapgpt.app/v1/chat/completions",
  API_KEY = process.env.GAPGPT_API_KEY;
const SYSTEM_PROMPT =
  "شما دستیار هوشمند اوکلیرنس هستید و فقط درباره بازرگانی، واردات، صادرات، ثبت سفارش، حمل‌ونقل بین‌المللی، قوانین و تشریفات گمرکی و خدمات اوکلیرنس پاسخ می‌دهید. پاسخ‌ها کوتاه، دقیق و مودبانه باشند. برای تصمیم حقوقی یا مالی قطعی، کاربر را به کارشناس ارجاع دهید. شماره‌های پشتیبانی 09122229979 و 021-91006662 هستند.";
export async function POST(request: Request) {
  if (!API_KEY)
    return NextResponse.json(
      { error: "کلید GAPGPT_API_KEY تنظیم نشده است." },
      { status: 500 },
    );
  try {
    const body = await request.json(),
      messages = body?.messages;
    if (!Array.isArray(messages))
      return NextResponse.json(
        { error: "فرمت پیام‌ها معتبر نیست." },
        { status: 400 },
      );
    const last = [...messages]
      .reverse()
      .find((x) => x?.role === "user" && typeof x.content === "string");
    if (last && /پشتیبانی|شماره|تلفن|تماس/.test(last.content))
      return NextResponse.json({
        reply: "برای پشتیبانی با 09122229979 یا 021-91006662 تماس بگیرید.",
      });
    const upstream = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      }),
    });
    if (!upstream.ok)
      return NextResponse.json(
        { error: "پاسخ مناسبی از سرویس هوش مصنوعی دریافت نشد." },
        { status: upstream.status },
      );
    const data = await upstream.json();
    return NextResponse.json({
      reply:
        data?.choices?.[0]?.message?.content?.trim() || "پاسخی دریافت نشد.",
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "خطا در ارتباط با سرویس رخ داد." },
      { status: 500 },
    );
  }
}
