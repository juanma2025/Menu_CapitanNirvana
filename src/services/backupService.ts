import type { FullBackupPayload } from '../types';
import { menuRepository } from './menuRepository';
import { reservationsRepository } from './reservationsRepository';

export const backupService = {
  async exportFullBackup(): Promise<FullBackupPayload> {
    const [categories, items, siteConfig, reservations] = await Promise.all([
      menuRepository.getCategories(),
      menuRepository.getItems(),
      menuRepository.getSiteConfig(),
      reservationsRepository.getAllAdmin(),
    ]);

    return {
      version: 3,
      exportedAt: new Date().toISOString(),
      categories,
      items,
      siteConfig,
      reservations,
    };
  },

  async importFullBackup(rawJson: string): Promise<FullBackupPayload> {
    const parsed = JSON.parse(rawJson) as Partial<FullBackupPayload>;

    if (
      !parsed ||
      !Array.isArray(parsed.categories) ||
      !Array.isArray(parsed.items) ||
      !parsed.siteConfig ||
      !Array.isArray(parsed.reservations)
    ) {
      throw new Error(
        'El archivo JSON no tiene el formato válido de respaldo de Capitán Nirvana.'
      );
    }

    const categories = await menuRepository.replaceCategories(parsed.categories);
    const items = await menuRepository.replaceItems(parsed.items);
    const siteConfig = await menuRepository.saveSiteConfig(parsed.siteConfig);
    const reservations = await reservationsRepository.replaceAllAdmin(parsed.reservations);

    return {
      version: parsed.version ?? 3,
      exportedAt: parsed.exportedAt ?? new Date().toISOString(),
      categories,
      items,
      siteConfig,
      reservations,
    };
  },
};
