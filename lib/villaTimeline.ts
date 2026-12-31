export type OverlayPlacement =
  | "bottom-left"
  | "bottom-right"
  | "side-left"
  | "side-right";

export interface TimelineOverlayItem {
  id: string;
  indexLabel: string;
  room: string;
  wingLabel: string;
  title: string;
  description: string;
  materialSpec: string;
  lightingSpec: string;
  elevationSpec: string;
  /** Representative still image in `/public/frames/` for gallery & about cards. */
  previewImage: string;
  /** 0-based inclusive start frame index. */
  startFrame: number;
  /** 0-based inclusive end frame index. */
  endFrame: number;
  placement: OverlayPlacement;
}

export const INTERIOR_TIMELINE: readonly TimelineOverlayItem[] = [
  {
    id: "entrance",
    indexLabel: "01",
    room: "Entrance",
    wingLabel: "Level 01 · Arrival",
    title: "The Pivot Threshold",
    description:
      "A monumental quarter-sawn walnut pivot door opens into a double-height limestone atrium and cantilevered glass stair.",
    materialSpec: "American Walnut & Honed Basalt",
    lightingSpec: "Recessed Slot Linear · 2700K",
    elevationSpec: "El. +0.0m · Gallery",
    previewImage: "/frames/frame_0150.jpg",
    startFrame: 110,
    endFrame: 235,
    placement: "bottom-left",
  },
  {
    id: "living-room",
    indexLabel: "02",
    room: "Living Room",
    wingLabel: "Level 01 · Main Salon",
    title: "Timber & Hearth",
    description:
      "Herringbone oak parquet and low-profile Italian upholstery gather around a recessed architectural hearth.",
    materialSpec: "Herringbone Oak & Lime Plaster",
    lightingSpec: "Indirect Perimeter Cove",
    elevationSpec: "El. +0.4m · West Wing",
    previewImage: "/frames/frame_0300.jpg",
    startFrame: 265,
    endFrame: 360,
    placement: "bottom-right",
  },
  {
    id: "kitchen",
    indexLabel: "03",
    room: "Kitchen",
    wingLabel: "Level 01 · Culinary",
    title: "Monolithic Stone",
    description:
      "Bookmatched Nero Marquina marble anchors the central island beneath fluted walnut cabinetry and brushed brass fixtures.",
    materialSpec: "Nero Marquina & Brushed Brass",
    lightingSpec: "Warm Architectural Task Wash",
    elevationSpec: "El. +0.4m · Garden Axis",
    previewImage: "/frames/frame_0420.jpg",
    startFrame: 370,
    endFrame: 455,
    placement: "bottom-left",
  },
  {
    id: "bedroom",
    indexLabel: "04",
    room: "Bedroom",
    wingLabel: "Level 02 · Primary Wing",
    title: "Quiet Sanctuary",
    description:
      "Acoustic floor-to-ceiling drapery, smoked oak floors, and tailored linen frame serene canyon and pool vistas.",
    materialSpec: "Smoked Oak & Belgian Linen",
    lightingSpec: "Suspended Halo Brass",
    elevationSpec: "El. +4.2m · Upper Suite",
    previewImage: "/frames/frame_0540.jpg",
    startFrame: 500,
    endFrame: 575,
    placement: "bottom-right",
  },
  {
    id: "bathroom",
    indexLabel: "05",
    room: "Bathroom",
    wingLabel: "Level 02 · Private Spa",
    title: "Marble & Stillness",
    description:
      "Full-height veined dark marble slabs, a sculpted soaking vessel, and backlit circular mirrors create a meditative retreat.",
    materialSpec: "Bookmatched Dark Marble",
    lightingSpec: "Backlit Halo & Concealed Cove",
    elevationSpec: "El. +4.2m · Spa Enclosure",
    previewImage: "/frames/frame_0600.jpg",
    startFrame: 585,
    endFrame: 660,
    placement: "bottom-right",
  },
  {
    id: "garden",
    indexLabel: "06",
    room: "Garden",
    wingLabel: "Grounds · Twilight",
    title: "The Horizon Deck",
    description:
      "Architectural palms, a sunken limestone fire lounge, and a 28-meter illuminated infinity edge anchor the dusk elevation.",
    materialSpec: "Travertine Deck & Glass Tile",
    lightingSpec: "Submerged Pool & Path Bollards",
    elevationSpec: "El. -0.3m · South Terrace",
    previewImage: "/frames/frame_0750.jpg",
    startFrame: 680,
    endFrame: 875,
    placement: "bottom-left",
  },
];
