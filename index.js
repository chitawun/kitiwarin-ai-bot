require("dotenv").config();

const express = require("express");
const line = require("@line/bot-sdk");
const askAI = require("./ai");
const SYSTEM_PROMPT = require("./prompt");
const dotenv = require("dotenv");

dotenv.config();
const lineConfig = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET
};

const client = new line.Client(lineConfig);
const app = express();

app.post("/webhook", line.middleware(lineConfig), async (req, res) => {
  try {
    const event = req.body.events?.[0];

    // รับเฉพาะข้อความ
    if (!event || event.type !== "message" || event.message.type !== "text") {
      return res.sendStatus(200);
    }

    const text = event.message.text.trim();
    const sourceType = event.source.type;

    // ===== กลุ่ม / ห้อง: ต้องขึ้นต้นด้วย /ai เท่านั้น =====
    if (["group", "room"].includes(sourceType)) {
      if (!text.startsWith("/ai")) {
        return res.sendStatus(200); // เงียบสนิท
      }
    }

    // ===== เช็กโหมดคำตอบ =====
    const isLong = text.startsWith("/ai long");
    const cleanText = text
      .replace("/ai long", "")
      .replace("/ai", "")
      .trim();

    if (!cleanText) return res.sendStatus(200);

    const answerStyle = isLong
      ? "อธิบายละเอียด เป็นข้อ ๆ ยาวพอเข้าใจ"
      : "ตอบสั้น กระชับ ไม่เกิน 3 บรรทัด";

    const fullPrompt = `
${SYSTEM_PROMPT}

คุณคือ "กิติวรินท AI"

กฎเหล็ก:
- ห้ามเริ่มคุยเอง
- ตอบเฉพาะคำถาม
- ไม่ชวนคุย
- ไม่ตอบอารมณ์หรือบทสนทนาลอย ๆ

ลักษณะการตอบ:
- สุภาพ
- ${answerStyle}

คำถาม:
${cleanText}
`;

    const reply = await askAI(fullPrompt);

    if (!reply || reply.trim() === "") {
      return res.sendStatus(200);
    }

    await client.replyMessage(event.replyToken, {
      type: "text",
      text: reply
    });

    res.sendStatus(200);
  } catch (err) {
    console.error("ERROR:", err);
    res.sendStatus(200); // LINE ห้าม 500
  }
});

app.listen(3000, () => {
  console.log("🚀 Server running on port 3000");
});
