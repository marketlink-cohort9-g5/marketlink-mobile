import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type BusinessVerificationStatus =
  | "Pending"
  | "Approved"
  | "Rejected"
  | "Correction";

export interface AdminBusinessItem {
  id: string;
  businessId: string;
  name: string;
  category: string;
  marketArea: string;
  stallAddress: string;
  ownerName: string;
  phone: string;
  status: BusinessVerificationStatus;
  reviewNote?: string;
}

export interface AdminCatalogueProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  supplier: string;
  price: number;
  moq: number;
  moqUnit: string;
  stock: number;
  description: string;
  photoUri?: string;
  active: boolean;
}

export type AdminDisputeStatus = "Open" | "Under Review" | "Resolved";

export interface DisputeMessage {
  id: string;
  senderRole: "Retailer" | "Wholesaler" | "Admin";
  senderName: string;
  body: string;
  timeLabel: string;
}

export interface AdminDisputeItem {
  id: string;
  retailerName: string;
  wholesalerName: string;
  orderId: string;
  orderAmount: number;
  status: AdminDisputeStatus;
  dateLabel: string;
  reportedAt: string;
  summary: string;
  complaint: string;
  evidenceLabels: string[];
  messages: DisputeMessage[];
  resolutionOutcome?: string;
  resolutionNotes?: string;
}

export interface AdminActivityItem {
  id: string;
  icon: "checkmark-circle" | "alert-circle" | "close-circle" | "create";
  title: string;
  detail: string;
  time: string;
  variant: "primary" | "accent" | "error";
}

interface AdminContextValue {
  adminUser: {
    name: string;
    email: string;
    phone: string;
    authenticated: boolean;
  };
  signInAdmin: (email: string) => void;
  registerAdmin: (details: { name: string; email: string; phone: string }) => void;
  businesses: AdminBusinessItem[];
  approveBusiness: (id: string) => void;
  rejectBusiness: (id: string, reason: string) => void;
  requestBusinessCorrection: (id: string, note: string) => void;
  products: AdminCatalogueProduct[];
  addProduct: (product: Omit<AdminCatalogueProduct, "id">) => void;
  updateProduct: (id: string, patch: Partial<AdminCatalogueProduct>) => void;
  toggleProductActive: (id: string) => void;
  disputes: AdminDisputeItem[];
  resolveDispute: (id: string, outcome: string, notes: string) => void;
  sendDisputeMessage: (id: string, body: string) => void;
  activities: AdminActivityItem[];
}

const INITIAL_BUSINESSES: AdminBusinessItem[] = [
  {
    id: "biz-primemart",
    businessId: "MLW-20261201",
    name: "PrimeMart Wholesaler",
    category: "Rice & Garri",
    marketArea: "Jakande Market",
    stallAddress: "Line A, Shop 08",
    ownerName: "Tunde Bakare",
    phone: "+234 803 111 2240",
    status: "Pending",
  },
  {
    id: "biz-megastock",
    businessId: "MLW-20261202",
    name: "MegaStock Trader",
    category: "Indomie & Spaghetti",
    marketArea: "Trade Fair Complex",
    stallAddress: "Hall 3, Stall 19",
    ownerName: "Chidi Nwosu",
    phone: "+234 809 224 5511",
    status: "Pending",
  },
  {
    id: "biz-mamagold",
    businessId: "MLW-20261208",
    name: "Mama Gold Limited",
    category: "Grains & Staples",
    marketArea: "Oke-Arin Market",
    stallAddress: "Block B, Shop 12",
    ownerName: "Folake Adeyemi",
    phone: "+234 802 889 1020",
    status: "Pending",
  },
  {
    id: "biz-ade",
    businessId: "MLW-20261114",
    name: "Ade Provision Stores",
    category: "Cooking Oils & Noodles",
    marketArea: "Jakande Market",
    stallAddress: "Line C, Shop 14",
    ownerName: "Adebayo Ogunlesi",
    phone: "+234 803 456 7890",
    status: "Approved",
  },
  {
    id: "biz-goldengrain",
    businessId: "MLW-20261102",
    name: "Golden Grain Ltd",
    category: "Grains & Staples",
    marketArea: "Mile 12 Market",
    stallAddress: "Shed 5, Bay 4",
    ownerName: "Ibrahim Musa",
    phone: "+234 812 700 3388",
    status: "Rejected",
    reviewNote: "CAC registration number could not be verified.",
  },
];

