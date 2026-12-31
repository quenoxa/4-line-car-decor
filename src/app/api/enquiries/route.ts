import { NextRequest, NextResponse } from "next/server";
import { dbRun } from "@/lib/db";
import { getSiteSettings } from "@/lib/data";
import { buildContactFormWhatsAppMessage, buildWhatsAppUrl } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      customer_name?: string;
      phone?: string;
      vehicle_model?: string;
      service_or_product?: string;
      message?: string;
      source_page?: string;
    };

    const customerName = String(body.customer_name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const vehicleModel = String(body.vehicle_model ?? "").trim();
    const serviceOrProduct = String(body.service_or_product ?? "").trim();
    const message = String(body.message ?? "").trim();
    const sourcePage = String(body.source_page ?? "home").trim().slice(0, 80);

    if (customerName.length < 2 || customerName.length > 100) {
      return NextResponse.json(
        { error: "Please enter a valid name (2–100 characters)." },
        { status: 400 }
      );
    }

    const phoneDigits = phone.replace(/[^0-9+]/g, "");
    if (phoneDigits.length < 8 || phoneDigits.length > 18) {
      return NextResponse.json(
        { error: "Please enter a valid contact phone number." },
        { status: 400 }
      );
    }

    const res = await dbRun(
      `INSERT INTO enquiries (customer_name, phone, vehicle_model, service_or_product, message, source_page, status)
       VALUES (?, ?, ?, ?, ?, ?, 'new')`,
      [
        customerName,
        phone,
        vehicleModel.slice(0, 120),
        serviceOrProduct.slice(0, 140),
        message.slice(0, 1500),
        sourcePage,
      ]
    );

    const settings = await getSiteSettings();
    const waText = buildContactFormWhatsAppMessage({
      name: customerName,
      phone,
      vehicleModel,
      interest: serviceOrProduct,
      message,
    });
    const whatsappUrl = buildWhatsAppUrl(waText, settings.whatsapp_number);

    return NextResponse.json(
      {
        success: true,
        enquiryId: res.lastInsertId,
        whatsappUrl,
        message: "Your enquiry has been received by 4 LINE CAR DECORS.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not submit your enquiry right now. Please reach us directly on WhatsApp." },
      { status: 500 }
    );
  }
}
