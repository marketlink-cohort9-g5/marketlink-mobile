import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ImageSourcePropType } from "react-native";

import { useAuth } from "@/context/AuthContext";
import { productImages } from "@/mocks/productImages";

export type RetailerCategory =
  | "All Items"
  | "Indomie Noodles"
  | "Grains & Rice"
  | "Cooking Oil"
  | "Dairy"
  | "Food Staples";

export type RetailerOrderStage =
  | "confirmed"
  | "packed"
  | "picked_up"
  | "partial"
  | "declined"
  | "delayed";

export interface RetailerWholesaler {
  id: string;
  name: string;
  stall: string;
  market: string;
  distanceKm: number;
  rating: number;
  ordersCountLabel: string;
  onTimeRate: string;
  fulfilmentRate: string;
  minOrder: number;
  phone: string;
  verified: boolean;
}

export interface RetailerOffer {
  id: string;
  wholesalerId: string;
  productId: string;
  price: number;
  stockCount: number;
  moq: number;
  packLabel: string;
  badge?: "BEST PRICE" | "NEAREST" | "POPULAR";
}

export interface RetailerProduct {
  id: string;
  name: string;
  sku: string;
  category: Exclude<RetailerCategory, "All Items">;
  packLabel: string;
  description: string;
  image: ImageSourcePropType;
}

export interface RetailerOrderLine {
  id: string;
  productId: string;
  name: string;
  sku: string;
  packLabel: string;
  quantity: number;
  availableQuantity?: number;
  unitPrice: number;
  checked?: boolean;
}

export interface RetailerOrderIssue {
  issueType: string;
  affectedItemName: string;
  affectedQty: number;
  notes?: string;
  photoUri?: string;
  submittedAt: string;
}

export interface RetailerOrder {
  id: string;
  wholesalerId: string;
  wholesalerName: string;
  wholesalerStall: string;
  wholesalerMarket: string;
  wholesalerPhone: string;
  stage: RetailerOrderStage;
  paymentMethod: "bank_transfer" | "pay_at_stall";
  fulfilment: "pickup" | "delivery";
  pickupCode: string;
  pickupWindow: string;
  etaLabel: string;
  driverName?: string;
  driverPhone?: string;
  delayNote?: string;
  declineReason?: string;
  refundAmount?: number;
  deliveryFee: number;
  items: RetailerOrderLine[];
  rating?: number;
  issue?: RetailerOrderIssue;
  createdAtLabel: string;
}

export interface RetailerDeliveryAddress {
  id: string;
  label: string;
  address: string;
  landmark: string;
  isDefault: boolean;
}

export interface RetailerProfileState {
  shopName: string;
  ownerName: string;
  phone: string;
  email: string;
  businessType: string;
  marketHub: string;
  marketHubSubtitle: string;
  stateName: string;
  cacNumber: string;
  orderAlerts: boolean;
  priceDropAlerts: boolean;
  addresses: RetailerDeliveryAddress[];
}

export interface CheckoutDraft {
  supplierId: string | null;
  paymentMethod: "bank_transfer" | "pay_at_stall";
  fulfilment: "pickup" | "delivery";
  deliveryNote: string;
  selectedAddressId: string;
}

export const RETAILER_WHOLESALERS: RetailerWholesaler[] = [
  {
    id: "wh-musa",
    name: "Alhaji Musa Bulk Foods",
    stall: "Stall B-14",
    market: "Jakande Main Market",
    distanceKm: 1.2,
    rating: 4.9,
    ordersCountLabel: "340+ bulk orders",
    onTimeRate: "98%",
    fulfilmentRate: "99.1%",
    minOrder: 50000,
    phone: "+234 803 555 0140",
    verified: true,
  },
  {
    id: "wh-chinedu",
    name: "Chinedu Provisions Hub",
    stall: "Line A, Shop 06",
    market: "Jakande Main Market",
    distanceKm: 0.8,
    rating: 4.7,
    ordersCountLabel: "210+ bulk orders",
    onTimeRate: "96%",
    fulfilmentRate: "97.8%",
    minOrder: 40000,
    phone: "+234 809 555 0182",
    verified: true,
  },
  {
    id: "wh-mamabisi",
    name: "Mama Bisi Wholesale",
    stall: "Block C, Shop 22",
    market: "Trade Fair Complex",
    distanceKm: 2.6,
    rating: 4.8,
    ordersCountLabel: "280+ bulk orders",
    onTimeRate: "95%",
    fulfilmentRate: "98.2%",
    minOrder: 50000,
    phone: "+234 802 555 0171",
    verified: true,
  },
];

