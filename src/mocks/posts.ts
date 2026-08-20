export type PostTag = 'khuyen-mai' | 'tin-cong-nghe' | 'huong-dan'

export interface Post {
  slug: string
  title: string
  excerpt: string
  content: string[]
  tag: PostTag
  date: string
  readMinutes: number
}

export const POST_TAG_LABEL: Record<PostTag, string> = {
  'khuyen-mai': 'Khuyến mãi',
  'tin-cong-nghe': 'Tin công nghệ',
  'huong-dan': 'Hướng dẫn',
}

export const POSTS: Post[] = [
  {
    slug: 'sale-thang-8-giam-den-50',
    title: 'Sale tháng 8: Giảm đến 50% cho loạt laptop chính hãng',
    excerpt:
      'Chương trình khuyến mãi lớn nhất tháng 8 với hàng loạt mẫu laptop giảm sâu, áp dụng đến hết ngày 31/8.',
    content: [
      'Nhân dịp khai giảng năm học mới, Mobivexa triển khai chương trình giảm giá đến 50% cho các dòng laptop phục vụ học tập và làm việc.',
      'Chương trình áp dụng cho các thương hiệu Dell, Asus, Lenovo, HP và Apple, kèm theo ưu đãi trả góp 0% lãi suất trong 6 tháng cho đơn hàng từ 10 triệu đồng.',
      'Ngoài ra, khách hàng mua laptop trong thời gian khuyến mãi còn được tặng kèm túi chống sốc và chuột không dây trị giá đến 500.000đ.',
      'Số lượng sản phẩm khuyến mãi có hạn, khách hàng nên đặt hàng sớm để không bỏ lỡ ưu đãi tốt nhất trong năm.',
    ],
    tag: 'khuyen-mai',
    date: '2026-08-05',
    readMinutes: 3,
  },
  {
    slug: 'doi-may-cu-lay-may-moi-tro-gia-3-trieu',
    title: 'Ưu đãi đổi máy cũ lấy máy mới, trợ giá đến 3 triệu đồng',
    excerpt:
      'Mang điện thoại, laptop cũ đến Mobivexa để được định giá và trợ giá ngay khi lên đời sản phẩm mới.',
    content: [
      'Chương trình thu cũ đổi mới của Mobivexa áp dụng cho mọi thương hiệu điện thoại, laptop, tablet còn hoạt động tốt.',
      'Mức trợ giá được tính dựa trên tình trạng máy thực tế, dao động từ 500.000đ đến 3.000.000đ tùy dòng sản phẩm đổi mới.',
      'Quy trình định giá diễn ra ngay tại cửa hàng chỉ trong 15 phút, khách hàng có thể thanh toán phần chênh lệch và nhận máy mới trong ngày.',
    ],
    tag: 'khuyen-mai',
    date: '2026-07-22',
    readMinutes: 2,
  },
  {
    slug: 'iphone-16-nhung-nang-cap-duoc-mong-cho',
    title: 'iPhone 16 sắp ra mắt: Những nâng cấp được mong chờ nhất',
    excerpt:
      'Loạt tin rò rỉ cho thấy iPhone thế hệ mới sẽ có nhiều thay đổi đáng chú ý về camera và hiệu năng.',
    content: [
      'Theo các nguồn tin rò rỉ từ chuỗi cung ứng, thế hệ iPhone tiếp theo được kỳ vọng sẽ trang bị chip xử lý mới với hiệu năng AI vượt trội.',
      'Cụm camera cũng được đồn đoán nâng cấp đáng kể, đặc biệt ở khả năng chụp thiếu sáng và quay video độ phân giải cao.',
      'Bên cạnh đó, kích thước màn hình và dung lượng pin cũng là những điểm được người dùng quan tâm hàng đầu trong thế hệ mới.',
      'Mobivexa sẽ cập nhật thông tin đặt trước sớm nhất ngay khi có lịch ra mắt chính thức từ nhà sản xuất.',
    ],
    tag: 'tin-cong-nghe',
    date: '2026-08-12',
    readMinutes: 4,
  },
  {
    slug: 'snapdragon-8-gen-4-hieu-nang-vuot-troi',
    title: 'Chip Snapdragon 8 Gen 4 lộ diện: Hiệu năng vượt trội',
    excerpt:
      'Thế hệ chip flagship mới hứa hẹn cải thiện đáng kể tốc độ xử lý và khả năng tiết kiệm pin cho điện thoại Android.',
    content: [
      'Snapdragon 8 Gen 4 được xây dựng trên tiến trình sản xuất mới, giúp tăng hiệu năng xử lý trong khi giảm mức tiêu thụ điện năng.',
      'Các bài kiểm tra hiệu năng ban đầu cho thấy điểm số đồ họa và AI được cải thiện rõ rệt so với thế hệ trước.',
      'Nhiều hãng điện thoại lớn được cho là sẽ trang bị chip này cho dòng sản phẩm flagship ra mắt cuối năm.',
    ],
    tag: 'tin-cong-nghe',
    date: '2026-07-30',
    readMinutes: 3,
  },
  {
    slug: '5-meo-giup-pin-dien-thoai-trau-hon',
    title: '5 mẹo giúp pin điện thoại trâu hơn mỗi ngày',
    excerpt:
      'Những thói quen sử dụng đơn giản có thể giúp kéo dài đáng kể thời lượng pin và tuổi thọ của điện thoại.',
    content: [
      'Giảm độ sáng màn hình và bật chế độ tối là cách đơn giản nhất để tiết kiệm pin, đặc biệt trên các máy dùng màn hình OLED.',
      'Tắt các ứng dụng chạy ngầm và giới hạn quyền làm mới dữ liệu nền giúp giảm đáng kể mức tiêu hao pin không cần thiết.',
      'Tránh để điện thoại sạc pin ở nhiệt độ quá cao hoặc quá thấp, vì nhiệt độ khắc nghiệt làm giảm tuổi thọ pin nhanh hơn.',
      'Sử dụng bộ sạc chính hãng và tránh sạc pin xuống quá 0% hoặc luôn giữ ở mức 100% trong thời gian dài.',
      'Bật chế độ tiết kiệm pin khi không cần hiệu năng cao để kéo dài thời gian sử dụng trong những lúc cần thiết.',
    ],
    tag: 'huong-dan',
    date: '2026-08-01',
    readMinutes: 5,
  },
  {
    slug: 'cach-chon-laptop-phu-hop-nhu-cau',
    title: 'Cách chọn laptop phù hợp với nhu cầu công việc và học tập',
    excerpt:
      'Hướng dẫn chọn cấu hình laptop phù hợp theo từng mục đích sử dụng, từ văn phòng, học tập đến đồ họa.',
    content: [
      'Với nhu cầu văn phòng và học tập cơ bản, laptop trang bị chip Core i5 hoặc Ryzen 5 cùng 8-16GB RAM là đủ dùng mượt mà.',
      'Người dùng làm đồ họa, dựng phim nên ưu tiên laptop có card đồ họa rời và RAM từ 16GB trở lên để xử lý tác vụ nặng.',
      'Nếu thường xuyên di chuyển, hãy chọn dòng máy mỏng nhẹ có thời lượng pin trên 8 giờ để đảm bảo làm việc cả ngày không cần sạc.',
      'Cuối cùng, đừng quên kiểm tra chế độ bảo hành và trung tâm bảo trì gần nơi bạn sinh sống trước khi quyết định mua.',
    ],
    tag: 'huong-dan',
    date: '2026-06-18',
    readMinutes: 4,
  },
]