const INITIAL_PRODUCTS: AdminCatalogueProduct[] = [
  {
    id: "adm-prod-1",
    name: "Golden Penny Semovita (10kg)",
    sku: "ML-SEM-010",
    category: "Grains & Staples",
    supplier: "An Bamaso Agro Distributor",
    price: 14000,
    moq: 10,
    moqUnit: "bags",
    stock: 1000,
    description:
      "Fortified golden semovita packaged in durable 10kg wholesale sacks.",
    active: true,
  },
  {
    id: "adm-prod-2",
    name: "Dangote Refined Sugar (50kg)",
    sku: "ML-SUG-050",
    category: "Grains & Staples",
    supplier: "Dangote Distributor",
    price: 75000,
    moq: 5,
    moqUnit: "bags",
    stock: 180,
    description:
      "Vitamin-A fortified pure white granulated cane sugar in heavy-duty 50kg woven polypropylene bags for wholesale buyers.",
    active: true,
  },
  {
    id: "adm-prod-3",
    name: "Power Oil (25 litres)",
    sku: "ML-OIL-025",
    category: "Cooking Oils",
    supplier: "Sally Food Supplies",
    price: 42500,
    moq: 4,
    moqUnit: "kegs",
    stock: 20,
    description:
      "Cholesterol-free refined vegetable cooking oil in sealed 25L yellow jerrycans.",
    active: false,
  },
  {
    id: "adm-prod-4",
    name: "Peak Evaporated Milk (Carton)",
    sku: "ML-DRY-024",
    category: "Dairy",
    supplier: "PrimeMart Wholesaler",
    price: 24000,
    moq: 5,
    moqUnit: "cartons",
    stock: 140,
    description: "Case of 24 × 170g evaporated full-cream milk tins.",
    active: true,
  },
];

const INITIAL_DISPUTES: AdminDisputeItem[] = [
  {
    id: "DSP-00124",
    retailerName: "Mama Gold",
    wholesalerName: "PrimeMart Wholesaler",
    orderId: "ORD-78234",
    orderAmount: 125000,
    status: "Open",
    dateLabel: "Dec 3, 2026",
    reportedAt: "Reported on Dec 3, 2026 • 2:15 PM",
    summary: "Product quality & item mismatch reported",
    complaint:
      "Items received are different from what was ordered. The product quality is poor and 2 bags had torn seams.",
    evidenceLabels: ["Delivery Photo 1", "Waybill Receipt"],
    messages: [
      {
        id: "msg-1",
        senderRole: "Retailer",
        senderName: "Mama Gold",
        body: "The delivered items don't match my order — see the attached photos.",
        timeLabel: "2:20 PM",
      },
      {
        id: "msg-2",
        senderRole: "Wholesaler",
        senderName: "PrimeMart Wholesaler",
        body: "Apologies, our loader dispatched the wrong batch. Can we replace or adjust?",
        timeLabel: "2:45 PM",
      },
    ],
  },
  {
    id: "DSP-00125",
    retailerName: "Blessed Hands Minimart",
    wholesalerName: "MegaStock Trader",
    orderId: "ORD-78219",
    orderAmount: 210000,
    status: "Under Review",
    dateLabel: "Dec 2, 2026",
    reportedAt: "Reported on Dec 2, 2026 • 11:05 AM",
    summary: "Shortage of 3 cartons on pickup order",
    complaint:
      "Paid for 15 cartons at stall pickup, driver confirmed only 12 cartons were loaded.",
    evidenceLabels: ["Loading Tally Sheet"],
    messages: [
      {
        id: "msg-3",
        senderRole: "Retailer",
        senderName: "Blessed Hands Minimart",
        body: "Only 12 cartons arrived at our shop.",
        timeLabel: "11:15 AM",
      },
    ],
  },
  {
    id: "DSP-00126",
    retailerName: "Iya Risi Provisions",
    wholesalerName: "Global Trade Hub",
    orderId: "ORD-78188",
    orderAmount: 84000,
    status: "Resolved",
    dateLabel: "Nov 29, 2026",
    reportedAt: "Reported on Nov 29, 2026 • 4:40 PM",
    summary: "Payment confirmation delay",
    complaint: "Bank transfer settled after pickup confirmation window closed.",
    evidenceLabels: ["Transfer Receipt"],
    messages: [],
    resolutionOutcome: "Release Payment",
    resolutionNotes: "Verified offline transfer receipt with wholesaler.",
  },
];

const INITIAL_ACTIVITIES: AdminActivityItem[] = [
  {
    id: "act-1",
    icon: "checkmark-circle",
    title: "PrimeMart Wholesaler",
    detail: "Submitted verification documents",
    time: "2m ago",
    variant: "primary",
  },
  {
    id: "act-2",
    icon: "alert-circle",
    title: "Dispute #DSP-00124",
    detail: "Reported by Mama Gold",
    time: "15m ago",
    variant: "accent",
  },
  {
    id: "act-3",
    icon: "close-circle",
    title: "Golden Grain Ltd",
    detail: "Application rejected",
    time: "1h ago",
    variant: "error",
  },
];

