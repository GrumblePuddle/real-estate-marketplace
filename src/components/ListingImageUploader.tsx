type ListingImageUploaderProps = {
  images: File[];
  onImagesChange: (images: File[]) => void;
};

const ListingImageUploader = ({
  images,
  onImagesChange,
}: ListingImageUploaderProps) => {
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (!files) return;

    const newFiles = Array.from(files); // Konvertera FileList till en array
    const updatedImages = [...images, ...newFiles]; // Lägg till de nya bilderna
    const limitedImages = updatedImages.slice(0, 30); // Begränsa till 30 bilder

    onImagesChange(limitedImages);
  };
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Bilder</h2>
        <p className="mt-1 text-sm text-gray-500">
          Lägg till upp till 30 bilder av bostaden.
        </p>
      </div>

      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center transition hover:border-gray-400 hover:bg-gray-100">
        <span className="text-3xl">📷</span>

        <span className="mt-3 text-sm font-medium text-gray-900">
          Välj bilder
        </span>

        <span className="mt-1 text-xs text-gray-500">JPG, PNG eller WebP</span>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleImageChange}
        />
      </label>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {/* Här ska bilderna visas */}
      </div>
    </div>
  );
};

export default ListingImageUploader;
