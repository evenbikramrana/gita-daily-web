// Optional "pay what you feel" for the free PDF (and anywhere else we add it).
// Nothing is ever required: the PDF downloads first, then this is offered.
//
// Fill in ONE or both, then rebuild:
//  - upiId: a UPI ID that can receive payments (ideally a business/merchant UPI so you get
//    proper receipts). Phones open the UPI app with the amount filled in; computers show a QR.
//  - paymentPageUrl: a Razorpay Payment Page (or Payment Link) set to "customer decides amount",
//    for cards and wallets as well as UPI, with automatic receipts.
//  - paypalMeUrl: a PayPal.me link (e.g. https://paypal.me/gitadaily) for readers outside India.
//    PayPal India accounts can only receive payments from abroad, so it's shown only to visitors
//    whose device isn't on India time; Indian visitors see UPI instead.
//  - buyMeACoffeeUrl: your Buy Me a Coffee page (e.g. https://buymeacoffee.com/gitadaily) —
//    cards from anywhere; shown to everyone as an extra way to give.
// While all are empty the offer is simply not shown.
export const SUPPORT = {
  upiId: '8327207836@yescred',
  payeeName: 'Gita Daily',
  paymentPageUrl: '',
  paypalMeUrl: 'https://paypal.me/bikramrana49',
  paypalAmounts: [3, 5, 11], // USD
  buyMeACoffeeUrl: 'https://buymeacoffee.com/gitadaily',
  amounts: [21, 51, 108, 251],
};
