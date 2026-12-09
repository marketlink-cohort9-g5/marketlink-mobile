import type { SQLiteDatabase } from "expo-sqlite";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Platform } from "react-native";

import { runMigrations } from "./migrations";

// Database name
export const DATABASE_NAME = "marketlink.db";

const SHARED_DB_SYMBOL = Symbol.for("marketlink.sqlite.sharedDbPromise");

type GlobalWithDb = typeof globalThis & {
  [SHARED_DB_SYMBOL]?: Promise<SQLiteDatabase | null>;
};

// Configure the database when the app opens it.
export const initializeDatabase = async (
  db: SQLiteDatabase,
): Promise<void> => {
  // Enable Write-Ahead Logging where supported.
  try {
    await db.execAsync("PRAGMA journal_mode = WAL;");
  } catch (error) {
    console.warn("Could not enable WAL mode:", error);
  }

  // Enforce foreign key relationships.
  await db.execAsync("PRAGMA foreign_keys = ON;");

  // Run pending database migrations.
  await runMigrations(db);

  console.log("MarketLink database is ready!");
};

async function openAndInitializeDatabase(): Promise<SQLiteDatabase | null> {
  let db: SQLiteDatabase | null = null;

  try {
    const { openDatabaseAsync } = await import("expo-sqlite");
    db = await openDatabaseAsync(DATABASE_NAME);
    await initializeDatabase(db);
    return db;
  } catch (error) {
    if (db) {
      await db.closeAsync().catch(() => {});
    }
    const message = error instanceof Error ? error.message : String(error);
    // OPFS on web allows only one sync access handle per origin across tabs/workers.
    if (
      Platform.OS === "web" &&
      (message.includes("createSyncAccessHandle") ||
        message.includes("AccessHandlePoolVFS"))
    ) {
      console.warn(
        "SQLite OPFS lock is held by another tab/worker; falling back to in-memory mock catalogue on web.",
      );
      return null;
    }
    // Native client without ExpoSQLite linked (e.g. older dev-client/APK) falls back cleanly.
    if (
      message.includes("Cannot find native module") ||
      message.includes("ExpoSQLite")
    ) {
      console.warn(
        "ExpoSQLite native module is unavailable in this runtime; falling back to in-memory mock catalogue.",
      );
      return null;
    }
    throw error;
  }
}

/**
 * Returns a single shared SQLite handle across mounts, Strict Mode double-effects,
 * and Fast Refresh so web OPFS never opens overlapping sync access handles.
 */
function getSharedDatabaseAsync(): Promise<SQLiteDatabase | null> {
  const globals = globalThis as GlobalWithDb;
  if (!globals[SHARED_DB_SYMBOL]) {
    globals[SHARED_DB_SYMBOL] = openAndInitializeDatabase().catch((error) => {
      delete globals[SHARED_DB_SYMBOL];
      throw error;
    });
  }
  return globals[SHARED_DB_SYMBOL];
}

interface DatabaseContextValue {
  ready: boolean;
  db: SQLiteDatabase | null;
}

const DatabaseContext = createContext<DatabaseContextValue | undefined>(
  undefined,
);

// Reusable database provider.
export const DatabaseProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<DatabaseContextValue>({
    ready: false,
    db: null,
  });
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;

    getSharedDatabaseAsync()
      .then((database) => {
        if (active) {
          setState({ ready: true, db: database });
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err : new Error(String(err)));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (error) {
    throw error;
  }

  if (!state.ready) {
    return null;
  }

  return (
    <DatabaseContext.Provider value={state}>
      {children}
    </DatabaseContext.Provider>
  );
};

// Helper hook for accessing the database (null if unavailable or OPFS is locked).
export const useDatabase = (): SQLiteDatabase | null => {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error("useDatabase must be used inside a DatabaseProvider.");
  }
  return context.db;
};