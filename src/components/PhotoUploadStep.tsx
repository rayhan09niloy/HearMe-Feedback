import { CloudUpload, RefreshCw, Trash2 } from 'lucide-react';
import { useRef, useState, type DragEvent } from 'react';
import type { CopyDictionary } from '../content/copy';
import { ALLOWED_PHOTO_MIMES, MAX_PHOTO_BYTES } from '../types/feedback';

interface PhotoUploadStepProps {
  photoFile: File | null;
  photoPreviewUrl: string | null;
  error: string | null;
  copy: CopyDictionary;
  onSelectPhoto: (file: File) => void;
  onRemovePhoto: () => void;
  onValidationError: (message: string) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getDisplayFormat(file: File): string {
  const mime = file.type.toLowerCase();
  if (mime === 'image/jpeg') return 'JPG';
  if (mime === 'image/png') return 'PNG';
  if (mime === 'image/webp') return 'WebP';
  const ext = file.name.split('.').pop();
  return ext ? ext.toUpperCase() : 'Image';
}

export function PhotoUploadStep({
  photoFile,
  photoPreviewUrl,
  error,
  copy,
  onSelectPhoto,
  onRemovePhoto,
  onValidationError,
}: PhotoUploadStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndAccept = (file: File | undefined) => {
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const lowerMime = file.type.toLowerCase();
    const isGif = lowerMime === 'image/gif' || lowerName.endsWith('.gif');

    if (isGif) {
      onValidationError(copy.photo.errorGif);
      return;
    }

    const validExt =
      lowerName.endsWith('.jpg') ||
      lowerName.endsWith('.jpeg') ||
      lowerName.endsWith('.png') ||
      lowerName.endsWith('.webp');

    const validMime = (ALLOWED_PHOTO_MIMES as readonly string[]).includes(lowerMime);

    if (!validMime || (!validExt && lowerName.includes('.'))) {
      onValidationError(copy.photo.errorFormat);
      return;
    }

    if (file.size > MAX_PHOTO_BYTES) {
      onValidationError(copy.photo.errorSize);
      return;
    }

    onSelectPhoto(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    validateAndAccept(event.dataTransfer.files?.[0]);
  };

  const triggerPicker = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.click();
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => validateAndAccept(event.target.files?.[0])}
      />

      {!photoFile || !photoPreviewUrl ? (
        <div
          role="button"
          tabIndex={0}
          onClick={triggerPicker}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              triggerPicker();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`focus-ring group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center backdrop-blur-sm transition-all duration-200 ${
            isDragging
              ? 'border-[#1A1019] bg-white/95'
              : 'border-[#CBC6CF] bg-white/65 hover:border-[#1A1019]/50 hover:bg-white/85'
          }`}
        >
          <CloudUpload
            className={`mb-3.5 h-10 w-10 stroke-[1.35] transition-transform duration-200 group-hover:-translate-y-0.5 ${
              isDragging ? 'text-[#1A1019]' : 'text-[#8E8794]'
            }`}
            aria-hidden="true"
          />

          <p className="text-[15px] font-medium text-[#1A1019]">
            {copy.photo.dropzoneTitle}
          </p>
          <p className="mt-1 text-[13px] text-[#6F6875]">
            {copy.photo.dropzoneSub} · {copy.photo.formatLine}
          </p>
        </div>
      ) : (
        <div className="animate-soft-pop flex flex-col gap-5 rounded-2xl border border-[#E4E1E6] bg-white/90 p-5 backdrop-blur-md sm:flex-row sm:items-center sm:gap-6">
          <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[12px] border-[1.6px] border-[#1A1019]/15 bg-[#F4F2F5]">
            <img
              src={photoPreviewUrl}
              alt={photoFile.name}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="truncate text-[15px] font-medium text-[#1A1019]">
              {photoFile.name}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#5B5560]">
              <span>{getDisplayFormat(photoFile)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[12px] tabular-nums">
                {formatBytes(photoFile.size)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <button
                type="button"
                onClick={triggerPicker}
                className="focus-ring inline-flex items-center gap-1.5 rounded-md text-[13px] font-medium text-[#1A1019] transition-opacity hover:opacity-70"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.photo.replaceButton}</span>
              </button>

              <button
                type="button"
                onClick={onRemovePhoto}
                className="focus-ring inline-flex items-center gap-1.5 rounded-md text-[13px] font-medium text-[#756E7A] transition-colors hover:text-[#1A1019]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.photo.removeButton}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="text-[13.5px] leading-relaxed text-[#B91C1C]">
          {error}
        </p>
      )}
    </div>
  );
}
