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
    { id: 'I', name: 'VÃ¹ng I', minWage: 5310000 },
    { id: 'II', name: 'VÃ¹ng II', minWage: 4730000 },
    { id: 'III', name: 'VÃ¹ng III', minWage: 4140000 },
    { id: 'IV', name: 'VÃ¹ng IV', minWage: 3700000 },
];

const PROVINCES_DATA = [
    { name: "1. ThÃ nh phá»‘ HÃ  Ná»™i", details: [
        "VÃ¹ng I, gá»“m cÃ¡c phÆ°á»ng HoÃ n Kiáº¿m, Cá»­a Nam, Ba ÄÃ¬nh, Ngá»c HÃ , Giáº£ng VÃµ, Hai BÃ  TrÆ°ng, VÄ©nh Tuy, Báº¡ch Mai, Äá»‘ng Äa, Kim LiÃªn, VÄƒn Miáº¿u - Quá»‘c Tá»­ GiÃ¡m, LÃ¡ng, Ã” Chá»£ Dá»«a, Há»“ng HÃ , LÄ©nh Nam, HoÃ ng Mai, VÄ©nh HÆ°ng, TÆ°Æ¡ng Mai, Äá»‹nh CÃ´ng, HoÃ ng Liá»‡t, YÃªn Sá»Ÿ, Thanh XuÃ¢n, KhÆ°Æ¡ng ÄÃ¬nh, PhÆ°Æ¡ng Liá»‡t, Cáº§u Giáº¥y, NghÄ©a ÄÃ´, YÃªn HoÃ , TÃ¢y Há»“, PhÃº ThÆ°á»£ng, TÃ¢y Tá»±u, PhÃº Diá»…n, XuÃ¢n Äá»‰nh, ÄÃ´ng Ngáº¡c, ThÆ°á»£ng CÃ¡t, Tá»« LiÃªm, XuÃ¢n PhÆ°Æ¡ng, TÃ¢y Má»—, Äáº¡i Má»—, Long BiÃªn, Bá»“ Äá», Viá»‡t HÆ°ng, PhÃºc Lá»£i, HÃ  ÄÃ´ng, DÆ°Æ¡ng Ná»™i, YÃªn NghÄ©a, PhÃº LÆ°Æ¡ng, Kiáº¿n HÆ°ng, Thanh Liá»‡t, ChÆ°Æ¡ng Má»¹, SÆ¡n TÃ¢y, TÃ¹ng Thiá»‡n vÃ  cÃ¡c xÃ£ Thanh TrÃ¬, Äáº¡i Thanh, Nam PhÃ¹, Ngá»c Há»“i, ThÆ°á»£ng PhÃºc, ThÆ°á»ng TÃ­n, ChÆ°Æ¡ng DÆ°Æ¡ng, Há»“ng VÃ¢n, PhÃº XuyÃªn, Thanh Oai, BÃ¬nh Minh, Tam HÆ°ng, DÃ¢n HÃ²a, PhÃº NghÄ©a, XuÃ¢n Mai, Tráº§n PhÃº, HoÃ  PhÃº, Quáº£ng Bá»‹, YÃªn BÃ i, ÄoÃ i PhÆ°Æ¡ng, Tháº¡ch Tháº¥t, Háº¡ Báº±ng, TÃ¢y PhÆ°Æ¡ng, HoÃ  Láº¡c, YÃªn XuÃ¢n, Quá»‘c Oai, HÆ°ng Äáº¡o, Kiá»u PhÃº, PhÃº CÃ¡t, HoÃ i Äá»©c, DÆ°Æ¡ng HoÃ , SÆ¡n Äá»“ng, An KhÃ¡nh, Gia LÃ¢m, Thuáº­n An, BÃ¡t TrÃ ng, PhÃ¹ Äá»•ng, ThÆ° LÃ¢m, ÄÃ´ng Anh, PhÃºc Thá»‹nh, ThiÃªn Lá»™c, VÄ©nh Thanh, MÃª Linh, YÃªn LÃ£ng, Tiáº¿n Tháº¯ng, Quang Minh, SÃ³c SÆ¡n, Äa PhÃºc, Ná»™i BÃ i, Trung GiÃ£, Kim Anh, Ã” DiÃªn, LiÃªn Minh.",
        "VÃ¹ng II, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "2. Tá»‰nh Cao Báº±ng", details: [
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Thá»¥c PhÃ¡n, NÃ¹ng TrÃ­ Cao, TÃ¢n Giang.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "3. Tá»‰nh TuyÃªn Quang", details: [
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Má»¹ LÃ¢m, Minh XuÃ¢n, NÃ´ng Tiáº¿n, An TÆ°á»ng, BÃ¬nh Thuáº­n, HÃ  Giang 1, HÃ  Giang 2 vÃ  xÃ£ Ngá»c ÄÆ°á»ng.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "4. Tá»‰nh Äiá»‡n BiÃªn", details: [
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Äiá»‡n BiÃªn Phá»§, MÆ°á»ng Thanh vÃ  xÃ£ MÆ°á»ng PhÄƒng, NÃ  Táº¥u.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "5. Tá»‰nh Lai ChÃ¢u", details: [
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng TÃ¢n Phong, ÄoÃ n Káº¿t.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "6. Tá»‰nh SÆ¡n La", details: [
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng TÃ´ Hiá»‡u, Chiá»ng An, Chiá»ng CÆ¡i, Chiá»ng Sinh.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "7. Tá»‰nh LÃ o Cai", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Cam ÄÆ°á»ng, LÃ o Cai vÃ  cÃ¡c xÃ£ Cá»‘c San, Há»£p ThÃ nh, Gia PhÃº.",
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng VÄƒn PhÃº, YÃªn BÃ¡i, Nam CÆ°á»ng, Ã‚u LÃ¢u, Sa Pa vÃ  cÃ¡c xÃ£ Phong Háº£i, XuÃ¢n Quang, Báº£o Tháº¯ng, Táº±ng Loá»ng, MÆ°á»ng Bo, Báº£n Há»“, Táº£ PhÃ¬n, Táº£ Van, NgÅ© Chá»‰ SÆ¡n.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "8. Tá»‰nh ThÃ¡i NguyÃªn", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Phan ÄÃ¬nh PhÃ¹ng, Linh SÆ¡n, TÃ­ch LÆ°Æ¡ng, Gia SÃ ng, Quyáº¿t Tháº¯ng, Quan Triá»u, Phá»• YÃªn, Váº¡n XuÃ¢n, Trung ThÃ nh, PhÃºc Thuáº­n, SÃ´ng CÃ´ng, BÃ¡ XuyÃªn, BÃ¡ch Quang vÃ  cÃ¡c xÃ£ TÃ¢n CÆ°Æ¡ng, Äáº¡i PhÃºc, ThÃ nh CÃ´ng.",
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Äá»©c XuÃ¢n, Báº¯c Káº¡n vÃ  cÃ¡c xÃ£ Äáº¡i Tá»«, Äá»©c LÆ°Æ¡ng, PhÃº Thá»‹nh, La Báº±ng, PhÃº Láº¡c, An KhÃ¡nh, QuÃ¢n Chu, Váº¡n PhÃº, PhÃº XuyÃªn, PhÃº BÃ¬nh, TÃ¢n ThÃ nh, Äiá»m Thá»¥y, Kha SÆ¡n, TÃ¢n KhÃ¡nh, Äá»“ng Há»·, Quang SÆ¡n, Tráº¡i Cau, Nam HÃ²a, VÄƒn HÃ¡n, VÄƒn LÄƒng, PhÃº LÆ°Æ¡ng, VÃ´ Tranh, YÃªn Tráº¡ch, Há»£p ThÃ nh, Phong Quang.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "9. Tá»‰nh Láº¡ng SÆ¡n", details: [
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Tam Thanh, LÆ°Æ¡ng VÄƒn Tri, Ká»³ Lá»«a, ÄÃ´ng Kinh.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "10. Tá»‰nh Quáº£ng Ninh", details: [
        "VÃ¹ng I, gá»“m cÃ¡c phÆ°á»ng An Sinh, ÄÃ´ng Triá»u, BÃ¬nh KhÃª, Máº¡o KhÃª, HoÃ ng Quáº¿, YÃªn Tá»­, VÃ ng Danh, UÃ´ng BÃ­, ÄÃ´ng Mai, Hiá»‡p HoÃ , Quáº£ng YÃªn, HÃ  An, Phong Cá»‘c, LiÃªn HoÃ , Tuáº§n ChÃ¢u, Viá»‡t HÆ°ng, BÃ£i ChÃ¡y, HÃ  Tu, HÃ  Láº§m, Cao Xanh, Há»“ng Gai, Háº¡ Long, HoÃ nh Bá»“, MÃ³ng CÃ¡i 1, MÃ³ng CÃ¡i 2, MÃ³ng CÃ¡i 3 vÃ  cÃ¡c xÃ£ Quáº£ng La, Thá»‘ng Nháº¥t, Háº£i SÆ¡n, Háº£i Ninh, VÄ©nh Thá»±c.",
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng MÃ´ng DÆ°Æ¡ng, Quang Hanh, Cáº©m Pháº£, Cá»­a Ã”ng vÃ  xÃ£ Háº£i HÃ²a.",
        "VÃ¹ng III, gá»“m cÃ¡c xÃ£ TiÃªn YÃªn, Äiá»n XÃ¡, ÄÃ´ng NgÅ©, Háº£i Láº¡ng, Quáº£ng TÃ¢n, Äáº§m HÃ , Quáº£ng HÃ , ÄÆ°á»ng Hoa, Quáº£ng Äá»©c, CÃ¡i ChiÃªn vÃ  Ä‘áº·c khu VÃ¢n Äá»“n.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng vÃ  Ä‘áº·c khu cÃ²n láº¡i."
    ]},
    { name: "11. Tá»‰nh Báº¯c Ninh", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Kinh Báº¯c, VÃµ CÆ°á»ng, VÅ© Ninh, Háº¡p LÄ©nh, Nam SÆ¡n, Tá»« SÆ¡n, Tam SÆ¡n, Äá»“ng NguyÃªn, PhÃ¹ KhÃª, Thuáº­n ThÃ nh, MÃ£o Äiá»n, Tráº¡m Lá»™, TrÃ­ Quáº£, Song Liá»…u, Ninh XÃ¡, Quáº¿ VÃµ, PhÆ°Æ¡ng Liá»…u, NhÃ¢n HoÃ , ÄÃ o ViÃªn, Bá»“ng Lai, Tá»± Lan, Viá»‡t YÃªn, Náº¿nh, VÃ¢n HÃ , Báº¯c Giang, Äa Mai, Tiá»n Phong, TÃ¢n An, YÃªn DÅ©ng, TÃ¢n Tiáº¿n, Cáº£nh Thuá»µ vÃ  cÃ¡c xÃ£ Chi LÄƒng, PhÃ¹ LÃ£ng, YÃªn Phong, VÄƒn MÃ´n, Tam Giang, YÃªn Trung, Tam Äa, TiÃªn Du, LiÃªn BÃ£o, TÃ¢n Chi, Äáº¡i Äá»“ng, Pháº­t TÃ­ch, Gia BÃ¬nh, NhÃ¢n Tháº¯ng, Äáº¡i Lai, Cao Äá»©c, ÄÃ´ng Cá»©u, LÆ°Æ¡ng TÃ i, LÃ¢m Thao, Trung ChÃ­nh, Trung KÃªnh, Äá»“ng Viá»‡t.",
        "VÃ¹ng III, gá»“m cÃ¡c xÃ£ Láº¡ng Giang, Má»¹ ThÃ¡i, KÃ©p, TÃ¢n DÄ©nh, TiÃªn Lá»¥c, TÃ¢n YÃªn, Ngá»c Thiá»‡n, NhÃ£ Nam, PhÃºc HÃ²a, Quang Trung, Há»£p Thá»‹nh, Hiá»‡p HÃ²a, HoÃ ng VÃ¢n, XuÃ¢n Cáº©m.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "12. Tá»‰nh PhÃº Thá»", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Viá»‡t TrÃ¬, NÃ´ng Trang, Thanh Miáº¿u, VÃ¢n PhÃº, VÄ©nh PhÃºc, VÄ©nh YÃªn, PhÃºc YÃªn, XuÃ¢n HÃ²a, HÃ²a BÃ¬nh, Ká»³ SÆ¡n, TÃ¢n HÃ²a, Thá»‘ng Nháº¥t vÃ  cÃ¡c xÃ£ Hy CÆ°Æ¡ng, YÃªn Láº¡c, Tá» Lá»—, LiÃªn ChÃ¢u, Tam Há»“ng, Nguyá»‡t Äá»©c, BÃ¬nh NguyÃªn, XuÃ¢n LÃ£ng, BÃ¬nh XuyÃªn, BÃ¬nh Tuyá»n, LÆ°Æ¡ng SÆ¡n, Cao DÆ°Æ¡ng, LiÃªn SÆ¡n, Thá»‹nh Minh.",
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Phong ChÃ¢u, PhÃº Thá», Ã‚u CÆ¡ vÃ  cÃ¡c xÃ£ LÃ¢m Thao, XuÃ¢n LÅ©ng, PhÃ¹ng NguyÃªn, Báº£n NguyÃªn, PhÃ¹ Ninh, DÃ¢n Chá»§, PhÃº Má»¹, Tráº¡m Tháº£n, BÃ¬nh PhÃº, Thanh Ba, Quáº£ng YÃªn, HoÃ ng CÆ°Æ¡ng, ÄÃ´ng ThÃ nh, ChÃ­ TiÃªn, LiÃªn Minh, Tam NÃ´ng, Thá» VÄƒn, Váº¡n XuÃ¢n, Hiá»n Quan, Tam SÆ¡n, SÃ´ng LÃ´, Háº£i Lá»±u, YÃªn LÃ£ng, Láº­p Tháº¡ch, TiÃªn Lá»¯, ThÃ¡i HÃ²a, LiÃªn HÃ²a, Há»£p LÃ½, SÆ¡n ÄÃ´ng, Tam Äáº£o, Äáº¡i ÄÃ¬nh, Äáº¡o TrÃ¹, Tam DÆ°Æ¡ng, Há»™i Thá»‹nh, HoÃ ng An, Tam DÆ°Æ¡ng Báº¯c, VÄ©nh TÆ°á»ng, Thá»• Tang, VÄ©nh HÆ°ng, VÄ©nh An, VÄ©nh PhÃº, VÄ©nh ThÃ nh.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "13. ThÃ nh phá»‘ Háº£i PhÃ²ng", details: [
        "VÃ¹ng I, gá»“m cÃ¡c phÆ°á»ng Thuá»· NguyÃªn, ThiÃªn HÆ°Æ¡ng, HoÃ  BÃ¬nh, Nam Triá»‡u, Báº¡ch Äáº±ng, LÆ°u Kiáº¿m, LÃª Ãch Má»™c, Há»“ng BÃ ng, Há»“ng An, NgÃ´ Quyá»n, Gia ViÃªn, LÃª ChÃ¢n, An BiÃªn, Háº£i An, ÄÃ´ng Háº£i, Kiáº¿n An, PhÃ¹ Liá»…n, Nam Äá»“ SÆ¡n, Äá»“ SÆ¡n, HÆ°ng Äáº¡o, DÆ°Æ¡ng Kinh, An DÆ°Æ¡ng, An Háº£i, An Phong, Háº£i DÆ°Æ¡ng, LÃª Thanh Nghá»‹, Viá»‡t HoÃ , ThÃ nh ÄÃ´ng, Nam Äá»“ng, TÃ¢n HÆ°ng, Tháº¡ch KhÃ´i, Tá»© Minh, Ãi Quá»‘c, Chu VÄƒn An, ChÃ­ Linh, Tráº§n HÆ°ng Äáº¡o, Nguyá»…n TrÃ£i, Tráº§n NhÃ¢n TÃ´ng, LÃª Äáº¡i HÃ nh, Kinh MÃ´n, Nguyá»…n Äáº¡i NÄƒng, Tráº§n Liá»…u, Báº¯c An Phá»¥, Pháº¡m SÆ° Máº¡nh, Nhá»‹ Chiá»ƒu; cÃ¡c xÃ£ An HÆ°ng, An KhÃ¡nh, An Quang, An TrÆ°á»ng, An LÃ£o, Kiáº¿n Thuá»µ, Kiáº¿n Minh, Kiáº¿n Háº£i, Kiáº¿n HÆ°ng, Nghi DÆ°Æ¡ng, Quyáº¿t Tháº¯ng, TiÃªn LÃ£ng, TÃ¢n Minh, TiÃªn Minh, Cháº¥n HÆ°ng, HÃ¹ng Tháº¯ng, VÄ©nh Báº£o, Nguyá»…n Bá»‰nh KhiÃªm, VÄ©nh Am, VÄ©nh Háº£i, VÄ©nh HoÃ , VÄ©nh Thuáº­n, VÄ©nh Thá»‹nh, Viá»‡t KhÃª, Nam An Phá»¥, Nam SÃ¡ch, ThÃ¡i TÃ¢n, Há»£p Tiáº¿n, Tráº§n PhÃº, An PhÃº, Cáº©m Giang, Cáº©m GiÃ ng, Tuá»‡ TÄ©nh, Mao Äiá»n, Káº» Sáº·t, BÃ¬nh Giang, ÄÆ°á»ng An, ThÆ°á»£ng Há»“ng, Gia Lá»™c, Yáº¿t KiÃªu, Gia PhÃºc, TrÆ°á»ng TÃ¢n, Tá»© Ká»³, TÃ¢n Ká»³, Äáº¡i SÆ¡n, ChÃ­ Minh, Láº¡c PhÆ°á»£ng, NguyÃªn GiÃ¡p, Nguyá»…n LÆ°Æ¡ng Báº±ng, PhÃº ThÃ¡i, Lai KhÃª, An ThÃ nh, Kim ThÃ nh vÃ  Ä‘áº·c khu CÃ¡t Háº£i.",
        "VÃ¹ng II, gá»“m cÃ¡c xÃ£ Thanh HÃ , HÃ  TÃ¢y, HÃ  Báº¯c, HÃ  Nam, HÃ  ÄÃ´ng, Ninh Giang, VÄ©nh Láº¡i, KhÃºc Thá»«a Dá»¥, TÃ¢n An, Há»“ng ChÃ¢u, Thanh Miá»‡n, Báº¯c Thanh Miá»‡n, Nam Thanh Miá»‡n, Háº£i HÆ°ng vÃ  Ä‘áº·c khu Báº¡ch Long VÄ©.",
        "VÃ¹ng III, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "14. Tá»‰nh HÆ°ng YÃªn", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Phá»‘ Hiáº¿n, SÆ¡n Nam, Há»“ng ChÃ¢u, Má»¹ HÃ o, ÄÆ°á»ng HÃ o, ThÆ°á»£ng Há»“ng, ThÃ¡i BÃ¬nh, Tráº§n LÃ£m, Tráº§n HÆ°ng Äáº¡o, TrÃ  LÃ½, VÅ© PhÃºc vÃ  cÃ¡c xÃ£ TÃ¢n HÆ°ng, YÃªn Má»¹, Viá»‡t YÃªn, HoÃ n Long, Nguyá»…n VÄƒn Linh, NhÆ° Quá»³nh, Láº¡c Äáº¡o, Äáº¡i Äá»“ng, NghÄ©a Trá»¥, Phá»¥ng CÃ´ng, VÄƒn Giang, Má»… Sá»Ÿ.",
        "VÃ¹ng III, gá»“m cÃ¡c xÃ£ HoÃ ng Hoa ThÃ¡m, TiÃªn Lá»¯, TiÃªn Hoa, Quang HÆ°ng, ÄoÃ n ÄÃ o, TiÃªn Tiáº¿n, Tá»‘ng TrÃ¢n, LÆ°Æ¡ng Báº±ng, NghÄ©a DÃ¢n, Hiá»‡p CÆ°á»ng, Äá»©c Há»£p, Ã‚n Thi, XuÃ¢n TrÃºc, Pháº¡m NgÅ© LÃ£o, Nguyá»…n TrÃ£i, Há»“ng Quang, KhoÃ¡i ChÃ¢u, Triá»‡u Viá»‡t VÆ°Æ¡ng, Viá»‡t Tiáº¿n, ChÃ­ Minh, ChÃ¢u Ninh, ThÃ¡i Thá»¥y, ÄÃ´ng Thá»¥y Anh, Báº¯c Thá»¥y Anh, Thá»¥y Anh, Nam Thá»¥y Anh, Báº¯c ThÃ¡i Ninh, ThÃ¡i Ninh, ÄÃ´ng ThÃ¡i Ninh, Nam ThÃ¡i Ninh, TÃ¢y ThÃ¡i Ninh, TÃ¢y Thá»¥y Anh, Tiá»n Háº£i, TÃ¢y Tiá»n Háº£i, Ãi Quá»‘c, Äá»“ng ChÃ¢u, ÄÃ´ng Tiá»n Háº£i, Nam CÆ°á»ng, HÆ°ng PhÃº, Nam Tiá»n Háº£i.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "15. Tá»‰nh Ninh BÃ¬nh", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng TÃ¢y Hoa LÆ°, Hoa LÆ°, Nam Hoa LÆ°, ÄÃ´ng Hoa LÆ°, Nam Äá»‹nh, ThiÃªn TrÆ°á»ng, ÄÃ´ng A, Vá»‹ KhÃª, ThÃ nh Nam, TrÆ°á»ng Thi, Há»“ng Quang, Má»¹ Lá»™c.",
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Tam Äiá»‡p, YÃªn SÆ¡n, Trung SÆ¡n, YÃªn Tháº¯ng, HÃ  Nam, Phá»§ LÃ½, PhÃ¹ VÃ¢n, ChÃ¢u SÆ¡n, LiÃªm Tuyá»n, Duy TiÃªn, Duy TÃ¢n, Äá»“ng VÄƒn, Duy HÃ , TiÃªn SÆ¡n, LÃª Há»“, Nguyá»…n Ãšy, LÃ½ ThÆ°á»ng Kiá»‡t, Kim Thanh, Tam ChÃºc, Kim Báº£ng vÃ  cÃ¡c xÃ£ Gia Viá»…n, Äáº¡i HoÃ ng, Gia HÆ°ng, Gia Phong, Gia VÃ¢n, Gia Tráº¥n, YÃªn KhÃ¡nh, KhÃ¡nh Nháº¡c, KhÃ¡nh Thiá»‡n, KhÃ¡nh Há»™i, KhÃ¡nh Trung, Nam Trá»±c, Nam Minh, Nam Äá»“ng, Nam Ninh, Nam Há»“ng, Minh TÃ¢n, Hiá»ƒn KhÃ¡nh, Vá»¥ Báº£n, LiÃªn Minh, Ã YÃªn, YÃªn Äá»“ng, YÃªn CÆ°á»ng, Váº¡n Tháº¯ng, VÅ© DÆ°Æ¡ng, TÃ¢n Minh, Phong Doanh, Cá»• Lá»…, Ninh Giang, CÃ¡t ThÃ nh, Trá»±c Ninh, Quang HÆ°ng, Minh ThÃ¡i, Ninh CÆ°á»ng, XuÃ¢n TrÆ°á»ng, XuÃ¢n HÆ°ng, XuÃ¢n Giang, XuÃ¢n Há»“ng, Háº£i Háº­u, Háº£i Anh, Háº£i Tiáº¿n, Háº£i HÆ°ng, Háº£i An, Háº£i Quang, Háº£i XuÃ¢n, Háº£i Thá»‹nh, Giao Minh, Giao HÃ²a, Giao Thá»§y, Giao PhÃºc, Giao HÆ°ng, Giao PhÃºc, Giao HÆ°ng, Giao BÃ¬nh, Giao Ninh, Äá»“ng Thá»‹nh, NghÄ©a HÆ°ng, NghÄ©a SÆ¡n, Há»“ng Phong, Quá»¹ Nháº¥t, NghÄ©a LÃ¢m, Ráº¡ng ÄÃ´ng.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "16. Tá»‰nh Thanh HÃ³a", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Háº¡c ThÃ nh, Quáº£ng PhÃº, ÄÃ´ng Quang, ÄÃ´ng SÆ¡n, ÄÃ´ng Tiáº¿n, HÃ m Rá»“ng, Nguyá»‡t ViÃªn, Sáº§m SÆ¡n, Nam Sáº§m SÆ¡n, Bá»‰m SÆ¡n, Quang Trung, Ngá»c SÆ¡n, TÃ¢n DÃ¢n, Háº£i LÄ©nh, TÄ©nh Gia, ÄÃ o Duy Tá»«, Háº£i BÃ¬nh, TrÃºc LÃ¢m, Nghi SÆ¡n vÃ  cÃ¡c xÃ£ TrÆ°á»ng LÃ¢m, CÃ¡c SÆ¡n.",
        "VÃ¹ng III, gá»“m cÃ¡c xÃ£ HÃ  Trung, Tá»‘ng SÆ¡n, HÃ  Long, Hoáº¡t Giang, LÄ©nh Toáº¡i, Triá»‡u Lá»™c, ÄÃ´ng ThÃ nh, Háº­u Lá»™c, Hoa Lá»™c, Váº¡n Lá»™c, Nga SÆ¡n, Nga Tháº¯ng, Há»“ VÆ°Æ¡ng, TÃ¢n Tiáº¿n, Nga An, Ba ÄÃ¬nh, Hoáº±ng HÃ³a, Hoáº±ng Tiáº¿n, Hoáº±ng Thanh, Hoáº±ng Lá»™c, Hoáº±ng ChÃ¢u, Hoáº±ng SÆ¡n, Hoáº±ng PhÃº, Hoáº±ng Giang, LÆ°u Vá»‡, Quáº£ng YÃªn, Quáº£ng Ngá»c, Quáº£ng Ninh, Quáº£ng BÃ¬nh, TiÃªn Trang, Quáº£ng ChÃ­nh, NÃ´ng Cá»‘ng, Tháº¯ng Lá»£i, Trung ChÃ­nh, TrÆ°á»ng VÄƒn, ThÄƒng BÃ¬nh, TÆ°á»£ng LÄ©nh, CÃ´ng ChÃ­nh, Thiá»‡u HÃ³a, Thiá»‡u Quang, Thiá»‡u Tiáº¿n, Thiá»‡u ToÃ¡n, Thiá»‡u Trung, YÃªn Äá»‹nh, YÃªn TrÆ°á»ng, YÃªn PhÃº, QuÃ½ Lá»™c, YÃªn Ninh, Äá»‹nh TÃ¢n, Äá»‹nh HÃ²a, Thá» XuÃ¢n, Thá» Long, XuÃ¢n HÃ²a, Sao VÃ ng, Lam SÆ¡n, Thá» Láº­p, XuÃ¢n TÃ­n, XuÃ¢n Láº­p, VÄ©nh Lá»™c, TÃ¢y ÄÃ´, Biá»‡n ThÆ°á»£ng, Triá»‡u SÆ¡n, Thá» BÃ¬nh, Thá» Ngá»c, Thá» PhÃº, Há»£p Tiáº¿n, An NÃ´ng, TÃ¢n Ninh, Äá»“ng Tiáº¿n.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "17. Tá»‰nh Nghá»‡ An", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng HoÃ ng Mai, TÃ¢n Mai, TrÆ°á»ng Vinh, ThÃ nh Vinh, Vinh HÆ°ng, Vinh PhÃº, Vinh Lá»™c, Cá»­a LÃ² vÃ  cÃ¡c xÃ£ HÆ°ng NguyÃªn, YÃªn Trung, HÆ°ng NguyÃªn Nam, Lam ThÃ nh, Nghi Lá»™c, PhÃºc Lá»™c, ÄÃ´ng Lá»™c, Trung Lá»™c, Tháº§n LÄ©nh, Háº£i Lá»™c, VÄƒn Kiá»u.",
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Quá»³nh Mai, ThÃ¡i HÃ²a, TÃ¢y Hiáº¿u vÃ  cÃ¡c xÃ£ Diá»…n ChÃ¢u, Äá»©c ChÃ¢u, Quáº£ng ChÃ¢u, Háº£i ChÃ¢u, TÃ¢n ChÃ¢u, An ChÃ¢u, Minh ChÃ¢u, HÃ¹ng ChÃ¢u, ÄÃ´ LÆ°Æ¡ng, Báº¡ch Ngá»c, VÄƒn Hiáº¿n, Báº¡ch HÃ , Thuáº§n Trung, LÆ°Æ¡ng SÆ¡n, Váº¡n An, Nam ÄÃ n, Äáº¡i Huá»‡, ThiÃªn Nháº«n, Kim LiÃªn, NghÄ©a ÄÃ n, NghÄ©a Thá», NghÄ©a LÃ¢m, NghÄ©a Mai, NghÄ©a HÆ°ng, NghÄ©a KhÃ¡nh, NghÄ©a Lá»™c, Quá»³nh LÆ°u, Quá»³nh VÄƒn, Quá»³nh Anh, Quá»³nh Tam, Quá»³nh PhÃº, Quá»³nh SÆ¡n, Quá»³nh Tháº¯ng, ÄÃ´ng Hiáº¿u, YÃªn ThÃ nh, Quan ThÃ nh, Há»£p Minh, VÃ¢n Tá»¥, VÃ¢n Du, Quang Äá»“ng, Giai Láº¡c, BÃ¬nh Minh, ÄÃ´ng ThÃ nh.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "18. Tá»‰nh HÃ  TÄ©nh", details: [
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng SÃ´ng TrÃ­, Háº£i Ninh, HoÃ nh SÆ¡n, VÅ©ng Ãng, ThÃ nh Sen, Tráº§n PhÃº, HÃ  Huy Táº­p vÃ  cÃ¡c xÃ£ Tháº¡ch Láº¡c, Äá»“ng Tiáº¿n, Tháº¡ch KhÃª, Cáº©m BÃ¬nh, Ká»³ Hoa.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "19. Tá»‰nh Quáº£ng Trá»‹", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Äá»“ng Há»›i, Äá»“ng Thuáº­n, Äá»“ng SÆ¡n, ÄÃ´ng HÃ , Nam ÄÃ´ng HÃ .",
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Quáº£ng Trá»‹, Ba Äá»“n, Báº¯c Gianh vÃ  cÃ¡c xÃ£ Nam Gianh, Nam Ba Äá»“n, TÃ¢n Gianh, Trung Thuáº§n, Quáº£ng Tráº¡ch, HÃ²a Tráº¡ch, PhÃº Tráº¡ch, Phong Nha, Báº¯c Tráº¡ch, ÄÃ´ng Tráº¡ch, HoÃ n LÃ£o, Bá»‘ Tráº¡ch, Nam Tráº¡ch, Quáº£ng Ninh, Ninh ChÃ¢u, TrÆ°á»ng Ninh, Lá»‡ Thá»§y, Cam Há»“ng, Sen NgÆ°, TÃ¢n Má»¹, TrÆ°á»ng PhÃº, Lá»‡ Ninh, Äá»“ng LÃª, VÄ©nh Linh, Cá»­a TÃ¹ng, Báº¿n Quan, Cá»­a Viá»‡t, Gio Linh, Cam Lá»™, Khe Sanh, Lao Báº£o, Triá»‡u Phong, HÆ°á»›ng Hiá»‡p, DiÃªn Sanh.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng vÃ  Ä‘áº·c khu cÃ²n láº¡i."
    ]},
    { name: "20. ThÃ nh phá»‘ Huáº¿", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Thuáº­n An, HÃ³a ChÃ¢u, Má»¹ ThÆ°á»£ng, Vá»¹ Dáº¡, Thuáº­n HÃ³a, An Cá»±u, Thá»§y XuÃ¢n, Kim Long, HÆ°Æ¡ng An, PhÃº XuÃ¢n, DÆ°Æ¡ng Ná»—.",
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Phong Äiá»n, Phong ThÃ¡i, Phong Dinh, Phong PhÃº, Phong Quáº£ng, HÆ°Æ¡ng TrÃ , Kim TrÃ , HÆ°Æ¡ng Thuá»·, PhÃº BÃ i, Thanh Thá»§y vÃ  cÃ¡c xÃ£ Äan Äiá»n, Quáº£ng Äiá»n, BÃ¬nh Äiá»n, PhÃº Vinh, PhÃº Há»“, PhÃº Vang, Vinh Lá»™c, HÆ°ng Lá»™c, Lá»™c An, PhÃº Lá»™c, ChÃ¢n MÃ¢y - LÄƒng CÃ´, Long Quáº£ng, Nam ÄÃ´ng, Khe Tre.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i."
    ]},
    { name: "21. ThÃ nh phá»‘ ÄÃ  Náºµng", details: [
        "VÃ¹ng I, gá»“m cÃ¡c phÆ°á»ng Háº£i ChÃ¢u, Thanh KhÃª, SÆ¡n TrÃ , NgÅ© HÃ nh SÆ¡n, LiÃªn Chiá»ƒu, Cáº©m Lá»‡, HÃ²a Vang vÃ  huyá»‡n Ä‘áº£o HoÃ ng Sa."
    ]},
    { name: "22. Tá»‰nh Quáº£ng Nam", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Tam Ká»³, An XuÃ¢n, PhÆ°á»›c HÃ²a, An SÆ¡n, An Má»¹, TÃ¢n Tháº¡nh, HÃ²a HÆ°Æ¡ng, An PhÃº, Há»™i An, Äiá»‡n BÃ n, Äiá»‡n Ngá»c, Äiá»‡n Nam Báº¯c, Äiá»‡n Nam Trung, HÃ²a Thuáº­n vÃ  cÃ¡c xÃ£ Tam ThÃ nh, Tam ÄÃ n, Tam ThÄƒng, Tam Ngá»c, Cáº©m HÃ , Cáº©m Thanh, Äiá»‡n Tháº¯ng Báº¯c, Äiá»‡n Tháº¯ng Trung, Äiá»‡n Tháº¯ng Nam, Cá»­a Äáº¡i.",
        "VÃ¹ng III, gá»“m cÃ¡c xÃ£ Äáº¡i Lá»™c, Ãi NghÄ©a, Äáº¡i Hiá»‡p, Äáº¡i Quang, Äáº¡i HÃ²a, Äáº¡i An, Duy XuyÃªn, Duy PhÆ°á»›c, Duy Trung, Nam PhÆ°á»›c, Duy Vinh, Duy Háº£i, Duy NghÄ©a.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i vÃ  Ä‘áº·c khu ChÃ m."
    ]},
    { name: "23. Tá»‰nh Quáº£ng NgÃ£i", details: [
        "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Quáº£ng PhÃº, NghÄ©a Lá»™, ChÃ¡nh Lá»™, NghÄ©a ChÃ¡nh, Tráº§n PhÃº, Tráº§n HÆ°ng Äáº¡o, Nguyá»…n NghiÃªm vÃ  cÃ¡c xÃ£ NghÄ©a DÅ©ng, NghÄ©a HÃ .",
        "VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Äá»©c Phá»•, Nguyá»…n NghiÃªm, Phá»• Ninh, Phá»• HÃ²a, Phá»• Vinh, Phá»• Quang.",
        "VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i vÃ  Ä‘áº·c khu LÃ½ SÆ¡n."
    ]},
    { name: "24. Tá»‰nh BÃ¬nh Äá»‹nh", details: "VÃ¹ng II, gá»“m cÃ¡c phÆ°á» ng..." },
    { name: "29. Tá»‰nh TÃ¢y Ninh", details: "VÃ¹ng I, gá»“m cÃ¡c phÆ°á»ng Long An, TÃ¢n An, KhÃ¡nh Háº­u vÃ  cÃ¡c xÃ£ An Ninh, Hiá»‡p HÃ²a, Háº­u NghÄ©a, HÃ²a KhÃ¡nh, Äá»©c Láº­p, Má»¹ Háº¡nh, Äá»©c HÃ²a, Tháº¡nh Lá»£i, BÃ¬nh Äá»©c, LÆ°Æ¡ng HÃ²a, Báº¿n Lá»©c, Má»¹ YÃªn, PhÆ°á»›c LÃ½, Má»¹ Lá»™c, Cáº§n Giuá»™c, PhÆ°á»›c VÄ©nh TÃ¢y, TÃ¢n Táº­p. VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Kiáº¿n TÆ°á»ng, TÃ¢n Ninh, BÃ¬nh Minh, Ninh Tháº¡nh, Long Hoa, HÃ²a ThÃ nh, Thanh Äiá»n, Tráº£ng BÃ ng, An Tá»‹nh, GÃ² Dáº§u, Gia Lá»™c vÃ  cÃ¡c xÃ£ TuyÃªn Tháº¡nh, BÃ¬nh Hiá»‡p, Thá»§ Thá»«a, Má»¹ An, Má»¹ Tháº¡nh, TÃ¢n Long, Long Cang, Ráº¡ch Kiáº¿n, Má»¹ Lá»‡, TÃ¢n LÃ¢n, Cáº§n ÄÆ°á»›c, Long Há»±u, HÆ°ng Thuáº­n, PhÆ°á»›c Chá»‰, Tháº¡nh Äá»©c, PhÆ°á»›c Tháº¡nh, TruÃ´ng MÃ­t, Nhá»±t Táº£o. VÃ¹ng III, gá»“m cÃ¡c xÃ£ BÃ¬nh ThÃ nh, Tháº¡nh PhÆ°á»›c, Tháº¡nh HoÃ¡, TÃ¢n TÃ¢y, Má»¹ QuÃ½, ÄÃ´ng ThÃ nh, Äá»©c Huá»‡, VÃ m Cá», TÃ¢n Trá»¥, Thuáº­n Má»¹, An Lá»¥c Long, Táº§m Vu, VÄ©nh CÃ´ng, Lá»™c Ninh, Cáº§u Khá»Ÿi, DÆ°Æ¡ng Minh ChÃ¢u, TÃ¢n ÄÃ´ng, TÃ¢n ChÃ¢u, TÃ¢n PhÃº, TÃ¢n Há»™i, TÃ¢n ThÃ nh, TÃ¢n HoÃ , TÃ¢n Láº­p, TÃ¢n BiÃªn, Tháº¡nh BÃ¬nh, TrÃ  Vong, PhÆ°á»›c Vinh, HoÃ  Há»™i, Ninh Äiá»n, ChÃ¢u ThÃ nh, Háº£o ÄÆ°á»›c, Long Chá»¯, Long Thuáº­n, Báº¿n Cáº§u. VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i." },
    { name: "30. Tá»‰nh Äá»“ng ThÃ¡p", details: "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Má»¹ Tho, Äáº¡o Tháº¡nh, Má»¹ Phong, Thá»›i SÆ¡n, Trung An vÃ  cÃ¡c xÃ£ TÃ¢n HÆ°Æ¡ng, ChÃ¢u ThÃ nh, Long HÆ°ng, Long Äá»‹nh, VÄ©nh Kim, Kim SÆ¡n, BÃ¬nh TrÆ°ng. VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng GÃ² CÃ´ng, Long Thuáº­n, SÆ¡n Qui, BÃ¬nh XuÃ¢n, Má»¹ PhÆ°á»›c TÃ¢y, Thanh HÃ²a, Cai Láº­y, Nhá»‹ QuÃ½, An BÃ¬nh, Há»“ng Ngá»±, ThÆ°á»ng Láº¡c, Cao LÃ£nh, Má»¹ NgÃ£i, Má»¹ TrÃ , Sa ÄÃ©c vÃ  cÃ¡c xÃ£ TÃ¢n PhÃº, TÃ¢n PhÆ°á»›c 1, TÃ¢n PhÆ°á»›c 2, TÃ¢n PhÆ°á»›c 3, HÆ°ng Tháº¡nh, Má»¹ Tá»‹nh An, LÆ°Æ¡ng HÃ²a Láº¡c, TÃ¢n Thuáº­n BÃ¬nh, Chá»£ Gáº¡o, An Tháº¡nh Thá»§y, BÃ¬nh Ninh, TÃ¢n DÆ°Æ¡ng. VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i." },
    { name: "31. Tá»‰nh VÄ©nh Long", details: "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Thanh Äá»©c, Long ChÃ¢u, PhÆ°á»›c Háº­u, TÃ¢n Háº¡nh, TÃ¢n NgÃ£i, BÃ¬nh Minh, CÃ¡i Vá»“n, ÄÃ´ng ThÃ nh, An Há»™i, PhÃº KhÆ°Æ¡ng, Báº¿n Tre, SÆ¡n ÄÃ´ng, PhÃº TÃ¢n, Long Äá»©c, TrÃ  Vinh, Nguyá»‡t HÃ³a, HÃ²a Thuáº­n vÃ  cÃ¡c xÃ£ PhÃº TÃºc, Giao Long, TiÃªn Thá»§y, TÃ¢n PhÃº. VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng DuyÃªn Háº£i, TrÆ°á»ng Long HÃ²a vÃ  cÃ¡c xÃ£ CÃ¡i Nhum, TÃ¢n Long Há»™i, NhÆ¡n PhÃº, BÃ¬nh PhÆ°á»›c, An BÃ¬nh, Long Há»“, PhÃº Quá»›i, Äá»“ng Khá»Ÿi, Má» CÃ y, ThÃ nh Thá»›i, An Äá»‹nh, HÆ°Æ¡ng Má»¹, TÃ¢n Thá»§y, Báº£o Tháº¡nh, Ba Tri, TÃ¢n XuÃ¢n, Má»¹ ChÃ¡nh HÃ²a, An NgÃ£i Trung, An Hiá»‡p, Thá»›i Thuáº­n, Tháº¡nh PhÆ°á»›c, BÃ¬nh Äáº¡i, Tháº¡nh Trá»‹, Lá»™c Thuáº­n, ChÃ¢u HÆ°ng, PhÃº Thuáº­n, Long Há»¯u, HÆ°ng NhÆ°á»£ng. VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i." },
    { name: "32. Tá»‰nh An Giang", details: "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng Long XuyÃªn, BÃ¬nh Äá»©c, Má»¹ Thá»›i, ChÃ¢u Äá»‘c, VÄ©nh Táº¿, VÄ©nh ThÃ´ng, Ráº¡ch GiÃ¡, HÃ  TiÃªn, TÃ´ ChÃ¢u; cÃ¡c xÃ£ Má»¹ HÃ²a HÆ°ng, TiÃªn Háº£i vÃ  cÃ¡c Ä‘áº·c khu PhÃº Quá»‘c, Thá»• ChÃ¢u. VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng TÃ¢n ChÃ¢u, Long PhÃº; cÃ¡c xÃ£ TÃ¢n An, ChÃ¢u Phong, VÄ©nh XÆ°Æ¡ng, ChÃ¢u PhÃº, Má»¹ Äá»©c, VÄ©nh Tháº¡nh Trung, BÃ¬nh Má»¹, Tháº¡nh Má»¹ TÃ¢y, An ChÃ¢u, BÃ¬nh HÃ²a, Cáº§n ÄÄƒng, VÄ©nh Hanh, VÄ©nh An, Thoáº¡i SÆ¡n, Ã“c Eo, Äá»‹nh Má»¹, PhÃº HÃ²a, VÄ©nh Tráº¡ch, TÃ¢y PhÃº, Tháº¡nh Lá»™c, ChÃ¢u ThÃ nh, BÃ¬nh An, HÃ²a Äiá»n, KiÃªn LÆ°Æ¡ng, SÆ¡n Háº£i, HÃ²n Nghá»‡ vÃ  Ä‘áº·c khu KiÃªn Háº£i. VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i." },
    { name: "33. ThÃ nh phá»‘ Cáº§n ThÆ¡", details: "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng PhÃº Lá»£i, Má»¹ XuyÃªn, Ninh Kiá»u, CÃ¡i Kháº¿, TÃ¢n An, An BÃ¬nh, Thá»›i An ÄÃ´ng, BÃ¬nh Thá»§y, Long Tuyá»n, CÃ¡i RÄƒng, HÆ°ng PhÃº, Ã” MÃ´n, Thá»›i Long, PhÆ°á»›c Thá»›i, Trung Nhá»©t, Thá»‘t Ná»‘t, Thuáº­n HÆ°ng, TÃ¢n Lá»™c, SÃ³c TrÄƒng. VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng Vá»‹ Thanh, Vá»‹ TÃ¢n, Äáº¡i ThÃ nh, NgÃ£ Báº£y, VÄ©nh PhÆ°á»›c, VÄ©nh ChÃ¢u, KhÃ¡nh HÃ²a, NgÃ£ NÄƒm, Má»¹ Quá»›i vÃ  cÃ¡c xÃ£ TÃ¢n Long, Phong Äiá»n, NhÆ¡n Ãi, TrÆ°á»ng Long, Thá»›i Lai, ÄÃ´ng Thuáº­n, TrÆ°á»ng XuÃ¢n, TrÆ°á»ng ThÃ nh, Cá» Äá», ÄÃ´ng Hiá»‡p, Tháº¡nh PhÃº, Thá»›i HÆ°ng, Trung HÆ°ng, VÄ©nh Tháº¡nh, VÄ©nh Trinh, Tháº¡nh An, Tháº¡nh Quá»›i, Há»a Lá»±u, Tháº¡nh XuÃ¢n, TÃ¢n HÃ²a, TrÆ°á»ng Long TÃ¢y, ChÃ¢u ThÃ nh, ÄÃ´ng PhÆ°á»›c, PhÃº Há»¯u, VÄ©nh Háº£i, Lai HÃ²a. VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i." },
    { name: "34. Tá»‰nh CÃ  Mau", details: "VÃ¹ng II, gá»“m cÃ¡c phÆ°á»ng An XuyÃªn, LÃ½ VÄƒn LÃ¢m, TÃ¢n ThÃ nh, HÃ²a ThÃ nh, Báº¡c LiÃªu, VÄ©nh Tráº¡ch, Hiá»‡p ThÃ nh. VÃ¹ng III, gá»“m cÃ¡c phÆ°á»ng GiÃ¡ Rai, LÃ¡ng TrÃ²n vÃ  cÃ¡c xÃ£ U Minh, Nguyá»…n PhÃ­ch, KhÃ¡nh LÃ¢m, KhÃ¡nh An, KhÃ¡nh BÃ¬nh, ÄÃ¡ Báº¡c, KhÃ¡nh HÆ°ng, SÃ´ng Äá»‘c, Tráº§n VÄƒn Thá»i, Äáº¥t Má»›i, NÄƒm CÄƒn, Tam Giang, LÆ°Æ¡ng Tháº¿ TrÃ¢n, HÆ°ng Má»¹, CÃ¡i NÆ°á»›c, TÃ¢n HÆ°ng, PhÃº Má»¹, Phong Tháº¡nh, HÃ²a BÃ¬nh, VÄ©nh Má»¹, VÄ©nh Háº­u. VÃ¹ng IV, gá»“m cÃ¡c xÃ£, phÆ°á»ng cÃ²n láº¡i." },
];

export default function PITCalculator() {
    const [period, setPeriod] = useState<'2025' | '2026'>('2026');
    const [income, setIncome] = useState<number>(30000000);
    const [insuranceBasisType, setInsuranceBasisType] = useState<'full' | 'other'>('other');
    const [customInsurance, setCustomInsurance] = useState<number>(20000000);
    const [region, setRegion] = useState(REGIONS[0]);
    const [dependents, setDependents] = useState<number>(1);
    const [results, setResults] = useState<any>(null);

    const formatVND = (num: number) => Math.round(num).toLocaleString('en-US') + 'â‚«';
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
                label = limit ? (prevCumulativeLimit === 0 ? `Äáº¿n ${limit} triá»‡u VND` : `TrÃªn ${prevCumulativeLimit/1000000} triá»‡u Ä‘áº¿n ${limit} triá»‡u VND`) : `TrÃªn 100 triá»‡u VND`;
            } else {
                const limits = [5, 10, 18, 32, 52, 80];
                const limit = limits[steps.indexOf(step)];
                label = limit ? (prevCumulativeLimit === 0 ? `Äáº¿n ${limit} triá»‡u VND` : `TrÃªn ${prevCumulativeLimit/1000000} triá»‡u Ä‘áº¿n ${limit} triá»‡u VND`) : `TrÃªn 80 triá»‡u VND`;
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
                    <h1 className="text-3xl font-black text-emerald-600">CÃ´ng cá»¥ tÃ­nh Thuáº¿ thu nháº­p cÃ¡ nhÃ¢n chuáº©n 2026</h1>
                    
                    <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                        <span className="text-sm font-bold text-slate-500">Ãp dá»¥ng quy Ä‘á»‹nh:</span>
                        <div className="flex flex-wrap gap-4">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input type="radio" checked={period === '2025'} onChange={() => setPeriod('2025')} className="hidden" />
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${period === '2025' ? 'border-emerald-500' : 'border-slate-300'}`}>
                                    {period === '2025' && <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>}
                                </div>
                                <span className={`text-sm font-bold ${period === '2025' ? 'text-slate-900' : 'text-slate-400'}`}>Tá»« 01/07/2025 - 31/12/2025</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <input type="radio" checked={period === '2026'} onChange={() => setPeriod('2026')} className="hidden" />
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${period === '2026' ? 'border-emerald-500' : 'border-slate-300'}`}>
                                    {period === '2026' && <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>}
                                </div>
                                <span className={`text-sm font-bold ${period === '2026' ? 'text-slate-900' : 'text-slate-400'}`}>Tá»« 01/01/2026 (Má»›i nháº¥t)</span>
                            </label>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-100 rounded-3xl p-8 space-y-4 shadow-sm shadow-blue-900/5">
                        <div className="flex items-start gap-4">
                            <Info className="text-emerald-500 mt-1 shrink-0" size={18} />
                            <p className="text-sm text-slate-600 font-bold leading-relaxed">
                                Ãp dá»¥ng má»©c lÆ°Æ¡ng cÆ¡ sá»Ÿ má»›i nháº¥t cÃ³ hiá»‡u lá»±c tá»« ngÃ y 01/07/2024 (Theo Nghá»‹ Ä‘á»‹nh sá»‘ 73/2024/NÄ-CP)
                            </p>
                        </div>
                        <div className="flex items-start gap-4">
                            <Info className="text-emerald-500 mt-1 shrink-0" size={18} />
                            <p className="text-sm text-slate-600 font-bold leading-relaxed">
                                Ãp dá»¥ng <span className="text-emerald-600 underline underline-offset-4 cursor-pointer">má»©c lÆ°Æ¡ng tá»‘i thiá»ƒu vÃ¹ng</span> má»›i nháº¥t cÃ³ hiá»‡u lá»±c tá»« ngÃ y 01/01/2026 (Theo Nghá»‹ Ä‘á»‹nh 293/2025/NÄ-CP)
                            </p>
                        </div>
                        <div className="flex items-start gap-4">
                            <Info className="text-emerald-500 mt-1 shrink-0" size={18} />
                            <p className="text-sm text-slate-600 font-bold leading-relaxed">
                                Ãp dá»¥ng má»©c giáº£m trá»« gia cáº£nh má»›i nháº¥t 15,5 triá»‡u Ä‘á»“ng/thÃ¡ng (186 triá»‡u Ä‘á»“ng/nÄƒm) vá»›i ngÆ°á»i ná»™p thuáº¿ vÃ  6,2 triá»‡u Ä‘á»“ng/thÃ¡ng vá»›i má»—i ngÆ°á»i phá»¥ thuá»™c (CÄƒn cá»© Äiá»u 1 Nghá»‹ quyáº¿t sá»‘ 110/2025/UBTVQH15)
                            </p>
                        </div>
                        <div className="pt-4 mt-2 border-t border-slate-50">
                            <p className="text-xs text-rose-500 font-black leading-relaxed">
                                CÄƒn cá»© Luáº­t Thuáº¿ thu nháº­p cÃ¡ nhÃ¢n sá»‘ 109/2025/QH15, biá»ƒu thuáº¿ má»›i giáº£m tá»« 7 xuá»‘ng 5 báº­c cÃ³ hiá»‡u lá»±c thi hÃ nh tá»« ngÃ y 01 thÃ¡ng 07 nÄƒm 2026. Tuy nhiÃªn, luáº­t chá»‰ rÃµ "CÃ¡c quy Ä‘á»‹nh liÃªn quan Ä‘áº¿n thu nháº­p tá»« kinh doanh, tá»« tiá»n lÆ°Æ¡ng, tiá»n cÃ´ng cá»§a cÃ¡ nhÃ¢n cÆ° trÃº Ã¡p dá»¥ng tá»« ká»³ tÃ­nh thuáº¿ nÄƒm 2026.", nghÄ©a lÃ  phÆ°Æ¡ng phÃ¡p tÃ­nh 5 báº­c thuáº¿ sáº½ Ã¡p dá»¥ng vá»›i thu nháº­p tá»« kinh doanh, tá»« tiá»n lÆ°Æ¡ng, tiá»n cÃ´ng cá»§a cÃ¡ nhÃ¢n cÆ° trÃº tá»« 1/1/2026.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-left">
                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">Giáº£m trá»« gia cáº£nh báº£n thÃ¢n</p>
                            <p className="text-3xl font-black text-emerald-600">{formatVND(PERSONAL_DEDUCTION)}</p>
                        </div>
                        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-left">
                            <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">NgÆ°á»i phá»¥ thuá»™c</p>
                            <p className="text-3xl font-black text-emerald-600">{formatVND(DEPENDENT_DEDUCTION)}</p>
                        </div>
                    </div>
                </header>

                <section className="bg-white rounded-[3rem] p-10 md:p-14 shadow-2xl shadow-blue-900/5 border border-slate-50 space-y-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Thu nháº­p Gross */}
                        <div className="space-y-4">
                            <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">Thu Nháº­p (Gross)</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-emerald-500 font-bold">$</div>
                                <input type="text" value={formatNumber(income)} onChange={(e) => handleIncomeChange(e.target.value)} className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-3xl py-6 pl-12 pr-16 text-2xl font-black outline-none transition-all" />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-xs">VND</span>
                            </div>
                        </div>

                        {/* Sá»‘ ngÆ°á»i phá»¥ thuá»™c */}
                        <div className="space-y-4">
                            <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">Sá»‘ ngÆ°á»i phá»¥ thuá»™c</label>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none"><Users className="text-emerald-500" size={18} /></div>
                                <input type="number" value={dependents} onChange={(e) => setDependents(Number(e.target.value))} className="w-full bg-slate-50 border-2 border-transparent focus:border-emerald-500 rounded-3xl py-6 pl-14 pr-16 text-2xl font-black outline-none transition-all" />
                                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-xs uppercase">NgÆ°á»i</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {/* Má»©c Ä‘Ã³ng báº£o hiá»ƒm */}
                        <div className="space-y-6 text-left">
                            <label className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">Má»©c lÆ°Æ¡ng Ä‘Ã³ng báº£o hiá»ƒm</label>
                            <div className="space-y-6">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input type="radio" checked={insuranceBasisType === 'full'} onChange={() => setInsuranceBasisType('full')} className="hidden" />
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${insuranceBasisType === 'full' ? 'border-emerald-500 bg-emerald-500 shadow-md shadow-emerald-500/20' : 'border-slate-200 group-hover:border-emerald-300'}`}>
                                        {insuranceBasisType === 'full' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                    </div>
                                    <span className={`font-bold text-sm ${insuranceBasisType === 'full' ? 'text-slate-900' : 'text-slate-400'}`}>TrÃªn lÆ°Æ¡ng chÃ­nh thá»©c</span>
                                </label>
                                <div className="flex items-center gap-4">
                                    <label className="flex items-center gap-3 cursor-pointer group shrink-0">
                                        <input type="radio" checked={insuranceBasisType === 'other'} onChange={() => setInsuranceBasisType('other')} className="hidden" />
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${insuranceBasisType === 'other' ? 'border-emerald-500 bg-emerald-500 shadow-md shadow-emerald-500/20' : 'border-slate-200 group-hover:border-emerald-300'}`}>
                                            {insuranceBasisType === 'other' && <div className="w-2 h-2 bg-white rounded-full"></div>}
                                        </div>
                                        <span className={`font-bold text-sm ${insuranceBasisType === 'other' ? 'text-slate-900' : 'text-slate-400'}`}>KhÃ¡c</span>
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

                        {/* VÃ¹ng */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400">
                                VÃ¹ng: <span className="text-emerald-500 lowercase font-bold cursor-pointer italic">(Giáº£i thÃ­ch)</span>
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
                        TÃ­nh thuáº¿ TNCN <ArrowRight size={24} />
                    </button>
                </section>

                {results && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
                        {/* Summary Result Table */}
                        <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-2xl shadow-blue-900/10">
                            <table className="w-full text-left font-sans">
                                <tbody className="text-sm font-bold text-slate-600">
                                    <tr className="bg-slate-50/50"><td className="px-10 py-6 font-black text-slate-900 uppercase tracking-widest text-[10px]">LÆ°Æ¡ng GROSS</td><td className="px-10 py-6 text-right font-black text-xl text-slate-900">{formatNumber(results.gross)}</td></tr>
                                    <tr className="border-t border-slate-50"><td className="px-10 py-4 font-semibold text-slate-400">Báº£o hiá»ƒm xÃ£ há»™i (8%)</td><td className="px-10 py-4 text-right">{formatNumber(results.insurance.bhxh)}</td></tr>
                                    <tr className="border-t border-slate-50"><td className="px-10 py-4 font-semibold text-slate-400">Báº£o hiá»ƒm y táº¿ (1.5%)</td><td className="px-10 py-4 text-right">{formatNumber(results.insurance.bhyt)}</td></tr>
                                    <tr className="border-t border-slate-50"><td className="px-10 py-4 font-semibold text-slate-400">Báº£o hiá»ƒm tháº¥t nghiá»‡p (1%)</td><td className="px-10 py-4 text-right">{formatNumber(results.insurance.bhtn)}</td></tr>
                                    
                                    <tr className="bg-slate-50 border-y border-slate-100"><td className="px-10 py-5 font-black text-slate-900 uppercase tracking-widest text-[10px]">Thu nháº­p trÆ°á»›c thuáº¿</td><td className="px-10 py-5 text-right font-black text-xl text-slate-900">{formatNumber(results.incomeBeforeTax)}</td></tr>
                                    
                                    <tr className="border-t border-slate-50 italic text-slate-400"><td className="px-12 py-3">Giáº£m trá»« gia cáº£nh báº£n thÃ¢n</td><td className="px-12 py-3 text-right">{formatNumber(results.personalDeduction)}</td></tr>
                                    <tr className="border-t border-slate-50 italic text-slate-400"><td className="px-12 py-3">Giáº£m trá»« gia cáº£nh ngÆ°á»i phá»¥ thuá»™c</td><td className="px-12 py-3 text-right">{formatNumber(results.dependentDeduction)}</td></tr>
                                    
                                    <tr className="bg-slate-50/50 border-y border-slate-100 font-black"><td className="px-10 py-5 uppercase tracking-widest text-[10px]">Thu nháº­p chá»‹u thuáº¿</td><td className="px-10 py-5 text-right font-black text-xl">{formatNumber(results.taxableIncome)}</td></tr>
                                    
                                    <tr className="bg-emerald-600 text-white"><td className="px-10 py-8 font-black uppercase tracking-[0.4em] text-[12px]">Thuáº¿ thu nháº­p cÃ¡ nhÃ¢n(*)</td><td className="px-10 py-8 text-right font-black text-3xl">{formatNumber(results.pit.tax)}</td></tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Detailed Table */}
                        <div className="space-y-6">
                            <h3 className="flex items-center gap-3 text-emerald-600 font-black text-sm uppercase tracking-widest"><TrendingUp size={20}/> (*) Chi tiáº¿t thuáº¿ thu nháº­p cÃ¡ nhÃ¢n (VNÄ)</h3>
                            <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-2xl shadow-blue-900/5">
                                <table className="w-full text-left mb-0">
                                    <thead className="bg-[#f2f3ff] text-[#0058be] text-[9px] font-black uppercase tracking-[0.2em]">
                                        <tr>
                                            <th className="px-10 py-6">Má»©c chá»‹u thuáº¿</th>
                                            <th className="px-10 py-6 text-center">Thuáº¿ suáº¥t</th>
                                            <th className="px-10 py-6 text-right">LÆ°Æ¡ng chá»‹u thuáº¿</th>
                                            <th className="px-10 py-6 text-right">Tiá»n ná»™p</th>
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
                            <h3 className="flex items-center gap-3 text-slate-900 font-black text-sm uppercase tracking-widest"><MapPin size={22} className="text-emerald-500" /> Danh sÃ¡ch Ä‘á»‹a bÃ n phÃ¢n loáº¡i vÃ¹ng lÆ°Æ¡ng</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {PROVINCES_DATA.map((prov, i) => (
                                    <div key={i} className="p-6 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-lg transition-all text-left">
                                        <h4 className="font-black text-emerald-600 text-xs uppercase tracking-widest mb-2 underline decoration-emerald-200 decoration-4 underline-offset-4">{prov.name}</h4>
                                        <p className="text-[10px] text-slate-400 font-bold leading-relaxed">{prov.details}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-slate-50 p-6 rounded-2xl text-[10px] text-slate-400 font-bold italic text-center uppercase tracking-widest">
                                (*) LÆ°u Ã½: Danh má»¥c trÃªn chá»‰ mang tÃ­nh cháº¥t tra cá»©u nhanh cÃ¡c Ä‘á»‹a bÃ n trá»ng yáº¿u.
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <footer className="mt-24 py-12 text-center border-t border-slate-50 font-black text-[10px] text-slate-300 uppercase tracking-[0.5em]">
                TalentOS Finance AI Engine â€¢ Secure & Compliant
            </footer>
        </div>
    );
}

