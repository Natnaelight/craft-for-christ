export type FaqItem = { question: string; answer: string };
export type FaqGroup = { title: string; items: FaqItem[] };

// PLACEHOLDER ANSWERS: check each one matches your real policies before launch.
export const faqGroups: FaqGroup[] = [
  {
    title: "Ordering and payment",
    items: [
      {
        question: "How do I place an order?",
        answer:
          "Choose your product, pick a color and size, add it to your cart, and follow the checkout steps. You do not need to create an account.",
      },
      {
        question: "How can I pay?",
        answer:
          "Payments are made online through Chapa, our secure payment partner. The available payment methods are shown on the payment page.",
      },
      {
        question: "Is my payment information safe?",
        answer:
          "Yes. You enter your payment details on Chapa's own secure page, so we never see or store them.",
      },
      {
        question: "Will I get a confirmation?",
        answer:
          "Yes. Once your payment is confirmed you will see an order confirmation page and receive an email with your order number.",
      },
    ],
  },
  {
    title: "Delivery",
    items: [
      {
        question: "Where do you deliver?",
        answer:
          "We deliver in Addis Ababa and to other regions of Ethiopia. The delivery fee for your location is shown at checkout before you pay.",
      },
      {
        question: "How long does delivery take?",
        answer:
          "Delivery time depends on your location. We will keep you updated by email as your order is processed and shipped.",
      },
      {
        question: "Can I track my order?",
        answer:
          "Yes. You can look up your order at any time using your order number and email address.",
      },
    ],
  },
  {
    title: "Sizing and problems with an order",
    items: [
      {
        question: "How do I choose my size?",
        answer:
          "Each product page lists the sizes that are available. If you are between sizes or unsure, contact us and we will help you choose.",
      },
      {
        question: "What if there is a problem with my order?",
        answer:
          "Contact us as soon as possible with your order number and we will work out the right solution with you.",
      },
      {
        question: "Do you make clothing for children?",
        answer:
          "Yes. Choose Kids when browsing the shop to see children's designs and sizes.",
      },
    ],
  },
];
