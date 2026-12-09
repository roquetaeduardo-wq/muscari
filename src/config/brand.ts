const whatsappNumber = (import.meta.env.VITE_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");

export const BRAND = {
  name: "Muscari Decor",
  domain: "muscari.mx",
  email: "hola@muscari.mx",
  whatsappNumber,
  whatsappDisplay:
    import.meta.env.VITE_WHATSAPP_DISPLAY?.trim() ||
    (whatsappNumber ? `+${whatsappNumber}` : "WhatsApp por configurar"),
  serviceHours: "Lunes a sábado · 9:00 a 19:00",
  locationTag: "Hecho a mano en México",
  deliveryCoverage: "Entrega a domicilio en CDMX",
  editionLabel: "Edición Invierno 2026",
} as const;
