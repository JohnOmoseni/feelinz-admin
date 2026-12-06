import { useCallback, useEffect, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import CustomButton from "../reuseables/CustomButton";

const basicStyles = {
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "2em 1em",
  borderWidth: "1px",
  borderStyle: "dashed",
  borderColor: "#ddd",
  backgroundColor: "#f2f5fa",
  color: "#121212",
  width: "100%",
  marginInline: "4px",
  marginTop: "10px",
  minHeight: "min(40vh, 400px)",
  outline: "none",
  borderRadius: "8px",
  transition: "border .24s ease-in",
  cursor: "pointer",
  overflow: "hidden",
  clipPath: "none",
};

const focusStyle = {
  borderColor: "#2196f3",
};

const acceptStyle = {
  borderColor: "green",
};

const rejectStyle = {
  borderColor: "red",
};

type Props = {
  name?: string;
  accept?: string;
  initialPreview?: string | null;
  onFileChange?: (files: FileList) => void;
};

export default function Dropzone({ initialPreview, onFileChange }: Props) {
  const [files, setFiles] = useState<FileList | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(initialPreview || null);

  useEffect(() => {
    if (!files || files.length === 0) {
      setPreviewUrl(initialPreview || null);
    }
  }, [initialPreview, files]);

  useEffect(() => {
    if (!files || files.length === 0) return;
    const objectUrl = URL.createObjectURL(files[0]);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [files]);

  const onDrop = useCallback(
    (acceptedFiles: any) => {
      if (!acceptedFiles?.length) return;
      setFiles(acceptedFiles);
      onFileChange?.(acceptedFiles);
    },
    [onFileChange]
  );

  const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject, isFocused } =
    useDropzone({
      onDrop,
      accept: {
        "image/*": [],
      },
    });

  const style = useMemo(() => {
    return {
      ...basicStyles,
      ...(isFocused ? focusStyle : {}),
      ...(isDragAccept ? acceptStyle : {}),
      ...(isDragReject ? rejectStyle : {}),
    } as const;
  }, [isFocused, isDragAccept, isDragReject]);

  return (
    <div
      {...getRootProps()}
      style={{
        ...getInputProps().style,
        ...style,
        flexDirection: "column",
        position: "relative",
        whiteSpace: "pre-wrap",
      }}
      className="relative flex-1"
    >
      <input
        {...getInputProps()}
        style={{
          ...getInputProps().style,
          appearance: "none",
          columnFill: "balance",
        }}
      />

      {previewUrl && (
        <div className="mb-3 flex flex-col items-center gap-1.5">
          <img
            src={previewUrl}
            alt="Image preview"
            className="max-h-40 w-auto rounded-md object-contain shadow-sm"
          />
          {files && files.length > 0 && (
            <p className="text-center text-xs text-foreground-100">{files[0]?.name}</p>
          )}
        </div>
      )}

      {isDragActive ? (
        <p className="text-center">Drop the image here...</p>
      ) : previewUrl ? (
        <p className="text-center text-sm">Drag and drop or click to replace image</p>
      ) : (
        <p className="text-center">Drag and drop here or click to select the files</p>
      )}

      <p className="text-grey text-center px-2 pt-2 text-sm">
        Supported files type: .jpg, .jpeg, .png, .gif
      </p>

      <CustomButton
        type="button"
        title={previewUrl ? "Change Image" : "Select File"}
        className="mt-4"
      />
    </div>
  );
}
