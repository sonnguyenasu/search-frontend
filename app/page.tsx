"use client";

import { useState } from "react";

export default function Home() {

  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [response, setResponse] = useState("");
  const [insights, setInsights] = useState([]);
  const [loading, setLoading] = useState(false);
  async function sendPrompt() {
    setLoading(true);
    setResponse("");
    setTitle("");
    setInsights([]);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/research`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt
      })
    });

    const reader = res.body?.getReader();

    if (!reader) return;

    const decoder = new TextDecoder();

    while (true) {

      const { done, value } = await reader.read();

      if (done) break;

      const chunk = decoder.decode(value);

      // convert chunk to json
      try {
        const json = JSON.parse(chunk);
        if (json.error) {
          setResponse(prev => prev + `\n[Error]: ${json.error}`);
        } else if (json.summary) {
          setResponse(prev => prev + json.summary);
          setTitle(json.title);
          setInsights(json.insights);
        }
      } catch (e) {
        setResponse(prev => prev + chunk);
        setTitle("");
        setInsights([]);
      }
    }


  }

  return (
    <main className="p-10">

      <h1 className="text-3xl font-bold mb-4">
        AI Research Assistant
      </h1>

      <textarea
        className="border p-2 w-full"
        rows={1}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />

      <button
        className="bg-black text-white px-4 py-2 mt-4"
        onClick={sendPrompt}
      >
        Send
      </button>

      {/* {loading && <p>Thinking...</p>} */}
      <h2 className="text-2xl font-bold mt-8">
        {title}
      </h2>
      <div className="mt-8 whitespace-pre-wrap">
        {response}
      </div>
      <h3 className="text-xl font-bold mt-8">
        {insights.length > 0 && "Key Insights"}
      </h3>
      <ul className="list-disc list-inside mt-4">
        {insights.map((insight, index) => (
          <li key={index}>{insight}</li>
        ))}
      </ul>

    </main>
  );
}