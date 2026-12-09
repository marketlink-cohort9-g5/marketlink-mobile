import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "@/context/AuthContext";

export type WholesalerVerificationStatus =
  | "pending"
  | "more_info"
  | "approved"
  | "rejected";

export type WholesalerOrderStatus =
  | "Pending"
  | "Confirmed"
  | "Adjusted"
  | "Completed"
  | "Declined";

export interface WholesalerProductItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  packLabel: string;
  price: number;
  stock: number;
  moq: number;
  updatedLabel: string;
  edited?: boolean;
  isDraft?: boolean;
}

export interface WholesalerOrderLineItem {
  id: string;
  name: string;
  packLabel: string;
  quantity: number;
  originalQuantity?: number;
  unitPrice: number;
}

export interface WholesalerOrder {
  id: string;
  retailerName: string;
  retailerPhone: string;
  retailerAddress: string;
  fulfillmentType: "Pickup" | "Delivery";
  fulfillmentNote: string;
  pickupCode: string;
  status: WholesalerOrderStatus;
  updatedLabel: string;
  items: WholesalerOrderLineItem[];
  declineReason?: string;
  declineNote?: string;
  adjustmentReason?: string;
}

export interface WholesalerStoreProfile {
  wholesalerId: string;
  businessName: string;
  ownerName: string;
  marketArea: string;
  stallAddress: string;
  phone: string;
  whatsapp: string;
  avatarUri?: string;
  categories: string;
  approvedDate: string;
  businessHours: string;
  notificationsEnabled: boolean;
}

interface WholesalerContextValue {
  verificationStatus: WholesalerVerificationStatus;
  setVerificationStatus: (status: WholesalerVerificationStatus) => void;
  profile: WholesalerStoreProfile;
  updateProfile: (updates: Partial<WholesalerStoreProfile>) => void;
  products: WholesalerProductItem[];
  addProduct: (product: Omit<WholesalerProductItem, "id" | "updatedLabel">) => void;
  updateProductsStockAndPrice: (
    updates: { id: string; price: number; stock: number }[],
  ) => void;
  orders: WholesalerOrder[];
  confirmOrder: (orderId: string) => void;
  adjustOrderQuantities: (
    orderId: string,
    items: WholesalerOrderLineItem[],
    reason?: string,
  ) => void;
  simulateRetailerConfirmAdjusted: (orderId: string) => void;
  declineOrder: (orderId: string, reason: string, note?: string) => void;
  completeOrder: (orderId: string) => void;
  simulateIncomingOrder: () => WholesalerOrder;
  loadDemoData: () => void;
  clearDemoData: () => void;
  hasDemoData: boolean;
}

const INITIAL_PRODUCTS: WholesalerProductItem[] = [
  {
    id: "wp-indomie-chicken",
    name: "Indomie Chicken 70g",
    brand: "Indomie",
    category: "Noodles",
    packLabel: "Carton of 40 packs",
    price: 40500,
    stock: 120,
    moq: 5,
    updatedLabel: "Updated today",
  },
  {
    id: "wp-peak-milk",
    name: "Peak Milk Tin 400g",
    brand: "Peak",
    category: "Beverages",
    packLabel: "Carton of 12 tins",
    price: 24000,
    stock: 80,
    moq: 3,
    updatedLabel: "Updated today",
  },
  {
    id: "wp-ariel-powder",
    name: "Ariel Washing Powder 1kg",
    brand: "Ariel",
    category: "Detergent",
    packLabel: "Carton of 12 packs",
    price: 8000,
    stock: 0,
    moq: 5,
    updatedLabel: "Updated 3 days ago",
  },
  {
    id: "wp-devon-oil",
    name: "Devon King's Oil 25L",
    brand: "Devon King's",
    category: "Cooking Oil",
    packLabel: "25L Keg",
    price: 42500,
    stock: 34,
    moq: 2,
    updatedLabel: "Updated 1 day ago",
  },
];

