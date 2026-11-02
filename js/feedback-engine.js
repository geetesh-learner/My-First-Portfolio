/* ==========================================================================
   FEEDBACK ENGINE MODULE
   Interactive terminal, reactive ratings, multi-select tags & digital receipt
   ========================================================================== */

export function initFeedbackEngine() {
  const formCard = document.getElementById('feedback-form-card');
  const receiptCard = document.getElementById('feedback-receipt-card');
  const submitBtn = document.getElementById('feedback-submit-btn');
  const statusMsg = document.getElementById('feedback-status-msg');

  if (!formCard || !receiptCard || !submitBtn) return;

  // State object
  const feedbackState = {
    name: '',
    role: 'Recruiter',
    score: 9,
    tags: ['Fluid UI / Transitions', 'Clear Technical Narrative'],
    note: ''
  };

  // Score Captions dictionary
  const scoreCaptions = {
    1: 'Requires significant structural rethinking',
    2: 'Foundational gaps in logic or design',
    3: 'Early draft stage; needs focused iteration',
    4: 'Functional start; needs deeper polish',
    5: 'Solid first-year baseline; keep expanding',
    6: 'Good execution; ready for more live demos',
    7: 'Strong foundations & clear engineering discipline',
    8: 'High-calibre work for a first-year student',
    9: 'Standout craft, architecture & technical clarity',
    10: 'Flawless execution; exceptional potential'
  };

  // 1. Role Pills Handling
  const rolePills = document.querySelectorAll('.role-pill');
  rolePills.forEach(pill => {
    pill.addEventListener('click', () => {
      rolePills.forEach(p => p.classList.remove('selected'));
      pill.classList.add('selected');
      feedbackState.role = pill.getAttribute('data-role');
    });
  });

  // 2. Stepped Rating Gauge Handling
  const stepBtns = document.querySelectorAll('.step-btn');
  const scoreDisplay = document.getElementById('rating-score-display');
  const captionDisplay = document.getElementById('rating-caption-display');

  function updateRatingUI(score) {
    feedbackState.score = score;
    stepBtns.forEach(btn => {
      const btnScore = parseInt(btn.getAttribute('data-score'), 10);
      if (btnScore === score) {
        btn.classList.add('selected');
      } else {
        btn.classList.remove('selected');
      }
    });

    if (scoreDisplay) scoreDisplay.textContent = `${score}/10`;
    if (captionDisplay) captionDisplay.textContent = scoreCaptions[score] || '';
  }

  stepBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const score = parseInt(btn.getAttribute('data-score'), 10);
      updateRatingUI(score);
    });
  });

  // Initialize rating UI with default 9
  updateRatingUI(feedbackState.score);

  // 3. Impression Tags Multi-Select
  const impressionTags = document.querySelectorAll('.impression-tag');
  impressionTags.forEach(tag => {
    tag.addEventListener('click', () => {
      const tagText = tag.getAttribute('data-tag');
      if (tag.classList.contains('selected')) {
        tag.classList.remove('selected');
        feedbackState.tags = feedbackState.tags.filter(t => t !== tagText);
      } else {
        tag.classList.add('selected');
        if (!feedbackState.tags.includes(tagText)) {
          feedbackState.tags.push(tagText);
        }
      }
    });
  });

  // 4. Submission & Digital Receipt Generation
  submitBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('visitor-name');
    const noteInput = document.getElementById('visitor-note');

    feedbackState.name = nameInput ? nameInput.value.trim() : '';
    feedbackState.note = noteInput ? noteInput.value.trim() : '';

    if (!feedbackState.name) {
      if (statusMsg) {
        statusMsg.textContent = '⚠ Please enter your name or handle to complete submission.';
        statusMsg.classList.add('active');
        nameInput.focus();
      }
      return;
    }

    if (statusMsg) statusMsg.classList.remove('active');

    // Generate formatted date in DD-MM-YYYY format
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const timestampFormatted = `${day}-${month}-${year} ${hours}:${mins}`;

    const submissionPayload = {
      ...feedbackState,
      timestamp: timestampFormatted
    };

    // Store in localStorage
    try {
      localStorage.setItem('geetesh_portfolio_feedback', JSON.stringify(submissionPayload));
    } catch (err) {
      console.warn('Storage unavailable:', err);
    }

    // Render Receipt Card
    renderReceipt(submissionPayload);
  });

  function renderReceipt(data) {
    const receiptDetails = document.getElementById('receipt-details');
    if (receiptDetails) {
      receiptDetails.innerHTML = `
        <div><strong>Recorded ID:</strong> <span class="highlight">#REC-${Math.floor(1000 + Math.random() * 9000)}</span></div>
        <div><strong>Timestamp:</strong> <span>${data.timestamp}</span></div>
        <div><strong>Contributor:</strong> <span class="highlight">${escapeHtml(data.name)}</span> [${data.role}]</div>
        <div><strong>Rating Metric:</strong> <span class="highlight">${data.score}/10</span> ("${scoreCaptions[data.score] || ''}")</div>
        <div><strong>Tags:</strong> <span>${data.tags.length ? data.tags.join(', ') : 'None specified'}</span></div>
        ${data.note ? `<div><strong>Note:</strong> <span>"${escapeHtml(data.note)}"</span></div>` : ''}
      `;
    }

    formCard.style.display = 'none';
    receiptCard.classList.add('active');
  }

  // Helper: Copy feedback summary to clipboard
  const copySummaryBtn = document.getElementById('copy-summary-btn');
  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', () => {
      const saved = localStorage.getItem('geetesh_portfolio_feedback');
      if (!saved) return;
      const data = JSON.parse(saved);
      const textToCopy = `Feedback for Geetesh's Portfolio:
- From: ${data.name} (${data.role})
- Score: ${data.score}/10
- Highlights: ${data.tags.join(', ')}
${data.note ? `- Note: ${data.note}\n` : ''}- Timestamp: ${data.timestamp}`;

      navigator.clipboard.writeText(textToCopy).then(() => {
        const originalText = copySummaryBtn.textContent;
        copySummaryBtn.textContent = '✓ Summary Copied!';
        copySummaryBtn.style.borderColor = 'var(--accent-emerald)';
        setTimeout(() => {
          copySummaryBtn.textContent = originalText;
          copySummaryBtn.style.borderColor = '';
        }, 2000);
      });
    });
  }

  // Edit / Submit Another button
  const resetBtn = document.getElementById('new-feedback-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      receiptCard.classList.remove('active');
      formCard.style.display = 'block';
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }
}
