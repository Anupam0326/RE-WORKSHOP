/**
 * The client's own photos of the store, café and farm (Reworkshop Image Bank on Drive, received 22 Oct 2026) and two
 * founder portraits (sent by Anupam 22 Oct 2026: Mrs. Anshumala Dhagat and Mr. Samay Shrivastava) and the café's dish
 * photos (the "NEW CAFE" folder, 22 Oct 2026), bundled
 * in client/public/site/ as <name>-1600.webp and <name>-800.webp (cropped, watermark trimmed; real widths below because
 * some originals are smaller than 1600 px). They are the defaults of the site photo slots (data/media.ts); the store
 * team can replace any of them in /admin → Site photos. Never put stock or generated images here.
 * 23 Oct 2026 (Anupam): each photo appears in one place on the whole site, and farm photos show seed work only
 * (sowing, soil, grain and oilseed crops, harvest), never vegetables or the gaushala.
 */

import type { ProductPhoto } from "@/data/catalog";

const widths: Record<string, [number, number]> = {
  // Café and store (Store Images); one photo per place.
  "cafe-corner": [1560, 800],
  "cafe-inside": [1560, 800],
  "cafe-ragi-bread": [958, 800],
  "cafe-room": [1158, 800],
  "kitchen-bao-pocket": [1200, 800],
  "store-front": [1600, 800],
  // Home first screen: the shop front at night. 6 Nov 2026 (Anupam): an enhanced version of the 3 Nov photo, 1448 x 1086;
  // 16:10 here, plus a 4:5 phone crop used directly by components/home/Hero.tsx.
  "hero-store": [1448, 800],
  // Home first screen, the other photos of the strip (15 Nov 2026, the reviewer's brief: a swipeable set of photos).
  // Each has a 16:10 file here and a 4:5 phone crop used directly by components/home/Hero.tsx. Real widths: these are
  // phone photos, so none is wider than its source (inside 1158, dish 1200, farm 960).
  "hero-inside": [1158, 800],
  "hero-dish": [1200, 800],
  "hero-farm": [960, 800],
  // The café's open kitchen (client, 18 Nov 2026): the counter under the "Kitchen that Re-Sets your Body" board. A
  // WhatsApp photo, 718 px wide, cropped 4:3; shown in the home "An Open kitchen" panel.
  "kitchen-counter": [718, 600],
  // The farm (Farm Images, 23 Oct 2026): seed work only, no vegetables.
  "seed-furrows": [1280, 800],
  "seed-grain-field": [960, 800],
  "seed-harvest": [1600, 800],
  "seed-mustard": [960, 800],
  "seed-sowing": [768, 768],
  "seed-sowing-hand": [1280, 800],
  "seed-young-crop": [768, 768],
  // Founders (Our story only). Dr. Swati's received 26 Oct 2026, cropped head and shoulders like the other two.
  "founder-swati": [720, 600],
  "founder-anshumala": [1200, 600],
  "founder-samay": [1200, 600],
  // Café dishes (data/cafeMenu.ts), square crops of the café's own photos.
  "dish-10-minute-millet-maggi": [960, 480],
  "dish-besan-cheela": [960, 480],
  "dish-creamy-millet-pasta": [960, 480],
  "dish-millet-dhokla-chaat": [960, 480],
  "dish-millet-moong-roasty": [960, 480],
  "dish-raagi-mahua-rab-halwa": [719, 480],
  "dish-ragi-bread-sandwich": [960, 480],
};

export type SitePhotoName = keyof typeof widths;

export function sitePhoto(name: SitePhotoName): ProductPhoto {
  const [width, widthSmall] = widths[name];
  return { url: `/site/${name}-1600.webp`, urlSmall: `/site/${name}-800.webp`, width, widthSmall };
}
