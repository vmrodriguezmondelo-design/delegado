import { Modal } from '../common/Modal';
import { Copy, Share2, Download, Mail, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';

export function ShareMatchModal({ open, onClose, match, pdfUrl }) {
  const [copied, setCopied] = useState(false);

  const matchTitle = `${match?.localTeam || 'LOCAL'} vs ${match?.rivalTeam || 'RIVAL'}`;
  const score = `${match?.localScore || 0}-${match?.visitorScore || 0}`;
  const shareText = `📊 Resumen: ${matchTitle} (${score}) - `;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(pdfUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsApp = () => {
    const message = encodeURIComponent(`${shareText}${pdfUrl}`);
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Acta: ${matchTitle}`);
    const body = encodeURIComponent(`Resumen del partido:\n\n${pdfUrl}`);
    window.open(`mailto:?subject=${subject}&body=${body}`, '_blank');
  };

  const handleDownload = () => {
    window.open(pdfUrl, '_blank');
  };

  if (!open || !pdfUrl) return null;

  return (
    <Modal open={open} onClose={onClose} title="✅ Partido Finalizado" size="md">
      <div className="space-y-4">
        {/* Match info */}
        <div className="bg-slate-800/50 rounded-lg p-3 mb-4 text-center border border-slate-700">
          <p className="text-sm text-slate-300 mb-1">{matchTitle}</p>
          <p className="text-2xl font-black text-white mb-1">{score}</p>
          <p className="text-xs text-slate-400">{match?.period || '2 tiempos'}</p>
        </div>

        {/* QR Code */}
        <div className="flex justify-center mb-4 bg-white p-3 rounded-lg">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(pdfUrl)}`}
            alt="QR Code"
            className="w-40 h-40"
          />
        </div>

        <p className="text-xs text-slate-400 text-center mb-4">
          📱 Escanea para ver el resumen
        </p>

        {/* Link copy section */}
        <div className="mb-4">
          <p className="text-xs font-bold text-slate-300 mb-2">🔗 O comparte el enlace:</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={pdfUrl}
              readOnly
              className="flex-1 bg-slate-800 border border-slate-600 rounded px-3 py-2 text-xs text-slate-300 truncate"
            />
            <button
              onClick={handleCopyLink}
              className={`px-3 py-2 rounded font-bold text-xs transition-colors ${
                copied
                  ? 'bg-green-600/80 text-white'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {copied ? '✓ Copiado' : <Copy size={16} />}
            </button>
          </div>
        </div>

        {/* Share buttons */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            onClick={handleWhatsApp}
            className="flex items-center justify-center gap-2 bg-green-600 text-white px-3 py-2 rounded font-bold text-xs hover:bg-green-700 transition-colors"
          >
            <MessageCircle size={16} />
            WhatsApp
          </button>
          <button
            onClick={handleEmail}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-3 py-2 rounded font-bold text-xs hover:bg-blue-700 transition-colors"
          >
            <Mail size={16} />
            Email
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 bg-purple-600 text-white px-3 py-2 rounded font-bold text-xs hover:bg-purple-700 transition-colors"
          >
            <Download size={16} />
            Descargar
          </button>
          <button
            onClick={onClose}
            className="flex items-center justify-center gap-2 bg-slate-700 text-white px-3 py-2 rounded font-bold text-xs hover:bg-slate-600 transition-colors"
          >
            <X size={16} />
            Cerrar
          </button>
        </div>

        {/* Footer info */}
        <p className="text-xs text-slate-400 text-center">
          El enlace será válido por 7 días
        </p>
      </div>
    </Modal>
  );
}
