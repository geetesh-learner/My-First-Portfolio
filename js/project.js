/* ==========================================================================
   PROJECT FLOW INSPECTOR — ACT III (Local AI Chat Prototype)
   Minimal factual 3-node diagram matching public profile only
   ========================================================================== */

const NODE_INFO = {
  streamlit: {
    title: 'Streamlit UI',
    text: 'Web interface layer for entering prompts and displaying responses while keeping the prototype simple and inspectable.'
  },
  ollama: {
    title: 'Ollama',
    text: 'Local model runner connecting the web interface to the model so requests stay on the local machine.'
  },
  gemma: {
    title: 'Gemma Model',
    text: 'Local language model generating responses inside the prototype workflow.'
  }
};

export function initProjectFlow() {
  const nodes = document.querySelectorAll('.flow-node');
  const titleEl = document.getElementById('flow-detail-title');
  const textEl = document.getElementById('flow-detail-text');

  if (!nodes.length || !titleEl || !textEl) return;

  nodes.forEach((node) => {
    node.addEventListener('click', () => {
      const key = node.dataset.node;
      const info = NODE_INFO[key];
      if (!info) return;

      nodes.forEach((n) => {
        const active = n === node;
        n.classList.toggle('is-active', active);
        n.setAttribute('aria-selected', String(active));
      });

      titleEl.textContent = info.title;
      textEl.textContent = info.text;
    });
  });
}