export const RETAILER_PRODUCTS: RetailerProduct[] = [
  {
    id: "prod-indomie",
    name: "Indomie Onion Chicken 70g",
    sku: "IND-OC-70G",
    category: "Indomie Noodles",
    packLabel: "40 Packs / Carton",
    description: "Indomie Instant Noodles Super Pack • 40 packs × 70g",
    image: productImages.indomie,
  },
  {
    id: "prod-semovita",
    name: "Golden Penny Semovita (10kg)",
    sku: "GPS-10KG",
    category: "Grains & Rice",
    packLabel: "10kg Bag",
    description: "Fortified semolina flour in sealed 10kg wholesale sack",
    image: productImages.semovita,
  },
  {
    id: "prod-oil",
    name: "Devon King's Vegetable Oil (25L)",
    sku: "DKO-25L",
    category: "Cooking Oil",
    packLabel: "25 Litres Keg",
    description: "Cholesterol-free refined cooking oil in 25L yellow keg",
    image: productImages.oil,
  },
  {
    id: "prod-rice",
    name: "Mama Gold Parboiled Rice (50kg)",
    sku: "MGR-50KG",
    category: "Grains & Rice",
    packLabel: "50kg Bag",
    description: "Stone-free long grain Nigerian parboiled rice",
    image: productImages.beans,
  },
  {
    id: "prod-milk",
    name: "Peak Evaporated Milk (24×160g)",
    sku: "PKM-24T",
    category: "Dairy",
    packLabel: "Carton of 24 Tins",
    description: "Full cream evaporated milk case for retail shelves",
    image: productImages.semovita,
  },
  {
    id: "prod-sugar",
    name: "Dangote Refined Sugar (50kg)",
    sku: "DGS-50KG",
    category: "Food Staples",
    packLabel: "50kg Bag",
    description: "Vitamin A fortified granulated white cane sugar",
    image: productImages.garri,
  },
  {
    id: "prod-spaghetti",
    name: "Golden Penny Spaghetti (20×500g)",
    sku: "GPSP-20P",
    category: "Indomie Noodles",
    packLabel: "Carton of 20 Packs",
    description: "Fast-moving durum wheat pasta case",
    image: productImages.spaghetti,
  },
];

export const RETAILER_OFFERS: RetailerOffer[] = [
  {
    id: "offer-ind-musa",
    wholesalerId: "wh-musa",
    productId: "prod-indomie",
    price: 14200,
    stockCount: 95,
    moq: 2,
    packLabel: "Carton (40×70g)",
    badge: "BEST PRICE",
  },
  {
    id: "offer-ind-chinedu",
    wholesalerId: "wh-chinedu",
    productId: "prod-indomie",
    price: 14500,
    stockCount: 55,
    moq: 1,
    packLabel: "Carton (40×70g)",
    badge: "NEAREST",
  },
  {
    id: "offer-ind-bisi",
    wholesalerId: "wh-mamabisi",
    productId: "prod-indomie",
    price: 14750,
    stockCount: 35,
    moq: 2,
    packLabel: "Carton (40×70g)",
  },
  {
    id: "offer-semo-musa",
    wholesalerId: "wh-musa",
    productId: "prod-semovita",
    price: 18500,
    stockCount: 48,
    moq: 2,
    packLabel: "10kg Bag",
    badge: "BEST PRICE",
  },
  {
    id: "offer-semo-chinedu",
    wholesalerId: "wh-chinedu",
    productId: "prod-semovita",
    price: 18800,
    stockCount: 30,
    moq: 1,
    packLabel: "10kg Bag",
    badge: "NEAREST",
  },
  {
    id: "offer-semo-bisi",
    wholesalerId: "wh-mamabisi",
    productId: "prod-semovita",
    price: 19100,
    stockCount: 25,
    moq: 2,
    packLabel: "10kg Bag",
  },
  {
    id: "offer-oil-musa",
    wholesalerId: "wh-musa",
    productId: "prod-oil",
    price: 54200,
    stockCount: 22,
    moq: 1,
    packLabel: "25L Keg",
    badge: "BEST PRICE",
  },
  {
    id: "offer-oil-bisi",
    wholesalerId: "wh-mamabisi",
    productId: "prod-oil",
    price: 54800,
    stockCount: 16,
    moq: 1,
    packLabel: "25L Keg",
  },
  {
    id: "offer-oil-chinedu",
    wholesalerId: "wh-chinedu",
    productId: "prod-oil",
    price: 55000,
    stockCount: 14,
    moq: 1,
    packLabel: "25L Keg",
    badge: "NEAREST",
  },
  {
    id: "offer-rice-musa",
    wholesalerId: "wh-musa",
    productId: "prod-rice",
    price: 78500,
    stockCount: 40,
    moq: 1,
    packLabel: "50kg Bag",
    badge: "BEST PRICE",
  },
  {
    id: "offer-rice-chinedu",
    wholesalerId: "wh-chinedu",
    productId: "prod-rice",
    price: 79200,
    stockCount: 18,
    moq: 1,
    packLabel: "50kg Bag",
    badge: "NEAREST",
  },
  {
    id: "offer-milk-chinedu",
    wholesalerId: "wh-chinedu",
    productId: "prod-milk",
    price: 18400,
    stockCount: 64,
    moq: 2,
    packLabel: "Carton (24 Tins)",
    badge: "BEST PRICE",
  },
  {
    id: "offer-milk-musa",
    wholesalerId: "wh-musa",
    productId: "prod-milk",
    price: 18600,
    stockCount: 44,
    moq: 2,
    packLabel: "Carton (24 Tins)",
  },
  {
    id: "offer-sugar-musa",
    wholesalerId: "wh-musa",
    productId: "prod-sugar",
    price: 68000,
    stockCount: 28,
    moq: 1,
    packLabel: "50kg Bag",
    badge: "BEST PRICE",
  },
  {
    id: "offer-spag-bisi",
    wholesalerId: "wh-mamabisi",
    productId: "prod-spaghetti",
    price: 16800,
    stockCount: 52,
    moq: 2,
    packLabel: "Carton (20 Packs)",
    badge: "BEST PRICE",
  },
  {
    id: "offer-spag-musa",
    wholesalerId: "wh-musa",
    productId: "prod-spaghetti",
    price: 17200,
    stockCount: 40,
    moq: 2,
    packLabel: "Carton (20 Packs)",
  },
];

