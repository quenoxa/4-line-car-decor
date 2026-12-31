export const DEFAULT_WHATSAPP_NUMBER = "918667750732";

export function buildWhatsAppUrl(
  message: string,
  phoneNumber: string = DEFAULT_WHATSAPP_NUMBER
): string {
  const digits = phoneNumber.replace(/[^0-9]/g, "") || DEFAULT_WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralEnquiryMessage(): string {
  return "Hello 4 LINE CAR DECORS, I am interested in your car accessories and customization services. Please share more details.";
}

export function buildServiceEnquiryMessage(serviceName: string): string {
  return `Hello 4 LINE CAR DECORS, I am interested in your ${serviceName} service. Please share installation details and a quote.`;
}

export function buildProductEnquiryMessage(productName: string, brand?: string): string {
  const label = brand ? `${brand} ${productName}` : productName;
  return `Hello 4 LINE CAR DECORS, I would like to enquire about the price and availability of ${label}.`;
}

export function buildCategoryEnquiryMessage(categoryName: string): string {
  return `Hello 4 LINE CAR DECORS, I am looking for ${categoryName} for my vehicle. Please share available models and pricing.`;
}

export function buildContactFormWhatsAppMessage(params: {
  name: string;
  phone: string;
  vehicleModel?: string;
  interest?: string;
  message?: string;
}): string {
  const lines = [
    "Hello 4 LINE CAR DECORS,",
    `Name: ${params.name}`,
    `Phone: ${params.phone}`,
  ];
  if (params.vehicleModel?.trim()) {
    lines.push(`Car Model: ${params.vehicleModel.trim()}`);
  }
  if (params.interest?.trim()) {
    lines.push(`Interested In: ${params.interest.trim()}`);
  }
  if (params.message?.trim()) {
    lines.push(`Details: ${params.message.trim()}`);
  }
  return lines.join("\n");
}
