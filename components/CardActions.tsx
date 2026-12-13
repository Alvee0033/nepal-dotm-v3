'use client';

import { useState } from 'react';

export function CardActions({ licenseNumber, qr }: { licenseNumber: string; qr: string }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');

  function download(dataUrl: string, filename: string) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
  }

  async function downloadCard(side: 'front' | 'back') {
    setBusy(side); setError('');
    try {
      const node = document.getElementById(`demo-card-${side}`);
      if (!node) throw new Error('Card preview is unavailable.');
      const { toPng } = await import('html-to-image');
      const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true });
      download(dataUrl, `nepal-demo-${licenseNumber}-${side}.png`);
    } catch { setError('Could not download the card image. Try Print / Save PDF.'); }
    finally { setBusy(null); }
  }

  return <div className="card-actions">
    <button type="button" disabled={!!busy} onClick={() => void downloadCard('front')}>{busy === 'front' ? 'Preparing…' : 'Download front PNG'}</button>
    <button type="button" disabled={!!busy} onClick={() => void downloadCard('back')}>{busy === 'back' ? 'Preparing…' : 'Download back PNG'}</button>
    <button type="button" onClick={() => download(qr, `nepal-demo-${licenseNumber}-qr.png`)}>Download QR PNG</button>
    <button type="button" onClick={() => window.print()}>Print / Save PDF</button>
    {error && <span role="alert">{error}</span>}
  </div>;
}
