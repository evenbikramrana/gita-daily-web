// The most-quoted verses, grouped by theme. Used by the famous verses guide and
// as the "Most loved" set in the quote generator.
export const famousGroups: { h: string; intro: string; refs: string[] }[] = [
  { h: 'On action and results', intro: 'The heart of karma yoga: act fully, and hold the outcome lightly.', refs: ['2.47', '2.48', '2.50', '3.8', '3.19', '3.35', '18.47', '3.21', '3.27', '4.18'] },
  { h: 'On the self that does not die', intro: 'Krishna’s first answer to Arjuna’s grief: what you truly are was never born and cannot end.', refs: ['2.20', '2.22', '2.27', '2.13', '15.7'] },
  { h: 'On the mind', intro: 'How desire becomes anger, and how a restless mind is steadied.', refs: ['2.62', '2.63', '16.21', '6.5', '6.6', '6.34', '6.35', '6.26', '6.17', '2.56', '2.70', '2.71'] },
  { h: 'On devotion and trust', intro: 'The Gita’s warmest verses — on love, offering and letting go.', refs: ['4.7', '4.8', '9.22', '9.26', '9.27', '10.20', '12.13', '18.66'] },
  { h: 'On seeing the divine in everyone', intro: 'The Gita’s answer to “us and them”: the same light lives in every being.', refs: ['5.18', '6.32', '13.28', '12.15'] },
  { h: 'On courage and steadiness', intro: 'Krishna’s first words to a frightened Arjuna, and what steadiness looks like.', refs: ['2.3', '2.38', '2.14'] },
  { h: 'On choosing for yourself', intro: 'The Gita ends not with an order but with an invitation.', refs: ['11.32', '17.3', '18.63', '18.78'] },
];

export const famousRefs = [...new Set(famousGroups.flatMap((g) => g.refs))];
