interface LeadEnvironment {
  RESEND_API_KEY?: string;
  RESEND_FROM?: string;
}

interface PagesContext {
  request: Request;
  env: LeadEnvironment;
}

const SALES_EMAIL = "info@sakww.com";
const DEFAULT_FROM = "SAK WoodWorks <info@sakww.com>";

function json(status: number, body: { ok: boolean; message: string }): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function field(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= maxLength ? trimmed : null;
}

function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== new URL(request.url).origin) {
        return json(403, { ok: false, message: "ไม่สามารถส่งคำขอจากเว็บไซต์นี้ได้" });
      }
    } catch {
      return json(403, { ok: false, message: "ไม่สามารถส่งคำขอจากเว็บไซต์นี้ได้" });
    }
  }

  if (!request.headers.get("Content-Type")?.toLowerCase().includes("application/json")) {
    return json(415, { ok: false, message: "รูปแบบข้อมูลไม่ถูกต้อง" });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return json(400, { ok: false, message: "ข้อมูลคำขอไม่ถูกต้อง" });

  // Silently accept bot-filled honeypots without sending an email.
  if (typeof body.website === "string" && body.website.trim()) {
    return json(200, { ok: true, message: "ส่งคำขอแล้ว" });
  }

  const kind = body.type;
  if (kind !== "quote" && kind !== "sample") {
    return json(400, { ok: false, message: "ประเภทคำขอไม่ถูกต้อง" });
  }

  const name = field(body.name, 90);
  const contact = field(body.contact, 120);
  if (!name || !contact) {
    return json(400, { ok: false, message: "กรุณากรอกชื่อและช่องทางติดต่อให้ครบ" });
  }

  let subject: string;
  let text: string;
  let replyTo: string | undefined;
  if (kind === "quote") {
    const details = field(body.details, 450);
    const province = field(body.province, 80);
    if (!details || !province) {
      return json(400, { ok: false, message: "กรุณากรอกรายละเอียดสินค้าและจังหวัดให้ครบ" });
    }
    subject = "คำขอใบเสนอราคาจากเว็บไซต์ SAK WoodWorks";
    text = [
      "คำขอใบเสนอราคา",
      "ชื่อผู้ติดต่อ: " + name,
      "เบอร์โทรหรืออีเมล: " + contact,
      "ชนิดไม้ ขนาด และจำนวน: " + details,
      "จังหวัดจัดส่ง: " + province,
    ].join("\n");
    if (validEmail(contact)) replyTo = contact;
  } else {
    const product = field(body.product, 180);
    if (!product) return json(400, { ok: false, message: "กรุณาเลือกกลุ่มไม้ที่สนใจ" });
    subject = "คำขอชุดตัวอย่างไม้จากเว็บไซต์ SAK WoodWorks";
    text = [
      "คำขอชุดตัวอย่างไม้จริง / ฝ่ายขาย",
      "กลุ่มไม้ที่สนใจ: " + product,
      "ชื่อ / บริษัท: " + name,
      "เบอร์โทรหรือ LINE ID: " + contact,
    ].join("\n");
  }

  if (!env.RESEND_API_KEY) {
    return json(503, { ok: false, message: "ระบบส่งอีเมลยังตั้งค่าไม่เสร็จ กรุณาติดต่อฝ่ายขายทาง LINE" });
  }

  const emailResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.RESEND_FROM || DEFAULT_FROM,
      to: [SALES_EMAIL],
      subject,
      text,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });

  if (!emailResponse.ok) {
    return json(502, { ok: false, message: "ส่งอีเมลไม่สำเร็จ กรุณาลองอีกครั้งหรือติดต่อฝ่ายขายทาง LINE" });
  }

  return json(200, { ok: true, message: "ส่งคำขอถึงฝ่ายขายแล้ว" });
}
