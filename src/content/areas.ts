import type { ReliefArea } from "@/components/site/FaceRelief";

/** Areas of the face shown on the home-page relief, in depth-map coordinates (y from the top). */
export const faceAreas: (ReliefArea & { id: string; label: string; note: string; slugs: string[] })[] = [
  { id: "nose", label: "Nose", x: 0.5, y: 0.47, rx: 0.075, ry: 0.11, slugs: ["rhinoplasty"],
    note: "Changes to the shape or size of the nose, and to breathing problems caused by its structure." },
  { id: "eyes", label: "Eyelids", x: 0.6, y: 0.385, rx: 0.075, ry: 0.045, mirror: true, slugs: ["blepharoplasty", "midface-thread-lift"],
    note: "Surgery on the upper or lower eyelids, for skin that has loosened or hoods the eye." },
  { id: "cheeks", label: "Cheeks", x: 0.625, y: 0.54, rx: 0.07, ry: 0.075, mirror: true, slugs: ["buccal-fat-removal", "dimple-creation"],
    note: "Procedures that change the contour of the cheeks or add a dimple." },
  { id: "chin", label: "Chin and jaw", x: 0.5, y: 0.7, rx: 0.14, ry: 0.07, slugs: ["chin-augmentation"],
    note: "Bringing the chin into proportion with the rest of the face." },
  { id: "face", label: "Whole face", x: 0.5, y: 0.5, rx: 0.24, ry: 0.3, slugs: ["facelift"],
    note: "Lifting and tightening the tissues of the face and neck." },
  { id: "skin", label: "Skin", x: 0.39, y: 0.57, rx: 0.06, ry: 0.06, slugs: ["mole-removal", "scar-reduction", "tattoo-removal"],
    note: "Removing moles and tattoos, and improving the look of scars, on the face or anywhere on the body." },
];
