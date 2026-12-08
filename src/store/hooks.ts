import {
  useDispatch,
  useSelector,
  type TypedUseSelectorHook,
} from "react-redux";

import type { AppDispatch, RootState } from "./index";

/** Typed dispatch hook for sending Redux actions. */
export const useAppDispatch = () => useDispatch<AppDispatch>();

/** Typed selector hook for reading Redux state. */
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

/** Convenience selector returning current retailer cart items. */
export function useCartItems() {
  return useAppSelector((state) => state.cart.items);
}
