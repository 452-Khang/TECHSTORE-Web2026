// Các vùng ảnh trong wireframe là placeholder, không phải ảnh sản phẩm thật.
export default function ImagePlaceholder({ label, className = '' }) {
  return (
    <div className={`image-placeholder ${className}`} aria-hidden="true">
      <span className="placeholder-symbol" />
      <span>{label}</span>
    </div>
  );
}
