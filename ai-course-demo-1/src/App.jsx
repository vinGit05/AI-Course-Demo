import { useEffect, useRef, useState } from "react";
import { faqs as builtInFaqs, findReply, greeting } from "./demoData.js";
import { loadFaqs } from "./loadFaqs.js";

export default function App() {
  const [faqs, setFaqs] = useState(builtInFaqs);
  const [source, setSource] = useState("Loading from Supabase…");
  const [messages, setMessages] = useState([{ from: "sahaay", text: greeting }]);
  const [draft, setDraft] = useState("");
  const chatRef = useRef(null);
  const logRef = useRef(null);

  // Use the Supabase FAQs, or keep the built-in copy if they cannot load.
  useEffect(() => {
    loadFaqs()
      .then((loaded) => {
        setFaqs(loaded);
        setSource("Loaded from Supabase");
      })
      .catch((error) => {
        console.warn("Using built-in FAQs:", error.message);
        setSource("Supabase not available, showing the built-in copy");
      });
  }, []);

  // Keep the newest message in view.
  useEffect(() => {
    logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages]);

  function ask(text) {
    const question = text.trim();
    if (!question) return;
    setMessages((current) => [
      ...current,
      { from: "you", text: question },
      { from: "sahaay", text: findReply(question, faqs) },
    ]);
  }

  function handleSubmit(event) {
    event.preventDefault();
    ask(draft);
    setDraft("");
  }

  function handleCard(question) {
    ask(question);
    chatRef.current.scrollIntoView({ block: "nearest" });
  }

  return (
    <>
      <header className="topbar">
        <span className="brand">Sahaay</span>
        <span className="demo-label">Demo data</span>
      </header>

      <main>
        <section className="intro">
          <h1>Hello! What can we help you with today?</h1>
          <p>
            Pick a common question or send a message. The shop, orders and
            answers here are all fictional.
          </p>

          <h2>Common questions</h2>
          <p className="source" role="status">{source}</p>
          <div className="cards">
            {faqs.map((faq) => (
              <button
                key={faq.id}
                type="button"
                className="card"
                onClick={() => handleCard(faq.question)}
              >
                <strong>{faq.question}</strong>
                <span>{faq.summary}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="chat" ref={chatRef} aria-labelledby="chat-title">
          <div className="chat-head">
            <h2 id="chat-title">Chat with Sahaay</h2>
            <p>Pre-written replies, not a person or AI</p>
          </div>

          <div className="log" ref={logRef} role="log" aria-label="Messages" tabIndex={0}>
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.from}`}>
                <span className="sender">
                  {message.from === "you" ? "You" : "Sahaay"}
                </span>
                <p>{message.text}</p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="message">Your message</label>
            <div className="entry">
              <input
                id="message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask about a refund"
                maxLength={300}
                autoComplete="off"
              />
              <button type="submit">Send</button>
            </div>
          </form>
        </section>
      </main>
    </>
  );
}
