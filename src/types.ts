/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  birthDate: string; // YYYY-MM-DD
  phone?: string;
  email?: string;
  gender?: 'F' | 'M' | 'O';
  notes?: string;
}

export interface InstitutionConfig {
  name: string;
  signature: string;
  defaultMessageTemplate: string;
  accentColor: string; // Tailwind color name like 'emerald', 'sky', 'rose', etc.
  themeMode: 'light' | 'dark';
}

export interface CardTheme {
  id: string;
  name: string;
  gradientStart: string; // Class or hex
  gradientEnd: string;   // Class or hex
  bgHexStart: string;    // Raw hex for canvas drawing
  bgHexEnd: string;      // Raw hex for canvas drawing
  textColor: string;     // Raw hex for canvas text
  accentColor: string;   // Raw hex for canvas decorative elements
  accentClass: string;   // Tailwind class
  pattern: 'balloons' | 'cake' | 'stars' | 'elegant' | 'modern' | 'nature';
}

export interface AppState {
  staff: StaffMember[];
  institution: InstitutionConfig;
  selectedThemeId: string;
}
