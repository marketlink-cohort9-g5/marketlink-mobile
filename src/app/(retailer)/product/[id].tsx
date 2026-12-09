import { useLocalSearchParams } from "expo-router";

import { ComparePricesView } from "../(tabs)/categories";

/**
 * Product comparison detail route reusing the Figma Compare Wholesaler Prices view.
 */
export default function ProductCompareDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return <ComparePricesView showBack initialProductId={id} />;
}
