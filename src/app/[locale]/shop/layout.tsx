import { CartDock } from "@/components/features/shop/CartDock";

export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <CartDock />
    </>
  );
}
