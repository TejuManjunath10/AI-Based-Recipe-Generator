import React, { useState, useRef, useCallback } from 'react';

interface ImageUploaderProps {
    onImageSelect: (file: File, base64: string, url: string) => void;
    onClearImage: () => void;
}

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-stone-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);


const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect, onClearImage }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const processFile = (file: File) => {
        if (!file.type.startsWith('image/')) {
            alert("Please select an image file.");
            return;
        }
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64String = (reader.result as string).split(',')[1];
            const url = URL.createObjectURL(file);
            setImageUrl(url);
            onImageSelect(file, base64String, url);
        };
        reader.readAsDataURL(file);
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            processFile(event.target.files[0]);
        }
    };

    const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragging(false);
        if (event.dataTransfer.files && event.dataTransfer.files[0]) {
            processFile(event.dataTransfer.files[0]);
        }
    };

    const openFileDialog = useCallback(() => {
        fileInputRef.current?.click();
    }, []);
    
    const handleInternalClear = () => {
        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
        }
        setImageUrl(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        onClearImage();
    };

    return (
        <div className="w-full">
            {imageUrl ? (
                <div className="relative group">
                    <img src={imageUrl} alt="Preview" className="w-full h-auto max-h-64 object-contain rounded-xl border border-stone-200" />
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl">
                        <button
                            type="button"
                            onClick={handleInternalClear}
                            className="bg-red-600 text-white font-semibold py-2 px-4 rounded-lg shadow-lg hover:bg-red-700 transition-colors"
                        >
                            Clear Image
                        </button>
                    </div>
                </div>
            ) : (
                <div
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={openFileDialog}
                    className={`w-full h-full min-h-[15rem] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center cursor-pointer transition-colors duration-300 ${isDragging ? 'border-orange-500 bg-orange-50' : 'border-stone-300 hover:border-orange-400'}`}
                    aria-label="Image uploader"
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                    />
                    <UploadIcon />
                    <p className="mt-2 text-sm text-stone-600">Drag & drop or <span className="font-semibold text-orange-600">browse</span></p>
                </div>
            )}
        </div>
    );
};

export default ImageUploader;