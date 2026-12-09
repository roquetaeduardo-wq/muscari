import { useEffect, useState } from "react";
import { User } from "firebase/auth";
import { BRAND } from "./config/brand";
import { getCartTotals } from "./utils/atelier";
import {
  clearAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from "./services/googleAuth";
import { Navbar } from "./components/Navbar";
import { HeroCover } from "./components/HeroCover";
import { SpaceAnalyzer } from "./components/SpaceAnalyzer";
import { DesignAtelier } from "./components/DesignAtelier";
import { ProductCatalog } from "./components/ProductCatalog";
import { CartDrawer } from "./components/CartDrawer";
import { OrderSection } from "./components/OrderSection";
import { DriveStudioSection } from "./components/DriveStudioSection";

const CART_STORAGE_KEY = "muscari-decor-cart";

function readInitialCart(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [cart, setCart] = useState<Record<string, number>>(readInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [orderStyle, setOrderStyle] = useState("");
  const [orderSpace, setOrderSpace] = useState("Mesa del comedor");

  // Google Drive auth state (access token held strictly in memory)
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState("");
  const [driveRefreshSignal, setDriveRefreshSignal] = useState(0);
  const [importedSpaceFile, setImportedSpaceFile] = useState<File | null>(null);

  useEffect(() => {
    const unsub = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
        setAuthError("");
      },
      (user) => {
        setGoogleUser(user);
        setGoogleToken(null);
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const handleGoogleSignIn = async (): Promise<string | null> => {
    setIsSigningIn(true);
    setAuthError("");
    try {
      const { user, accessToken } = await googleSignIn();
      setGoogleUser(user);
      setGoogleToken(accessToken);
      return accessToken;
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo completar el inicio de sesión con Google.";
      setAuthError(msg);
      return null;
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleGoogleSignOut = async () => {
    await logout();
    setGoogleToken(null);
    setGoogleUser(null);
    setAuthError("");
  };

  const handleSessionExpired = () => {
    clearAccessToken();
    setGoogleToken(null);
  };

  const { count } = getCartTotals(cart);

  const handleAddToCart = (productId: string) => {
    setCart((prev) => ({
      ...prev,
      [productId]: (prev[productId] ?? 0) + 1,
    }));
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = (prev[productId] ?? 0) + delta;
      if (nextQty <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: nextQty };
    });
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
  };

  const VALID_ORDER_SPACES = [
    "Mesa del comedor",
    "Cocina",
    "Sala / mesa de centro",
    "Recibidor / entrada",
    "Recámara",
    "Baño",
    "Evento en casa",
  ];

  const scrollToOrderWithDetails = (text: string, spaceName: string) => {
    setOrderStyle(text);
    if (VALID_ORDER_SPACES.includes(spaceName)) {
      setOrderSpace(spaceName);
    }
    const el = document.getElementById("pedido");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleProceedFromDrawer = () => {
    setCartOpen(false);
    const el = document.getElementById("pedido");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <Navbar cartCount={count} onOpenCart={() => setCartOpen(true)} />

      <main className="flex-1">
        <HeroCover />
        <SpaceAnalyzer
          onApplyProposal={scrollToOrderWithDetails}
          externalFile={importedSpaceFile}
        />
        <DesignAtelier
          onSendDesignToOrder={scrollToOrderWithDetails}
          accessToken={googleToken}
          onRequestGoogleSignIn={handleGoogleSignIn}
          onSavedToDrive={() => setDriveRefreshSignal((c) => c + 1)}
        />
        <ProductCatalog onAddToCart={handleAddToCart} />
        <OrderSection
          cart={cart}
          prefilledStyle={orderStyle}
          prefilledSpace={orderSpace}
          onStyleChange={setOrderStyle}
          onSpaceChange={setOrderSpace}
          accessToken={googleToken}
          onRequestGoogleSignIn={handleGoogleSignIn}
          onSavedToDrive={() => setDriveRefreshSignal((c) => c + 1)}
        />
        <DriveStudioSection
          accessToken={googleToken}
          user={googleUser}
          isSigningIn={isSigningIn}
          authError={authError}
          onSignIn={async () => {
            await handleGoogleSignIn();
          }}
          onSignOut={handleGoogleSignOut}
          onSessionExpired={handleSessionExpired}
          onUsePhotoInAnalyzer={(file) => setImportedSpaceFile(file)}
          refreshSignal={driveRefreshSignal}
        />
      </main>

      <footer className="bg-[var(--noir)] text-[var(--ivory)] py-14 px-4 sm:px-6 lg:px-8 border-t border-[#33302b]">
        <div className="mx-auto max-w-[1240px]">
          <div className="font-serif-editorial text-5xl sm:text-7xl lg:text-8xl leading-[0.9] tracking-[-0.02em] mb-8">
            Muscari <span className="italic text-[#e08391]">Decor</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#33302b] pt-6 text-sm text-[#a59d92]">
            <span>{BRAND.domain} · Arte floral a la medida a domicilio</span>
            <span>WhatsApp {BRAND.whatsappDisplay}</span>
            <span className="sm:text-right">{BRAND.serviceHours}</span>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onProceedToOrder={handleProceedFromDrawer}
      />
    </div>
  );
}
