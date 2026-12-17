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
  The December 2026 set: newer photographs the yard took for the website, which
  replace the older ones above wherever a page shows the yard. The older set
  stays only for makes the new set has no car of.
*/
const fresh = (file: string, car: string): YardPhoto => ({
  src: `/images/yard/${file}.webp`,
  alt: `A ${car} in the Central Coast Auto Parts yard, Berkeley Vale`,
});

export const NEW_PHOTOS = {
  staria: fresh("staria", "Hyundai Staria"),
  tasman: fresh("tasman", "Kia Tasman"),
  hiace: fresh("hiace", "Toyota HiAce van"),
  sorento: fresh("sorento", "Kia Sorento"),
  iload: fresh("iload", "Hyundai iLoad van"),
  i30n: fresh("i30n", "Hyundai i30 N"),
  /*
    The front of the i30 N, the same car as the yard's eBay store banner, which
    the owner asked to lead the About page (18 Dec 2026). It is a cut-out on a
    clear ground, padded to the hero's 5:4 frame so the whole car shows and
    the dark page shows through behind it.
  */
  i30nFront: fresh("i30n-studio", "Hyundai i30 N"),
  santaFe: fresh("santa-fe", "Hyundai Santa Fe"),
  carnival: fresh("carnival", "Kia Carnival"),
} as const satisfies Record<string, YardPhoto>;

/** One photo per page, none repeated between neighbouring pages. */
export const PAGE_PHOTOS = {
  home: NEW_PHOTOS.sorento,
  homeWhyUs: NEW_PHOTOS.santaFe,
  helpBand: NEW_PHOTOS.iload,
  about: NEW_PHOTOS.i30nFront,
  aboutStory: [NEW_PHOTOS.carnival, NEW_PHOTOS.tasman, NEW_PHOTOS.hiace],
  contact: NEW_PHOTOS.staria,
  contactVisit: NEW_PHOTOS.tasman,
  sellYourCar: NEW_PHOTOS.hiace,
  gallery: NEW_PHOTOS.i30n,
  partsHub: NEW_PHOTOS.santaFe,
  wreckersHub: NEW_PHOTOS.staria,
  signIn: NEW_PHOTOS.tasman,
  forgotPassword: NEW_PHOTOS.carnival,
  resetPassword: NEW_PHOTOS.iload,
} as const;

/** By part-category slug. */
export const CATEGORY_PHOTOS: Record<string, YardPhoto> = {
  engines: NEW_PHOTOS.staria,
  gearboxes: NEW_PHOTOS.i30n,
  "body-panels": NEW_PHOTOS.santaFe,
  electrical: NEW_PHOTOS.sorento,
  suspension: NEW_PHOTOS.tasman,
  cooling: NEW_PHOTOS.hiace,
  interior: NEW_PHOTOS.carnival,
};

/**
 * By make-page slug: that make wherever the yard has one, from the new set
 * first. Makes the new set has no car of keep an older photo of that make, so
 * a Subaru page never shows a Kia; Ford, which has neither, shows a van.
 */
export const MAKE_PHOTOS: Record<string, YardPhoto> = {
  hyundai: NEW_PHOTOS.staria,
  kia: NEW_PHOTOS.sorento,
  toyota: NEW_PHOTOS.hiace,
  subaru: YARD_PHOTOS.brz,
  mitsubishi: YARD_PHOTOS.outlanderRear,
  mazda: YARD_PHOTOS.cx5,
  lexus: YARD_PHOTOS.lexusNx,
  nissan: YARD_PHOTOS.navara,
  ford: NEW_PHOTOS.iload,
  holden: YARD_PHOTOS.colorado,
};

/** For a slug with no entry above, so a new page still gets a real photo. */
export const FALLBACK_PHOTO = NEW_PHOTOS.santaFe;
