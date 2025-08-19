import { shippingZoneRepository } from '@/repositories/shippingZoneRepository';
import { mapDbShippingZoneToShippingZone } from '@/mappers/shippingZoneMapper';
import type { ShippingZone } from '@/lib/definitions';

export const shippingZoneService = {
  /**
   * Obtiene todas las zonas de envío y las formatea para su uso en la aplicación.
   * @returns Una promesa que resuelve a un array de ShippingZone.
   */
  async getAllShippingZones(): Promise<ShippingZone[]> {
    // 1. Llama al repositorio para obtener los datos "crudos" de la base de datos.
    const dbZones = await shippingZoneRepository.findAll();

    // 2. Utiliza el mapper para transformar cada objeto de la base de datos
    //    al formato limpio que espera la aplicación (camelCase, etc.).
    const shippingZones = dbZones.map(mapDbShippingZoneToShippingZone);

    return shippingZones;
  },

  /**
   * Obtiene una zona de envío específica por su código postal.
   * @param postalCode - El código postal a buscar.
   * @returns Una promesa que resuelve a un objeto ShippingZone o null si no se encuentra.
   */
  async getZoneByPostalCode(postalCode: string): Promise<ShippingZone | null> {
    const dbZone = await shippingZoneRepository.findByPostalCode(postalCode);

    if (!dbZone) {
      return null;
    }

    return mapDbShippingZoneToShippingZone(dbZone);
  }
};
