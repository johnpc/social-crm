import { useState, useRef, useEffect } from 'react';
import ReactCrop, {
  type Crop,
  centerCrop,
  makeAspectCrop,
} from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { useImageUpload } from '@/hooks/useImageUpload';
import { Button } from '@/components/ui/button';

interface ImageUploadProps {
  currentImageKey?: string;
  onImageChange: (imageKey: string | null) => void;
  contactId?: string;
}

export function ImageUpload({
  currentImageKey,
  onImageChange,
  contactId,
}: ImageUploadProps) {
  const { uploadImage, getImageUrl, deleteImage, uploading } = useImageUpload();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [crop, setCrop] = useState<Crop>();
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // Load current image URL when component mounts or imageKey changes
  useEffect(() => {
    if (currentImageKey) {
      getImageUrl(currentImageKey)
        .then(setImageUrl)
        .catch(() => setImageUrl(null));
    }
  }, [currentImageKey, getImageUrl]);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setOriginalImage(reader.result as string);
      setShowCropper(true);
    };
    reader.readAsDataURL(file);
  };

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop({ unit: '%', width: 90 }, 1, width, height),
      width,
      height
    );
    setCrop(crop);
  };

  const getCroppedImg = (
    image: HTMLImageElement,
    crop: Crop
  ): Promise<Blob> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No 2d context');

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const pixelRatio = window.devicePixelRatio;

    canvas.width = crop.width * pixelRatio * scaleX;
    canvas.height = crop.height * pixelRatio * scaleY;

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
      image,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width * scaleX,
      crop.height * scaleY
    );

    return new Promise((resolve) => {
      canvas.toBlob(resolve as BlobCallback, 'image/jpeg', 0.9);
    });
  };

  const handleCropComplete = async () => {
    if (!imgRef.current || !crop || !contactId) return;

    try {
      const croppedBlob = await getCroppedImg(imgRef.current, crop);
      if (!croppedBlob) return;

      // Show preview of cropped image
      const croppedUrl = URL.createObjectURL(croppedBlob);
      setPreviewUrl(croppedUrl);
      setShowCropper(false);

      // Convert blob to file for upload
      const file = new File([croppedBlob], 'cropped-image.jpg', {
        type: 'image/jpeg',
      });

      // Delete old image if exists
      if (currentImageKey) {
        await deleteImage(currentImageKey);
      }

      // Upload cropped image
      const newImageKey = await uploadImage(file, contactId);
      onImageChange(newImageKey);
    } catch (error) {
      console.error('Failed to crop and upload image:', error);
      setShowCropper(false);
    }
  };

  const handleRemoveImage = async () => {
    if (currentImageKey) {
      try {
        await deleteImage(currentImageKey);
      } catch (error) {
        console.error('Failed to delete image:', error);
      }
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageUrl(null);
    setPreviewUrl(null);
    onImageChange(null);
  };

  const displayUrl = previewUrl || imageUrl;

  if (showCropper && originalImage) {
    return (
      <div className="space-y-3">
        <label className="block text-sm font-medium text-slate-700">
          Crop your image to a circle
        </label>
        <div className="max-w-md">
          <ReactCrop
            crop={crop}
            onChange={(c) => setCrop(c)}
            aspect={1}
            circularCrop
          >
            <img
              ref={imgRef}
              src={originalImage}
              onLoad={onImageLoad}
              alt="Crop preview"
              className="max-w-full"
            />
          </ReactCrop>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCropComplete} disabled={uploading} size="sm">
            {uploading ? 'Uploading...' : 'Use This Crop'}
          </Button>
          <Button
            onClick={() => setShowCropper(false)}
            variant="outline"
            size="sm"
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-slate-700">
        Profile Image
      </label>

      {displayUrl ? (
        <div className="space-y-2">
          <img
            src={displayUrl}
            alt="Contact"
            className="w-20 h-20 rounded-full object-cover border border-slate-200"
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              Change
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRemoveImage}
              className="text-red-600 hover:text-red-700"
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="w-20 h-20 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
            <span className="text-2xl text-slate-400">👤</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            Add Image
          </Button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