const AdminContext = createContext<AdminContextValue | null>(null);

/**
 * Shared state provider for all Admin operations (business verification, catalogue, disputes).
 */
export function AdminProvider({ children }: { children: ReactNode }) {
  const [adminUser, setAdminUser] = useState({
    name: "MarketLink Admin",
    email: "admin@marketlink.ng",
    phone: "+234 800 000 0000",
    authenticated: false,
  });
  const [businesses, setBusinesses] =
    useState<AdminBusinessItem[]>(INITIAL_BUSINESSES);
  const [products, setProducts] =
    useState<AdminCatalogueProduct[]>(INITIAL_PRODUCTS);
  const [disputes, setDisputes] =
    useState<AdminDisputeItem[]>(INITIAL_DISPUTES);
  const [activities, setActivities] =
    useState<AdminActivityItem[]>(INITIAL_ACTIVITIES);

  const pushActivity = (entry: Omit<AdminActivityItem, "id" | "time">) => {
    setActivities((prev) => [
      { ...entry, id: `act-${Date.now()}`, time: "Just now" },
      ...prev,
    ]);
  };

  const signInAdmin = (email: string) => {
    setAdminUser((prev) => ({
      ...prev,
      email: email.trim() || prev.email,
      authenticated: true,
    }));
  };

  const registerAdmin = (details: {
    name: string;
    email: string;
    phone: string;
  }) => {
    setAdminUser({
      name: details.name.trim(),
      email: details.email.trim(),
      phone: details.phone.trim(),
      authenticated: true,
    });
  };

  const approveBusiness = (id: string) => {
    setBusinesses((prev) =>
      prev.map((item) =>
        item.id === id || item.name === id
          ? { ...item, status: "Approved", reviewNote: undefined }
          : item,
      ),
    );
    const target = businesses.find((b) => b.id === id || b.name === id);
    pushActivity({
      icon: "checkmark-circle",
      title: target?.name || id,
      detail: "Verified successfully",
      variant: "primary",
    });
  };

  const rejectBusiness = (id: string, reason: string) => {
    setBusinesses((prev) =>
      prev.map((item) =>
        item.id === id || item.name === id
          ? { ...item, status: "Rejected", reviewNote: reason }
          : item,
      ),
    );
    const target = businesses.find((b) => b.id === id || b.name === id);
    pushActivity({
      icon: "close-circle",
      title: target?.name || id,
      detail: `Rejected: ${reason}`,
      variant: "error",
    });
  };

  const requestBusinessCorrection = (id: string, note: string) => {
    setBusinesses((prev) =>
      prev.map((item) =>
        item.id === id || item.name === id
          ? { ...item, status: "Correction", reviewNote: note }
          : item,
      ),
    );
    const target = businesses.find((b) => b.id === id || b.name === id);
    pushActivity({
      icon: "create",
      title: target?.name || id,
      detail: "Correction requested",
      variant: "accent",
    });
  };

  const addProduct = (product: Omit<AdminCatalogueProduct, "id">) => {
    setProducts((prev) => [
      { ...product, id: `adm-prod-${Date.now()}` },
      ...prev,
    ]);
  };

  const updateProduct = (
    id: string,
    patch: Partial<AdminCatalogueProduct>,
  ) => {
    setProducts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const toggleProductActive = (id: string) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, active: !item.active } : item,
      ),
    );
  };

  const resolveDispute = (id: string, outcome: string, notes: string) => {
    setDisputes((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "Resolved",
              resolutionOutcome: outcome,
              resolutionNotes: notes.trim() || undefined,
            }
          : item,
      ),
    );
    pushActivity({
      icon: "checkmark-circle",
      title: `Dispute #${id}`,
      detail: `Resolved (${outcome})`,
      variant: "primary",
    });
  };

  const sendDisputeMessage = (id: string, body: string) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    setDisputes((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === "Open" ? "Under Review" : item.status,
              messages: [
                ...item.messages,
                {
                  id: `msg-${Date.now()}`,
                  senderRole: "Admin",
                  senderName: adminUser.name,
                  body: trimmed,
                  timeLabel: "Just now",
                },
              ],
            }
          : item,
      ),
    );
  };

  const value = useMemo<AdminContextValue>(
    () => ({
      adminUser,
      signInAdmin,
      registerAdmin,
      businesses,
      approveBusiness,
      rejectBusiness,
      requestBusinessCorrection,
      products,
      addProduct,
      updateProduct,
      toggleProductActive,
      disputes,
      resolveDispute,
      sendDisputeMessage,
      activities,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [adminUser, businesses, products, disputes, activities],
  );

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

/**
 * Access shared Admin state (business verifications, catalogue, disputes, activities).
 */
export function useAdmin(): AdminContextValue {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used inside an AdminProvider.");
  }
  return context;
}
