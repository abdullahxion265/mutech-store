// Canonical 6-photo layout for a device listing, derived from the reference
// photo set the client provided (front view, close-up detail, back/lid,
// underside, angled view, and an extra angle). Slots 1-3 are required before
// a listing can go live; 4-6 are optional extra detail.
export const PHOTO_SLOTS = [
  {
    slot: 1,
    field: 'photo_1',
    label: 'Front View (Open)',
    required: true,
    guidance: 'Laptop/phone open or powered on, camera facing it straight on. This becomes the cover photo.',
  },
  {
    slot: 2,
    field: 'photo_2',
    label: 'Keyboard & Ports Close-up',
    required: true,
    guidance: 'A close crop on the keyboard, trackpad, or ports so wear and condition are obvious.',
  },
  {
    slot: 3,
    field: 'photo_3',
    label: 'Back / Lid Closed',
    required: true,
    guidance: 'Device closed, showing the outer shell/back — logo, casing, any dents or scratches.',
  },
  {
    slot: 4,
    field: 'photo_4',
    label: 'Underside / Bottom View',
    required: false,
    guidance: 'Bottom panel — vents, feet, serial sticker, battery door.',
  },
  {
    slot: 5,
    field: 'photo_5',
    label: 'Side Angle View',
    required: false,
    guidance: 'A 3/4 angle showing the profile, thickness, and side ports.',
  },
  {
    slot: 6,
    field: 'photo_6',
    label: 'Screen / Display Test',
    required: false,
    guidance: 'Screen powered on if possible, to show the display works.',
  },
]

export const REQUIRED_SLOTS = PHOTO_SLOTS.filter((s) => s.required).map((s) => s.slot)
