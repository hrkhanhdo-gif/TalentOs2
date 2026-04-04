'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
    ChevronLeft, 
    Info, 
    ArrowRightLeft, 
    CheckCircle2, 
    HelpCircle,
    MapPin,
    Calculator,
    Users,
    ShieldCheck,
    TrendingUp,
    Download
} from 'lucide-react';

// Constants for 2026
const BASE_SALARY = 2340000;
const PERSONAL_DEDUCTION = 15500000;
const DEPENDENT_DEDUCTION = 6200000;

const REGIONS = [
    { id: 'I', name: 'Vùng I', minWage: 5310000 },
    { id: 'II', name: 'Vùng II', minWage: 4730000 },
    { id: 'III', name: 'Vùng III', minWage: 4140000 },
    { id: 'IV', name: 'Vùng IV', minWage: 3700000 },
];

const PROVINCES_DATA = [
    { name: "1. Thành phố Hà Nội", details: "Vùng I, gồm các phường Hoàn Kiếm, Cửa Nam, Ba Đình, Ngọc Hà, Giảng Võ, Hai Bà Trưng, Vĩnh Tuy, Bạch Mai, Đống Đa, Kim Liên, Văn Miếu - Quốc Tử Giám, Láng, Ô Chợ Dừa, Hồng Hà, Lĩnh Nam, Hoàng Mai, Vĩnh Hưng, Tương Mai, Định Công, Hoàng Liệt, Yên Sở, Thanh Xuân, Khương Đình, Phương Liệt, Cầu Giấy, Nghĩa Đô, Yên Hoà, Tây Hồ, Phú Thượng, Tây Tựu, Phú Diễn, Xuân Đỉnh, Đông Ngạc, Thượng Cát, Từ Liêm, Xuân Phương, Tây Mỗ, Đại Mỗ, Long Biên, Bồ Đề, Việt Hưng, Phúc Lợi, Hà Đông, Dương Nội, Yên Nghĩa, Phú Lương, Kiến Hưng, Thanh Liệt, Chương Mỹ, Sơn Tây, Tùng Thiện và các xã Thanh Trì, Đại Thanh, Nam Phù, Ngọc Hồi, Thượng Phúc, Thường Tín, Chương Dương, Hồng Vân, Phú Xuyên, Thanh Oai, Bình Minh, Tam Hưng, Dân Hòa, Phú Nghĩa, Xuân Mai, Trần Phú, Hoà Phú, Quảng Bị, Yên Bài, Đoài Phương, Thạch Thất, Hạ Bằng, Tây Phương, Hoà Lạc, Yên Xuân, Quốc Oai, Hưng Đạo, Kiều Phú, Phú Cát, Hoài Đức, Dương Hoà, Sơn Đồng, An Khánh, Gia Lâm, Thuận An, Bát Tràng, Phù Đổng, Thư Lâm, Đông Anh, Phúc Thịnh, Thiên Lộc, Vĩnh Thanh, Mê Linh, Yên Lãng, Tiến Thắng, Quang Minh, Sóc Sơn, Đa Phúc, Nội Bài, Trung Giã, Kim Anh, Ô Diên, Liên Minh. Vùng II, gồm các xã, phường còn lại." },
    { name: "2. Tỉnh Cao Bằng", details: "Vùng III, gồm các phường Thục Phán, Nùng Trí Cao, Tân Giang. Vùng IV, gồm các xã, phường còn lại." },
    { name: "3. Tỉnh Tuyên Quang", details: "Vùng III, gồm các phường Mỹ Lâm, Minh Xuân, Nông Tiến, An Tường, Bình Thuận, Hà Giang 1, Hà Giang 2 và xã Ngọc Đường. Vùng IV, gồm các xã, phường còn lại." },
    { name: "4. Tỉnh Điện Biên", details: "Vùng III, gồm các phường Điện Biên Phủ, Mường Thanh và xã Mường Phăng, Nà Tấu. Vùng IV, gồm các xã, phường còn lại." },
    { name: "5. Tỉnh Lai Châu", details: "Vùng III, gồm các phường Tân Phong, Đoàn Kết. Vùng IV, gồm các xã, phường còn lại." },
    { name: "6. Tỉnh Sơn La", details: "Vùng III, gồm các phường Tô Hiệu, Chiềng An, Chiềng Cơi, Chiềng Sinh. Vùng IV, gồm các xã, phường còn lại." },
    { name: "7. Tỉnh Lào Cai", details: "Vùng II, gồm các phường Cam Đường, Lào Cai và các xã Cốc San, Hợp Thành, Gia Phú. Vùng III, gồm các phường Văn Phú, Yên Bái, Nam Cường, Âu Lâu, Sa Pa và các xã Phong Hải, Xuân Quang, Bảo Thắng, Tằng Loỏng, Mường Bo, Bản Hồ, Tả Phìn, Tả Van, Ngũ Chỉ Sơn. Vùng IV, gồm các xã, phường còn lại." },
    { name: "8. Tỉnh Thái Nguyên", details: "Vùng II, gồm các phường Phan Đình Phùng, Linh Sơn, Tích Lương, Gia Sàng, Quyết Thắng, Quan Triều, Phổ Yên, Vạn Xuân, Trung Thành, Phúc Thuận, Sông Công, Bá Xuyên, Bách Quang và các xã Tân Cương, Đại Phúc, Thành Công. Vùng III, gồm các phường Đức Xuân, Bắc Kạn và các xã Đại Từ, Đức Lương, Phú Thịnh, La Bằng, Phú Lạc, An Khánh, Quân Chu, Vạn Phú, Phú Xuyên, Phú Bình, Tân Thành, Điềm Thụy, Kha Sơn, Tân Khánh, Đồng Hỷ, Quang Sơn, Trại Cau, Nam Hòa, Văn Hán, Văn Lăng, Phú Lương, Vô Tranh, Yên Trạch, Hợp Thành, Phong Quang. Vùng IV, gồm các xã, phường còn lại." },
    { name: "9. Tỉnh Lạng Sơn", details: "Vùng III, gồm các phường Tam Thanh, Lương Văn Tri, Kỳ Lừa, Đông Kinh. Vùng IV, gồm các xã, phường còn lại." },
    { name: "10. Tỉnh Quảng Ninh", details: "Vùng I, gồm các phường An Sinh, Đông Triều, Bình Khê, Mạo Khê, Hoàng Quế, Yên Tử, Vàng Danh, Uông Bí, Đông Mai, Hiệp Hoà, Quảng Yên, Hà An, Phong Cốc, Liên Hoà, Tuần Châu, Việt Hưng, Bãi Cháy, Hà Tu, Hà Lầm, Cao Xanh, Hồng Gai, Hạ Long, Hoành Bồ, Móng Cái 1, Móng Cái 2, Móng Cái 3 và các xã Quảng La, Thống Nhất, Hải Sơn, Hải Ninh, Vĩnh Thực. Vùng II, gồm các phường Mông Dương, Quang Hanh, Cẩm Phả, Cửa Ông và xã Hải Hòa. Vùng III, gồm các xã Tiên Yên, Điền Xá, Đông Ngũ, Hải Lạng, Quảng Tân, Đầm Hà, Quảng Hà, Đường Hoa, Quảng Đức, Cái Chiên và đặc khu Vân Đồn. Vùng IV, gồm các xã, phường và đặc khu còn lại." },
    { name: "11. Tỉnh Bắc Ninh", details: "Vùng II, gồm các phường Kinh Bắc, Võ Cường, Vũ Ninh, Hạp Lĩnh, Nam Sơn, Từ Sơn, Tam Sơn, Đồng Nguyên, Phù Khê, Thuận Thành, Mão Điền, Trạm Lộ, Trí Quả, Song Liễu, Ninh Xá, Quế Võ, Phương Liễu, Nhân Hoà, Đào Viên, Bồng Lai, Tự Lan, Việt Yên, Nếnh, Vân Hà, Bắc Giang, Đa Mai, Tiền Phong, Tân An, Yên Dũng, Tân Tiến, Cảnh Thuỵ và các xã Chi Lăng, Phù Lãng, Yên Phong, Văn Môn, Tam Giang, Yên Trung, Tam Đa, Tiên Du, Liên Bão, Tân Chi, Đại Đồng, Phật Tích, Gia Bình, Nhân Thắng, Đại Lai, Cao Đức, Đông Cứu, Lương Tài, Lâm Thao, Trung Chính, Trung Kênh, Đồng Việt. Vùng III, gồm các xã Lạng Giang, Mỹ Thái, Kép, Tân Dĩnh, Tiên Lục, Tân Yên, Ngọc Thiện, Nhã Nam, Phúc Hòa, Quang Trung, Hợp Thịnh, Hiệp Hòa, Hoàng Vân, Xuân Cẩm. Vùng IV, gồm các xã, phường còn lại." },
    { name: "12. Tỉnh Phú Thọ", details: "Vùng II, gồm các phường Việt Trì, Nông Trang, Thanh Miếu, Vân Phú, Vĩnh Phúc, Vĩnh Yên, Phúc Yên, Xuân Hòa, Hòa Bình, Kỳ Sơn, Tân Hòa, Thống Nhất và các xã Hy Cương, Yên Lạc, Tề Lỗ, Liên Châu, Tam Hồng, Nguyệt Đức, Bình Nguyên, Xuân Lãng, Bình Xuyên, Bình Tuyền, Lương Sơn, Cao Dương, Liên Sơn, Thịnh Minh. Vùng III, gồm các phường Phong Châu, Phú Thọ, Âu Cơ và các xã Lâm Thao, Xuân Lũng, Phùng Nguyên, Bản Nguyên, Phù Ninh, Dân Chủ, Phú Mỹ, Trạm Thản, Bình Phú, Thanh Ba, Quảng Yên, Hoàng Cương, Đông Thành, Chí Tiên, Liên Minh, Tam Nông, Thọ Văn, Vạn Xuân, Hiền Quan, Tam Sơn, Sông Lô, Hải Lựu, Yên Lãng, Lập Thạch, Tiên Lữ, Thái Hòa, Liên Hòa, Hợp Lý, Sơn Đông, Tam Đảo, Đại Đình, Đạo Trù, Tam Dương, Hội Thịnh, Hoàng An, Tam Dương Bắc, Vĩnh Tường, Thổ Tang, Vĩnh Hưng, Vĩnh An, Vĩnh Phú, Vĩnh Thành. Vùng IV, gồm các xã, phường còn lại." },
    { name: "13. Thành phố Hải Phòng", details: "Vùng I, gồm các phường Thuỷ Nguyên, Thiên Hương, Hoà Bình, Nam Triệu, Bạch Đằng, Lưu Kiếm, Lê Ích Mộc, Hồng Bàng, Hồng An, Ngô Quyền, Gia Viên, Lê Chân, An Biên, Hải An, Đông Hải, Kiến An, Phù Liễn, Nam Đồ Sơn, Đồ Sơn, Hưng Đạo, Dương Kinh, An Dương, An Hải, An Phong, Hải Dương, Lê Thanh Nghị, Việt Hoà, Thành Đông, Nam Đồng, Tân Hưng, Thạch Khôi, Tứ Minh, Ái Quốc, Chu Văn An, Chí Linh, Trần Hưng Đạo, Nguyễn Trãi, Trần Nhân Tông, Lê Đại Hành, Kinh Môn, Nguyễn Đại Năng, Trần Liễu, Bắc An Phụ, Phạm Sư Mạnh, Nhị Chiểu; các xã An Hưng, An Khánh, An Quang, An Trường, An Lão, Kiến Thuỵ, Kiến Minh, Kiến Hải, Kiến Hưng, Nghi Dương, Quyết Thắng, Tiên Lãng, Tân Minh, Tiên Minh, Chấn Hưng, Hùng Thắng, Vĩnh Bảo, Nguyễn Bỉnh Khiêm, Vĩnh Am, Vĩnh Hải, Vĩnh Hoà, Vĩnh Thuận, Vĩnh Thịnh, Việt Khê, Nam An Phụ, Nam Sách, Thái Tân, Hợp Tiến, Trần Phú, An Phú, Cẩm Giang, Cẩm Giàng, Tuệ Tĩnh, Mao Điền, Kẻ Sặt, Bình Giang, Đường An, Thượng Hồng, Gia Lộc, Yết Kiêu, Gia Phúc, Trường Tân, Tứ Kỳ, Tân Kỳ, Đại Sơn, Chí Minh, Lạc Phượng, Nguyên Giáp, Nguyễn Lương Bằng, Phú Thái, Lai Khê, An Thành, Kim Thành và đặc khu Cát Hải. Vùng II, gồm các xã Thanh Hà, Hà Tây, Hà Bắc, Hà Nam, Hà Đông, Ninh Giang, Vĩnh Lại, Khúc Thừa Dụ, Tân An, Hồng Châu, Thanh Miện, Bắc Thanh Miện, Nam Thanh Miện, Hải Hưng và đặc khu Bạch Long Vĩ. Vùng III, gồm các xã, phường còn lại." },
    { name: "14. Tỉnh Hưng Yên", details: "Vùng II, gồm các phường Phố Hiến, Sơn Nam, Hồng Châu, Mỹ Hào, Đường Hào, Thượng Hồng, Thái Bình, Trần Lãm, Trần Hưng Đạo, Trà Lý, Vũ Phúc và các xã Tân Hưng, Yên Mỹ, Việt Yên, Hoàn Long, Nguyễn Văn Linh, Như Quỳnh, Lạc Đạo, Đại Đồng, Nghĩa Trụ, Phụng Công, Văn Giang, Mễ Sở. Vùng III, gồm các xã Hoàng Hoa Thám, Tiên Lữ, Tiên Hoa, Quang Hưng, Đoàn Đào, Tiên Tiến, Tống Trân, Lương Bằng, Nghĩa Dân, Hiệp Cường, Đức Hợp, Ân Thi, Xuân Trúc, Phạm Ngũ Lão, Nguyễn Trãi, Hồng Quang, Khoái Châu, Triệu Việt Vương, Việt Tiến, Chí Minh, Châu Ninh, Thái Thụy, Đông Thụy Anh, Bắc Thụy Anh, Thụy Anh, Nam Thụy Anh, Bắc Thái Ninh, Thái Ninh, Đông Thái Ninh, Nam Thái Ninh, Tây Thái Ninh, Tây Thụy Anh, Tiền Hải, Tây Tiền Hải, Ái Quốc, Đồng Châu, Đông Tiền Hải, Nam Cường, Hưng Phú, Nam Tiền Hải. Vùng IV, gồm các xã, phường còn lại." },
    { name: "15. Tỉnh Ninh Bình", details: "Vùng II, gồm các phường Tây Hoa Lư, Hoa Lư, Nam Hoa Lư, Đông Hoa Lư, Nam Định, Thiên Trường, Đông A, Vị Khê, Thành Nam, Trường Thi, Hồng Quang, Mỹ Lộc. Vùng III, gồm các phường Tam Điệp, Yên Sơn, Trung Sơn, Yên Thắng, Hà Nam, Phủ Lý, Phù Vân, Châu Sơn, Liêm Tuyền, Duy Tiên, Duy Tân, Đồng Văn, Duy Hà, Tiên Sơn, Lê Hồ, Nguyễn Úy, Lý Thường Kiệt, Kim Thanh, Tam Chúc, Kim Bảng và các xã Gia Viễn, Đại Hoàng, Gia Hưng, Gia Phong, Gia Vân, Gia Trấn, Yên Khánh, Khánh Nhạc, Khánh Thiện, Khánh Hội, Khánh Trung, Nam Trực, Nam Minh, Nam Đồng, Nam Ninh, Nam Hồng, Minh Tân, Hiển Khánh, Vụ Bản, Liên Minh, Ý Yên, Yên Đồng, Yên Cường, Vạn Thắng, Vũ Dương, Tân Minh, Phong Doanh, Cổ Lễ, Ninh Giang, Cát Thành, Trực Ninh, Quang Hưng, Minh Thái, Ninh Cường, Xuân Trường, Xuân Hưng, Xuân Giang, Xuân Hồng, Hải Hậu, Hải Anh, Hải Tiến, Hải Hưng, Hải An, Hải Quang, Hải Xuân, Hải Thịnh, Giao Minh, Giao Hòa, Giao Thủy, Giao Phúc, Giao Hưng, Giao Phúc, Giao Hưng, Giao Bình, Giao Ninh, Đồng Thịnh, Nghĩa Hưng, Nghĩa Sơn, Hồng Phong, Quỹ Nhất, Nghĩa Lâm, Rạng Đông. Vùng IV, gồm các xã, phường còn lại." },
    { name: "16. Tỉnh Thanh Hóa", details: "Vùng II, gồm các phường Hạc Thành, Quảng Phú, Đông Quang, Đông Sơn, Đông Tiến, Hàm Rồng, Nguyệt Viên, Sầm Sơn, Nam Sầm Sơn, Bỉm Sơn, Quang Trung, Ngọc Sơn, Tân Dân, Hải Lĩnh, Tĩnh Gia, Đào Duy Từ, Hải Bình, Trúc Lâm, Nghi Sơn và các xã Trường Lâm, Các Sơn. Vùng III, gồm các xã Hà Trung, Tống Sơn, Hà Long, Hoạt Giang, Lĩnh Toại, Triệu Lộc, Đông Thành, Hậu Lộc, Hoa Lộc, Vạn Lộc, Nga Sơn, Nga Thắng, Hồ Vương, Tân Tiến, Nga An, Ba Đình, Hoằng Hóa, Hoằng Tiến, Hoằng Thanh, Hoằng Lộc, Hoằng Châu, Hoằng Sơn, Hoằng Phú, Hoằng Giang, Lưu Vệ, Quảng Yên, Quảng Ngọc, Quảng Ninh, Quảng Bình, Tiên Trang, Quảng Chính, Nông Cống, Thắng Lợi, Trung Chính, Trường Văn, Thăng Bình, Tượng Lĩnh, Công Chính, Thiệu Hóa, Thiệu Quang, Thiệu Tiến, Thiệu Toán, Thiệu Trung, Yên Định, Yên Trường, Yên Phú, Quý Lộc, Yên Ninh, Định Tân, Định Hòa, Thọ Xuân, Thọ Long, Xuân Hòa, Sao Vàng, Lam Sơn, Thọ Lập, Xuân Tín, Xuân Lập, Vĩnh Lộc, Tây Đô, Biện Thượng, Triệu Sơn, Thọ Bình, Thọ Ngọc, Thọ Phú, Hợp Tiến, An Nông, Tân Ninh, Đồng Tiến. Vùng IV, gồm các xã, phường còn lại." },
    { name: "17. Tỉnh Nghệ An", details: "Vùng II, gồm các phường Hoàng Mai, Tân Mai, Trường Vinh, Thành Vinh, Vinh Hưng, Vinh Phú, Vinh Lộc, Cửa Lò và các xã Hưng Nguyên, Yên Trung, Hưng Nguyên Nam, Lam Thành, Nghi Lộc, Phúc Lộc, Đông Lộc, Trung Lộc, Thần Lĩnh, Hải Lộc, Văn Kiều. Vùng III, gồm các phường Quỳnh Mai, Thái Hòa, Tây Hiếu và các xã Diễn Châu, Đức Châu, Quảng Châu, Hải Châu, Tân Châu, An Châu, Minh Châu, Hùng Châu, Đô Lương, Bạch Ngọc, Văn Hiến, Bạch Hà, Thuần Trung, Lương Sơn, Vạn An, Nam Đàn, Đại Huệ, Thiên Nhẫn, Kim Liên, Nghĩa Đàn, Nghĩa Thọ, Nghĩa Lâm, Nghĩa Mai, Nghĩa Hưng, Nghĩa Khánh, Nghĩa Lộc, Quỳnh Lưu, Quỳnh Văn, Quỳnh Anh, Quỳnh Tam, Quỳnh Phú, Quỳnh Sơn, Quỳnh Thắng, Đông Hiếu, Yên Thành, Quan Thành, Hợp Minh, Vân Tụ, Vân Du, Quang Đồng, Giai Lạc, Bình Minh, Đông Thành. Vùng IV, gồm các xã, phường còn lại." },
    { name: "18. Tỉnh Hà Tĩnh", details: "Vùng III, gồm các phường Sông Trí, Hải Ninh, Hoành Sơn, Vũng Áng, Thành Sen, Trần Phú, Hà Huy Tập và các xã Thạch Lạc, Đồng Tiến, Thạch Khê, Cẩm Bình, Kỳ Hoa. Vùng IV, gồm các xã, phường còn lại." },
    { name: "19. Tỉnh Quảng Trị", details: "Vùng II, gồm các phường Đồng Hới, Đồng Thuận, Đồng Sơn, Đông Hà, Nam Đông Hà. Vùng III, gồm các phường Quảng Trị, Ba Đồn, Bắc Gianh và các xã Nam Gianh, Nam Ba Đồn, Tân Gianh, Trung Thuần, Quảng Trạch, Hòa Trạch, Phú Trạch, Phong Nha, Bắc Trạch, Đông Trạch, Hoàn Lão, Bố Trạch, Nam Trạch, Quảng Ninh, Ninh Châu, Trường Ninh, Lệ Thủy, Cam Hồng, Sen Ngư, Tân Mỹ, Trường Phú, Lệ Ninh, Đồng Lê, Vĩnh Linh, Cửa Tùng, Bến Quan, Cửa Việt, Gio Linh, Cam Lộ, Khe Sanh, Lao Bảo, Triệu Phong, Hướng Hiệp, Diên Sanh. Vùng IV, gồm các xã, phường và đặc khu còn lại." },
    { name: "20. Thành phố Huế", details: "Vùng II, gồm các phường Thuận An, Hóa Châu, Mỹ Thượng, Vỹ Dạ, Thuận Hóa, An Cựu, Thủy Xuân, Kim Long, Hương An, Phú Xuân, Dương Nỗ. Vùng III, gồm các phường Phong Điền, Phong Thái, Phong Dinh, Phong Phú, Phong Quảng, Hương Trà, Kim Trà, Hương Thuỷ, Phú Bài, Thanh Thủy và các xã Đan Điền, Quảng Điền, Bình Điền, Phú Vinh, Phú Hồ, Phú Vang, Vinh Lộc, Hưng Lộc, Lộc An, Phú Lộc, Chân Mây - Lăng Cô, Long Quảng, Nam Đông, Khe Tre. Vùng IV, gồm các xã, phường còn lại." },
    { name: "21. Thành phố Đà Nẵng", details: "Vùng II, gồm các phường Hải Châu, Hòa Cường, Thanh Khê, An Khê, An Hải, Sơn Trà, Ngũ Hành Sơn, Hòa Khánh, Hải Vân, Liên Chiểu, Cẩm Lệ, Hòa Xuân, Tam Kỳ, Quảng Phú, Hương Trà, Bàn Thạch, Hội An, Hội An Đông, Hội An Tây và các xã Hòa Vang, Hòa Tiến, Bà Nà, Tân Hiệp và đặc khu Hoàng Sa. Vùng III, gồm các phường Điện Bàn, Điện Bàn Đông, An Thắng, Điện Bàn Bắc và các xã Núi Thành, Tam Mỹ, Tam Anh, Đức Phú, Tam Xuân, Tam Hải, Tây Hồ, Chiên Đàn, Phú Ninh, Thăng Bình, Thăng An, Thăng Trường, Thăng Điền, Thăng Phú, Đồng Dương, Quế Sơn Trung, Quế Sơn, Xuân Phú, Nông Sơn, Quế Phước, Duy Nghĩa, Nam Phước, Duy Xuyên, Thu Bồn, Điện Bàn Tây, Gò Nổi, Đại Lộc, Hà Nha, Thượng Đức, Vu Gia, Phú Thuận. Vùng IV, gồm các xã, phường còn lại." },
    { name: "22. Tỉnh Quảng Ngãi", details: "Vùng III, gồm các phường Trương Quang Trọng, Cẩm Thành, Nghĩa Lộ, Kon Tum, Đăk Cấm, Đăk Bla và các xã Tịnh Khê, An Phú, Bình Minh, Bình Chương, Bình Sơn, Vạn Tường, Đông Sơn, Trường Giang, Ba Gia, Sơn Tịnh, Thọ Phong, Ngọk Bay, Ia Chim, Đăk Rơ Wa, Đăk Pxi, Đăk Mar, Đăk Ui, Đăk Hà, Ngọk Réo. Vùng IV, gồm các xã, phường và đặc khu còn lại." },
    { name: "23. Tỉnh Gia Lai", details: "Vùng III, gồm các phường Quy Nhơn, Quy Nhơn Đông, Quy Nhơn Tây, Quy Nhơn Nam, Quy Nhơn Bắc, Pleiku, Hội Phú, Thống Nhất, Diên Hồng, An Phú và các xã Biển Hồ, Gào. Vùng IV, gồm các xã, phường còn lại." },
    { name: "24. Tỉnh Khánh Hòa", details: "Vùng II, gồm các phường Nha Trang, Bắc Nha Trang, Tây Nha Trang, Nam Nha Trang, Bắc Cam Ranh, Cam Ranh, Cam Linh, Ba Ngòi, Ninh Hòa, Đông Ninh Hòa, Hòa Thắng, Phan Rang, Đông Hải, Ninh Chử, Bảo An, Đô Vinh và các xã Nam Cam Ranh, Bắc Ninh Hòa, Tân Định, Nam Ninh Hòa, Tây Ninh Hòa, Hòa Trí, Thuận Bắc, Công Hải. Vùng III, gồm các xã Đại Lãnh, Tu Bông, Vạn Thắng, Vạn Ninh, Vạn Hưng, Diên Khánh, Diên Lạc, Diên Điền, Suối Hiệp, Diên Thọ, Diên Lâm, Cam Lâm, Suối Dầu, Cam Hiệp, Cam An, Ninh Phước, Phước Hữu, Phước Hậu, Phước Dinh, Ninh Hải, Xuân Hải, Vĩnh Hải, Ninh Sơn, Lâm Sơn, Anh Dũng, Mỹ Sơn, Thuận Nam, Cà Ná, Phước Hà. Vùng IV, gồm các xã, phường và đặc khu còn lại." },
    { name: "25. Tỉnh Đắk Lắk", details: "Vùng III, gồm các phường Buôn Ma Thuột, Tân An, Tân Lập, Xuân Đài, Sông Cầu, Thành Nhất, Ea Kao, Tuy Hòa, Phú Yên, Bình Kiến, Đông Hòa, Hòa Hiệp và các xã Hòa Phú, Xuân Thọ, Xuân Cảnh, Xuân Lộc, Hòa Xuân. Vùng IV, gồm các xã, phường còn lại." },
    { name: "26. Tỉnh Lâm Đồng", details: "Vùng II, gồm các phường Xuân Hương - Đà Lạt, Cam Ly - Đà Lạt, Lâm Viên - Đà Lạt, Xuân Trường - Đà Lạt, Lang Biang - Đà Lạt, 1 Bảo Lộc, 2 Bảo Lộc, 3 Bảo Lộc, B' Lao, Hàm Thắng, Bình Thuận, Mũi Né, Phú Thủy, Phan Thiết, Tiến Thành và xã Tuyên Quang. Vùng III, gồm các phường La Gi, Phước Hội, Bắc Gia Nghĩa, Nam Gia Nghĩa, Đông Gia Nghĩa và các xã Hiệp Thạnh, Đức Trọng, Tân Hội, Tà Hine, Tà Năng, Đinh Văn Lâm Hà, Di Linh, Hòa Ninh, Hòa Bắc, Đinh Trang Thượng, Bảo Thuận, Sơn Điền, Gia Hiệp, Tân Hải, Đông Giang, La Dạ, Hàm Thuận Bắc, Hàm Thuận, Hồng Sơn, Hàm Liêm, Hàm Thạnh, Hàm Kiệm, Tân Thành, Hàm Thuận Nam, Tân Lập, Ninh Gia. Vùng IV, gồm các xã, phường và đặc khu còn lại." },
    { name: "27. Tỉnh Đồng Nai", details: "Vùng I, gồm các phường Biên Hòa, Trấn Biên, Tam Hiệp, Long Bình, Trảng Dài, Hố Nai, Long Hưng, Bình Lộc, Bảo Vinh, Xuân Lập, Long Khánh, Hàng Gòn, Tân Triều, Phước Tân, Tam Phước và các xã Đại Phước, Nhơn Trạch, Phước An, Phước Thái, Long Phước, Bình An, Long Thành, An Phước, An Viễn, Bình Minh, Trảng Bom, Bàu Hàm, Hưng Thịnh, Dầu Giây, Gia Kiệm, Thống Nhất, Xuân Đường, Xuân Đông, Xuân Định, Xuân Phú, Xuân Lộc, Xuân Hòa, Xuân Thành, Xuân Bắc, Trị An, Tân An, Phú Lý. Vùng II, gồm các phường Minh Hưng, Chơn Thành, Đồng Xoài, Bình Phước và các xã Xuân Quế, Cẩm Mỹ, Sông Ray, La Ngà, Định Quán, Phú Vinh, Phú Hòa, Tà Lài, Nam Cát Tiên, Tân Phú, Phú Lâm, Nha Bích, Tân Quan, Thuận Lợi, Đồng Tâm, Tân Lợi, Đồng Phú, Đak Lua, Thanh Sơn. Vùng III, gồm các phường Bình Long, An Lộc, Phước Bình, Phước Long và các xã Tân Hưng, Tân Khai, Minh Đức, Lộc Thành, Lộc Ninh, Lộc Hưng, Lộc Tấn, Lộc Thạnh, Lộc Quang, Tân Tiến, Bình Tân, Long Hà, Phú Riềng, Phú Trung. Vùng IV, gồm các xã, phường còn lại." },
    { name: "28. Thành phố Hồ Chí Minh", details: "Vùng I, gồm các phường Sài Gòn, Tân Định, Bến Thành, Cầu Ông Lãnh, Bàn Cờ, Xuân Hoà, Nhiêu Lộc, Xóm Chiếu, Khánh Hội, Vĩnh Hội, Chợ Quán, An Đông, Chợ Lớn, Bình Tây, Bình Phú, Bình Tiên, Phú Lâm, Tân Thuận, Phú Thuận, Tân Mỹ, Tân Hưng, Chánh Hưng, Phú Định, Bình Đông, Diên Hồng, Vườn Lài, Hoà Hưng, Minh Phụng, Bình Thới, Hoà Bình, Phú Thọ, Đông Hưng Thuận, Trung Mỹ Tây, Tân Thới Hiệp, Thới An, An Phú Đông, An Lạc, Tân Tạo, Bình Tân, Bình Trị Đông, Bình Hưng Hoà, Gia Định, Bình Thạnh, Bình Lợi Trung, Thạnh Mỹ Tây, Bình Quới, Hạnh Thông, An Nhơn, Gò Vấp, An Hội Đông, Thông Tây Hội, An Hội Tây, Đức Nhuận, Cầu Kiệu, Phú Nhuận, Tân Sơn Hoà, Tân Sơn Nhất, Tân Hoà, Bảy Hiền, Tân Bình, Tân Sơn, Tân Thạnh, Tân Sơn Nhì, Phú Thọ Hoà, Tân Phú, Phú Thạnh, Hiệp Bình, Thủ Đức, Tam Bình, Linh Xuân, Tăng Nhơn Phú, Long Bình, Long Phước, Long Trường, Cát Lái, Bình Trưng, Phước Long, An Khánh, Đông Hoà, Dĩ An, Tân Đông Hiệp, An Phú, Bình Hoà, Lái Thiêu, Thuận An, Thuận Giao, Thủ Dầu Một, Phú Lợi, Chánh Hiệp, Bình Dương, Hoà Lợi, Thới Hoà, Phú An, Tây Nam, Long Nguyên, Bến Cát, Chánh Phú Hoà, Vĩnh Tân, Bình Cơ, Tân Uyên, Tân Hiệp, Tân Khánh, Vũng Tàu, Tam Thắng, Rạch Dừa, Phước Thắng, Tân Hải, Tân Phước, Phú Mỹ, Tân Thành và các xã Vĩnh Lộc, Tân Vĩnh Lộc, Bình Lợi, Tân Nhựt Bình Chánh, Hưng Long, Bình Hưng, Củ Chi, Tân An Hội, Thái Mỹ, An Nhơn Tây, Nhuận Đức, Phú Hoà Đông, Bình Mỹ, Đông Thạnh, Hóc Môn, Xuân Thới Sơn, Bà Điểm, Nhà Bè, Hiệp Phước, Thường Tân, Bắc Tân Uyên, Phú Giáo, Phước Hoà, Phước Thành, An Long, Trừ Văn Thố, Bàu Bàng, Long Hoà, Thanh An, Dầu Tiếng, Minh Thạnh, Long Sơn, Châu Pha. Vùng II, gồm các phường Bà Rịa, Long Hương, Tam Long và các xã Bình Khánh, An Thới Đông, Cần Giờ, Thạnh An; các xã Kim Long, Châu Đức, Ngãi Giao, Nghĩa Thành, Long Hải, Long Điền and đặc khu Côn Đảo. Vùng III, gồm các xã, phường và đặc khu còn lại." },
    { name: "29. Tỉnh Tây Ninh", details: "Vùng I, gồm các phường Long An, Tân An, Khánh Hậu và các xã An Ninh, Hiệp Hòa, Hậu Nghĩa, Hòa Khánh, Đức Lập, Mỹ Hạnh, Đức Hòa, Thạnh Lợi, Bình Đức, Lương Hòa, Bến Lức, Mỹ Yên, Phước Lý, Mỹ Lộc, Cần Giuộc, Phước Vĩnh Tây, Tân Tập. Vùng II, gồm các phường Kiến Tường, Tân Ninh, Bình Minh, Ninh Thạnh, Long Hoa, Hòa Thành, Thanh Điền, Trảng Bàng, An Tịnh, Gò Dầu, Gia Lộc và các xã Tuyên Thạnh, Bình Hiệp, Thủ Thừa, Mỹ An, Mỹ Thạnh, Tân Long, Long Cang, Rạch Kiến, Mỹ Lệ, Tân Lân, Cần Đước, Long Hựu, Hưng Thuận, Phước Chỉ, Thạnh Đức, Phước Thạnh, Truông Mít, Nhựt Tảo. Vùng III, gồm các xã Bình Thành, Thạnh Phước, Thạnh Hoá, Tân Tây, Mỹ Quý, Đông Thành, Đức Huệ, Vàm Cỏ, Tân Trụ, Thuận Mỹ, An Lục Long, Tầm Vu, Vĩnh Công, Lộc Ninh, Cầu Khởi, Dương Minh Châu, Tân Đông, Tân Châu, Tân Phú, Tân Hội, Tân Thành, Tân Hoà, Tân Lập, Tân Biên, Thạnh Bình, Trà Vong, Phước Vinh, Hoà Hội, Ninh Điền, Châu Thành, Hảo Đước, Long Chữ, Long Thuận, Bến Cầu. Vùng IV, gồm các xã, phường còn lại." },
    { name: "30. Tỉnh Đồng Tháp", details: "Vùng II, gồm các phường Mỹ Tho, Đạo Thạnh, Mỹ Phong, Thới Sơn, Trung An và các xã Tân Hương, Châu Thành, Long Hưng, Long Định, Vĩnh Kim, Kim Sơn, Bình Trưng. Vùng III, gồm các phường Gò Công, Long Thuận, Sơn Qui, Bình Xuân, Mỹ Phước Tây, Thanh Hòa, Cai Lậy, Nhị Quý, An Bình, Hồng Ngự, Thường Lạc, Cao Lãnh, Mỹ Ngãi, Mỹ Trà, Sa Đéc và các xã Tân Phú, Tân Phước 1, Tân Phước 2, Tân Phước 3, Hưng Thạnh, Mỹ Tịnh An, Lương Hòa Lạc, Tân Thuận Bình, Chợ Gạo, An Thạnh Thủy, Bình Ninh, Tân Dương. Vùng IV, gồm các xã, phường còn lại." },
    { name: "31. Tỉnh Vĩnh Long", details: "Vùng II, gồm các phường Thanh Đức, Long Châu, Phước Hậu, Tân Hạnh, Tân Ngãi, Bình Minh, Cái Vồn, Đông Thành, An Hội, Phú Khương, Bến Tre, Sơn Đông, Phú Tân, Long Đức, Trà Vinh, Nguyệt Hóa, Hòa Thuận và các xã Phú Túc, Giao Long, Tiên Thủy, Tân Phú. Vùng III, gồm các phường Duyên Hải, Trường Long Hòa và các xã Cái Nhum, Tân Long Hội, Nhơn Phú, Bình Phước, An Bình, Long Hồ, Phú Quới, Đồng Khởi, Mỏ Cày, Thành Thới, An Định, Hương Mỹ, Tân Thủy, Bảo Thạnh, Ba Tri, Tân Xuân, Mỹ Chánh Hòa, An Ngãi Trung, An Hiệp, Thới Thuận, Thạnh Phước, Bình Đại, Thạnh Trị, Lộc Thuận, Châu Hưng, Phú Thuận, Long Hữu, Hưng Nhượng. Vùng IV, gồm các xã, phường còn lại." },
    { name: "32. Tỉnh An Giang", details: "Vùng II, gồm các phường Long Xuyên, Bình Đức, Mỹ Thới, Châu Đốc, Vĩnh Tế, Vĩnh Thông, Rạch Giá, Hà Tiên, Tô Châu; các xã Mỹ Hòa Hưng, Tiên Hải và các đặc khu Phú Quốc, Thổ Châu. Vùng III, gồm các phường Tân Châu, Long Phú; các xã Tân An, Châu Phong, Vĩnh Xương, Châu Phú, Mỹ Đức, Vĩnh Thạnh Trung, Bình Mỹ, Thạnh Mỹ Tây, An Châu, Bình Hòa, Cần Đăng, Vĩnh Hanh, Vĩnh An, Thoại Sơn, Óc Eo, Định Mỹ, Phú Hòa, Vĩnh Trạch, Tây Phú, Thạnh Lộc, Châu Thành, Bình An, Hòa Điền, Kiên Lương, Sơn Hải, Hòn Nghệ and đặc khu Kiên Hải. Vùng IV, gồm các xã, phường còn lại." },
    { name: "33. Thành phố Cần Thơ", details: "Vùng II, gồm các phường Phú Lợi, Mỹ Xuyên, Ninh Kiều, Cái Khế, Tân An, An Bình, Thới An Đông, Bình Thủy, Long Tuyền, Cái Răng, Hưng Phú, Ô Môn, Thới Long, Phước Thới, Trung Nhứt, Thốt Nốt, Thuận Hưng, Tân Lộc, Sóc Trăng. Vùng III, gồm các phường Vị Thanh, Vị Tân, Đại Thành, Ngã Bảy, Vĩnh Phước, Vĩnh Châu, Khánh Hòa, Ngã Năm, Mỹ Quới và các xã Tân Long, Phong Điền, Nhơn Ái, Trường Long, Thới Lai, Đông Thuận, Trường Xuân, Trường Thành, Cờ Đỏ, Đông Hiệp, Thạnh Phú, Thới Hưng, Trung Hưng, Vĩnh Thạnh, Vĩnh Trinh, Thạnh An, Thạnh Quới, Hỏa Lựu, Thạnh Xuân, Tân Hòa, Trường Long Tây, Châu Thành, Đông Phước, Phú Hữu, Vĩnh Hải, Lai Hòa. Vùng IV, gồm các xã, phường còn lại." },
    { name: "34. Tỉnh Cà Mau", details: "Vùng II, gồm các phường An Xuyên, Lý Văn Lâm, Tân Thành, Hòa Thành, Bạc Liêu, Vĩnh Trạch, Hiệp Thành. Vùng III, gồm các phường Giá Rai, Láng Tròn và các xã U Minh, Nguyễn Phích, Khánh Lâm, Khánh An, Khánh Bình, Đá Bạc, Khánh Hưng, Sông Đốc, Trần Văn Thời, Đất Mới, Năm Căn, Tam Giang, Lương Thế Trân, Hưng Mỹ, Cái Nước, Tân Hưng, Phú Mỹ, Phong Thạnh, Hòa Bình, Vĩnh Mỹ, Vĩnh Hậu. Vùng IV, gồm các xã, phường còn lại." },
];

