import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const $ = (id) => document.getElementById(id);
const status = $("status"), progress = $("progress"), chat = $("chat");
let engine = null;
let messages = [];
const modelId = () => $("model").value;

function setStatus(html){ status.innerHTML = html; }
function addMessage(role, content){
  const el = document.createElement("div");
  el.className = `msg ${role}`;
  el.textContent = content;
  chat.appendChild(el);
  chat.scrollTop = chat.scrollHeight;
  return el;
}
function saveChat(){
  try { localStorage.setItem("local-ai-chat", JSON.stringify(messages)); } catch {}
}
function restoreChat(){
  try {
    messages = JSON.parse(localStorage.getItem("local-ai-chat") || "[]");
    for (const m of messages) addMessage(m.role, m.content);
  } catch { messages = []; }
}
restoreChat();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}

$("load").addEventListener("click", async () => {
  if (!navigator.gpu) {
    setStatus("<strong>WebGPU unavailable.</strong> This iPhone browser cannot run this local model right now.");
    return;
  }
  $("load").disabled = true;
  progress.hidden = false; progress.value = 0;
  setStatus("<strong>Preparing model…</strong> The first download can take time and uses storage.");
  try {
    engine = await CreateMLCEngine(modelId(), {
      initProgressCallback: (report) => {
        const p = Math.max(0, Math.min(100, Math.round((report.progress || 0) * 100)));
        progress.value = p;
        setStatus(`<strong>${report.text || "Loading model…"}</strong>`);
      }
    });
    $("send").disabled = false;
    setStatus("<strong>Model ready.</strong> Prompts are processed on this device.");
  } catch (e) {
    setStatus(`<strong>Could not load model.</strong> ${String(e?.message || e).slice(0,240)}. Try again with more free storage, or this model may exceed iPhone browser limits.`);
  } finally { $("load").disabled = false; }
});

async function send(){
  const text = $("prompt").value.trim();
  if (!text || !engine) return;
  $("prompt").value = "";
  messages.push({role:"user", content:text});
  addMessage("user", text); saveChat();
  $("send").disabled = true;
  const bubble = addMessage("assistant", "");
  try {
    const response = await engine.chat.completions.create({
      messages: messages.map(m => ({role:m.role, content:m.content})),
      temperature: 0.7,
      max_tokens: 400,
      stream: true
    });
    let answer = "";
    for await (const part of response) {
      answer += part.choices?.[0]?.delta?.content || "";
      bubble.textContent = answer;
      chat.scrollTop = chat.scrollHeight;
    }
    messages.push({role:"assistant", content:answer}); saveChat();
  } catch(e) {
    bubble.textContent = `Generation error: ${String(e?.message || e)}`;
  } finally { $("send").disabled = false; }
}
$("send").addEventListener("click", send);
$("prompt").addEventListener("keydown", e => { if(e.key==="Enter" && !e.shiftKey){e.preventDefault();send();} });
$("clear").addEventListener("click", () => {
  messages=[]; chat.replaceChildren();
  try { localStorage.removeItem("local-ai-chat"); } catch {}
});
