import type { CreateItemCatalogueRequest } from '@expotrims/shared-types';

export const STANDARD_GARMENT_TRIMS: readonly CreateItemCatalogueRequest[] = [
  {
    code: 'TRM-DRAW',
    name: 'Drawstring',
    category: 'Cords & Tapes',
    defaultUom: 'yard',
    description: 'Flat or round braided cotton/polyester garment drawstring',
    specFields: [
      { name: 'Width / Diameter', type: 'text', required: true },
      { name: 'Material', type: 'select', required: true, choices: ['Cotton', 'Polyester', 'TC'] },
      { name: 'Tipping', type: 'select', required: false, choices: ['None', 'Plastic', 'Metal', 'Silicone'] },
    ],
  },
  {
    code: 'TRM-ELAS',
    name: 'Elastic Band',
    category: 'Cords & Tapes',
    defaultUom: 'yard',
    description: 'Woven, knitted, or jacquard waistband elastic',
    specFields: [
      { name: 'Width (mm)', type: 'text', required: true },
      { name: 'Construction', type: 'select', required: true, choices: ['Knitted', 'Woven', 'Jacquard'] },
    ],
  },
  {
    code: 'TRM-BUNG',
    name: 'Bungee Cord',
    category: 'Cords & Tapes',
    defaultUom: 'yard',
    description: 'Stretchable elastic cord for outerwear and hoodies',
    specFields: [
      { name: 'Diameter (mm)', type: 'text', required: true },
    ],
  },
  {
    code: 'TRM-WLBL',
    name: 'Woven Label',
    category: 'Labels',
    defaultUom: 'pcs',
    description: 'High-density damask or taffeta woven main/size label',
    specFields: [
      { name: 'Quality', type: 'select', required: true, choices: ['Damask', 'Satin', 'Taffeta'] },
      { name: 'Fold Type', type: 'select', required: false, choices: ['Center Fold', 'End Fold', 'Straight Cut'] },
    ],
  },
  {
    code: 'TRM-PLBL',
    name: 'Printed Care Label',
    category: 'Labels',
    defaultUom: 'pcs',
    description: 'Satin, nylon, or cotton printed wash/care label',
    specFields: [
      { name: 'Material', type: 'select', required: true, choices: ['Satin', 'Nylon Taffeta', 'Cotton Twill'] },
    ],
  },
  {
    code: 'TRM-HTAG',
    name: 'Hang Tag',
    category: 'Packaging & Paper',
    defaultUom: 'pcs',
    description: 'Offset printed board hang tag with optional eyelet/string',
    specFields: [
      { name: 'GSM / Board', type: 'text', required: true },
      { name: 'Finish', type: 'select', required: false, choices: ['Matte', 'Glossy', 'UV Spot', 'Embossed'] },
    ],
  },
  {
    code: 'TRM-BTN',
    name: 'Garment Button',
    category: 'Fasteners',
    defaultUom: 'gross',
    description: 'Chalk, resin, horn, or metal shank button',
    specFields: [
      { name: 'Size (L)', type: 'text', required: true },
      { name: 'Holes', type: 'select', required: false, choices: ['2 Hole', '4 Hole', 'Shank'] },
    ],
  },
  {
    code: 'TRM-POLY',
    name: 'Polybag',
    category: 'Packaging & Paper',
    defaultUom: 'pcs',
    description: 'LDPE / PP / BOPP garment polybag with suffocation warning print',
    specFields: [
      { name: 'Gauge / Thickness', type: 'text', required: true },
      { name: 'Closure', type: 'select', required: false, choices: ['Adhesive Flap', 'Zip Lock', 'Open'] },
    ],
  },
  {
    code: 'TRM-CTN',
    name: 'Export Carton',
    category: 'Packaging & Paper',
    defaultUom: 'pcs',
    description: '5-ply or 7-ply corrugated export master carton',
    specFields: [
      { name: 'Ply', type: 'select', required: true, choices: ['3-Ply', '5-Ply', '7-Ply'] },
      { name: 'Dimensions (cm)', type: 'text', required: true },
    ],
  },
  {
    code: 'TRM-THRD',
    name: 'Sewing Thread',
    category: 'Thread',
    defaultUom: 'cone',
    description: 'Spun polyester or core-spun industrial sewing thread',
    specFields: [
      { name: 'Ticket / Count', type: 'text', required: true },
      { name: 'Length (m)', type: 'number', required: false },
    ],
  },
];
