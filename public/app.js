const form = document.getElementById("chat-form");
const input = document.getElementById("message-input");
const messagesEl = document.getElementById("messages");

function addMessage(text, role = "bot") {
  const div = document.createElement("div");
  div.classList.add("message", role);

  const label = document.createElement("div");
  label.classList.add("label");
  label.textContent = role === "user" ? "You" : "Gemini Tutor";

  const body = document.createElement("div");
  body.classList.add("body");
  body.textContent = text;

  div.appendChild(label);
  div.appendChild(body);
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

function addTypingIndicator() {
  const div = document.createElement("div");
  div.classList.add("message", "bot", "typing");
  div.textContent = "Gemini is thinking...";
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = input.value.trim();
  if (!message) return;

  // Show user message
  addMessage(message, "user");
  input.value = "";
  input.focus();

  // Typing indicator
  const typing = addTypingIndicator();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    const data = await res.json();
    messagesEl.removeChild(typing);

    if (!res.ok || !data.reply) {
      console.error("Error from server:", data);
      addMessage("Sorry, something went wrong. Please try again.", "bot");
      return;
    }

    addMessage(data.reply, "bot");
  } catch (err) {
    console.error("Network error:", err);
    messagesEl.removeChild(typing);
    addMessage("Network error. Are you sure the server is running?", "bot");
  }
});
