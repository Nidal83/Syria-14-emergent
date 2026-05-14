import React, { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { uploadFile } from '../lib/supabase';
import { useI18n } from '../lib/i18n';

export default function FileUploader({ value = [], onChange, multiple = true, accept = 'image/*', folder = 'misc', label, testId = 'file-uploader' }) {
  const { t } = useI18n();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleFiles = async (files) => {
    setError('');
    setUploading(true);
    try {
      const arr = Array.from(files);
      const urls = [];
      for (const f of arr) {
        const url = await uploadFile(f, folder);
        urls.push(url);
      }
      onChange(multiple ? [...value, ...urls] : urls[0]);
    } catch (e) {
      setError(e?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const remove = (i) => {
    if (multiple) onChange(value.filter((_, idx) => idx !== i));
    else onChange('');
  };

  const items = multiple ? value : (value ? [value] : []);

  return (
    <div data-testid={testId}>
      {label && <label className="block text-xs uppercase tracking-[0.2em] font-bold mb-2 text-muted-foreground">{label}</label>}
      <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-border rounded-xl p-6 cursor-pointer hover:border-gold transition-colors">
        {uploading ? <Loader2 className="w-6 h-6 animate-spin text-gold" /> : <Upload className="w-6 h-6 text-muted-foreground" />}
        <span className="text-sm text-muted-foreground">{t('common.drag_drop')}</span>
        <input type="file" accept={accept} multiple={multiple} onChange={(e) => e.target.files && handleFiles(e.target.files)} className="hidden" data-testid={`${testId}-input`} />
      </label>
      {error && <p className="text-xs text-destructive mt-2">{error}</p>}
      {items.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3">
          {items.map((url, i) => (
            <div key={i} className="relative aspect-square bg-secondary rounded-lg overflow-hidden">
              {url.match(/\.(pdf|doc|docx)$/i)
                ? <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground p-2 text-center break-all">{url.split('/').pop()}</div>
                : <img src={url} alt="" className="w-full h-full object-cover" />}
              <button onClick={() => remove(i)} className="absolute top-1 end-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center" data-testid={`${testId}-remove-${i}`}>
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