const INITIAL_ORDERS: RetailerOrder[] = [
  {
    id: "ML-NG-88392",
    wholesalerId: "wh-musa",
    wholesalerName: "Alhaji Musa Bulk Foods",
    wholesalerStall: "Stall B-14",
    wholesalerMarket: "Jakande Main Market",
    wholesalerPhone: "+234 803 555 0140",
    stage: "confirmed",
    paymentMethod: "bank_transfer",
    fulfilment: "pickup",
    pickupCode: "4820",
    pickupWindow: "Today, 2:00 PM – 5:00 PM",
    etaLabel: "Ready in 45 mins",
    deliveryFee: 0,
    createdAtLabel: "Today, 08:15 AM",
    items: [
      {
        id: "ol-1",
        productId: "prod-semovita",
        name: "Golden Penny Semovita (10kg)",
        sku: "GPS-10KG",
        packLabel: "10kg Bag",
        quantity: 6,
        unitPrice: 18500,
        checked: true,
      },
      {
        id: "ol-2",
        productId: "prod-oil",
        name: "Devon King's Vegetable Oil (25L)",
        sku: "DKO-25L",
        packLabel: "25L Keg",
        quantity: 2,
        unitPrice: 55000,
        checked: true,
      },
    ],
  },
  {
    id: "ML-NG-88408",
    wholesalerId: "wh-musa",
    wholesalerName: "Alhaji Musa Bulk Foods",
    wholesalerStall: "Stall B-14",
    wholesalerMarket: "Jakande Main Market",
    wholesalerPhone: "+234 803 555 0140",
    stage: "partial",
    paymentMethod: "bank_transfer",
    fulfilment: "pickup",
    pickupCode: "7194",
    pickupWindow: "Today, 3:00 PM – 5:30 PM",
    etaLabel: "Action needed",
    deliveryFee: 0,
    createdAtLabel: "Today, 10:12 AM",
    items: [
      {
        id: "ol-3",
        productId: "prod-indomie",
        name: "Indomie Onion Chicken 70g",
        sku: "IND-OC-70G",
        packLabel: "Carton (40×70g)",
        quantity: 12,
        availableQuantity: 8,
        unitPrice: 14200,
      },
      {
        id: "ol-4",
        productId: "prod-milk",
        name: "Peak Evaporated Milk (24×160g)",
        sku: "PKM-24T",
        packLabel: "Carton (24 Tins)",
        quantity: 4,
        availableQuantity: 4,
        unitPrice: 18600,
      },
    ],
  },
  {
    id: "ML-NG-88401",
    wholesalerId: "wh-musa",
    wholesalerName: "Alhaji Musa Bulk Foods",
    wholesalerStall: "Stall B-14",
    wholesalerMarket: "Jakande Main Market",
    wholesalerPhone: "+234 803 555 0140",
    stage: "declined",
    paymentMethod: "bank_transfer",
    fulfilment: "delivery",
    pickupCode: "0000",
    pickupWindow: "Cancelled",
    etaLabel: "Refund Initiated",
    declineReason:
      "Alhaji Musa Bulk Foods (Stall B-14) could not fulfil your 12-carton batch due to sudden stock depletion.",
    refundAmount: 225000,
    deliveryFee: 5000,
    createdAtLabel: "Yesterday, 4:20 PM",
    items: [
      {
        id: "ol-5",
        productId: "prod-indomie",
        name: "Indomie Onion Chicken 70g",
        sku: "IND-OC-70G",
        packLabel: "Carton (40×70g)",
        quantity: 15,
        unitPrice: 14666,
      },
    ],
  },
  {
    id: "ML-NG-88395",
    wholesalerId: "wh-musa",
    wholesalerName: "Alhaji Musa Bulk Foods",
    wholesalerStall: "Stall B-14",
    wholesalerMarket: "Jakande Main Market",
    wholesalerPhone: "+234 803 555 0140",
    stage: "delayed",
    paymentMethod: "bank_transfer",
    fulfilment: "delivery",
    pickupCode: "6239",
    pickupWindow: "Today, 5:15 PM",
    etaLabel: "New ETA: Today, 5:15 PM (+45 mins)",
    driverName: "Musa Ibrahim",
    driverPhone: "+234 802 555 0192",
    delayNote:
      "Heavy traffic along the Lekki–Ajah Express Corridor means your 12-carton order will arrive 45 mins late.",
    deliveryFee: 5000,
    createdAtLabel: "Today, 11:05 AM",
    items: [
      {
        id: "ol-6",
        productId: "prod-indomie",
        name: "Indomie Onion Chicken 70g",
        sku: "IND-OC-70G",
        packLabel: "Carton (40×70g)",
        quantity: 10,
        unitPrice: 14200,
      },
      {
        id: "ol-7",
        productId: "prod-semovita",
        name: "Golden Penny Semovita (10kg)",
        sku: "GPS-10KG",
        packLabel: "10kg Bag",
        quantity: 2,
        unitPrice: 18500,
      },
    ],
  },
];

