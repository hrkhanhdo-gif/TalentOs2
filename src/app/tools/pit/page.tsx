'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
    ChevronLeft, 
    Info, 
    Calculator,
    Users,
    ShieldCheck,
    TrendingUp,
    MapPin,
    ArrowRight
} from 'lucide-react';

// Common Constants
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
    { name: "1. Thành phố Hà Nội", details: [
        "Vùng I, gồm các phường Hoàn Kiếm, Cửa Nam, Ba Đình, Ngọc Hà, Giảng Võ, Hai Bà Trưng, Vĩnh Tuy, Bạch Mai, Đống Đa, Kim Liên, Văn Miếu - Quốc Tử Giám, Láng, Ô Chợ Dừa, Hồng Hà, Lĩnh Nam, Hoàng Mai, Vĩnh Hưng, Tương Mai, Định Công, Hoàng Liệt, Yên Sở, Thanh Xuân, Khương Đình, Phương Liệt, Cầu Giấy, Nghĩa Đô, Yên Hoà, Tây Hồ, Phú Thượng, Tây Tựu, Phú Diễn, Xuân Đỉnh, Đông Ngạc, Thượng Cát, Từ Liêm, Xuân Phương, Tây Mỗ, Đại Mỗ, Long Biên, Bồ Đề, Việt Hưng, Phúc Lợi, Hà Đông, Dương Nội, Yên Nghĩa, Phú Lương, Kiến Hưng, Thanh Liệt, Chương Mỹ, Sơn Tây, Tùng Thiện và các xã Thanh Trì, Đại Thanh, Nam Phù, Ngọc Hồi, Thượng Phúc, Thường Tín, Chương Dương, Hồng Vân, Phú Xuyên, Thanh Oai, Bình Minh, Tam Hưng, Dân Hòa, Phú Nghĩa, Xuân Mai, Trần Phú, Hoà Phú, Quảng Bị, Yên Bài, Đoài Phương, Thạch Thất, Hạ Bằng, Tây Phương, Hoà Lạc, Yên Xuân, Quốc Oai, Hưng Đạo, Kiều Phú, Phú Cát, Hoài Đức, Dương Hoà, Sơn Đồng, An Khánh, Gia Lâm, Thuận An, Bát Tràng, Phù Đổng, Thư Lâm, Đông Anh, Phúc Thịnh, Thiên Lộc, Vĩnh Thanh, Mê Linh, Yên Lãng, Tiến Thắng, Quang Minh, Sóc Sơn, Đa Phúc, Nội Bài, Trung Giã, Kim Anh, Ô Diên, Liên Minh.",
        "Vùng II, gồm các xã, phường còn lại."
    ]},
    { name: "2. Tỉnh Cao Bằng", details: [
        "Vùng III, gồm các phường Thục Phán, Nùng Trí Cao, Tân Giang.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "3. Tỉnh Tuyên Quang", details: [
        "Vùng III, gồm các phường Mỹ Lâm, Minh Xuân, Nông Tiến, An Tường, Bình Thuận, Hà Giang 1, Hà Giang 2 và xã Ngọc Đường.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "4. Tỉnh Điện Biên", details: [
        "Vùng III, gồm các phường Điện Biên Phủ, Mường Thanh và xã Mường Phăng, Nà Tấu.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "5. Tỉnh Lai Châu", details: [
        "Vùng III, gồm các phường Tân Phong, Đoàn Kết.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "6. Tỉnh Sơn La", details: [
        "Vùng III, gồm các phường Tô Hiệu, Chiềng An, Chiềng Cơi, Chiềng Sinh.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "7. Tỉnh Lào Cai", details: [
        "Vùng II, gồm các phường Cam Đường, Lào Cai và các xã Cốc San, Hợp Thành, Gia Phú.",
        "Vùng III, gồm các phường Văn Phú, Yên Bái, Nam Cường, Âu Lâu, Sa Pa và các xã Phong Hải, Xuân Quang, Bảo Thắng, Tằng Loỏng, Mường Bo, Bản Hồ, Tả Phìn, Tả Van, Ngũ Chỉ Sơn.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "8. Tỉnh Thái Nguyên", details: [
        "Vùng II, gồm các phường Phan Đình Phùng, Linh Sơn, Tích Lương, Gia Sàng, Quyết Thắng, Quan Triều, Phổ Yên, Vạn Xuân, Trung Thành, Phúc Thuận, Sông Công, Bá Xuyên, Bách Quang và các xã Tân Cương, Đại Phúc, Thành Công.",
        "Vùng III, gồm các phường Đức Xuân, Bắc Kạn và các xã Đại Từ, Đức Lương, Phú Thịnh, La Bằng, Phú Lạc, An Khánh, Quân Chu, Vạn Phú, Phú Xuyên, Phú Bình, Tân Thành, Điềm Thụy, Kha Sơn, Tân Khánh, Đồng Hỷ, Quang Sơn, Trại Cau, Nam Hòa, Văn Hán, Văn Lăng, Phú Lương, Vô Tranh, Yên Trạch, Hợp Thành, Phong Quang.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "9. Tỉnh Lạng Sơn", details: [
        "Vùng III, gồm các phường Tam Thanh, Lương Văn Tri, Kỳ Lừa, Đông Kinh.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "10. Tỉnh Quảng Ninh", details: [
        "Vùng I, gồm các phường An Sinh, Đông Triều, Bình Khê, Mạo Khê, Hoàng Quế, Yên Tử, Vàng Danh, Uông Bí, Đông Mai, Hiệp Hoà, Quảng Yên, Hà An, Phong Cốc, Liên Hoà, Tuần Châu, Việt Hưng, Bãi Cháy, Hà Tu, Hà Lầm, Cao Xanh, Hồng Gai, Hạ Long, Hoành Bồ, Móng Cái 1, Móng Cái 2, Móng Cái 3 và các xã Quảng La, Thống Nhất, Hải Sơn, Hải Ninh, Vĩnh Thực.",
        "Vùng II, gồm các phường Mông Dương, Quang Hanh, Cẩm Phả, Cửa Ông và xã Hải Hòa.",
        "Vùng III, gồm các xã Tiên Yên, Điền Xá, Đông Ngũ, Hải Lạng, Quảng Tân, Đầm Hà, Quảng Hà, Đường Hoa, Quảng Đức, Cái Chiên và đặc khu Vân Đồn.",
        "Vùng IV, gồm các xã, phường và đặc khu còn lại."
    ]},
    { name: "11. Tỉnh Bắc Ninh", details: [
        "Vùng II, gồm các phường Kinh Bắc, Võ Cường, Vũ Ninh, Hạp Lĩnh, Nam Sơn, Từ Sơn, Tam Sơn, Đồng Nguyên, Phù Khê, Thuận Thành, Mão Điền, Trạm Lộ, Trí Quả, Song Liễu, Ninh Xá, Quế Võ, Phương Liễu, Nhân Hoà, Đào Viên, Bồng Lai, Tự Lan, Việt Yên, Nếnh, Vân Hà, Bắc Giang, Đa Mai, Tiền Phong, Tân An, Yên Dũng, Tân Tiến, Cảnh Thuỵ và các xã Chi Lăng, Phù Lãng, Yên Phong, Văn Môn, Tam Giang, Yên Trung, Tam Đa, Tiên Du, Liên Bão, Tân Chi, Đại Đồng, Phật Tích, Gia Bình, Nhân Thắng, Đại Lai, Cao Đức, Đông Cứu, Lương Tài, Lâm Thao, Trung Chính, Trung Kênh, Đồng Việt.",
        "Vùng III, gồm các xã Lạng Giang, Mỹ Thái, Kép, Tân Dĩnh, Tiên Lục, Tân Yên, Ngọc Thiện, Nhã Nam, Phúc Hòa, Quang Trung, Hợp Thịnh, Hiệp Hòa, Hoàng Vân, Xuân Cẩm.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "12. Tỉnh Phú Thọ", details: [
        "Vùng II, gồm các phường Việt Trì, Nông Trang, Thanh Miếu, Vân Phú, Vĩnh Phúc, Vĩnh Yên, Phúc Yên, Xuân Hòa, Hòa Bình, Kỳ Sơn, Tân Hòa, Thống Nhất và các xã Hy Cương, Yên Lạc, Tề Lỗ, Liên Châu, Tam Hồng, Nguyệt Đức, Bình Nguyên, Xuân Lãng, Bình Xuyên, Bình Tuyền, Lương Sơn, Cao Dương, Liên Sơn, Thịnh Minh.",
        "Vùng III, gồm các phường Phong Châu, Phú Thọ, Âu Cơ và các xã Lâm Thao, Xuân Lũng, Phùng Nguyên, Bản Nguyên, Phù Ninh, Dân Chủ, Phú Mỹ, Trạm Thản, Bình Phú, Thanh Ba, Quảng Yên, Hoàng Cương, Đông Thành, Chí Tiên, Liên Minh, Tam Nông, Thọ Văn, Vạn Xuân, Hiền Quan, Tam Sơn, Sông Lô, Hải Lựu, Yên Lãng, Lập Thạch, Tiên Lữ, Thái Hòa, Liên Hòa, Hợp Lý, Sơn Đông, Tam Đảo, Đại Đình, Đạo Trù, Tam Dương, Hội Thịnh, Hoàng An, Tam Dương Bắc, Vĩnh Tường, Thổ Tang, Vĩnh Hưng, Vĩnh An, Vĩnh Phú, Vĩnh Thành.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "13. Thành phố Hải Phòng", details: [
        "Vùng I, gồm các phường Thuỷ Nguyên, Thiên Hương, Hoà Bình, Nam Triệu, Bạch Đằng, Lưu Kiếm, Lê Ích Mộc, Hồng Bàng, Hồng An, Ngô Quyền, Gia Viên, Lê Chân, An Biên, Hải An, Đông Hải, Kiến An, Phù Liễn, Nam Đồ Sơn, Đồ Sơn, Hưng Đạo, Dương Kinh, An Dương, An Hải, An Phong, Hải Dương, Lê Thanh Nghị, Việt Hoà, Thành Đông, Nam Đồng, Tân Hưng, Thạch Khôi, Tứ Minh, Ái Quốc, Chu Văn An, Chí Linh, Trần Hưng Đạo, Nguyễn Trãi, Trần Nhân Tông, Lê Đại Hành, Kinh Môn, Nguyễn Đại Năng, Trần Liễu, Bắc An Phụ, Phạm Sư Mạnh, Nhị Chiểu; các xã An Hưng, An Khánh, An Quang, An Trường, An Lão, Kiến Thuỵ, Kiến Minh, Kiến Hải, Kiến Hưng, Nghi Dương, Quyết Thắng, Tiên Lãng, Tân Minh, Tiên Minh, Chấn Hưng, Hùng Thắng, Vĩnh Bảo, Nguyễn Bỉnh Khiêm, Vĩnh Am, Vĩnh Hải, Vĩnh Hoà, Vĩnh Thuận, Vĩnh Thịnh, Việt Khê, Nam An Phụ, Nam Sách, Thái Tân, Hợp Tiến, Trần Phú, An Phú, Cẩm Giang, Cẩm Giàng, Tuệ Tĩnh, Mao Điền, Kẻ Sặt, Bình Giang, Đường An, Thượng Hồng, Gia Lộc, Yết Kiêu, Gia Phúc, Trường Tân, Tứ Kỳ, Tân Kỳ, Đại Sơn, Chí Minh, Lạc Phượng, Nguyên Giáp, Nguyễn Lương Bằng, Phú Thái, Lai Khê, An Thành, Kim Thành và đặc khu Cát Hải.",
        "Vùng II, gồm các xã Thanh Hà, Hà Tây, Hà Bắc, Hà Nam, Hà Đông, Ninh Giang, Vĩnh Lại, Khúc Thừa Dụ, Tân An, Hồng Châu, Thanh Miện, Bắc Thanh Miện, Nam Thanh Miện, Hải Hưng và đặc khu Bạch Long Vĩ.",
        "Vùng III, gồm các xã, phường còn lại."
    ]},
    { name: "14. Tỉnh Hưng Yên", details: [
        "Vùng II, gồm các phường Phố Hiến, Sơn Nam, Hồng Châu, Mỹ Hào, Đường Hào, Thượng Hồng, Thái Bình, Trần Lãm, Trần Hưng Đạo, Trà Lý, Vũ Phúc và các xã Tân Hưng, Yên Mỹ, Việt Yên, Hoàn Long, Nguyễn Văn Linh, Như Quỳnh, Lạc Đạo, Đại Đồng, Nghĩa Trụ, Phụng Công, Văn Giang, Mễ Sở.",
        "Vùng III, gồm các xã Hoàng Hoa Thám, Tiên Lữ, Tiên Hoa, Quang Hưng, Đoàn Đào, Tiên Tiến, Tống Trân, Lương Bằng, Nghĩa Dân, Hiệp Cường, Đức Hợp, Ân Thi, Xuân Trúc, Phạm Ngũ Lão, Nguyễn Trãi, Hồng Quang, Khoái Châu, Triệu Việt Vương, Việt Tiến, Chí Minh, Châu Ninh, Thái Thụy, Đông Thụy Anh, Bắc Thụy Anh, Thụy Anh, Nam Thụy Anh, Bắc Thái Ninh, Thái Ninh, Đông Thái Ninh, Nam Thái Ninh, Tây Thái Ninh, Tây Thụy Anh, Tiền Hải, Tây Tiền Hải, Ái Quốc, Đồng Châu, Đông Tiền Hải, Nam Cường, Hưng Phú, Nam Tiền Hải.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "15. Tỉnh Ninh Bình", details: [
        "Vùng II, gồm các phường Tây Hoa Lư, Hoa Lư, Nam Hoa Lư, Đông Hoa Lư, Nam Định, Thiên Trường, Đông A, Vị Khê, Thành Nam, Trường Thi, Hồng Quang, Mỹ Lộc.",
        "Vùng III, gồm các phường Tam Điệp, Yên Sơn, Trung Sơn, Yên Thắng, Hà Nam, Phủ Lý, Phù Vân, Châu Sơn, Liêm Tuyền, Duy Tiên, Duy Tân, Đồng Văn, Duy Hà, Tiên Sơn, Lê Hồ, Nguyễn Úy, Lý Thường Kiệt, Kim Thanh, Tam Chúc, Kim Bảng và các xã Gia Viễn, Đại Hoàng, Gia Hưng, Gia Phong, Gia Vân, Gia Trấn, Yên Khánh, Khánh Nhạc, Khánh Thiện, Khánh Hội, Khánh Trung, Nam Trực, Nam Minh, Nam Đồng, Nam Ninh, Nam Hồng, Minh Tân, Hiển Khánh, Vụ Bản, Liên Minh, Ý Yên, Yên Đồng, Yên Cường, Vạn Thắng, Vũ Dương, Tân Minh, Phong Doanh, Cổ Lễ, Ninh Giang, Cát Thành, Trực Ninh, Quang Hưng, Minh Thái, Ninh Cường, Xuân Trường, Xuân Hưng, Xuân Giang, Xuân Hồng, Hải Hậu, Hải Anh, Hải Tiến, Hải Hưng, Hải An, Hải Quang, Hải Xuân, Hải Thịnh, Giao Minh, Giao Hòa, Giao Thủy, Giao Phúc, Giao Hưng, Giao Phúc, Giao Hưng, Giao Bình, Giao Ninh, Đồng Thịnh, Nghĩa Hưng, Nghĩa Sơn, Hồng Phong, Quỹ Nhất, Nghĩa Lâm, Rạng Đông.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "16. Tỉnh Thanh Hóa", details: [
        "Vùng II, gồm các phường Hạc Thành, Quảng Phú, Đông Quang, Đông Sơn, Đông Tiến, Hàm Rồng, Nguyệt Viên, Sầm Sơn, Nam Sầm Sơn, Bỉm Sơn, Quang Trung, Ngọc Sơn, Tân Dân, Hải Lĩnh, Tĩnh Gia, Đào Duy Từ, Hải Bình, Trúc Lâm, Nghi Sơn và các xã Trường Lâm, Các Sơn.",
        "Vùng III, gồm các xã Hà Trung, Tống Sơn, Hà Long, Hoạt Giang, Lĩnh Toại, Triệu Lộc, Đông Thành, Hậu Lộc, Hoa Lộc, Vạn Lộc, Nga Sơn, Nga Thắng, Hồ Vương, Tân Tiến, Nga An, Ba Đình, Hoằng Hóa, Hoằng Tiến, Hoằng Thanh, Hoằng Lộc, Hoằng Châu, Hoằng Sơn, Hoằng Phú, Hoằng Giang, Lưu Vệ, Quảng Yên, Quảng Ngọc, Quảng Ninh, Quảng Bình, Tiên Trang, Quảng Chính, Nông Cống, Thắng Lợi, Trung Chính, Trường Văn, Thăng Bình, Tượng Lĩnh, Công Chính, Thiệu Hóa, Thiệu Quang, Thiệu Tiến, Thiệu Toán, Thiệu Trung, Yên Định, Yên Trường, Yên Phú, Quý Lộc, Yên Ninh, Định Tân, Định Hòa, Thọ Xuân, Thọ Long, Xuân Hòa, Sao Vàng, Lam Sơn, Thọ Lập, Xuân Tín, Xuân Lập, Vĩnh Lộc, Tây Đô, Biện Thượng, Triệu Sơn, Thọ Bình, Thọ Ngọc, Thọ Phú, Hợp Tiến, An Nông, Tân Ninh, Đồng Tiến.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "17. Tỉnh Nghệ An", details: [
        "Vùng II, gồm các phường Hoàng Mai, Tân Mai, Trường Vinh, Thành Vinh, Vinh Hưng, Vinh Phú, Vinh Lộc, Cửa Lò và các xã Hưng Nguyên, Yên Trung, Hưng Nguyên Nam, Lam Thành, Nghi Lộc, Phúc Lộc, Đông Lộc, Trung Lộc, Thần Lĩnh, Hải Lộc, Văn Kiều.",
        "Vùng III, gồm các phường Quỳnh Mai, Thái Hòa, Tây Hiếu và các xã Diễn Châu, Đức Châu, Quảng Châu, Hải Châu, Tân Châu, An Châu, Minh Châu, Hùng Châu, Đô Lương, Bạch Ngọc, Văn Hiến, Bạch Hà, Thuần Trung, Lương Sơn, Vạn An, Nam Đàn, Đại Huệ, Thiên Nhẫn, Kim Liên, Nghĩa Đàn, Nghĩa Thọ, Nghĩa Lâm, Nghĩa Mai, Nghĩa Hưng, Nghĩa Khánh, Nghĩa Lộc, Quỳnh Lưu, Quỳnh Văn, Quỳnh Anh, Quỳnh Tam, Quỳnh Phú, Quỳnh Sơn, Quỳnh Thắng, Đông Hiếu, Yên Thành, Quan Thành, Hợp Minh, Vân Tụ, Vân Du, Quang Đồng, Giai Lạc, Bình Minh, Đông Thành.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "18. Tỉnh Hà Tĩnh", details: [
        "Vùng III, gồm các phường Sông Trí, Hải Ninh, Hoành Sơn, Vũng Áng, Thành Sen, Trần Phú, Hà Huy Tập và các xã Thạch Lạc, Đồng Tiến, Thạch Khê, Cẩm Bình, Kỳ Hoa.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "19. Tỉnh Quảng Trị", details: [
        "Vùng II, gồm các phường Đồng Hới, Đồng Thuận, Đồng Sơn, Đông Hà, Nam Đông Hà.",
        "Vùng III, gồm các phường Quảng Trị, Ba Đồn, Bắc Gianh và các xã Nam Gianh, Nam Ba Đồn, Tân Gianh, Trung Thuần, Quảng Trạch, Hòa Trạch, Phú Trạch, Phong Nha, Bắc Trạch, Đông Trạch, Hoàn Lão, Bố Trạch, Nam Trạch, Quảng Ninh, Ninh Châu, Trường Ninh, Lệ Thủy, Cam Hồng, Sen Ngư, Tân Mỹ, Trường Phú, Lệ Ninh, Đồng Lê, Vĩnh Linh, Cửa Tùng, Bến Quan, Cửa Việt, Gio Linh, Cam Lộ, Khe Sanh, Lao Bảo, Triệu Phong, Hướng Hiệp, Diên Sanh.",
        "Vùng IV, gồm các xã, phường và đặc khu còn lại."
    ]},
    { name: "20. Thành phố Huế", details: [
        "Vùng II, gồm các phường Thuận An, Hóa Châu, Mỹ Thượng, Vỹ Dạ, Thuận Hóa, An Cựu, Thủy Xuân, Kim Long, Hương An, Phú Xuân, Dương Nỗ.",
        "Vùng III, gồm các phường Phong Điền, Phong Thái, Phong Dinh, Phong Phú, Phong Quảng, Hương Trà, Kim Trà, Hương Thuỷ, Phú Bài, Thanh Thủy và các xã Đan Điền, Quảng Điền, Bình Điền, Phú Vinh, Phú Hồ, Phú Vang, Vinh Lộc, Hưng Lộc, Lộc An, Phú Lộc, Chân Mây - Lăng Cô, Long Quảng, Nam Đông, Khe Tre.",
        "Vùng IV, gồm các xã, phường còn lại."
    ]},
    { name: "21. Thành phố Đà Nẵng", details: [
        "Vùng I, gồm các phường Hải Châu, Thanh Khê, Sơn Trà, Ngũ Hành Sơn, Liên Chiểu, Cẩm Lệ, Hòa Vang và huyện đảo Hoàng Sa."
    ]},
    { name: "22. Tỉnh Quảng Nam", details: [
        "Vùng II, gồm các phường Tam Kỳ, An Xuân, Phước Hòa, An Sơn, An Mỹ, Tân Thạnh, Hòa Hương, An Phú, Hội An, Điện Bàn, Điện Ngọc, Điện Nam Bắc, Điện Nam Trung, Hòa Thuận và các xã Tam Thành, Tam Đàn, Tam Thăng, Tam Ngọc, Cẩm Hà, Cẩm Thanh, Điện Thắng Bắc, Điện Thắng Trung, Điện Thắng Nam, Cửa Đại.",
        "Vùng III, gồm các xã Đại Lộc, Ái Nghĩa, Đại Hiệp, Đại Quang, Đại Hòa, Đại An, Duy Xuyên, Duy Phước, Duy Trung, Nam Phước, Duy Vinh, Duy Hải, Duy Nghĩa.",
        "Vùng IV, gồm các xã, phường còn lại và đặc khu Chàm."
    ]},
    { name: "23. Tỉnh Quảng Ngãi", details: [
        "Vùng II, gồm các phường Quảng Phú, Nghĩa Lộ, Chánh Lộ, Nghĩa Chánh, Trần Phú, Trần Hưng Đạo, Nguyễn Nghiêm và các xã Nghĩa Dũng, Nghĩa Hà.",
        "Vùng III, gồm các phường Đức Phổ, Nguyễn Nghiêm, Phổ Ninh, Phổ Hòa, Phổ Vinh, Phổ Quang.",
        "Vùng IV, gồm các xã, phường còn lại và đặc khu Lý Sơn."
    ]},
    { name: "24. Tỉnh Bình Định", details: [
        "Vùng II, g�];
ng Tàu, Tam Thắng, Rạch Dừa, Phước Thắng, Tân Hải, Tân Phước, Phú Mỹ, Tân Thành và các xã Vĩnh Lộc, Tân Vĩnh Lộc, Bình Lợi, Tân Nhựt Bình Chánh, Hưng Long, Bình Hưng, Củ Chi, Tân An Hội, Thái Mỹ, An Nhơn Tây, Nhuận Đức, Phú Hoà Đông, Bình Mỹ, Đông Thạnh, Hóc Môn, Xuân Thới Sơn, Bà Điểm, Nhà Bè, Hiệp Phước, Thường Tân, Bắc Tân Uyên, Phú Giáo, Phước Hoà, Phước Thành, An Long, Trừ Văn Thố, Bàu Bàng, Long Hoà, Thanh An, Dầu Tiếng, Minh Thạnh, Long Sơn, Châu Pha. Vùng II, gồm các phường Bà Rịa, Long Hương, Tam Long và các xã Bình Khánh, An Thới Đông, Cần Giờ, Thạnh An; các xã Kim Long, Châu Đức, Ngãi Giao, Nghĩa Thành, Long Hải, Long Điền và đặc khu Côn Đảo. Vùng III, gồm các xã, phường và đặc khu còn lại." },
    { name: "29. Tỉnh Tây Ninh", details: "Vùng I, gồm các phường Long An, Tân An, Khánh Hậu và các xã An Ninh, Hiệp Hòa, Hậu Nghĩa, Hòa Khánh, Đức Lập, Mỹ Hạnh, Đức Hòa, Thạnh Lợi, Bình Đức, Lương Hòa, Bến Lức, Mỹ Yên, Phước Lý, Mỹ Lộc, Cần Giuộc, Phước Vĩnh Tây, Tân Tập. Vùng II, gồm các phường Kiến Tường, Tân Ninh, Bình Minh, Ninh Thạnh, Long Hoa, Hòa Thành, Thanh Điền, Trảng Bàng, An Tịnh, Gò Dầu, Gia Lộc và các xã Tuyên Thạnh, Bình Hiệp, Thủ Thừa, Mỹ An, Mỹ Thạnh, Tân Long, Long Cang, Rạch Kiến, Mỹ Lệ, Tân Lân, Cần Đước, Long Hựu, Hưng Thuận, Phước Chỉ, Thạnh Đức, Phước Thạnh, Truông Mít, Nhựt Tảo. Vùng III, gồm các xã Bình Thành, Thạnh Phước, Thạnh Hoá, Tân Tây, Mỹ Quý, Đông Thành, Đức Huệ, Vàm Cỏ, Tân Trụ, Thuận Mỹ, An Lục Long, Tầm Vu, Vĩnh Công, Lộc Ninh, Cầu Khởi, Dương Minh Châu, Tân Đông, Tân Châu, Tân Phú, Tân Hội, Tân Thành, Tân Hoà, Tân Lập, Tân Biên, Thạnh Bình, Trà Vong, Phước Vinh, Hoà Hội, Ninh Điền, Châu Thành, Hảo Đước, Long Chữ, Long Thuận, Bến Cầu. Vùng IV, gồm các xã, phường còn lại." },
    { name: "30. Tỉnh Đồng Tháp", details: "Vùng II, gồm các phường Mỹ Tho, Đạo Thạnh, Mỹ Phong, Thới Sơn, Trung An và các xã Tân Hương, Châu Thành, Long Hưng, Long Định, Vĩnh Kim, Kim Sơn, Bình Trưng. Vùng III, gồm các phường Gò Công, Long Thuận, Sơn Qui, Bình Xuân, Mỹ Phước Tây, Thanh Hòa, Cai Lậy, Nhị Quý, An Bình, Hồng Ngự, Thường Lạc, Cao Lãnh, Mỹ Ngãi, Mỹ Trà, Sa Đéc và các xã Tân Phú, Tân Phước 1, Tân Phước 2, Tân Phước 3, Hưng Thạnh, Mỹ Tịnh An, Lương Hòa Lạc, Tân Thuận Bình, Chợ Gạo, An Thạnh Thủy, Bình Ninh, Tân Dương. Vùng IV, gồm các xã, phường còn lại." },
    { name: "31. Tỉnh Vĩnh Long", details: "Vùng II, gồm các phường Thanh Đức, Long Châu, Phước Hậu, Tân Hạnh, Tân Ngãi, Bình Minh, Cái Vồn, Đông Thành, An Hội, Phú Khương, Bến Tre, Sơn Đông, Phú Tân, Long Đức, Trà Vinh, Nguyệt Hóa, Hòa Thuận và các xã Phú Túc, Giao Long, Tiên Thủy, Tân Phú. Vùng III, gồm các phường Duyên Hải, Trường Long Hòa và các xã Cái Nhum, Tân Long Hội, Nhơn Phú, Bình Phước, An Bình, Long Hồ, Phú Quới, Đồng Khởi, Mỏ Cày, Thành Thới, An Định, Hương Mỹ, Tân Thủy, Bảo Thạnh, Ba Tri, Tân Xuân, Mỹ Chánh Hòa, An Ngãi Trung, An Hiệp, Thới Thuận, Thạnh Phước, Bình Đại, Thạnh Trị, Lộc Thuận, Châu Hưng, Phú Thuận, Long Hữu, Hưng Nhượng. Vùng IV, gồm các xã, phường còn lại." },
    { name: "32. Tỉnh An Giang", details: "Vùng II, gồm các phường Long Xuyên, Bình Đức, Mỹ Thới, Châu Đốc, Vĩnh Tế, Vĩnh Thông, Rạch Giá, Hà Tiên, Tô Châu; các xã Mỹ Hòa Hưng, Tiên Hải và các đặc khu Phú Quốc, Thổ Châu. Vùng III, gồm các phường Tân Châu, Long Phú; các xã Tân An, Châu Phong, Vĩnh Xương, Châu Phú, Mỹ Đức, Vĩnh Thạnh Trung, Bình Mỹ, Thạnh Mỹ Tây, An Châu, Bình Hòa, Cần Đăng, Vĩnh Hanh, Vĩnh An, Thoại Sơn, Óc Eo, Định Mỹ, Phú Hòa, Vĩnh Trạch, Tây Phú, Thạnh Lộc, Châu Thành, Bình An, Hòa Điền, Kiên Lương, Sơn Hải, Hòn Nghệ và đặc khu Kiên Hải. Vùng IV, gồm các xã, phường còn lại." },
    { name: "33. Thành phố Cần Thơ", details: "Vùng II, gồm các phường Phú Lợi, Mỹ Xuyên, Ninh Kiều, Cái Khế, Tân An, An Bình, Thới An Đông, Bình Thủy, Long Tuyền, Cái Răng, Hưng Phú, Ô Môn, Thới Long, Phước Thới, Trung Nhứt, Thốt Nốt, Thuận Hưng, Tân Lộc, Sóc Trăng. Vùng III, gồm các phường Vị Thanh, Vị Tân, Đại Thành, Ngã Bảy, Vĩnh Phước, Vĩnh Châu, Khánh Hòa, Ngã Năm, Mỹ Quới và các xã Tân Long, Phong Điền, Nhơn Ái, Trường Long, Thới Lai, Đông Thuận, Trường Xuân, Trường Thành, Cờ Đỏ, Đông Hiệp, Thạnh Phú, Thới Hưng, Trung Hưng, Vĩnh Thạnh, Vĩnh Trinh, Thạnh An, Thạnh Quới, Hỏa Lựu, Thạnh Xuân, Tân Hòa, Trường Long Tây, Châu Thành, Đông Phước, Phú Hữu, Vĩnh Hải, Lai Hòa. Vùng IV, gồm các xã, phường còn lại." },
    { name: "34. Tỉnh Cà Mau", details: "Vùng II, gồm các phường An Xuyên, Lý Văn Lâm, Tân Thành, Hòa Thành, Bạc Liêu, Vĩnh Trạch, Hiệp Thành. Vùng III, gồm các phường Giá Rai, Láng Tròn và các xã U Minh, Nguyễn Phích, Khánh Lâm, Khánh An, Khánh Bình, Đá Bạc, Khánh Hưng, Sông Đốc, Trần Văn Thời, Đất Mới, Năm Căn, Tam Giang, Lương Thế Trân, Hưng Mỹ, Cái Nước, Tân Hưng, Phú Mỹ, Phong Thạnh, Hòa Bình, Vĩnh Mỹ, Vĩnh Hậu. Vùng IV, gồm các xã, phường còn lại." },
];

export default function PITCalculator() {
    const [period, setPeriod] = useState<'2025' | '2026'>('2026');
    const [income, setIncome] = useState<number>(30000000);
    const [insuranceBasisType, setInsuranceBasisType] = useState<'full' | 'other'>('other');
    const [customInsurance, setCustomInsurance] = useState<number>(20000000);
    const [region, setRegion] = useState(REGIONS[0]);
    const [dependents, setDependents] = useState<number>(1);
    const [results, setResults] = useState<any>(null);

    const formatVND = (num: number) => Math.round(num).toLocaleString('en-US') + '₫';
    const formatNumber = (num: number) => num.toLocaleString('en-US');
    const parseNumber = (str: string) => Number(String(str).replace(/,/g, ''));

    const handleIncomeChange = (val: string) => {
        const num = parseNumber(val);
        if (!isNaN(num)) setIncome(num);
    };

    const handleInsuranceChange = (val: string) => {
        const num = parseNumber(val);
        if (!isNaN(num)) setCustomInsurance(num);
    };

    const calculateInsurance = (salary: number, regionMinWage: number, isFull: boolean, customIns: number) => {
        const basis = isFull ? salary : customIns;
        const bhBasis = Math.min(basis, BASE_SALARY * 20);
        const bhxh = bhBasis * 0.08;
        const bhyt = bhBasis * 0.015;
        const bhtnBasis = Math.min(basis, regionMinWage * 20);
        const bhtn = bhtnBasis * 0.01;
        return { bhxh, bhyt, bhtn, total: bhxh + bhyt + bhtn };
    };

    const calculatePIT = (taxableIncome: number, year: '2025' | '2026') => {
        if (taxableIncome <= 0) return { tax: 0, details: [] };
        
        const brackets2025 = [
            { amount: 5000000, rate: 0.05 },
            { amount: 5000000, rate: 0.10 },
            { amount: 8000000, rate: 0.15 },
            { amount: 14000000, rate: 0.20 },
            { amount: 20000000, rate: 0.25 },
            { amount: 28000000, rate: 0.30 },
            { amount: Infinity, rate: 0.35 }
        ];

        const brackets2026 = [
            { amount: 10000000, rate: 0.05 },
            { amount: 20000000, rate: 0.10 },
            { amount: 30000000, rate: 0.20 },
            { amount: 40000000, rate: 0.30 },
            { amount: Infinity, rate: 0.35 }
        ];

        const steps = year === '2025' ? brackets2025 : brackets2026;
        let tax = 0;
        const details = [];
        let remaining = taxableIncome;
        let prevCumulativeLimit = 0;

        for (const step of steps) {
            if (remaining <= 0) break;
            const taxableAtStep = Math.min(remaining, step.amount);
            const taxAtStep = taxableAtStep * step.rate;
            
            tax += taxAtStep;
            
            let label = "";
            if (year === '2026') {
                const limits = [10, 30, 60, 100];
                const limit = limits[steps.indexOf(step)];
                label = limit ? (prevCumulativeLimit === 0 ? `Đến ${limit} triệu VND` : `Trên ${prevCumulativeLimit/1000000} triệu đến ${limit} triệu VND`) : `Trên 100 triệu VND`;
            } else {
                const limits = [5, 10, 18, 32, 52, 80];
                const limit = limits[steps.indexOf(step)];
                label = limit ? (prevCumulativeLimit === 0 ? `Đến ${limit} triệu VND` : `Trên ${prevCumulativeLimit/1000000} triệu đến ${limit} triệu VND`) : `Trên 80 triệu VND`;
            }

            details.push({
                label: label,
                rate: `${step.rate * 100}%`,
                taxable: taxableAtStep,
                tax: taxAtStep
            });
            
            remaining -= taxableAtStep;
            prevCumulativeLimit += step.amount;
        }

        return { tax, details };
    };

    const handleCalculate = () => {
        const ins = calculateInsurance(income, region.minWage, insuranceBasisType === 'full', customInsurance);
        const incomeBeforeTax = income - ins.total;
        const totalDeduction = PERSONAL_DEDUCTION + (dependents * DEPENDENT_DEDUCTION);
        const taxableIncome = Math.max(0, incomeBeforeTax - totalDeduction);
        const pit = calculatePIT(taxableIncome, period);
        
        setResults({
            gross: income,
            insurance: ins,
            incomeBeforeTax,
            personalDeduction: PERSONAL_DEDUCTION,
            dependentDeduction: dependents * DEPENDENT_DEDUCTION,
            taxableIncome,
            pit
        });
    };

    useEffect(() => {
        handleCalculate();
    }, [period, income, insuranceBasisType, customInsurance, region, dependents]);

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

            <main className="pt-24 px-6 max-w-4xl mx-auto space-y-10">
                <header className="space-y-6">
                    <h1 className="text-3xl font-black text-emerald-600">Công cụ tính Thuế thu nhập cá nhân chuẩn 2026</h1>
                    
                    <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                        <span className="text-sm font-bold text-slate-500">Áp dụng quy định:</span>
                        <div className="flex flex-wrap gap-4">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input type="radio" checked={period === '2025'} onChange={() => setPeriod('2025')} className="hidden" />
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${period === '2025' ? 'border-emerald-500' : 'border-slate-300'}`}>
                                    {period === '2025' && <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>}
                                </div>
                                <span className={`text-sm font-bold ${period === '2025' ? 'text-slate-900' : 'text-slate-400'}`}>Từ 01/07/2025 - 31/12/2025</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input type="radio" checked={period === '2026'} onChange={() => setPeriod('2026')} className="hidden" />
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${period === '2026' ? 'border-emerald-500' : 'border-slate-300'}`}>
                                    {period === '2026' && <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>}
                                </div>
                                <span className={`text-sm font-bold ${period === '2026' ? 'text-slate-900' : 'text-slate-400'}`}>Từ 01/01/2026 (Mới nhất)</span>
                            </label>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-100 rounded-3xl p-8 space-y-4 shadow-sm shadow-blue-900/5">
                        <div className="flex items-start gap-4">
                            <Info className="text-emerald-500 mt-1 shrink-0" size={18} />
                            <p className="text-sm text-slate-600 font-bold leading-relaxed">
                                Áp dụng mức lương cơ sở mới nhất có hiệu lực từ ngày 01/07/2024 (Theo Nghị định số 73/2024/NĐ-CP)
                            </p>
                        </div>
                        <div className="flex items-start gap-4">
                            <Info className="text-emerald-500 mt-1 shrink-0" size={18} />
                            <p className="text-sm text-slate-600 font-bold leading-relaxed">
                                Áp dụng <span className="text-emerald-600 underline underline-offset-4 cursor-pointer">mức lương tối thiểu vùng</span> mới nhất có hiệu lực từ ngày 01/01/2026 (Theo Nghị định 293/2025/NĐ-CP)
                            </p>
                        </div>
                        <div className="flex items-start gap-4">
                            <Info className="text-emerald-500 mt-1 shrink-0" size={18} />
                            <p className="text-sm text-slate-600 font-bold leading-relaxed">
                                Áp dụng mức giảm trừ gia cảnh mới nhất 15,5 triệu đồng/tháng (186 triệu đồng/năm) với người nộp thuế và 6,2 triệu đồng/tháng với mỗi người phụ thuộc (Căn cứ Điều 1 Nghị quyết số 110/2025/UBTVQH15)
                            </p>
                        </div>
                        <div className="pt-4 mt-2 border-t border-slate-50">
                            <p className="text-xs text-rose-500 font-black leading-relaxed">
                                Căn cứ Luật Thuế thu nhập cá nhân số 109/2025/QH15, biểu thuế mới giảm từ 7 xuống 5 bậc có hiệu lực thi hành từ ngày 01 tháng 07 năm 2026. Tuy nhiên, luật chỉ rõ "Các quy định liên quan đến thu nhập từ kinh doanh, từ tiền lương, tiền công của cá nhân cư trú áp dụng từ kỳ tính thuế năm 2026.", nghĩa là phương pháp tính 5 bậc thuế sẽ áp dụng với thu nhập từ kinh doanh, từ tiền lương, tiền công của cá nhân cư trú từ 1/1/2026.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-left">
                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">Giảm trừ gia cảnh bản thân</p>
                            <p className="text-3xl font-black text-emerald-600">{formatVND(PERSONAL_DEDUCTION)}</p>
                        </div>
                        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-left">
                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">Người phụ thuộc</p>
                            <p className="text-3xl font-black text-emerald-600">{formatVND(DEPENDENT_DEDUCTION)}</p>
                        </div>
                    </div>
                </header>

                <section className="bg-white rounded-[3rem] p-10 md:p-14 shadow-2xl shadow-blue-900/5 border border-slate-50 space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Thu nhập Gross */}
                        <div className="space-y-4">
                            <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">Thu Nhập (Gross)</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-emerald-500 font-bold">$</div>
                                <input type="text" value={formatNumber(income)} onChange={(e) => handleIncomeChange(e.target.value)} className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-3xl py-6 pl-12 pr-16 text-2xl font-black outline-none transition-all" />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-xs">VND</span>
                            </div>
                        </div>

                        {/* Số người phụ thuộc */}
                        <div className="space-y-4">
                            <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">Số người phụ thuộc</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none"><Users className="text-emerald-500" size={18} /></div>
                                <input type="number" value={dependents} onChange={(e) => setDependents(Number(e.target.value))} className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-3xl py-6 pl-14 pr-16 text-2xl font-black outline-none transition-all" />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-xs uppercase">Người</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Mức đóng bảo hiểm */}
                        <div className="space-y-6 text-left">
                            <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">Mức lương đóng bảo hiểm</label>
                            <div className="space-y-6">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input type="radio" checked={insuranceBasisType === 'full'} onChange={() => setInsuranceBasisType('full')} className="hidden" />
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${insuranceBasisType === 'full' ? 'border-emerald-500 bg-emerald-500 shadow-md shadow-emerald-500/20' : 'border-slate-200 group-hover:border-emerald-300'}`}>
                                        {insuranceBasisType === 'full' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                    </div>
                                    <span className={`font-bold text-sm ${insuranceBasisType === 'full' ? 'text-slate-900' : 'text-slate-400'}`}>Trên lương chính thức</span>
                                </label>
                                <div className="flex items-center gap-4">
                                    <label className="flex items-center gap-3 cursor-pointer group shrink-0">
                                        <input type="radio" checked={insuranceBasisType === 'other'} onChange={() => setInsuranceBasisType('other')} className="hidden" />
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${insuranceBasisType === 'other' ? 'border-emerald-500 bg-emerald-500 shadow-md shadow-emerald-500/20' : 'border-slate-200 group-hover:border-emerald-300'}`}>
                                            {insuranceBasisType === 'other' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                        </div>
                                        <span className={`font-bold text-sm ${insuranceBasisType === 'other' ? 'text-slate-900' : 'text-slate-400'}`}>Khác</span>
                                    </label>
                                    <div className="relative flex-1">
                                        <input 
                                            type="text" 
                                            disabled={insuranceBasisType === 'full'}
                                            value={formatNumber(customInsurance)} 
                                            onChange={(e) => handleInsuranceChange(e.target.value)}
                                            className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-2xl py-3 px-4 font-black outline-none transition-all disabled:opacity-40" 
                                            placeholder="20,000,000"
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-[9px] uppercase">VND</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Vùng */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">
                                Vùng: <span className="text-emerald-500 lowercase font-bold cursor-pointer italic">(Giải thích)</span>
                            </div>
                            <div className="flex gap-6">
                                {REGIONS.map(r => (
                                    <label key={r.id} className="flex items-center gap-3 cursor-pointer group">
                                        <input type="radio" checked={region.id === r.id} onChange={() => setRegion(r)} className="hidden" />
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${region.id === r.id ? 'border-emerald-500 bg-emerald-500 font-black text-white text-[10px]' : 'border-slate-200 group-hover:border-emerald-300 text-slate-400 font-bold text-[10px]'}`}>
                                            {r.id === 'I' ? 'I' : r.id === 'II' ? 'II' : r.id === 'III' ? 'III' : 'IV'}
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    <button 
                        onClick={handleCalculate}
                        className="w-full py-6 bg-emerald-600 text-white rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/40 hover:-translate-y-1 active:translate-y-0 active:scale-[0.98] transition-all flex items-center justify-center gap-4"
                    >
                        Tính thuế TNCN <ArrowRight size={24} />
                    </button>
                </section>

                {results && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
                        {/* Summary Result Table */}
                        <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-2xl shadow-blue-900/10">
                            <table className="w-full text-left font-sans">
                                <tbody className="text-sm font-bold text-slate-600">
                                    <tr className="bg-slate-50/50"><td className="px-10 py-6 font-black text-slate-900 uppercase tracking-widest text-[10px]">Lương GROSS</td><td className="px-10 py-6 text-right font-black text-xl text-slate-900">{formatNumber(results.gross)}</td></tr>
                                    <tr className="border-t border-slate-50"><td className="px-10 py-4 font-semibold text-slate-400">Bảo hiểm xã hội (8%)</td><td className="px-10 py-4 text-right">{formatNumber(results.insurance.bhxh)}</td></tr>
                                    <tr className="border-t border-slate-50"><td className="px-10 py-4 font-semibold text-slate-400">Bảo hiểm y tế (1.5%)</td><td className="px-10 py-4 text-right">{formatNumber(results.insurance.bhyt)}</td></tr>
                                    <tr className="border-t border-slate-50"><td className="px-10 py-4 font-semibold text-slate-400">Bảo hiểm thất nghiệp (1%)</td><td className="px-10 py-4 text-right">{formatNumber(results.insurance.bhtn)}</td></tr>
                                    
                                    <tr className="bg-slate-50 border-y border-slate-100"><td className="px-10 py-5 font-black text-slate-900 uppercase tracking-widest text-[10px]">Thu nhập trước thuế</td><td className="px-10 py-5 text-right font-black text-xl text-slate-900">{formatNumber(results.incomeBeforeTax)}</td></tr>
                                    
                                    <tr className="border-t border-slate-50 italic text-slate-400"><td className="px-12 py-3">Giảm trừ gia cảnh bản thân</td><td className="px-12 py-3 text-right">{formatNumber(results.personalDeduction)}</td></tr>
                                    <tr className="border-t border-slate-50 italic text-slate-400"><td className="px-12 py-3">Giảm trừ gia cảnh người phụ thuộc</td><td className="px-12 py-3 text-right">{formatNumber(results.dependentDeduction)}</td></tr>
                                    
                                    <tr className="bg-slate-50/50 border-y border-slate-100 font-black"><td className="px-10 py-5 uppercase tracking-widest text-[10px]">Thu nhập chịu thuế</td><td className="px-10 py-5 text-right font-black text-xl">{formatNumber(results.taxableIncome)}</td></tr>
                                    
                                    <tr className="bg-emerald-600 text-white"><td className="px-10 py-8 font-black uppercase tracking-[0.4em] text-[12px]">Thuế thu nhập cá nhân(*)</td><td className="px-10 py-8 text-right font-black text-3xl">{formatNumber(results.pit.tax)}</td></tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Detailed Table */}
                        <div className="space-y-6">
                            <h3 className="flex items-center gap-3 text-emerald-600 font-black text-sm uppercase tracking-widest"><TrendingUp size={20}/> (*) Chi tiết thuế thu nhập cá nhân (VNĐ)</h3>
                            <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-2xl shadow-blue-900/5">
                                <table className="w-full text-left mb-0">
                                    <thead className="bg-[#f2f3ff] text-[#0058be] text-[9px] font-black uppercase tracking-[0.2em]">
                                        <tr>
                                            <th className="px-10 py-6">Mức chịu thuế</th>
                                            <th className="px-10 py-6 text-center">Thuế suất</th>
                                            <th className="px-10 py-6 text-right">Lương chịu thuế</th>
                                            <th className="px-10 py-6 text-right">Tiền nộp</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-sm font-bold text-slate-600">
                                        {results.pit.details.map((item: any, idx: number) => (
                                            <tr key={idx} className={`border-t border-slate-50 transition-colors ${item.tax > 0 ? 'bg-emerald-50/20' : ''}`}>
                                                <td className="px-10 py-4">{item.label}</td>
                                                <td className="px-10 py-4 text-center text-emerald-600">{item.rate}</td>
                                                <td className="px-10 py-4 text-right font-medium">{formatNumber(item.taxable)}</td>
                                                <td className="px-10 py-4 text-right font-black text-slate-900">{formatNumber(item.tax)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Regions List - Requested at the bottom */}
                        <div className="space-y-8 pt-10 border-t border-slate-100">
                            <h3 className="flex items-center gap-3 text-slate-900 font-black text-sm uppercase tracking-widest"><MapPin size={22} className="text-emerald-500" /> Danh sách địa bàn phân loại vùng lương</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {PROVINCES_DATA.map((prov, i) => (
                                    <div key={i} className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-lg transition-all text-left">
                                        <h4 className="font-black text-emerald-600 text-xs uppercase tracking-widest mb-2 underline decoration-emerald-200 decoration-4 underline-offset-4">{prov.name}</h4>
                                        <p className="text-[10px] text-slate-400 font-bold leading-relaxed">{prov.details}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-slate-50 p-6 rounded-2xl text-[10px] text-slate-400 font-bold italic text-center uppercase tracking-widest">
                                (*) Lưu ý: Danh mục trên chỉ mang tính chất tra cứu nhanh các địa bàn trọng yếu.
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <footer className="mt-24 py-12 text-center border-t border-slate-50 font-black text-[10px] text-slate-300 uppercase tracking-[0.5em]">
                TalentOS Finance AI Engine • Secure & Compliant
            </footer>
        </div>
    );
}