const INITIAL_ORDERS: WholesalerOrder[] = [
  {
    id: "ML-ORD-2041",
    retailerName: "Mummy Tunde Stores",
    retailerPhone: "+234 802 114 8832",
    retailerAddress: "12 Olorunlogbon St, Anthony, Lagos",
    fulfillmentType: "Pickup",
    fulfillmentNote: "Retailer will send rider with pickup code at 2:00 PM.",
    pickupCode: "4829",
    status: "Pending",
    updatedLabel: "Today, 11:20 AM",
    items: [
      {
        id: "ol-1",
        name: "Indomie Hungryman 40×70g",
        packLabel: "Carton of 40 packs",
        quantity: 15,
        unitPrice: 11500,
      },
      {
        id: "ol-2",
        name: "Devon King's Oil 25L",
        packLabel: "25L Keg",
        quantity: 4,
        unitPrice: 42500,
      },
    ],
  },
  {
    id: "ML-ORD-2040",
    retailerName: "Iya Risi Provision Shop",
    retailerPhone: "+234 809 331 5402",
    retailerAddress: "45 Jakande Estate Rd, Lekki",
    fulfillmentType: "Pickup",
    fulfillmentNote: "Payment settled offline on collection.",
    pickupCode: "4829",
    status: "Confirmed",
    updatedLabel: "Today, 10:05 AM",
    items: [
      {
        id: "ol-3",
        name: "Golden Penny Rice 50kg",
        packLabel: "50kg Bag",
        quantity: 6,
        unitPrice: 72000,
      },
      {
        id: "ol-4",
        name: "Dangote Sugar 50kg",
        packLabel: "50kg Bag",
        quantity: 3,
        unitPrice: 68000,
      },
    ],
  },
  {
    id: "ML-ORD-2039",
    retailerName: "Blessed Hands Minimart",
    retailerPhone: "+234 803 778 9021",
    retailerAddress: "8 Ikota Shopping Complex, Ajah",
    fulfillmentType: "Delivery",
    fulfillmentNote: "Deliver before 5:00 PM to shop front.",
    pickupCode: "6194",
    status: "Completed",
    updatedLabel: "Today, 1:45 PM",
    items: [
      {
        id: "ol-5",
        name: "Devon King's Oil 25L",
        packLabel: "25L Keg",
        quantity: 10,
        unitPrice: 42500,
      },
      {
        id: "ol-6",
        name: "Peak Milk Tin 400g",
        packLabel: "Carton of 12 tins",
        quantity: 8,
        unitPrice: 24000,
      },
    ],
  },
  {
    id: "ML-ORD-2038",
    retailerName: "Kola Superstore",
    retailerPhone: "+234 818 552 3010",
    retailerAddress: "21 Chevron Drive, Lekki",
    fulfillmentType: "Pickup",
    fulfillmentNote: "Pickup scheduled for afternoon batch.",
    pickupCode: "3052",
    status: "Declined",
    updatedLabel: "Today, 10:42 AM",
    declineReason: "Out of stock on Indomie Hungryman 40×70g",
    items: [
      {
        id: "ol-7",
        name: "Indomie Hungryman 40×70g",
        packLabel: "Carton of 40 packs",
        quantity: 20,
        unitPrice: 11500,
      },
    ],
  },
];

const WholesalerContext = createContext<WholesalerContextValue | null>(null);

/**
 * Provides non-blocking local state for wholesaler verification, products, orders, and stall profile.
 */