interface RetailerContextValue {
  wholesalers: RetailerWholesaler[];
  products: RetailerProduct[];
  offers: RetailerOffer[];
  orders: RetailerOrder[];
  profile: RetailerProfileState;
  checkoutDraft: CheckoutDraft;
  updateProfile: (patch: Partial<RetailerProfileState>) => void;
  addDeliveryAddress: (label: string, address: string, landmark: string) => void;
  setDefaultAddress: (id: string) => void;
  setCheckoutDraft: (patch: Partial<CheckoutDraft>) => void;
  placeOrder: (params: {
    wholesalerId: string;
    items: RetailerOrderLine[];
    paymentMethod: "bank_transfer" | "pay_at_stall";
    fulfilment: "pickup" | "delivery";
    deliveryFee: number;
  }) => RetailerOrder;
  updateOrderStage: (orderId: string, stage: RetailerOrderStage) => void;
  toggleChecklistItem: (orderId: string, lineId: string) => void;
  rateOrder: (orderId: string, stars: number) => void;
  submitOrderIssue: (orderId: string, issue: RetailerOrderIssue) => void;
  acceptPartialOrder: (orderId: string) => void;
  switchDelayedToPickup: (orderId: string) => void;
}

const RetailerContext = createContext<RetailerContextValue | undefined>(
  undefined,
);

/**
 * Shared state provider powering all Figma Retailer flows (Discover, Compare, Cart Checkout, Orders, Profile).
 */
