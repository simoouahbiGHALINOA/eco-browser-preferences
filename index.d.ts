export interface EcoBrowserPreferences {
  readonly storageKeys: Readonly<{
    theme: string;
    sessionVisit: string;
    cookieTheme: string;
    cookieMusicVolume: string;
    cookieMusicMuted: string;
    cookieMusicShuffle: string;
    cookieTextScale: string;
    cookieReducedMotion: string;
    cookieDensity: string;
  }>;
  readSessionPreference(key: string): string | null;
  writeSessionPreference(key: string, value: string): void;
  setCookie(name: string, value: string, days?: number): void;
  readCookie(name: string): string | null;
  readIntegerCookie(name: string, min: number, max: number): number | null;
}

export function createEcoBrowserPreferences(prefix?: string): EcoBrowserPreferences;
