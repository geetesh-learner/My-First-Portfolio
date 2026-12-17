/* ==========================================================================
   ACT IV — PEER EVALUATION
   Structured non-text feedback, unselected defaults, localStorage receipt,
   safe DOM rendering (textContent), and DD-MM-YYYY timestamps.
   ========================================================================== */

const STORAGE_KEY = 'geetesh_evaluation_v2';

const SCORE_LABELS = {
  1: 'Needs major work',
  2: 'Early draft',
  3: 'Rough in several places',
  4: 'Basic but uneven',
  5: 'Fair starting point',
  6: 'Solid baseline',
  7: 'Clean and clear',
  8: 'Strong execution',
  9: 'Very sharp work',
  10: 'Standout craft'
};

function formatDateTime(date) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}-${mm}-${yyyy} ${hh}:${min}`;
}

function appendReceiptRow(list, label, value) {
  const li = document.createElement('li');
  const keySpan = document.createElement('span');
  keySpan.className = 'receipt-key';
  keySpan.textContent = label;

  const valSpan = document.createElement('span');
  valSpan.className = 'receipt-val';
  valSpan.textContent = value;

  li.appendChild(keySpan);
  li.appendChild(valSpan);
  list.appendChild(li);
}

export function initEvaluation() {
  const form = document.getElementById('eval-form');
  const receipt = document.getElementById('eval-receipt');
  const receiptRows = document.getElementById('receipt-rows');
  const nameInput = document.getElementById('eval-name');
  const errorEl = document.getElementById('eval-error');
  const ratingHint = document.getElementById('rating-hint');
  const copyBtn = document.getElementById('copy-eval-btn');
  const copyFeedback = document.getElementById('copy-feedback');
  const resetBtn = document.getElementById('reset-eval-btn');

  if (!form || !receipt || !receiptRows) return;

  const state = {
    role: '',
    score: null,
    tags: new Set(),
    nextPriority: ''
  };

  let lastSubmission = null;

  // Single-choice role buttons
  const roleBtns = form.querySelectorAll('[data-role]');
  roleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.role;
      const alreadySelected = state.role === value;
      state.role = alreadySelected ? '' : value;
      roleBtns.forEach((b) => {
        const active = b.dataset.role === state.role;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', String(active));
      });
    });
  });

  // Rating 1–10 (starts unselected)
  const ratingBtns = form.querySelectorAll('[data-score]');
  ratingBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = Number(btn.dataset.score);
      state.score = value;
      ratingBtns.forEach((b) => {
        const active = Number(b.dataset.score) === value;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', String(active));
      });
      if (ratingHint) {
        ratingHint.textContent = `${value}/10 — ${SCORE_LABELS[value] || ''}`;
      }
      if (errorEl) errorEl.textContent = '';
    });
  });

  // Multi-select tags (starts unselected)
  const tagBtns = form.querySelectorAll('[data-tag]');
  tagBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag;
      const active = !state.tags.has(tag);
      if (active) {
        state.tags.add(tag);
      } else {
        state.tags.delete(tag);
      }
      btn.classList.toggle('is-selected', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  });

  // Optional single-choice next priority
  const nextBtns = form.querySelectorAll('[data-next]');
  nextBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.next;
      const alreadySelected = state.nextPriority === value;
      state.nextPriority = alreadySelected ? '' : value;
      nextBtns.forEach((b) => {
        const active = b.dataset.next === state.nextPriority;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-checked', String(active));
      });
    });
  });

  function renderReceipt(payload) {
    lastSubmission = payload;
    receiptRows.replaceChildren();
    appendReceiptRow(receiptRows, 'Name', payload.name);
    appendReceiptRow(receiptRows, 'Role', payload.role || 'Not specified');
    appendReceiptRow(receiptRows, 'Rating', `${payload.score}/10 (${SCORE_LABELS[payload.score] || ''})`);
    appendReceiptRow(receiptRows, 'Stood Out', payload.tags.length ? payload.tags.join(', ') : 'None selected');
    appendReceiptRow(receiptRows, 'Build Next', payload.nextPriority || 'Not specified');
    appendReceiptRow(receiptRows, 'Recorded', payload.timestamp);

    form.hidden = true;
    receipt.classList.add('is-visible');
    if (copyFeedback) copyFeedback.textContent = '';
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput ? nameInput.value.trim() : '';

    if (!name) {
      if (errorEl) errorEl.textContent = 'Enter your name to submit.';
      if (nameInput) nameInput.focus();
      return;
    }

    if (state.score === null) {
      if (errorEl) errorEl.textContent = 'Select a rating from 1 to 10.';
      return;
    }

    if (errorEl) errorEl.textContent = '';

    const payload = {
      name,
      role: state.role,
      score: state.score,
      tags: Array.from(state.tags),
      nextPriority: state.nextPriority,
      timestamp: formatDateTime(new Date())
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      // Proceed cleanly if storage is blocked
    }

    renderReceipt(payload);
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      if (!lastSubmission) return;
      const summary = [
        'Portfolio Evaluation — Geetesh',
        `Name: ${lastSubmission.name}`,
        `Role: ${lastSubmission.role || 'Not specified'}`,
        `Rating: ${lastSubmission.score}/10`,
        `Stood out: ${lastSubmission.tags.length ? lastSubmission.tags.join(', ') : 'None selected'}`,
        `Build next: ${lastSubmission.nextPriority || 'Not specified'}`,
        `Recorded: ${lastSubmission.timestamp}`
      ].join('\n');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(() => {
          if (copyFeedback) copyFeedback.textContent = 'Copied.';
          setTimeout(() => {
            if (copyFeedback) copyFeedback.textContent = '';
          }, 2200);
        }).catch(() => {
          if (copyFeedback) copyFeedback.textContent = 'Clipboard unavailable.';
        });
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      receipt.classList.remove('is-visible');
      form.hidden = false;
      if (copyFeedback) copyFeedback.textContent = '';
    });
  }
}
