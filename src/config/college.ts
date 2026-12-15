/**
 * College configuration for the Lost and Found portal.
 * All institution-specific values live here so the portal can be easily retargeted.
 */

export interface CampusBuilding {
  id: string;
  name: string;
  code: string;
  zone: string;
  description: string;
}

export interface ItemCategory {
  id: string;
  label: string;
  description: string;
  retentionDays?: number;
}

export interface DeskSchedule {
  day: string;
  hours: string;
  isOpen: boolean;
}

export interface CollegeConfig {
  institution: {
    name: string;
    shortName: string;
    division: string;
    campus: string;
    address: string;
    portalTitle: string;
    portalSubtitle: string;
    emailDomain: string;
    acceptedEmailDomains: string[];
    studentIdPrefix: string;
  };
  contact: {
    deskLocation: string;
    room: string;
    phone: string;
    email: string;
    emergencyPhone: string;
    inquiryNotice: string;
  };
  deskHours: {
    schedule: DeskSchedule[];
    holidayNote: string;
  };
  policy: {
    standardRetentionDays: number;
    highValueRetentionDays: number;
    dispositionMethod: string;
    claimVerificationRequirements: string[];
    unclaimedHandlingNotice: string;
  };
  buildings: CampusBuilding[];
  categories: ItemCategory[];
  referenceCodePrefix: string;
}

export const collegeConfig: CollegeConfig = {
  institution: {
    name: "Bosscoder School of Technology",
    shortName: "BST",
    division: "Student Services & Campus Operations",
    campus: "Sattva Global City, Bengaluru",
    address: "P3 Building, Sattva Global City, Mysore Road, RV Vidyaniketan, Rajarajeshwari Nagar, Bengaluru, Karnataka 560059",
    portalTitle: "Campus lost and found",
    portalSubtitle: "Official lost-and-found registry for Bosscoder School of Technology at Sattva Global City, Bengaluru.",
    emailDomain: "svyasa-sas.edu.in",
    acceptedEmailDomains: ["svyasa-sas.edu.in", "bosscoderschool.com", "bosscoderacademy.com"],
    studentIdPrefix: "BST-",
  },
  contact: {
    deskLocation: "P3 Building, Sattva Global City, Bengaluru",
    room: "Ground Floor, Student Services Desk",
    phone: "+91 70424 50115",
    email: "admissions@bosscoderschool.com",
    emergencyPhone: "+91 79824 98235",
    inquiryNotice: "Physical item pickups require a BST student ID or government-issued photo ID.",
  },
  deskHours: {
    schedule: [
      { day: "Monday", hours: "08:30 – 18:00", isOpen: true },
      { day: "Tuesday", hours: "08:30 – 18:00", isOpen: true },
      { day: "Wednesday", hours: "08:30 – 18:00", isOpen: true },
      { day: "Thursday", hours: "08:30 – 18:00", isOpen: true },
      { day: "Friday", hours: "08:30 – 17:00", isOpen: true },
      { day: "Saturday", hours: "10:00 – 14:00", isOpen: true },
      { day: "Sunday", hours: "Closed", isOpen: false },
    ],
    holidayNote: "Hours subject to campus calendar; confirm with Student Services.",
  },
  policy: {
    standardRetentionDays: 90,
    highValueRetentionDays: 180,
    dispositionMethod: "Donation to verified local non-profits or certified electronic recycling.",
    claimVerificationRequirements: [
      "Physical photo identification (BST student ID, Aadhaar, driving licence, or passport)",
      "Detailed corroborating item details (lock screen description, serial number, distinctive markings)",
      "Sign-off signature on physical release log at P3 Building Student Services Desk",
    ],
    unclaimedHandlingNotice:
      "All registered articles are preserved under vault supervision for 90 days. Items unclaimed past the statutory retention timeline are transferred for charitable donation or campus salvage according to institutional governance.",
  },
  buildings: [
    {
      id: "bldg-tower-c",
      name: "P3 Building — Academic & Smart Classrooms",
      code: "P3",
      zone: "P3 Building",
      description: "Ground floor Student Services intake desk, smart classrooms, and lecture spaces.",
    },
    {
      id: "bldg-labs",
      name: "Coding & Deep-Tech Innovation Labs",
      code: "LAB",
      zone: "Academic",
      description: "Applied AI labs, engineering workstations, and collaborative project zones.",
    },
    {
      id: "bldg-reading",
      name: "Reading Rooms & Collaborative Lounges",
      code: "RDL",
      zone: "Campus",
      description: "Quiet study areas, peer-learning spaces, and common student lounges.",
    },
    {
      id: "bldg-hostel",
      name: "Micro-Campus Hostel & Dining",
      code: "HST",
      zone: "Residential",
      description: "Student residential blocks, dining hall and mess, and common study rooms.",
    },
    {
      id: "bldg-sports",
      name: "Sports & Recreation Zones",
      code: "SPR",
      zone: "Outdoors",
      description: "Basketball court, cricket ground, football field, and badminton courts.",
    },
    {
      id: "bldg-campus",
      name: "Sattva Global City Grounds & Entry",
      code: "SGC",
      zone: "Tech Park",
      description: "Tech park walkways, shuttle bay, and P3 Building main entrance.",
    },
  ],
  categories: [
    {
      id: "electronics",
      label: "Electronics & computing",
      description: "Laptops, phones, tablets, chargers, headphones, and portable batteries.",
      retentionDays: 180,
    },
    {
      id: "wallets-ids",
      label: "Wallets, cards & IDs",
      description: "Campus IDs, driver licences, credit cards, purses, and wallets.",
      retentionDays: 90,
    },
    {
      id: "keys",
      label: "Keys & fobs",
      description: "Dorm room keys, vehicle key fobs, bicycle lock keys, and lanyards.",
      retentionDays: 90,
    },
    {
      id: "books-stationery",
      label: "Books & notebooks",
      description: "Textbooks, course binders, sketchbooks, notebooks, and pencil cases.",
      retentionDays: 90,
    },
    {
      id: "bags-backpacks",
      label: "Bags & backpacks",
      description: "Bookbags, gym duffels, tote bags, and briefcase cases.",
      retentionDays: 90,
    },
    {
      id: "clothing",
      label: "Clothing & outerwear",
      description: "Jackets, coats, scarves, gloves, caps, and athletic uniforms.",
      retentionDays: 45,
    },
    {
      id: "bottles-mugs",
      label: "Water bottles & thermoses",
      description: "Reusable flasks, stainless bottles, travel tumblers, and mugs.",
      retentionDays: 30,
    },
    {
      id: "eyewear",
      label: "Eyewear & cases",
      description: "Prescription glasses, reading spectacles, sunglasses, and cases.",
      retentionDays: 90,
    },
    {
      id: "other",
      label: "Miscellaneous",
      description: "Umbrellas, sporting equipment, jewellery, and miscellaneous articles.",
      retentionDays: 90,
    },
  ],
  referenceCodePrefix: "LF-",
};
