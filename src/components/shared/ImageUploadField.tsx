import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { cn } from "@/utils/cn";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILES = 3;
const MAX_SIZE_MB = 5;

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
  id?: string;
}

/** Reference-image picker with previews and client-side checks. Files stay in the browser in demo mode. */
export function ImageUploadField({ files, onChange, id = "reference-images" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const incoming = Array.from(list);
    const invalidType = incoming.find((f) => !ACCEPTED.includes(f.type));
    const tooBig = incoming.find((f) => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (invalidType) return setError("Please upload JPG, PNG or WEBP images only.");
    if (tooBig) return setError(`Each image must be under ${MAX_SIZE_MB} MB.`);
    const next = [...files, ...incoming].slice(0, MAX_FILES);
    if (files.length + incoming.length > MAX_FILES) setError(`You can add up to ${MAX_FILES} images.`);
    else setError(undefined);
    onChange(next);
  };

  return (
    <div>
      <p className="mb-1.5 text-[0.82rem] font-medium text-ink" id={`${id}-label`}>
        Reference images <span className="font-normal text-muted">(optional, up to {MAX_FILES})</span>
      </p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget || !(e.target as HTMLElement).closest("button,input")) inputRef.current?.click();
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed bg-ivory px-4 py-8 text-center transition hover:border-cocoa/60",
          dragging ? "border-cocoa bg-blush-soft" : "border-line",
        )}
      >
        <ImagePlus className="size-7 text-cocoa" strokeWidth={1.4} aria-hidden />
        <p className="text-sm">
          Drag &amp; drop images here, or{" "}
          <button type="button" onClick={() => inputRef.current?.click()} className="py-2 text-cocoa underline underline-offset-2">
            browse
          </button>
        </p>
        <p className="text-xs text-muted">JPG, PNG or WEBP · max {MAX_SIZE_MB} MB each</p>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={ACCEPTED.join(",")}
          multiple
          className="sr-only"
          aria-labelledby={`${id}-label`}
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-3" aria-label="Selected images">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="relative">
              {previews[i] && <img src={previews[i]} alt={f.name} className="size-20 rounded-xl object-cover" />}
              <button
                type="button"
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                aria-label={`Remove ${f.name}`}
                className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-ink text-ivory"
              >
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-xs text-muted">Demo mode: images are previewed in your browser only and are not uploaded.</p>
    </div>
  );
}
