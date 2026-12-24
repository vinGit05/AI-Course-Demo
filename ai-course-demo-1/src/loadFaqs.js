// Reads the FAQ cards from Supabase. The key used here is the publishable one,
// which visitors can see. The database rules only let it read the FAQs.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export async function loadFaqs() {
  if (!url || !key) throw new Error("Supabase settings are missing from .env");

  const response = await fetch(
    `${url}/rest/v1/sahaay_faqs?select=id,question,summary,answer,keywords&order=sort_order`,
    { headers: { apikey: key }, signal: AbortSignal.timeout(8000) },
  );
  if (!response.ok) throw new Error(`Supabase replied with ${response.status}`);

  const faqs = await response.json();
  if (faqs.length === 0) throw new Error("The Supabase FAQ table is empty");
  return faqs;
}
