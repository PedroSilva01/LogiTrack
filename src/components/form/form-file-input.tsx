import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Icons } from '@/components/ui/icons';

export interface FileWithPreview extends File {
  preview?: string;
}

export interface FormFileInputProps {
  name: string;
  label?: string;
  labelClassName?: string;
  className?: string;
  containerClassName?: string;
  description?: string;
  required?: boolean;
  disabled?: boolean;
  showError?: boolean;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSize?: number; // in bytes
  onFileChange?: (files: FileWithPreview[]) => void;
  onFileRemove?: (file: FileWithPreview) => void;
  onFileUpload?: (files: FileWithPreview[]) => Promise<void>;
}

export function FormFileInput({
  name,
  label,
  labelClassName,
  className,
  containerClassName,
  description,
  required,
  disabled,
  showError = true,
  accept,
  multiple = false,
  maxFiles = 1,
  maxSize = 5 * 1024 * 1024, // 5MB
  onFileChange,
  onFileRemove,
  onFileUpload,
}: FormFileInputProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [files, setFiles] = React.useState<FileWithPreview[]>([]);
  const [isDragging, setIsDragging] = React.useState(false);

  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];

  // Clean up object URLs to avoid memory leaks
  React.useEffect(() => {
    return () => {
      files.forEach((file) => {
        if (file.preview) {
          URL.revokeObjectURL(file.preview);
        }
      });
    };
  }, [files]);

  const handleFileChange = (selectedFiles: FileList | null) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const newFiles: FileWithPreview[] = [];
    const fileArray = Array.from(selectedFiles);

    // Check file count
    if (files.length + fileArray.length > maxFiles) {
      // Show error or handle the case where too many files are selected
      console.error(`You can only upload up to ${maxFiles} files.`);
      return;
    }

    for (const file of fileArray) {
      // Check file size
      if (file.size > maxSize) {
        console.error(`File ${file.name} is too large. Maximum size is ${maxSize / 1024 / 1024}MB.`);
        continue;
      }

      // Create preview for images
      const fileWithPreview = Object.assign(file, {
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      });

      newFiles.push(fileWithPreview);
    }

    const updatedFiles = multiple ? [...files, ...newFiles] : newFiles.slice(0, 1);
    setFiles(updatedFiles);
    setValue(name, updatedFiles, { shouldValidate: true });
    onFileChange?.(updatedFiles);
  };

  const removeFile = (index: number) => {
    const updatedFiles = [...files];
    if (updatedFiles[index].preview) {
      URL.revokeObjectURL(updatedFiles[index].preview!);
    }
    updatedFiles.splice(index, 1);
    setFiles(updatedFiles);
    setValue(name, updatedFiles, { shouldValidate: true });
    onFileChange?.(updatedFiles);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    const droppedFiles = e.dataTransfer.files;
    if (droppedFiles) {
      handleFileChange(droppedFiles);
    }
  };

  const handleButtonClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className={cn('space-y-2', containerClassName)}>
      {label && (
        <Label className={labelClassName} required={required}>
          {label}
        </Label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <div>
            <div
              className={cn(
                'border-2 border-dashed rounded-lg p-6 text-center transition-colors',
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50',
                {
                  'border-destructive': error,
                  'cursor-not-allowed opacity-50': disabled,
                },
                className
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleButtonClick}
            >
              <div className="flex flex-col items-center justify-center space-y-2">
                <Icons.upload className="h-10 w-10 text-muted-foreground" />
                <div className="text-sm text-muted-foreground">
                  <span className="font-medium text-primary hover:underline">
                    Clique para fazer upload
                  </span>{' '}
                  ou arraste e solte os arquivos aqui
                </div>
                <p className="text-xs text-muted-foreground">
                  {accept ? `Formatos suportados: ${accept}` : 'Qualquer tipo de arquivo'}
                </p>
                <p className="text-xs text-muted-foreground">
                  Tamanho máximo: {maxSize / 1024 / 1024}MB por arquivo
                </p>
                {maxFiles > 1 && (
                  <p className="text-xs text-muted-foreground">
                    Máximo de {maxFiles} arquivo{maxFiles > 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <input
                ref={inputRef}
                type="file"
                className="hidden"
                accept={accept}
                multiple={multiple}
                onChange={(e) => handleFileChange(e.target.files)}
                disabled={disabled}
              />
            </div>

            {files.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="text-sm font-medium">
                  {multiple ? 'Arquivos selecionados' : 'Arquivo selecionado'}:
                </h4>
                <ul className="space-y-2">
                  {files.map((file, index) => (
                    <li
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between rounded-md border p-2"
                    >
                      <div className="flex items-center space-x-2">
                        {file.preview ? (
                          <img
                            src={file.preview}
                            alt={file.name}
                            className="h-10 w-10 rounded-md object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                            <Icons.file className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {(file.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFile(index);
                        }}
                        disabled={disabled}
                      >
                        <Icons.x className="h-4 w-4" />
                        <span className="sr-only">Remover</span>
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      />
      {description && (
        <p className="text-sm text-muted-foreground">{description}</p>
      )}
      {showError && error?.message && (
        <p className="text-sm font-medium text-destructive">
          {error.message.toString()}
        </p>
      )}
    </div>
  );
}
