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

/** One photo per page, none repeated between neighbouring pages. */
export const PAGE_PHOTOS = {
  home: YARD_PHOTOS.outlander,
  homeWhyUs: YARD_PHOTOS.colorado,
  helpBand: YARD_PHOTOS.iload,
  about: YARD_PHOTOS.xv,
  aboutStory: [
    YARD_PHOTOS.wrx,
    YARD_PHOTOS.tucson,
    YARD_PHOTOS.lexusIsConvertible,
  ],
  contact: YARD_PHOTOS.brz,
  contactVisit: YARD_PHOTOS.outlanderRear,
  sellYourCar: YARD_PHOTOS.lexusIs,
  gallery: YARD_PHOTOS.elgrand,
  partsHub: YARD_PHOTOS.lexusNx,
  wreckersHub: YARD_PHOTOS.lexusIsRear,
  signIn: YARD_PHOTOS.i30,
  forgotPassword: YARD_PHOTOS.cx5,
  resetPassword: YARD_PHOTOS.hiace,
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
  hyundai: YARD_PHOTOS.i30,
  kia: YARD_PHOTOS.cerato,
  toyota: YARD_PHOTOS.hiace,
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
