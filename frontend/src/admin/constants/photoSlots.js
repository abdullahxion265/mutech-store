import { Camera, Keyboard, PanelBottomClose, RotateCw, Move3d, MonitorCheck } from 'lucide-react'

export const PHOTO_SLOTS = [
  {
    slot: 1,
    field: 'photo_1',
    label: 'Front View (Open)',
    required: true,
    icon: Camera,
    guidance: 'Device open/on, camera facing it straight on. This becomes the cover photo buyers see first.',
  },
  {
    slot: 2,
    field: 'photo_2',
    label: 'Keyboard & Ports Close-up',
    required: true,
    icon: Keyboard,
    guidance: 'A close crop on the keyboard, trackpad, or ports — this is what proves condition to a buyer.',
  },
  {
    slot: 3,
    field: 'photo_3',
    label: 'Back / Lid Closed',
    required: true,
    icon: RotateCw,
    guidance: 'Device closed, showing the outer shell — logo, casing, any dents or scratches.',
  },
  {
    slot: 4,
    field: 'photo_4',
    label: 'Underside / Bottom View',
    required: false,
    icon: PanelBottomClose,
    guidance: 'Bottom panel — vents, feet, serial sticker, battery door.',
  },
  {
    slot: 5,
    field: 'photo_5',
    label: 'Side Angle View',
    required: false,
    icon: Move3d,
    guidance: 'A 3/4 angle showing profile, thickness, and side ports.',
  },
  {
    slot: 6,
    field: 'photo_6',
    label: 'Screen / Display Test',
    required: false,
    icon: MonitorCheck,
    guidance: 'Screen powered on if possible, to show the display actually works.',
  },
]

export const REQUIRED_SLOTS = PHOTO_SLOTS.filter((s) => s.required).map((s) => s.slot)
