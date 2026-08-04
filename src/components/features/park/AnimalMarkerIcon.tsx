interface AnimalMarkerIconProps {
  heroImage: string;
}

/**
 * Component hiển thị Marker icon hình tròn cho động vật trên bản đồ Leaflet.
 * Sử dụng Tailwind CSS chuẩn để định kiểu thay vì viết inline HTML string thủ công.
 */
export function AnimalMarkerIcon({ heroImage }: AnimalMarkerIconProps) {
  return (
    <div className="group relative cursor-pointer">
      <div
        className="size-[46px] rounded-full border-3 border-emerald-500 bg-cover bg-center shadow-lg shadow-emerald-500/40 ring-2 ring-white/90 transition-transform duration-200 group-hover:scale-110"
        style={{ backgroundImage: `url('${heroImage}')` }}
      />
      <div className="absolute -bottom-1.5 left-1/2 size-2 -translate-x-1/2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse" />
    </div>
  );
}
