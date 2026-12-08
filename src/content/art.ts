/**
 * Illustrative still-life photographs used across the public site.
 *
 * All of these were generated with Higgsfield (December 2026) from text prompts. They show
 * sculpture, instruments, fabric and a seedling — never a person — so nothing on the site can
 * be read as a patient, a result, the clinic's rooms or its staff. They are disclosed in the
 * footer and listed on /image-credits. Real photographs of Dr. Sobti live in /images/doctor.
 */
export type Art = { src: string; alt: string; width: number; height: number };

const a = (file: string, alt: string, width = 1280, height = 1600): Art => ({ src: `/images/art/${file}.webp`, alt, width, height });

export const art = {
  face: a("face", "Plaster cast of a classical face with fine aqua marking lines drawn along the cheek and jaw"),
  profile: a("profile-portrait", "Classical plaster head in side profile on a slim plinth against a pale aqua wall", 859, 1074),
  profileWide: a("profile", "Classical plaster head in side profile on a slim plinth against a pale aqua wall", 1920, 1074),
  eyes: a("eyes", "Closed eyes of a marble sculpture with aqua marking lines above the eyelids", 1920, 1074),
  body: a("body", "Classical marble torso lit from the side, with a dashed aqua line along the waist"),
  chest: a("chest", "Marble bust of shoulders and collarbones draped in white linen"),
  hair: a("hair", "Close-up of carved marble curls of hair in raking light"),
  hand: a("hand", "Plaster cast of an open hand resting on white linen"),
  suture: a("suture", "Needle holder and fine blue suture on a pale aqua surgical drape"),
  silk: a("silk", "Soft folds of pearl-white silk with an aqua sheen"),
  tools: a("tools", "Stainless steel tweezers, mirror, calliper and needle holder laid out on white linen", 1920, 1074),
  marker: a("marker-teal", "Skin-marking pen, measuring tape, glass dish and notepad on a white desk", 1920, 1074),
  aftercare: a("aftercare", "Folded gauze, a roll of medical tape and a small glass jar on white linen", 1920, 1074),
  cheek: a("cheek", "Marble face sculpture with a dashed aqua line curving under the cheekbone"),
  jaw: a("jaw", "Plaster head in profile with a dashed aqua line along the jaw"),
  flank: a("flank", "Side view of a marble torso with dashed aqua contour lines around the flank"),
  waist: a("waist", "Marble figure of a waist and hips draped in white linen"),
  maleChest: a("malechest", "Marble male statue's chest in soft side light with a faint marking line"),
  ink: a("ink", "A drop of teal ink dispersing in a glass of clear water"),
  loupe: a("loupe", "A small magnifying loupe beside an aqua ceramic dish on white linen"),
  wrist: a("wrist", "Plaster forearm and wrist with a dashed aqua line along the inner wrist"),
  dimple: a("dimple", "Close-up of a marble cheek beside a gentle smile, with a small aqua mark where a dimple would sit"),
  abdomen: a("abdomen", "Side view of a marble female figure's waist and abdomen, draped in linen, with a dashed aqua line"),
  sprout: a("sprout", "A two-leaf seedling in a small glass vial on a porcelain ledge"),
} satisfies Record<string, Art>;

export type ArtKey = keyof typeof art;

export const categoryArt: Record<string, ArtKey> = {
  face: "face",
  body: "body",
  "breast-chest": "chest",
  "hair-skin": "hair",
  reconstructive: "hand",
  intimate: "silk",
};

const treatmentArtMap: Record<string, ArtKey> = {
  rhinoplasty: "profile",
  "chin-augmentation": "jaw",
  blepharoplasty: "eyes",
  "midface-thread-lift": "eyes",
  facelift: "face",
  "buccal-fat-removal": "cheek",
  "dimple-creation": "dimple",
  "gynecomastia-surgery": "maleChest",
  "six-pack-abs-creation": "body",
  liposuction: "flank",
  "body-contouring": "waist",
  "breast-augmentation": "chest",
  "mommy-makeover": "abdomen",
  "hair-transplant": "hair",
  "tattoo-removal": "ink",
  "mole-removal": "loupe",
  "scar-reduction": "suture",
  "av-fistula-surgery": "wrist",
  "cleft-lip-and-palate-surgery": "tools",
  hymenoplasty: "silk",
};

export function treatmentArt(slug: string, categorySlug: string | null): Art {
  const key = treatmentArtMap[slug] ?? (categorySlug ? categoryArt[categorySlug] : undefined) ?? "face";
  return art[key];
}

export const artCredits = {
  line: "Sculpture and still-life images are AI-generated illustrations and do not show patients, results or the clinic.",
  tool: "Higgsfield",
};