// Calculation Helpers
const calculateInsurance = (salary: number, regionMinWage: number, isFull: boolean, customInsurance?: number) => {
    const basis = isFull ? salary : (customInsurance || salary);
    const bhBasis = Math.min(basis, BASE_SALARY * 20);
    const bhxh = bhBasis * 0.08;
    const bhyt = bhBasis * 0.015;
    const bhtnBasis = Math.min(basis, regionMinWage * 20);
    const bhtn = bhtnBasis * 0.01;
    return { bhxh, bhyt, bhtn, total: bhxh + bhyt + bhtn };
};

const calculatePIT = (taxableIncome: number) => {
    if (taxableIncome <= 0) return { tax: 0, details: [] };
    let tax = 0;
    const details = [];
    let remaining = taxableIncome;
    const steps = [
        { amount: 10000000, rate: 0.05 },
        { amount: 20000000, rate: 0.10 },
        { amount: 30000000, rate: 0.20 },
        { amount: 40000000, rate: 0.30 },
        { amount: Infinity, rate: 0.35 }
    ];
    for (const step of steps) {
        if (remaining <= 0) break;
        const taxableAtStep = Math.min(remaining, step.amount);
        const taxAtStep = taxableAtStep * step.rate;
        tax += taxAtStep;
        details.push({ limit: step.amount, rate: step.rate, taxable: taxableAtStep, tax: taxAtStep });
        remaining -= taxableAtStep;
    }
    return { tax, details };
};

