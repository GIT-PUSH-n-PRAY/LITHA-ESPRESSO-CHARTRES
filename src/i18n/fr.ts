import type { Drink, Phase } from '../../shared/types';

export const DRINK_NAMES: Record<Drink, string> = {
  espresso: 'Espresso',
  ristretto: 'Ristretto',
  'latte-macchiato': 'Latte macchiato',
  cappuccino: 'Cappuccino',
  'cafe-creme': 'Café crème',
};

export const PHASE_MESSAGES: Partial<Record<Phase, string>> = {
  preinfusion: 'Pré-infusion à 3 bars… réveil des arômes.',
  extraction: 'Extraction à 9 bars : zébrures parfaites, 0 % de lag.',
  blonding: 'Blonding détecté… on coupe le shot dans une seconde !',
  milk: 'Lait monté à 65 °C, microbulles bien serrées…',
  rest: 'Repos du lait 30 secondes pour trois couches parfaites…',
  art: 'Dessin du latte art en cours…',
  ready: 'Votre café est prêt. Bonne dégustation !',
  error: 'Channeling détecté : mouture trop grossière ou serveur HS.',
};

export const DRINK_MESSAGES: Partial<Record<Drink, Partial<Record<Phase, string>>>> = {
  cappuccino: {
    extraction: 'Saupoudrage cacao sur la crema…',
    art: 'Saupoudrage cacao et dessin de la tulipe en cours…',
  },
  'cafe-creme': { art: 'Le cygne prend forme sur la crema…' },
};

// Rotating messages for long loads: barista craft and Litha's RSE commitments.
export const RSE_MESSAGES: string[] = [
  'Transport des données par voilier-cargo…',
  'Torréfaction aux granulés de bois en cours…',
  'Emballage biosourcé de vos paquets réseau…',
  'Rémunération équitable des producteurs… et des serveurs.',
  'Tassage à 15 kg, bien à plat.',
  'Mouture ajustée au grain près.',
];

export const UI_TEXT = {
  label: 'Chargement en cours',
  ready: 'Prêt',
  retry: 'Réessayer',
  close: 'Fermer',
  soundOn: 'Activer le son',
  soundOff: 'Couper le son',
  pressure: (bar: number) => `Pression : ${bar} bars`,
};

export function messageFor(drink: Drink, phase: Phase): string {
  return DRINK_MESSAGES[drink]?.[phase] ?? PHASE_MESSAGES[phase] ?? '';
}
