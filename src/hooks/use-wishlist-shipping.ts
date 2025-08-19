
// src/hooks/useAppData.ts
import { apiFetch } from "@/app/api/apiFetch";
import { handleApiResponse } from "@/utils/handleApiResponse";
import { useCallback } from "react";
import { toast } from "./use-toast";

export function useAppData({ setWishlist, setShippingZones }: any) {
  const fetchWishlistShipping = useCallback(async () => {
    try {
      console.info("🔄 Cargando datos de la app (wishlist, shipping)...");
      const [wishlistRes, shippingRes] = await Promise.all([
        apiFetch("/api/wishlist"),
        apiFetch("/api/shipping"),
      ]);

      if (wishlistRes.status === 401 || shippingRes.status === 401) {
        throw new Error("No autorizado. Inicia sesión nuevamente.");
      }

      // Se extrae la propiedad `wishlistItems` de la respuesta
      const wishlistData = await handleApiResponse(wishlistRes, { wishlistItems: [] });
      const shipping = await handleApiResponse(shippingRes, []);

      setWishlist(wishlistData.wishlistItems || []);
      setShippingZones(shipping);

      return { success: true, wishlist: wishlistData.wishlistItems, shipping };
    } catch (error: any) {
      console.error("❌ Error al cargar datos de la app:", error);
      toast({
        title: "Error al cargar los datos",
        description: error.message || "Intenta de nuevo más tarde",
        variant: "destructive",
      });
      return {
        success: false,
        message: error.message,
        errorCode: error.code ?? "FETCH_FAILED",
      };
    }
  }, [setWishlist, setShippingZones]);

  return { fetchWishlistShipping };
}
