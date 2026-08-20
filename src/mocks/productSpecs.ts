import type { ProductCategory } from './products'

export const CATEGORY_SPECS: Record<ProductCategory, { label: string; value: string }[]> = {
  phone: [
    { label: 'Màn hình', value: '6.7" OLED, 120Hz' },
    { label: 'Chip xử lý', value: 'Flagship 2024, 4nm' },
    { label: 'RAM', value: '8GB' },
    { label: 'Bộ nhớ trong', value: '256GB' },
    { label: 'Camera sau', value: '3 camera, 50MP chính' },
    { label: 'Pin', value: '4500mAh, sạc nhanh 45W' },
  ],
  laptop: [
    { label: 'CPU', value: 'Thế hệ mới nhất, 8 nhân' },
    { label: 'RAM', value: '16GB LPDDR5' },
    { label: 'Ổ cứng', value: '512GB SSD NVMe' },
    { label: 'Màn hình', value: '13.6" IPS, 2560x1664' },
    { label: 'Card đồ họa', value: 'Tích hợp' },
    { label: 'Pin', value: 'Lên đến 18 giờ sử dụng' },
  ],
  tablet: [
    { label: 'Màn hình', value: '11" Liquid Retina' },
    { label: 'Chip xử lý', value: 'Flagship tablet chip' },
    { label: 'RAM', value: '8GB' },
    { label: 'Bộ nhớ trong', value: '128GB' },
    { label: 'Pin', value: '8600mAh' },
    { label: 'Kết nối', value: 'Wi-Fi 6, Bluetooth 5.3' },
  ],
  watch: [
    { label: 'Màn hình', value: 'AMOLED, luôn hiển thị' },
    { label: 'Chống nước', value: '5ATM + IP6X' },
    { label: 'Pin', value: 'Lên đến 18 giờ' },
    { label: 'Kết nối', value: 'Bluetooth 5.3, GPS' },
    { label: 'Cảm biến', value: 'Nhịp tim, SpO2, ECG' },
  ],
  accessory: [
    { label: 'Kết nối', value: 'Bluetooth 5.3' },
    { label: 'Pin', value: 'Lên đến 30 giờ' },
    { label: 'Trọng lượng', value: '5.4g mỗi bên' },
    { label: 'Chống nước', value: 'IPX4' },
    { label: 'Bảo hành', value: '12 tháng chính hãng' },
  ],
}

export const CATEGORY_DESCRIPTION: Record<ProductCategory, string> = {
  phone: 'Hiệu năng mạnh mẽ, camera sắc nét và thiết kế cao cấp — mang đến trải nghiệm di động vượt trội cho công việc lẫn giải trí.',
  laptop: 'Thiết kế mỏng nhẹ, hiệu năng bền bỉ cho công việc và sáng tạo, thời lượng pin cả ngày dài không lo hết điện.',
  tablet: 'Màn hình sắc nét, hiệu năng đa nhiệm mượt mà — lựa chọn lý tưởng cho học tập, làm việc và giải trí mọi lúc mọi nơi.',
  watch: 'Theo dõi sức khỏe toàn diện, thiết kế thời trang và pin bền bỉ — người bạn đồng hành cho lối sống năng động.',
  accessory: 'Chất lượng cao cấp, kết nối ổn định, hoàn thiện trải nghiệm công nghệ của bạn mỗi ngày.',
}
