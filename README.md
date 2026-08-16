# My Places

Sổ tay địa điểm cá nhân (cafe / nhà hàng / photobooth / ...) — PWA hoạt động
hoàn toàn offline, không cần server hay đăng nhập. Dữ liệu lưu tại chỗ trong
IndexedDB của trình duyệt.

## Tính năng

- **Thêm/sửa/xoá địa điểm** với vị trí lấy qua GPS, chọn tay trên bản đồ, hoặc
  nhập lat/lng thủ công. Địa chỉ/quận được tự động điền qua reverse geocoding
  (Nominatim), luôn có thể sửa tay.
- **Ảnh**: chụp/chọn ảnh, tự resize còn tối đa 800px trước khi lưu base64.
- **List view**: sắp xếp theo khoảng cách gần nhất từ vị trí hiện tại
  (Haversine).
- **Map view**: pin từng địa điểm trên bản đồ Leaflet/OpenStreetMap, chạm pin
  để xem chi tiết.
- **Lọc kết hợp**: loại, quận, tag, trạng thái (đã đi/muốn đi), bán kính
  (1/3/5 km).
- **PWA**: cài vào màn hình chính, hoạt động offline, cache tile bản đồ đã
  xem.

## Tech stack

- Vite + React + TypeScript
- Tailwind CSS v4
- `vite-plugin-pwa` (manifest, service worker, offline caching)
- Leaflet + OpenStreetMap tiles (react-leaflet)
- IndexedDB qua thư viện `idb`
- Reverse geocoding qua Nominatim API (throttle phía client)

## Phát triển

```bash
npm install
npm run dev      # dev server
npm run build    # type-check + build production
npm run lint     # oxlint
npm run preview  # xem thử bản production (kèm service worker)
```

Toàn bộ dữ liệu chỉ lưu trong IndexedDB của trình duyệt trên thiết bị — không
có backend, không gửi dữ liệu đi đâu cả (chỉ gọi Nominatim để tra địa chỉ và
tải tile bản đồ từ OpenStreetMap).
