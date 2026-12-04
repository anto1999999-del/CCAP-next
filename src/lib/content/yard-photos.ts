/**
 * The yard's own photographs, and which page shows which.
 *
 * Every photo in /public/images/1.webp to 18.webp is a car on the concrete at
 * Berkeley Vale, most with their stock details still written on the glass.
 * They are the one thing no competing yard can show, so the site uses them in
 * place of stock imagery.
 *
 * Kept in one list so two things hold: no page repeats the photo of the page a
 * visitor is most likely to have just come from (the owner noticed the sign-in
 * page reusing the home page's), and a make page shows that make wherever the
 * yard has one. The alt text names the car actually in the picture.
 */

export type YardPhoto = { src: string; alt: string };

const photo = (file: number, car: string): YardPhoto => ({
  src: `/images/${file}.webp`,
  alt: `A ${car} in the Central Coast Auto Parts yard, Berkeley Vale`,
});

export const YARD_PHOTOS = {
  outlander: photo(
    1,
    "Mitsubishi Outlander with its stock details on the windscreen",
  ),
  elgrand: photo(2, "Nissan Elgrand"),
  lexusIs: photo(3, "Lexus IS sedan"),
  lexusIsConvertible: photo(4, "Lexus IS 250C convertible"),
  colorado: photo(5, "Holden Colorado 7"),
  outlanderRear: photo(6, "Mitsubishi Outlander"),
  lexusNx: photo(7, "Lexus NX"),
  lexusIsRear: photo(8, "Lexus IS"),
  iload: photo(9, "Hyundai iLoad van"),
  hiace: photo(10, "Toyota HiAce van"),
  cx5: photo(11, "Mazda CX-5"),
  xv: photo(12, "Subaru XV"),
  i30: photo(13, "Hyundai i30"),
  tucson: photo(14, "Hyundai Tucson"),
  cerato: photo(15, "Kia Cerato"),
  wrx: photo(16, "Subaru Impreza WRX"),
  brz: photo(17, "Subaru BRZ"),
  navara: photo(18, "Nissan Navara with front-end damage"),
} as const satisfies Record<string, YardPhoto>;

/*
  The December 2026 set, photographed by the yard for the website and named by
  the car's Pinnacle stock number, so a photo and the car's parts can always
  be matched. Harout chose the angle for each (left front unless noted).
*/
const stock = (stockNo: string, car: string): YardPhoto => ({
  src: `/images/stock/${stockNo.toLowerCase()}.webp`,
  alt: `A ${car}, stock number ${stockNo}, in the Central Coast Auto Parts yard, Berkeley Vale`,
});

export const STOCK_PHOTOS = {
  CC0300: stock("CC0300", "Hyundai Staria"),
  CC0415: stock("CC0415", "Kia Tasman, right rear"),
  CC0497: stock("CC0497", "Toyota HiAce van"),
  CC0487: stock("CC0487", "Kia Sorento"),
  CC0486: stock("CC0486", "Hyundai iLoad van"),
  CC0481: stock("CC0481", "Hyundai i30 N, right rear"),
  CC0436: stock("CC0436", "Hyundai Santa Fe"),
  CC0437: stock("CC0437", "Kia Carnival"),
} as const satisfies Record<string, YardPhoto>;

/**
 * The cars shown under "On the yard now", in this order. Their year, make,
 * model and part count come live from the parts feed; only the photo is ours.
 * Add a stock number here with its photo in STOCK_PHOTOS to show another car;
 * a car whose parts have all sold drops off by itself.
 */
export const FEATURED_STOCK = Object.keys(STOCK_PHOTOS) as (keyof typeof STOCK_PHOTOS)[];

/** One photo per page, none repeated between neighbouring pages. */
export const PAGE_PHOTOS = {
  home: STOCK_PHOTOS.CC0487,
  homeWhyUs: STOCK_PHOTOS.CC0436,
  helpBand: STOCK_PHOTOS.CC0486,
  about: STOCK_PHOTOS.CC0437,
  aboutStory: [STOCK_PHOTOS.CC0481, STOCK_PHOTOS.CC0415, STOCK_PHOTOS.CC0497],
  contact: STOCK_PHOTOS.CC0300,
  contactVisit: STOCK_PHOTOS.CC0415,
  sellYourCar: STOCK_PHOTOS.CC0497,
  gallery: STOCK_PHOTOS.CC0481,
  partsHub: STOCK_PHOTOS.CC0436,
  wreckersHub: STOCK_PHOTOS.CC0300,
  signIn: STOCK_PHOTOS.CC0415,
  forgotPassword: STOCK_PHOTOS.CC0437,
  resetPassword: STOCK_PHOTOS.CC0486,
} as const;

/** By part-category slug. The engine page shows an open engine bay. */
export const CATEGORY_PHOTOS: Record<string, YardPhoto> = {
  engines: YARD_PHOTOS.navara,
  gearboxes: YARD_PHOTOS.wrx,
  "body-panels": YARD_PHOTOS.lexusIsConvertible,
  electrical: YARD_PHOTOS.lexusNx,
  suspension: YARD_PHOTOS.tucson,
  cooling: YARD_PHOTOS.cx5,
  interior: YARD_PHOTOS.elgrand,
};

/**
 * By make-page slug: that make wherever the yard has one. There is no Ford in
 * the set yet, so Ford shows a van until a Ford is photographed.
 */
export const MAKE_PHOTOS: Record<string, YardPhoto> = {
  hyundai: STOCK_PHOTOS.CC0300,
  kia: STOCK_PHOTOS.CC0487,
  toyota: STOCK_PHOTOS.CC0497,
  subaru: YARD_PHOTOS.brz,
  mitsubishi: YARD_PHOTOS.outlanderRear,
  mazda: YARD_PHOTOS.cx5,
  lexus: YARD_PHOTOS.lexusNx,
  nissan: YARD_PHOTOS.navara,
  ford: YARD_PHOTOS.iload,
  holden: YARD_PHOTOS.colorado,
};

/** For a slug with no entry above, so a new page still gets a real photo. */
export const FALLBACK_PHOTO = YARD_PHOTOS.wrx;
