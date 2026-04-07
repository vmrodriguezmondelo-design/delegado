import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { useState } from 'react';
import { ImageIcon, Folder, AlertCircle } from 'lucide-react';
import { uploadShield, validateShieldFile } from '../../services/firebase';
import { auth } from '../../services/firebase';
import clsx from 'clsx';

export function ShieldPickerModal({ open, onClose, onSelect, title = 'Seleccionar Escudo' }) {
  const [tab, setTab] = useState('presets'); // 'presets' | 'url' | 'upload'
  const [selectedUrl, setSelectedUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [urlInput, setUrlInput] = useState('');

  // Upload tab state
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  if (!open) return null;

  const handlePreview = () => {
    if (urlInput.trim()) {
      setPreviewUrl(urlInput);
      setSelectedUrl(urlInput);
    }
  };

  const handleSelect = () => {
    if (selectedUrl) {
      onSelect(selectedUrl);
      setUrlInput('');
      setPreviewUrl('');
      setSelectedUrl('');
      setUploadFile(null);
      setUploadError('');
      onClose();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploadFile(file);

    // Validate file
    const validation = await validateShieldFile(file);
    if (!validation.valid) {
      setUploadError(validation.error);
      setUploadFile(null);
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (event) => {
      setPreviewUrl(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUpload = async () => {
    if (!uploadFile || !auth.currentUser) return;

    setIsUploading(true);
    setUploadError('');

    try {
      const url = await uploadShield(uploadFile, auth.currentUser.uid, 'local');
      setSelectedUrl(url);
      setUploadError('');
      // Keep preview showing, user can confirm with "Seleccionar escudo" button
    } catch (error) {
      setUploadError(error.message || 'Error al subir escudo');
    } finally {
      setIsUploading(false);
    }
  };

  const commonShields = [
    {
      name: 'Placeholder azul',
      url: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect fill=%22%232563eb%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%22 y=%2250%22 font-size=%2230%22 fill=%22white%22 text-anchor=%22middle%22 dy=%22.3em%22%3E🏆%3C/text%3E%3C/svg%3E',
    },
    {
      name: 'Placeholder rojo',
      url: 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Crect fill=%22%23dc2626%22 width=%22100%22 height=%22100%22/%3E%3Ctext x=%2250%22 y=%2250%22 font-size=%2230%22 fill=%22white%22 text-anchor=%22middle%22 dy=%22.3em%22%3E🏆%3C/text%3E%3C/svg%3E',
    },
  ];

  return (
    <Modal open={open} onClose={onClose} title={title} size="lg">
      <div className="space-y-4">
        {/* Tabs */}
        <div className="flex gap-1 border-b border-slate-700">
          <button
            onClick={() => {
              setTab('presets');
              setUploadError('');
            }}
            className={clsx(
              'px-4 py-2 text-sm font-bold uppercase border-b-2 transition-colors',
              tab === 'presets'
                ? 'text-blue-400 border-blue-400'
                : 'text-slate-400 border-transparent hover:text-slate-300'
            )}
          >
            Predeterminados
          </button>
          <button
            onClick={() => {
              setTab('url');
              setUploadError('');
            }}
            className={clsx(
              'px-4 py-2 text-sm font-bold uppercase border-b-2 transition-colors',
              tab === 'url'
                ? 'text-blue-400 border-blue-400'
                : 'text-slate-400 border-transparent hover:text-slate-300'
            )}
          >
            URL personalizada
          </button>
          <button
            onClick={() => {
              setTab('upload');
              setUploadError('');
            }}
            className={clsx(
              'px-4 py-2 text-sm font-bold uppercase border-b-2 transition-colors',
              tab === 'upload'
                ? 'text-blue-400 border-blue-400'
                : 'text-slate-400 border-transparent hover:text-slate-300'
            )}
          >
            Subir archivo
          </button>
        </div>

        {/* Content */}
        <div>
          {/* Presets tab */}
          {tab === 'presets' && (
            <div className="space-y-4">
              <p className="text-xs font-bold uppercase text-slate-400">Escudos predeterminados</p>
              <div className="grid grid-cols-2 gap-2">
                {commonShields.map((shield) => (
                  <button
                    key={shield.name}
                    onClick={() => {
                      setSelectedUrl(shield.url);
                      setPreviewUrl(shield.url);
                    }}
                    className={`border rounded-lg p-3 text-center transition-colors ${
                      selectedUrl === shield.url
                        ? 'border-green-500 bg-green-900/30'
                        : 'border-slate-700 bg-slate-800/50 hover:bg-slate-700'
                    }`}
                  >
                    <div className="h-16 flex items-center justify-center mb-2">
                      <img src={shield.url} alt={shield.name} className="h-full" />
                    </div>
                    <p className="text-xs font-semibold text-slate-300">{shield.name}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* URL tab */}
          {tab === 'url' && (
            <div className="space-y-4">
              <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-3">
                <div className="flex gap-2 items-start text-xs text-blue-300">
                  <Folder size={16} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold mb-1">URLs públicas</p>
                    <p className="text-blue-200">
                      Usa URLs de imágenes públicas: Firebase Storage, Imgur, etc.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Pegar URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handlePreview()}
                    placeholder="https://..."
                    className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                  <Button onClick={handlePreview} variant="secondary" className="text-xs">
                    Preview
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Upload tab */}
          {tab === 'upload' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Seleccionar archivo
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 disabled:opacity-50"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Formatos: PNG, JPG, WebP (máx 2MB, mín 64x64px)
                </p>
              </div>

              {uploadError && (
                <div className="bg-red-900/30 border border-red-700 rounded-lg p-3">
                  <div className="flex gap-2 items-start text-xs text-red-300">
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                    <p>{uploadError}</p>
                  </div>
                </div>
              )}

              {uploadFile && (
                <div>
                  <Button
                    onClick={handleUpload}
                    variant="primary"
                    className="w-full"
                    disabled={isUploading}
                  >
                    {isUploading ? 'Subiendo...' : 'Subir a Firebase Storage'}
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Preview */}
          {previewUrl && (
            <div className="mt-4 border border-slate-700 rounded-lg p-4 bg-slate-800/50">
              <p className="text-xs font-bold text-slate-400 mb-2">Vista previa:</p>
              <div className="flex justify-center items-center h-32 bg-slate-900 rounded">
                <img
                  src={previewUrl}
                  alt="Shield preview"
                  className="max-h-32 max-w-32 object-contain"
                  onError={(e) => {
                    e.currentTarget.src = '';
                    e.currentTarget.innerHTML = '<div class="text-slate-500 text-xs text-center">Error cargando imagen</div>';
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4 border-t border-slate-700">
          <Button onClick={onClose} variant="secondary" className="flex-1">
            Cancelar
          </Button>
          <Button
            onClick={handleSelect}
            variant="primary"
            className="flex-1"
            disabled={!selectedUrl || isUploading}
          >
            Seleccionar escudo
          </Button>
        </div>
      </div>
    </Modal>
  );
}
