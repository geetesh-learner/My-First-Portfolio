/* ==========================================================================
   INTERACTIONS MODULE
   Architecture Flow Inspector, Clipboard Helpers, and Micro-interactions
   ========================================================================== */

export function initInteractions() {
  // 1. Architecture Flow Inspector Logic
  const flowNodes = document.querySelectorAll('.flow-node');
  const inspectorTitle = document.getElementById('flow-inspector-title');
  const inspectorDesc = document.getElementById('flow-inspector-desc');
  const toggleArchBtn = document.getElementById('toggle-architecture-btn');
  const archDrawer = document.getElementById('architecture-drawer');

  const nodeData = {
    'node-ui': {
      title: '01 / Streamlit Client Interface',
      desc: 'Manages user session state, prompt history, and renders Markdown tokens in real time. Avoids heavy external JavaScript bundles by leveraging Streamlit’s reactive Python-driven execution model.'
    },
    'node-ipc': {
      title: '02 / Localhost IPC & REST Gateway (Port 11434)',
      desc: 'All prompt-response payloads travel strictly over local loopback (127.0.0.1:11434). Zero packets leave the local workstation, ensuring zero telemetry leakage and complete data privacy.'
    },
    'node-daemon': {
      title: '03 / Ollama Server Daemon',
      desc: 'Runs as a lightweight background service managing model quantization, VRAM/RAM paging, context window buffering, and hardware-accelerated tensor computations (Metal on Apple Silicon).'
    },
    'node-weights': {
      title: '04 / Gemma Model Weights (Local Quantization)',
      desc: 'Locally stored GGUF/Safetensors weights. Inference is computed purely on local silicon cores without any external cloud API keys, recurring token billing, or rate-limit throttle.'
    },
    'node-stream': {
      title: '05 / Chunked Token Streaming Output',
      desc: 'Tokens stream back to the UI incrementally using chunked transfer encoding (SSE). This keeps Time-To-First-Token (TTFT) low, giving the user an immediate conversational feedback loop.'
    }
  };

  if (flowNodes.length && inspectorTitle && inspectorDesc) {
    flowNodes.forEach(node => {
      node.addEventListener('click', () => {
        flowNodes.forEach(n => n.classList.remove('active'));
        node.classList.add('active');

        const nodeId = node.getAttribute('data-node');
        const data = nodeData[nodeId];
        if (data) {
          inspectorTitle.textContent = data.title;
          inspectorDesc.textContent = data.desc;
        }
      });
    });
  }

  // Toggle Drawer Visibility
  if (toggleArchBtn && archDrawer) {
    toggleArchBtn.addEventListener('click', () => {
      archDrawer.classList.toggle('open');
      const isOpen = archDrawer.classList.contains('open');
      toggleArchBtn.textContent = isOpen ? 'Hide Architecture Flow ▴' : 'Inspect Architecture Flow ▾';
    });
  }

  // 2. 1-Click Email Copy Action
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'geetesh.learner@nst.edu';
      navigator.clipboard.writeText(email).then(() => {
        const textSpan = copyEmailBtn.querySelector('.email-text') || copyEmailBtn;
        const originalText = textSpan.textContent;
        textSpan.textContent = '✓ Copied to Clipboard!';
        copyEmailBtn.style.borderColor = 'var(--accent-cyan)';
        setTimeout(() => {
          textSpan.textContent = originalText;
          copyEmailBtn.style.borderColor = '';
        }, 2200);
      });
    });
  }
}
