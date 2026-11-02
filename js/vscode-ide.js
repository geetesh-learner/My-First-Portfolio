/* ==========================================================================
   VISUAL STUDIO CODE IDE SANDBOX MODULE
   Interactive multi-tab code editor & live simulated execution terminal
   ========================================================================== */

export function initVsCodeIde() {
  const tabs = document.querySelectorAll('.ide-tab');
  const codeContent = document.getElementById('ide-code-content');
  const terminalOutput = document.getElementById('ide-terminal-output');
  const commandChips = document.querySelectorAll('.cmd-chip');

  if (!codeContent) return;

  const fileContents = {
    'local_chat.py': `import streamlit as st
import requests
import json

st.set_page_config(page_title="Gemma Local AI", layout="centered")
st.title("⚡ Local AI Chat — Zero Telemetry")

OLLAMA_ENDPOINT = "http://127.0.0.1:11434/api/generate"

if "messages" not in st.session_state:
    st.session_state.messages = []

# Display conversation history
for msg in st.session_state.messages:
    with st.chat_message(msg["role"]):
        st.markdown(msg["content"])

# Handle user input via local loopback
if prompt := st.chat_input("Ask local Gemma..."):
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    payload = {
        "model": "gemma:2b",
        "prompt": prompt,
        "stream": True,
        "options": {"temperature": 0.4}
    }
    
    with st.chat_message("assistant"):
        response_placeholder = st.empty()
        full_response = ""
        
        # Stream chunked tokens from local daemon
        with requests.post(OLLAMA_ENDPOINT, json=payload, stream=True) as r:
            for line in r.iter_lines():
                if line:
                    token = json.loads(line).get("response", "")
                    full_response += token
                    response_placeholder.markdown(full_response + "▌")
        response_placeholder.markdown(full_response)`,

    'ollama_engine.py': `import subprocess
import os

class OllamaDaemonManager:
    """Manages local daemon lifecycle and Apple Silicon Metal acceleration."""
    def __init__(self, model_name="gemma:2b"):
        self.model = model_name
        self.host = "127.0.0.1"
        self.port = 11434

    def verify_daemon_health(self):
        """Verifies local IPC loopback without outbound network packets."""
        try:
            res = requests.get(f"http://{self.host}:{self.port}/api/tags", timeout=1.5)
            return res.status_code == 200
        except Exception:
            return False

    def load_weights_to_metal(self):
        """Allocates model layers into Apple Silicon unified memory."""
        print(f"[METAL] Allocating unified RAM for {self.model}...")
        # Local inference guarantees zero external telemetry`,

    'config.json': `{
  "system": {
    "engine": "ollama",
    "model": "gemma:2b",
    "architecture": "transformer-decoder",
    "acceleration": "Apple Silicon (Metal)",
    "telemetry_leak_protection": true,
    "cloud_api_keys_required": false
  },
  "runtime": {
    "host": "127.0.0.1",
    "port": 11434,
    "context_window": 4096,
    "temperature": 0.4
  }
}`
  };

  // Tab switching
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const fileName = tab.getAttribute('data-file');
      if (fileContents[fileName]) {
        codeContent.textContent = fileContents[fileName];
      }
    });
  });

  // Terminal commands execution
  const commandOutputs = {
    'run': `\x1b[36m$ python local_chat.py\x1b[0m
[INFO] Initializing Streamlit local session...
[METAL] Apple Silicon Metal backend detected. Unified RAM active.
[NETWORK] Local IPC gateway listening on 127.0.0.1:11434 (Loopback only).
[SECURITY] Telemetry shield active. Zero outbound cloud packets.
[READY] Local AI Chat Engine live at http://localhost:8501 🚀`,

    'list': `\x1b[36m$ ollama list\x1b[0m
NAME             ID              SIZE      MODIFIED
gemma:2b         a1b2c3d4e567    1.7 GB    2 days ago (Metal accelerated)
deepseek-coder   f9e8d7c6b5a4    1.4 GB    1 week ago`,

    'git': `\x1b[36m$ git log -n 3 --oneline\x1b[0m
* \x1b[32m8e4a912\x1b[0m feat: streaming token generator with zero telemetry
* \x1b[32m3b190f8\x1b[0m refactor: integrate streamlit session_state buffer
* \x1b[32mc7d21a0\x1b[0m init: local gemma inference harness and config`,

    'clear': ''
  };

  commandChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      if (!terminalOutput) return;

      if (cmd === 'clear') {
        terminalOutput.innerHTML = '<span class="term-cursor">$ </span>';
        return;
      }

      const output = commandOutputs[cmd] || `$ ${cmd}\nCommand executed successfully.`;
      terminalOutput.innerHTML = `<pre class="term-text">${output}</pre><span class="term-cursor">$ </span>`;
    });
  });
}
