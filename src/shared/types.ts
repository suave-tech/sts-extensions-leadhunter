export interface Lead {
  id: string;
  source: 'detected' | 'search';
  savedAt: number;
  url: string;

  // Business info (from Google Places or page metadata)
  name: string;
  address: string;
  phone: string;
  website: string;
  rating: number | null;
  reviewCount: number | null;
  placeId: string | null;
  category: string;

  // Contact info (from DOM extraction)
  ownerName: string | null;
  email: string | null;
  emailConfidence: 'jsonld' | 'mailto' | 'meta' | 'regex' | null;

  // Verification (from ZeroBounce — Phase 2)
  emailStatus: 'valid' | 'catch-all' | 'unknown' | 'invalid' | 'unverified' | null;
}

export interface ExtractionResult {
  email: string | null;
  ownerName: string | null;
  phone: string | null;
  businessName: string | null;
  confidence: 'jsonld' | 'mailto' | 'meta' | 'regex' | null;
}

export interface PageDetection extends ExtractionResult {
  url: string;
  title: string;
}

export interface AppSettings {
  googlePlacesApiKey: string;
  zeroBounceApiKey: string;
  autoDetect: boolean;
  autoVerify: boolean;
}
