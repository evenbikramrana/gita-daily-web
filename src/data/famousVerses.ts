// The most-quoted verses, grouped by theme. Used by the famous verses guide and
// as the "Most loved" set in the quote generator.
export const famousGroups: { h: string; intro: string; refs: string[] }[] = [
  { h: 'On action and results', intro: 'The heart of karma yoga: act fully, and hold the outcome lightly.', refs: ['2.47', '2.48', '3.35', '3.21', '3.27'] },
  { h: 'On the self that does not die', intro: 'Krishna’s first answer to Arjuna’s grief: what you truly are was never born and cannot end.', refs: ['2.20', '2.22', '2.13', '2.14'] },
  { h: 'On the mind', intro: 'How desire becomes anger, and how a restless mind is steadied.', refs: ['2.62', '2.63', '6.5', '6.6', '6.35', '6.26', '2.70'] },
  { h: 'On devotion and trust', intro: 'The Gita’s warmest verses — on love, offering and letting go.', refs: ['4.7', '4.8', '9.22', '9.26', '12.13', '18.66'] },
  { h: 'On choosing for yourself', intro: 'The Gita ends not with an order but with an invitation.', refs: ['11.32', '18.63', '18.78'] },
];

export const famousRefs = famousGroups.flatMap((g) => g.refs);
