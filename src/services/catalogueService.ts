import type { SQLiteDatabase } from "expo-sqlite";

import {
  upsertProducts,
  upsertPackSizes,
  upsertWholesalers,
  upsertStoreProducts,
  getProducts,
  getWholesalers,
  getStoreProducts,
  getPackSizes,
} from "../db/repositories/catalogueRepo";

import { mockProducts, mockPackSizes } from "../mocks/products";

import { mockWholesalers, mockStoreProducts } from "../mocks/wholesalers";

import { store } from "../store";
import { setCatalogue } from "../store/slices/catalogueSlice";

export const seedCatalogue = async (db: SQLiteDatabase): Promise<void> => {
  await upsertProducts(db, mockProducts);

  await upsertPackSizes(db, mockPackSizes);

  await upsertWholesalers(db, mockWholesalers);

  await upsertStoreProducts(db, mockStoreProducts);
};

// Load the catalogue from the database and update the Redux store
export const loadCatalogue = async (db: SQLiteDatabase): Promise<void> => {
  const [products, packSizes, wholesalers, storeProducts] = await Promise.all([
    getProducts(db),
    getPackSizes(db),
    getWholesalers(db),
    getStoreProducts(db),
  ]);

  store.dispatch(
    setCatalogue({
      products,
      packSizes,
      wholesalers,
      storeProducts,
    }),
  );
};

// Prevent unnecessary re-seeding of the catalogue if it already exists in the database
export const initializeCatalogue = async (
  db: SQLiteDatabase | null,
): Promise<void> => {
  if (!db) {
    store.dispatch(
      setCatalogue({
        products: mockProducts,
        packSizes: mockPackSizes,
        wholesalers: mockWholesalers,
        storeProducts: mockStoreProducts,
      }),
    );
    return;
  }

  const result = await db.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) AS total FROM products;",
  );

  if (!result || result.total === 0) {
    await db.withTransactionAsync(async () => {
      await seedCatalogue(db);
    });
  }

  await loadCatalogue(db);
};
