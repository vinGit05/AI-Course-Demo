// Sample text. Everything is fictional.
// The FAQs below are a backup: the page uses the ones in Supabase when it can.

export const greeting =
  "Hello, welcome to Sahaay. Choose a question or type your own. Try: “Where is my order DEMO-1001?”";

export const fallback =
  "Sorry, this demo only knows about tracking orders, returns and refunds, and delivery addresses. Try one of the question cards.";

// "keywords" are the words the demo looks for in a message.
export const faqs = [
  {
    id: "tracking",
    question: "Where is my order?",
    summary: "Check the progress of a sample order.",
    answer:
      "Sample order DEMO-1001 has left our warehouse and should arrive in 2 days.",
    keywords: ["track", "where is my", "where's my", "arrive", "status", "parcel", "demo-1001"],
  },
  {
    id: "returns",
    question: "How do I return an item?",
    summary: "See the sample returns and refunds policy.",
    answer:
      "In this demo shop, you can return an unused item within 14 days. Refunds take 5 working days after we receive it.",
    keywords: ["return", "refund", "where is my refund", "where's my refund", "money back", "send back", "exchange"],
  },
  {
    id: "address",
    question: "Can I change my delivery address?",
    summary: "Find out when an address can be updated.",
    answer:
      "Yes, in this demo shop you can change the address until the order leaves the warehouse. Please don't type a real address here.",
    keywords: ["address", "wrong house", "moved", "moving"],
  },
];

// Picks the answer with the most matching keywords. This is not AI.
export function findReply(message, faqs) {
  const text = message.toLowerCase().replaceAll("’", "'");
  let best = null;
  let bestScore = 0;

  for (const faq of faqs) {
    const score = faq.keywords.filter((word) => text.includes(word)).length;
    if (score > bestScore) {
      best = faq;
      bestScore = score;
    }
  }

  return best ? best.answer : fallback;
}
