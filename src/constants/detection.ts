export const PHONE_RE = /(\+?1[\s.\-]?)?(\(?\d{3}\)?[\s.\-]?\d{3}[\s.\-]?\d{4})/;
export const ADDRESS_RE =
  /\b(street|st\.|avenue|ave\.|road|rd\.|drive|dr\.|blvd|boulevard|suite|ste\.)\b/i;

export const BUSINESS_SCHEMA_TYPES = new Set([
  'LocalBusiness',
  'Organization',
  'MedicalBusiness',
  'HomeAndConstructionBusiness',
  'AutoDealer',
  'LegalService',
  'HealthAndBeautyBusiness',
  'FoodEstablishment',
  'Store',
  'SportsActivityLocation',
  'EntertainmentBusiness',
  'FinancialService',
  'LodgingBusiness',
  'RealEstateAgent',
  'ProfessionalService',
]);

export const META_EMAIL_SELECTORS = [
  'meta[name="email"]',
  'meta[name="contact-email"]',
  'meta[name="reply-to"]',
  'meta[property="og:email"]',
  'meta[property="business:contact_data:email"]',
  'meta[itemprop="email"]',
];