export default function SalaryCalculator() {
    const [mode, setMode] = useState<'gross-net' | 'net-gross'>('gross-net');
    const [income, setIncome] = useState<number>(25000000);
    const [dependents, setDependents] = useState<number>(0);
    const [region, setRegion] = useState(REGIONS[0]);
    const [insuranceMode, setInsuranceMode] = useState<'full' | 'other'>('full');
    const [customInsurance, setCustomInsurance] = useState<number>(20000000);
    const [selectedProvinceIdx, setSelectedProvinceIdx] = useState(0);
    const [results, setResults] = useState<any>(null);

    const formatVND = (num: number) => Math.round(num).toLocaleString('en-US') + '₫';
    const formatNumber = (num: number) => num.toLocaleString('en-US');
    const parseNumber = (str: string) => Number(str.replace(/,/g, ''));

    const handleDownloadPDF = () => {
        window.print();
    };

    const handleIncomeChange = (val: string) => {
        const num = parseNumber(val);
        if (!isNaN(num)) setIncome(num);
    };

    const handleInsuranceChange = (val: string) => {
        const num = parseNumber(val);
        if (!isNaN(num)) setCustomInsurance(num);
    };

    useEffect(() => {
        calculate();
    }, [mode, income, dependents, region, insuranceMode, customInsurance]);

    const calculate = () => {
        if (mode === 'gross-net') {
            const ins = calculateInsurance(income, region.minWage, insuranceMode === 'full', customInsurance);
            const incomeBeforeTax = income - ins.total;
            const taxableIncome = Math.max(0, incomeBeforeTax - PERSONAL_DEDUCTION - (dependents * DEPENDENT_DEDUCTION));
            const pit = calculatePIT(taxableIncome);
            const net = income - ins.total - pit.tax;
            const basis = insuranceMode === 'full' ? income : customInsurance;
            const erBhBasis = Math.min(basis, BASE_SALARY * 20);
            const erBhxh = erBhBasis * 0.17;
            const erBhyt = erBhBasis * 0.03;
            const erBhtnlđ = erBhBasis * 0.005;
            const erBhtnBasis = Math.min(basis, region.minWage * 20);
            const erBhtn = erBhtnBasis * 0.01;
            setResults({
                gross: income, net, insurance: ins, pit, taxableIncome, incomeBeforeTax,
                employer: { bhxh: erBhxh, bhyt: erBhyt, bhtnlđ: erBhtnlđ, bhtn: erBhtn, total: erBhxh + erBhyt + erBhtnlđ + erBhtn, cost: income + erBhxh + erBhyt + erBhtnlđ + erBhtn }
            });
        } else {
            let guessedGross = income;
            for (let i = 0; i < 20; i++) {
                const ins = calculateInsurance(guessedGross, region.minWage, insuranceMode === 'full', customInsurance);
                const currentNet = guessedGross - ins.total - calculatePIT(Math.max(0, guessedGross - ins.total - PERSONAL_DEDUCTION - (dependents * DEPENDENT_DEDUCTION))).tax;
                const diff = income - currentNet;
                if (Math.abs(diff) < 1) break;
                guessedGross += diff;
            }
            const ins = calculateInsurance(guessedGross, region.minWage, insuranceMode === 'full', customInsurance);
            const incomeBeforeTax = guessedGross - ins.total;
            const taxableIncome = Math.max(0, incomeBeforeTax - PERSONAL_DEDUCTION - (dependents * DEPENDENT_DEDUCTION));
            const pit = calculatePIT(taxableIncome);
            const basis = insuranceMode === 'full' ? guessedGross : customInsurance;
            const erBhBasis = Math.min(basis, BASE_SALARY * 20);
            const erBhxh = erBhBasis * 0.17;
            const erBhyt = erBhBasis * 0.03;
            const erBhtnlđ = erBhBasis * 0.005;
            const erBhtnBasis = Math.min(basis, region.minWage * 20);
            const erBhtn = erBhtnBasis * 0.01;
            setResults({
                gross: guessedGross, net: income, insurance: ins, pit, taxableIncome, incomeBeforeTax,
                employer: { bhxh: erBhxh, bhyt: erBhyt, bhtnlđ: erBhtnlđ, bhtn: erBhtn, total: erBhxh + erBhyt + erBhtnlđ + erBhtn, cost: guessedGross + erBhxh + erBhyt + erBhtnlđ + erBhtn }
            });
        }
    };

    return (
        <div className="bg-[#faf8ff] min-h-screen font-sans text-slate-900 pb-20">
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-xl border-b border-slate-100 no-print">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/tools" className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
                            <ChevronLeft size={24} />
                        </Link>
                        <span className="font-black text-xl text-[#0058be]">TalentOS Tool</span>
                    </div>
                </div>
            </nav>

            <main className="pt-24 px-6 max-w-5xl mx-auto space-y-10">
                <header className="text-center space-y-4">
                    <h1 className="text-4xl font-black tracking-tight text-slate-900">
                        Công cụ tính lương <span className="text-emerald-600">Gross {'<=>'} Net</span> chuẩn 2026
                    </h1>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <span className="px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-black uppercase tracking-widest flex items-center gap-2">Mới nhất 2026</span>
                        <span className="text-slate-400 text-sm font-medium">Theo Nghị định 293/2025/NĐ-CP & Luật Thuế mới</span>
                    </div>
                </header>

                <div className="bg-white rounded-[3rem] shadow-2xl shadow-blue-900/5 border border-slate-100 overflow-hidden no-print">
                    <div className="p-10 md:p-14 space-y-12">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
                            <div className="p-6 rounded-3xl bg-slate-50 space-y-2">
                                <p className="font-bold text-slate-400 uppercase text-[10px] tracking-widest">Lương cơ sở</p>
                                <p className="text-xl font-black text-emerald-600">{formatVND(BASE_SALARY)}</p>
                            </div>
                            <div className="p-6 rounded-3xl bg-slate-50 space-y-2">
                                <p className="font-bold text-slate-400 uppercase text-[10px] tracking-widest">Giảm trừ cá nhân</p>
                                <p className="text-xl font-black text-emerald-600">{formatVND(PERSONAL_DEDUCTION)}</p>
                            </div>
                            <div className="p-6 rounded-3xl bg-slate-50 space-y-2">
                                <p className="font-bold text-slate-400 uppercase text-[10px] tracking-widest">Người phụ thuộc</p>
                                <p className="text-xl font-black text-emerald-600">{formatVND(DEPENDENT_DEDUCTION)}/người</p>
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 w-full max-md:max-w-md">
                                <button onClick={() => setMode('gross-net')} className={`flex-1 py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${mode === 'gross-net' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-white'}`}>Gross → Net</button>
                                <button onClick={() => setMode('net-gross')} className={`flex-1 py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${mode === 'net-gross' ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-white'}`}>Net → Gross</button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400"><Calculator size={14} /> Thu nhập ({mode === 'gross-net' ? 'Gross' : 'Net'})</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none"><span className="text-emerald-500 font-bold">$</span></div>
                                    <input type="text" value={formatNumber(income)} onChange={(e) => handleIncomeChange(e.target.value)} className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-3xl py-6 pl-12 pr-8 text-2xl font-black outline-none transition-all" placeholder="25,000,000" />
                                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-xs">VND</span>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400"><Users size={14} /> Số người phụ thuộc</label>
                                <div className="relative group">
                                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none"><Users className="text-emerald-500" size={18} /></div>
                                    <input type="number" value={dependents} onChange={(e) => setDependents(Number(e.target.value))} className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-3xl py-6 pl-14 pr-8 text-2xl font-black outline-none transition-all" placeholder="0" />
                                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-xs">NGƯỜI</span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <div className="space-y-6">
                                <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400"><ShieldCheck size={14} /> Mức đóng bảo hiểm</label>
                                <div className="flex flex-col gap-4">
                                    <label className="flex items-center gap-3 cursor-pointer group">
                                        <input type="radio" checked={insuranceMode === 'full'} onChange={() => setInsuranceMode('full')} className="hidden" />
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${insuranceMode === 'full' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-200 group-hover:border-emerald-300'}`}>{insuranceMode === 'full' && <CheckCircle2 size={14} className="text-white" />}</div>
                                        <span className={`font-bold text-sm ${insuranceMode === 'full' ? 'text-slate-900' : 'text-slate-400'}`}>Trên lương chính thức</span>
                                    </label>
                                    <div className="flex items-center gap-3 group">
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input type="radio" checked={insuranceMode === 'other'} onChange={() => setInsuranceMode('other')} className="hidden" />
                                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${insuranceMode === 'other' ? 'border-emerald-500 bg-emerald-500' : 'border-slate-200 group-hover:border-emerald-300'}`}>{insuranceMode === 'other' && <CheckCircle2 size={14} className="text-white" />}</div>
                                            <span className={`font-bold text-sm min-w-16 ${insuranceMode === 'other' ? 'text-slate-900' : 'text-slate-400'}`}>Khác:</span>
                                        </label>
                                        <div className="relative flex-1">
                                            <input type="text" disabled={insuranceMode === 'full'} value={formatNumber(customInsurance)} onChange={(e) => handleInsuranceChange(e.target.value)} className={`w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-4 font-black transition-all ${insuranceMode === 'full' ? 'opacity-50 grayscale' : 'focus:border-emerald-500 outline-none'}`} />
                                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 text-[10px] font-bold">VND</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-6">
                                <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400"><MapPin size={14} /> Vùng (Lương tối thiểu vùng)</label>
                                <div className="grid grid-cols-4 gap-3">
                                    {REGIONS.map(r => (
                                        <button key={r.id} onClick={() => setRegion(r)} className={`py-6 rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-1 ${region.id === r.id ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-lg shadow-emerald-500/10' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-100 uppercase'}`}>
                                            <span className="text-xs font-black">{r.id}</span>
                                        </button>
                                    ))}
                                </div>
                                <div className="text-[10px] font-black text-slate-300 flex items-center justify-center gap-2 uppercase tracking-widest bg-slate-50 py-3 rounded-xl border border-slate-50">
                                    <span className="text-emerald-500">{formatVND(region.minWage)}</span> / tháng
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-emerald-600 p-10 md:p-14 text-white relative">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            <div className="space-y-2"><p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-200">Lương Gross</p><p className="text-2xl font-black">{formatVND(results?.gross || 0)}</p></div>
                            <div className="space-y-2"><p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-200">Bảo hiểm</p><p className="text-2xl font-black">-{formatVND(results?.insurance?.total || 0)}</p></div>
                            <div className="space-y-2"><p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-200">Thuế TNCN</p><p className="text-2xl font-black">-{formatVND(results?.pit?.tax || 0)}</p></div>
                            <div className="space-y-2">
                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-100">Lương Net</p>
                                <p className="text-3xl font-black text-white decoration-emerald-300 underline underline-offset-8 px-4 py-1 bg-white/10 rounded-xl inline-block">{formatVND(results?.net || 0)}</p>
                            </div>
                        </div>
                        
                        {/* Download PDF Button */}
                        <button 
                            onClick={handleDownloadPDF}
                            className="no-print absolute top-10 right-10 flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95"
                        >
                            <Download size={14} /> Tải kết quả PDF
                        </button>
                    </div>
                </div>

                <div className="space-y-10">
                    <h2 className="text-2xl font-black text-slate-900 border-l-8 border-emerald-500 pl-6 flex items-center gap-4">Diễn giải chi tiết <span className="text-slate-300 text-sm font-bold uppercase tracking-widest">(VND)</span></h2>
                    <div className="grid grid-cols-1 gap-12 items-start">
                        <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-xl shadow-blue-900/5">
                            <table className="w-full text-left">
                                <tbody className="text-sm font-semibold text-slate-600">
                                    <tr className="bg-slate-50/50"><td className="px-8 py-6 font-black text-slate-900">Lương GROSS</td><td className="px-8 py-6 text-right font-black text-slate-900">{formatVND(results?.gross || 0)}</td></tr>
                                    <tr className="border-t border-slate-50 text-xs"><td className="px-8 py-4">Bảo hiểm xã hội (8%)</td><td className="px-8 py-4 text-right text-red-500">-{formatVND(results?.insurance?.bhxh || 0)}</td></tr>
                                    <tr className="border-t border-slate-50 text-xs"><td className="px-8 py-4">Bảo hiểm y tế (1.5%)</td><td className="px-8 py-4 text-right text-red-500">-{formatVND(results?.insurance?.bhyt || 0)}</td></tr>
                                    <tr className="border-t border-slate-50 text-xs"><td className="px-8 py-4">Bảo hiểm thất nghiệp (1%)</td><td className="px-8 py-4 text-right text-red-500">-{formatVND(results?.insurance?.bhtn || 0)}</td></tr>
                                    <tr className="bg-slate-50/50 border-y border-slate-100"><td className="px-8 py-4 font-black text-slate-900 uppercase text-[10px] tracking-widest">Thu nhập trước thuế (I)</td><td className="px-8 py-4 text-right font-black text-slate-900">{formatVND(results?.incomeBeforeTax || 0)}</td></tr>
                                    <tr className="border-t border-slate-50 text-xs text-slate-400 italic"><td className="px-8 py-4">Giảm trừ gia cảnh bản thân</td><td className="px-8 py-4 text-right">-{formatVND(PERSONAL_DEDUCTION)}</td></tr>
                                    <tr className="border-t border-slate-50 text-xs text-slate-400 italic"><td className="px-8 py-4">Giảm trừ người phụ thuộc ({dependents})</td><td className="px-8 py-4 text-right">-{formatVND(dependents * DEPENDENT_DEDUCTION)}</td></tr>
                                    <tr className="bg-emerald-50/30 border-y border-emerald-100"><td className="px-8 py-4 font-black text-emerald-600 uppercase text-[10px] tracking-widest">Thu nhập chịu thuế (II)</td><td className="px-8 py-4 text-right font-black text-emerald-600">{formatVND(results?.taxableIncome || 0)}</td></tr>
                                    <tr className="border-t border-slate-50"><td className="px-8 py-4">Thuế thu nhập cá nhân (*)</td><td className="px-8 py-4 text-right text-red-500 font-bold">-{formatVND(results?.pit?.tax || 0)}</td></tr>
                                    <tr className="bg-slate-900 text-white"><td className="px-8 py-8 font-black uppercase tracking-[0.3em] text-[12px]">Lương NET thực nhận (III = I - II)</td><td className="px-8 py-8 text-right font-black text-2xl">{formatVND(results?.net || 0)}</td></tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="space-y-6">
                            <h3 className="font-black text-xs uppercase tracking-widest text-[#0058be] flex items-center gap-2"><TrendingUp size={16} /> (*) Chi tiết Thuế thu nhập cá nhân (VND)</h3>
                            <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-xl shadow-blue-900/5">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead className="bg-[#f2f3ff] text-[#0058be]">
                                        <tr>
                                            <th className="px-8 py-4 font-black uppercase tracking-wider">Mức chịu thuế</th>
                                            <th className="px-8 py-4 font-black uppercase tracking-wider text-center">Thuế suất</th>
                                            <th className="px-8 py-4 font-black uppercase tracking-wider text-right">Thu nhập tính thuế</th>
                                            <th className="px-8 py-4 font-black uppercase tracking-wider text-right">Tiền nộp</th>
                                        </tr>
                                    </thead>
                                    <tbody className="font-bold text-slate-600">
                                        {[
                                            { label: 'Đến 10 triệu VND', rate: '5%' },
                                            { label: 'Trên 10 triệu đến 30 triệu VND', rate: '10%' },
                                            { label: 'Trên 30 triệu đến 60 triệu VND', rate: '20%' },
                                            { label: 'Trên 60 triệu đến 100 triệu VND', rate: '30%' },
                                            { label: 'Trên 100 triệu VND', rate: '35%' }
                                        ].map((bracket, idx) => {
                                            const detail = results?.pit?.details[idx] || { taxable: 0, tax: 0 };
                                            return (
                                                <tr key={idx} className={`border-t border-slate-50 ${detail.tax > 0 ? 'bg-emerald-50/10' : ''}`}>
                                                    <td className="px-8 py-4">{bracket.label}</td>
                                                    <td className="px-8 py-4 text-center text-[#0058be]">{bracket.rate}</td>
                                                    <td className="px-8 py-4 text-right">{formatNumber(detail.taxable)}</td>
                                                    <td className="px-8 py-4 text-right text-red-500 font-black">{formatNumber(detail.tax)}</td>
                                                </tr>
                                            );
                                        })}
                                        <tr className="bg-slate-50 border-t border-slate-100 font-black">
                                            <td colSpan={3} className="px-8 py-4 text-right text-slate-900 uppercase tracking-widest text-[10px]">Tổng cộng</td>
                                            <td className="px-8 py-4 text-right text-red-600 text-sm">{formatVND(results?.pit?.tax || 0)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <h3 className="font-black text-xs uppercase tracking-widest text-emerald-600 flex items-center gap-2"><Users size={16} /> Người sử dụng lao động trả (VND)</h3>
                            <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-xl shadow-blue-900/5">
                                <table className="w-full text-left text-xs border-collapse font-bold text-slate-600">
                                    <tbody className="font-bold">
                                        <tr className="border-b border-slate-50"><td className="px-8 py-5 text-slate-900">Lương GROSS</td><td className="px-8 py-5 text-right font-black text-slate-900">{formatVND(results?.gross || 0)}</td></tr>
                                        <tr className="border-b border-slate-50 text-slate-500"><td className="px-8 py-4">BHXH (17%)</td><td className="px-8 py-4 text-right">+{formatVND(results?.employer?.bhxh || 0)}</td></tr>
                                        <tr className="border-b border-slate-50 text-slate-500"><td className="px-8 py-4">BHTNLĐ-BNN (0.5%)</td><td className="px-8 py-4 text-right">+{formatVND(results?.employer?.bhtnlđ || 0)}</td></tr>
                                        <tr className="border-b border-slate-50 text-slate-500"><td className="px-8 py-4">BHYT (3%)</td><td className="px-8 py-4 text-right">+{formatVND(results?.employer?.bhyt || 0)}</td></tr>
                                        <tr className="border-b border-slate-50 text-slate-500"><td className="px-8 py-4">BHTN (1%)</td><td className="px-8 py-4 text-right">+{formatVND(results?.employer?.bhtn || 0)}</td></tr>
                                        <tr className="bg-slate-900 text-white font-black"><td className="px-8 py-6 uppercase tracking-widest text-[10px]">Tổng cộng</td><td className="px-8 py-6 text-right text-lg">{formatVND(results?.employer?.cost || 0)}</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>

                <section className="bg-white rounded-[3rem] p-12 md:p-16 border border-slate-100 space-y-12 shadow-xl shadow-blue-900/5 no-print">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                        <h2 className="text-3xl font-black text-slate-900 flex items-center gap-4"><MapPin className="text-emerald-500" size={32} /> Phân bổ vùng miền & Ghi chú</h2>
                        <span className="px-6 py-2 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-widest">Hiệu lực 01/01/2026</span>
                    </div>

                    <div className="flex items-center gap-4 overflow-x-auto pb-4 custom-scrollbar whitespace-nowrap">
                        {PROVINCES_DATA.map((p, idx) => (
                            <button key={idx} onClick={() => setSelectedProvinceIdx(idx)} className={`px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border-2 ${selectedProvinceIdx === idx ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-md' : 'border-slate-50 bg-slate-50 text-slate-400 hover:border-slate-200'}`}>
                                {p.name}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-8 bg-slate-50/50 p-10 rounded-[2.5rem] border border-slate-100 min-h-[250px]">
                        <div className="flex items-center gap-3 text-slate-400 font-black text-xs uppercase tracking-widest border-b border-slate-200 pb-4">
                            <Info size={16} className="text-emerald-500"/> Chi tiết địa bàn cấp xã: {PROVINCES_DATA[selectedProvinceIdx].name}
                        </div>
                        <div className="pr-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            {PROVINCES_DATA[selectedProvinceIdx].details}
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold italic pt-12 border-t border-slate-200">
                            (*) Đây là bảng tóm tắt địa bàn trọng yếu của {PROVINCES_DATA[selectedProvinceIdx].name}. Để tra cứu chính xác từng xã/phường còn lại, vui lòng tham khảo Phụ lục ban hành kèm theo Nghị định 293/2025/NĐ-CP.
                        </p>
                    </div>
                </section>
            </main>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar { height: 6px; }
                .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
                
                @media print {
                    .no-print { display: none !important; }
                    body { background: white !important; margin: 0; padding: 20px; }
                    main { padding-top: 0 !important; }
                    .bg-emerald-600 { background-color: #059669 !important; -webkit-print-color-adjust: exact; }
                    .text-white { color: white !important; -webkit-print-color-adjust: exact; }
                    .bg-slate-900 { background-color: #0f172a !important; -webkit-print-color-adjust: exact; }
                    .bg-slate-50\/50 { background-color: #f8fafc !important; -webkit-print-color-adjust: exact; }
                    .bg-emerald-50\/30 { background-color: #ecfdf5 !important; -webkit-print-color-adjust: exact; }
                    .border { border: 1px solid #e2e8f0 !important; }
                    table { width: 100% !important; border-collapse: collapse !important; }
                    td, th { padding: 12px !important; }
                }
            `}</style>

            <footer className="text-center py-12 text-slate-400 font-bold text-xs uppercase tracking-[0.3em]">
                TalentOS Finance Engine • Secure Calculation
            </footer>
        </div>
    );
}
