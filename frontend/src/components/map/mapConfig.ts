export const cartoKey = import.meta.env.VITE_CARTO_API_KEY?.trim()
export const mapError = cartoKey
  ? 'Không tải được bản đồ. Kiểm tra kết nối và khóa CARTO.'
  : 'Không tải được OpenStreetMap. Cần cấu hình khóa CARTO để dùng bản đồ dự phòng.'
