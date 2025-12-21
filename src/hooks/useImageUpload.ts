import { useState } from 'react';
import { uploadData, getUrl, remove } from 'aws-amplify/storage';

export function useImageUpload() {
  const [uploading, setUploading] = useState(false);

  const uploadImage = async (
    file: File,
    contactId: string
  ): Promise<string> => {
    setUploading(true);
    try {
      const key = `contact-images/${contactId}/${Date.now()}-${file.name}`;

      await uploadData({
        key,
        data: file,
        options: {
          contentType: file.type,
          accessLevel: 'private', // Use private access level
        },
      }).result;

      return key;
    } finally {
      setUploading(false);
    }
  };

  const getImageUrl = async (key: string): Promise<string> => {
    const result = await getUrl({
      key,
      options: {
        accessLevel: 'private',
      },
    });
    return result.url.toString();
  };

  const deleteImage = async (key: string): Promise<void> => {
    await remove({
      key,
      options: {
        accessLevel: 'private',
      },
    });
  };

  return {
    uploadImage,
    getImageUrl,
    deleteImage,
    uploading,
  };
}