export function RetailerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<RetailerOrder[]>(INITIAL_ORDERS);

  const [profile, setProfile] = useState<RetailerProfileState>(() => ({
    shopName: user?.shopName || "Chidi's Mart",
    ownerName: user?.name || "Chidi Okonkwo",
    phone: user?.phone || "+234 803 101 1122",
    email: user?.email || "chidi.mart@marketlink.ng",
    businessType: user?.shopType || "Provision Store",
    marketHub: "Jakande Market Hub",
    marketHubSubtitle:
      "Lagos Mainland • FMCG & Bulk Provisions • Same-day dispatch available",
    stateName: "Lagos",
    cacNumber: "RC-408291",
    orderAlerts: true,
    priceDropAlerts: true,
    addresses: [
      {
        id: "addr-1",
        label: "Main Storefront",
        address:
          user?.shopAddress ||
          "Shop 14, Block C, Ikota Shopping Complex, Ajah",
        landmark: "Opposite First Bank Ajah",
        isDefault: true,
      },
      {
        id: "addr-2",
        label: "Ikota Annex Depot",
        address: "Plot 5, Oba Kayode Dosumu Street, Lekki",
        landmark: "Beside Total Filling Station",
        isDefault: false,
      },
    ],
  }));

  const [checkoutDraft, setCheckoutDraftState] = useState<CheckoutDraft>({
    supplierId: null,
    paymentMethod: "bank_transfer",
    fulfilment: "pickup",
    deliveryNote: "",
    selectedAddressId: "addr-1",
  });

  const updateProfile = (patch: Partial<RetailerProfileState>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const addDeliveryAddress = (
    label: string,
    address: string,
    landmark: string,
  ) => {
    const newId = `addr-${Date.now()}`;
    setProfile((prev) => ({
      ...prev,
      addresses: [
        ...prev.addresses,
        {
          id: newId,
          label: label.trim() || "Branch Store",
          address: address.trim(),
          landmark: landmark.trim(),
          isDefault: false,
        },
      ],
    }));
  };

  const setDefaultAddress = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      addresses: prev.addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      })),
    }));
  };

  const setCheckoutDraft = (patch: Partial<CheckoutDraft>) => {
    setCheckoutDraftState((prev) => ({ ...prev, ...patch }));
  };

  const placeOrder: RetailerContextValue["placeOrder"] = ({
    wholesalerId,
    items,
    paymentMethod,
    fulfilment,
    deliveryFee,
  }) => {
    const supplier =
      RETAILER_WHOLESALERS.find((w) => w.id === wholesalerId) ??
      RETAILER_WHOLESALERS[0];
    const orderNum = Math.floor(88410 + Math.random() * 500);
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const newOrder: RetailerOrder = {
      id: `ML-NG-${orderNum}`,
      wholesalerId: supplier.id,
      wholesalerName: supplier.name,
      wholesalerStall: supplier.stall,
      wholesalerMarket: supplier.market,
      wholesalerPhone: supplier.phone,
      stage: "confirmed",
      paymentMethod,
      fulfilment,
      pickupCode: pin,
      pickupWindow: "Today, 2:00 PM – 5:00 PM",
      etaLabel:
        fulfilment === "pickup" ? "Ready in 45 mins" : "Delivery by 4:00 PM",
      deliveryFee,
      items: items.map((item) => ({ ...item, checked: false })),
      createdAtLabel: "Just now",
    };

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderStage = (orderId: string, stage: RetailerOrderStage) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, stage } : order)),
    );
  };

  const toggleChecklistItem = (orderId: string, lineId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              items: order.items.map((line) =>
                line.id === lineId ? { ...line, checked: !line.checked } : line,
              ),
            }
          : order,
      ),
    );
  };

  const rateOrder = (orderId: string, stars: number) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, rating: stars } : order,
      ),
    );
  };

  const submitOrderIssue = (orderId: string, issue: RetailerOrderIssue) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, issue } : order)),
    );
  };

  const acceptPartialOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              stage: "confirmed",
              items: order.items.map((line) => ({
                ...line,
                quantity: line.availableQuantity ?? line.quantity,
              })),
            }
          : order,
      ),
    );
  };

  const switchDelayedToPickup = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              stage: "packed",
              fulfilment: "pickup",
              deliveryFee: 0,
              etaLabel: "Ready for Stall Pickup",
            }
          : order,
      ),
    );
  };

  const value = useMemo<RetailerContextValue>(
    () => ({
      wholesalers: RETAILER_WHOLESALERS,
      products: RETAILER_PRODUCTS,
      offers: RETAILER_OFFERS,
      orders,
      profile,
      checkoutDraft,
      updateProfile,
      addDeliveryAddress,
      setDefaultAddress,
      setCheckoutDraft,
      placeOrder,
      updateOrderStage,
      toggleChecklistItem,
      rateOrder,
      submitOrderIssue,
      acceptPartialOrder,
      switchDelayedToPickup,
    }),
    [orders, profile, checkoutDraft],
  );

  return (
    <RetailerContext.Provider value={value}>
      {children}
    </RetailerContext.Provider>
  );
}

/**
 * Access shared Retailer state (catalogue, wholesaler offers, orders, checkout, profile).
 */
export function useRetailer(): RetailerContextValue {
  const context = useContext(RetailerContext);
  if (!context) {
    throw new Error("useRetailer must be used inside a RetailerProvider.");
  }
  return context;
}
