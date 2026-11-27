import { useEffect, useState } from 'react';
import { adminProductImageUrl } from '../../services/adminProductsApi.js';

export const maximumGalleryImages = 3;
export const productImageAccept = '.jpg,.jpeg,.png,image/jpeg,image/png';

export function productImageError(file) {
  if (!file) return '';
  if (!/\.(jpe?g|png)$/i.test(file.name)) return 'Chỉ chọn ảnh JPG hoặc PNG.';
  if (file.size === 0 || file.size > 2 * 1024 * 1024) return 'Mỗi ảnh phải có dung lượng lớn hơn 0 và tối đa 2 MB.';
  return '';
}

function GalleryPreview({ image, label }) {
  const [preview, setPreview] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!image.file) return undefined;
    const url = URL.createObjectURL(image.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image.file]);

  const source = image.path ? adminProductImageUrl(image.path) : preview;
  return <div className="override:grid override:aspect-square override:place-items-center override:overflow-hidden override:bg-slate-50">
    {source && !failed
      ? <img src={source} alt={label} onError={() => setFailed(true)} className="override:h-full override:w-full override:object-contain" />
      : <span className="override:px-2 override:text-center override:text-xs override:text-slate-600">{failed ? 'Không tải được ảnh' : label}</span>}
  </div>;
}

export default function ProductGalleryPicker({ images, onChange, disabled }) {
  const [error, setError] = useState('');
  const full = images.length >= maximumGalleryImages;

  function selectFiles(event) {
    const files = Array.from(event.target.files);
    event.target.value = '';
    if (!files.length) return;
    const invalidFile = files.find(file => productImageError(file));
    if (invalidFile) { setError(`${invalidFile.name}. ${productImageError(invalidFile)}`); return; }

    const additions = new Map(files.map(file => [`file:${file.name}:${file.size}:${file.lastModified}`, file]));
    for (const image of images) additions.delete(image.key);
    if (images.length + additions.size > maximumGalleryImages) {
      setError(`Chỉ còn ${maximumGalleryImages - images.length} vị trí ảnh phụ. Hãy chọn ít ảnh hơn hoặc bỏ ảnh cũ.`);
      return;
    }
    setError('');
    if (additions.size) onChange([...images, ...Array.from(additions, ([key, file]) => ({ key, file }))]);
  }

  return <fieldset className="override:min-w-0 override:grid override:gap-2">
    <legend className="override:pb-2 override:text-[length:13px] override:font-semibold">Ảnh phụ ({images.length}/{maximumGalleryImages})</legend>
    {images.length > 0 && <ul aria-label="Danh sách ảnh phụ" className="override:grid override:max-w-[420px] override:grid-cols-3 override:gap-2">
      {images.map((image, index) => {
        const label = `Ảnh phụ ${index + 1}`;
        return <li key={image.key} className="override:min-w-0 override:overflow-hidden override:rounded-lg override:border override:border-slate-200">
          <GalleryPreview image={image} label={label} />
          <div className="override:grid override:gap-1 override:px-2 override:py-1.5">
            {image.file && <span title={image.file.name} className="override:truncate override:text-xs">{image.file.name}</span>}
            <button type="button" aria-label={`Bỏ ${label.toLowerCase()}`} disabled={disabled}
              className="override:justify-self-start override:text-xs override:font-semibold override:text-red-700 override:disabled:opacity-50"
              onClick={() => { setError(''); onChange(images.filter(item => item.key !== image.key)); }}>Bỏ ảnh</button>
          </div>
        </li>;
      })}
    </ul>}
    <label className="override:relative override:w-fit override:cursor-pointer override:rounded-md override:border override:border-slate-300 override:px-3 override:py-2 override:focus-within:ring-2 override:focus-within:ring-blue-600 override:has-disabled:cursor-not-allowed override:has-disabled:opacity-50">
      Chọn ảnh phụ
      <input type="file" id="product-gallery-files" multiple accept={productImageAccept} disabled={disabled || full}
        aria-describedby="product-gallery-hint" className="override:sr-only" onChange={selectFiles} />
    </label>
    <small id="product-gallery-hint" className="override:text-slate-600">
      {full ? 'Đã đủ ảnh phụ. Bỏ một ảnh để chọn ảnh khác.' : 'Có thể chọn nhiều ảnh JPG hoặc PNG, tối đa 2 MB mỗi ảnh.'}
    </small>
    {error && <p role="alert" className="override:break-words override:text-xs override:text-red-700">{error}</p>}
  </fieldset>;
}
