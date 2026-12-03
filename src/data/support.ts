// Optional "pay what you feel" for the free PDF (and anywhere else we add it).
// Nothing is ever required: the PDF downloads first, then this is offered.
//
// Fill in ONE or both, then rebuild:
//  - upiId: a UPI ID that can receive payments (ideally a business/merchant UPI so you get
//    proper receipts). Phones open the UPI app with the amount filled in; computers show a QR.
//  - paymentPageUrl: a Razorpay Payment Page (or Payment Link) set to "customer decides amount",
//    for cards and wallets as well as UPI, with automatic receipts.
// While both are empty the offer is simply not shown.
export const SUPPORT = {
  upiId: '',
  payeeName: 'Gita Daily',
  paymentPageUrl: '',
  amounts: [21, 51, 108, 251],
};
