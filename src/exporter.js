// =============================================
// Card Export Module (html2canvas)
// =============================================

import html2canvas from 'html2canvas';

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

export async function downloadCard() {
  const card = document.getElementById('dna-card');
  if (!card) return;

  const btn = document.getElementById('btn-download');
  if (btn) {
    btn.textContent = '⏳ Generating...';
    btn.disabled = true;
  }

  try {
    const canvas = await html2canvas(card, {
      backgroundColor: '#0d0d22',
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
      imageTimeout: 5000,
      onclone: (clonedDoc) => {
        // Animate bars to their final state in export
        clonedDoc.querySelectorAll('.mood-bar-fill').forEach(bar => {
          bar.style.width = bar.dataset.targetWidth || bar.style.width;
        });
      },
    });

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 0.95));
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-music-dna.png';
    a.click();
    URL.revokeObjectURL(url);
    showToast('✅ Card downloaded as PNG!');
  } catch (err) {
    console.error('Export error:', err);
    showToast('⚠️ Download failed. Try the copy link instead.');
  } finally {
    if (btn) {
      btn.innerHTML = '⬇️ Download Card';
      btn.disabled = false;
    }
  }
}

export async function shareCard() {
  const card = document.getElementById('dna-card');
  if (!card) return;

  const btn = document.getElementById('btn-native-share');
  if (btn) {
    btn.textContent = '⏳ Preparing...';
    btn.disabled = true;
  }

  try {
    const canvas = await html2canvas(card, {
      backgroundColor: '#0d0d22',
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
    });

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png', 0.95));

    if (navigator.share && navigator.canShare({ files: [new File([blob], 'music-dna.png', { type: 'image/png' })] })) {
      const file = new File([blob], 'music-dna.png', { type: 'image/png' });
      await navigator.share({
        title: 'My Music DNA',
        text: 'Check out my Spotify music personality! 🎵',
        files: [file],
      });
      showToast('✅ Shared successfully!');
    } else {
      // Fallback: download
      await downloadCard();
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error('Share error:', err);
      showToast('⚠️ Share not supported. Downloaded instead!');
      await downloadCard();
    }
  } finally {
    if (btn) {
      btn.innerHTML = '🚀 Share Card';
      btn.disabled = false;
    }
  }
}

export function copyResultsLink() {
  const url = window.location.href;
  navigator.clipboard.writeText(url)
    .then(() => showToast('🔗 Link copied to clipboard!'))
    .catch(() => showToast('⚠️ Could not copy link.'));
}