export function WholesalerProvider({ children }: { children: ReactNode }) {
  const { user, token, setSession } = useAuth();

  const [verificationStatus, setVerificationStatus] =
    useState<WholesalerVerificationStatus>(
      user?.isVerified ? "approved" : "pending",
    );

  const [profile, setProfile] = useState<WholesalerStoreProfile>({
    wholesalerId: "ML-4092",
    businessName: user?.shopName || "Ade Provision Stores",
    ownerName: user?.name || "Adebayo Ogunlesi",
    marketArea: "Jakande Market",
    stallAddress: user?.shopAddress || "Line C, Shop 14",
    phone: user?.phone || "+234 803 456 7890",
    whatsapp: user?.phone || "+234 803 456 7890",
    categories: "Rice & Grains, Noodles & Pasta, Cooking Oil",
    approvedDate: "14 Oct 2024",
    businessHours: "Mon - Sat • 7:00 AM - 6:00 PM",
    notificationsEnabled: true,
  });

  // Start empty on first load so live dashboard shows onboarding state until user or Demo adds data.
  const [products, setProducts] = useState<WholesalerProductItem[]>([]);
  const [orders, setOrders] = useState<WholesalerOrder[]>([]);

  const updateProfile = (updates: Partial<WholesalerStoreProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...updates };
      if (user && token) {
        void setSession(token, {
          ...user,
          name: next.ownerName,
          phone: next.phone,
          shopName: next.businessName,
          shopAddress: next.stallAddress,
        });
      }
      return next;
    });
  };

  const addProduct = (
    product: Omit<WholesalerProductItem, "id" | "updatedLabel">,
  ) => {
    const newItem: WholesalerProductItem = {
      ...product,
      id: `wp-${Date.now()}`,
      updatedLabel: product.isDraft ? "Saved as draft" : "Just now",
    };
    setProducts((prev) => [newItem, ...prev]);
  };

  const updateProductsStockAndPrice = (
    updates: { id: string; price: number; stock: number }[],
  ) => {
    const map = new Map(updates.map((u) => [u.id, u]));
    setProducts((prev) =>
      prev.map((item) => {
        const patch = map.get(item.id);
        if (!patch) return item;
        return {
          ...item,
          price: patch.price,
          stock: patch.stock,
          edited: false,
          updatedLabel: "Updated just now",
        };
      }),
    );
  };

  const confirmOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: "Confirmed",
              pickupCode: order.pickupCode || "4829",
              updatedLabel: "Confirmed just now",
            }
          : order,
      ),
    );
  };

  const adjustOrderQuantities = (
    orderId: string,
    items: WholesalerOrderLineItem[],
    reason?: string,
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const originalById = new Map(
          order.items.map((orig) => [
            orig.id,
            orig.originalQuantity ?? orig.quantity,
          ]),
        );
        const normalizedItems = items.map((item) => ({
          ...item,
          originalQuantity: originalById.get(item.id) ?? item.quantity,
        }));
        return {
          ...order,
          status: "Adjusted",
          items: normalizedItems,
          adjustmentReason: reason,
          updatedLabel: "Adjusted just now",
        };
      }),
    );
  };

  const simulateRetailerConfirmAdjusted = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: "Confirmed",
              updatedLabel: "Retailer confirmed just now",
            }
          : order,
      ),
    );
  };

  const declineOrder = (orderId: string, reason: string, note?: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: "Declined",
              declineReason: reason,
              declineNote: note,
              updatedLabel: "Declined just now",
            }
          : order,
      ),
    );
  };

  const completeOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: "Completed",
              updatedLabel: "Picked up just now",
            }
          : order,
      ),
    );
  };

  const simulateIncomingOrder = (): WholesalerOrder => {
    const num = 2042 + orders.length;
    const code = String(1000 + ((num * 37) % 9000));
    const newOrder: WholesalerOrder = {
      id: `ML-ORD-${num}`,
      retailerName: "Grace Provision Depot",
      retailerPhone: "+234 805 612 4409",
      retailerAddress: "18 Agungi Ajiran Rd, Lekki",
      fulfillmentType: "Pickup",
      fulfillmentNote: "Retailer coming this afternoon (simulated test order).",
      pickupCode: code,
      status: "Pending",
      updatedLabel: "Just now",
      items: [
        {
          id: `ol-${Date.now()}-1`,
          name: "Indomie Chicken 70g",
          packLabel: "Carton of 40 packs",
          quantity: 10,
          unitPrice: 40500,
        },
        {
          id: `ol-${Date.now()}-2`,
          name: "Peak Milk Tin 400g",
          packLabel: "Carton of 12 tins",
          quantity: 4,
          unitPrice: 24000,
        },
      ],
    };
    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const loadDemoData = () => {
    setProducts((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));
      const extras = INITIAL_PRODUCTS.filter((item) => !existingIds.has(item.id));
      return [...extras, ...prev];
    });
    setOrders((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));
      const extras = INITIAL_ORDERS.filter((item) => !existingIds.has(item.id));
      return [...extras, ...prev];
    });
  };

  const clearDemoData = () => {
    setProducts([]);
    setOrders([]);
  };

  const hasDemoData = products.length > 0 || orders.length > 0;

  const value = useMemo<WholesalerContextValue>(
    () => ({
      verificationStatus,
      setVerificationStatus,
      profile,
      updateProfile,
      products,
      addProduct,
      updateProductsStockAndPrice,
      orders,
      confirmOrder,
      adjustOrderQuantities,
      simulateRetailerConfirmAdjusted,
      declineOrder,
      completeOrder,
      simulateIncomingOrder,
      loadDemoData,
      clearDemoData,
      hasDemoData,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [verificationStatus, profile, products, orders],
  );

  return (
    <WholesalerContext.Provider value={value}>
      {children}
    </WholesalerContext.Provider>
  );
}

/**
 * Returns shared wholesaler state and actions without requiring live backend APIs.
 */
export function useWholesaler(): WholesalerContextValue {
  const ctx = useContext(WholesalerContext);
  if (!ctx) {
    throw new Error("useWholesaler must be used inside a WholesalerProvider.");
  }
  return ctx;
}
