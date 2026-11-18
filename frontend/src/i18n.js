// Song ngữ Việt / Anh cho toàn bộ ứng dụng (Trang khách hàng phong cách Haidilao + Cổng nhân viên + Security Dashboard).

export const TEXT = {
  vi: {
    // --- Header & Navigation (Tối giản: Bỏ Chi nhánh, Khuyến mãi, Tuyển dụng) ---
    navHome: 'Trang chủ',
    navMenu: 'Thực đơn',
    navStory: 'Về chúng tôi',
    navVisit: 'Liên hệ',
    navStaff: 'Nhân viên (POS)',
    btnBookTable: 'Đặt bàn',

    // --- Hero Section ---
    heroBrand: 'Nhà hàng Bếp Việt Chú Ba',
    heroQuote: '"Không có phiền não nào,\nmà một bữa ăn ngon không thể giải quyết được"',
    heroSub: 'Tinh hoa phở hầm xương 12 tiếng, món Việt truyền thống & hệ thống quản lý bảo mật đám mây AWS.',
    ctaExploreMenu: 'Khám phá thực đơn',
    ctaBookNow: 'Đặt bàn ngay',

    // --- Brand Story Section ---
    brandStoryTag: 'BRAND STORY',
    storyTitle: 'Không chỉ là\nmột bữa ăn',
    storyText:
      'Tại Bếp Việt Chú Ba, chúng tôi không chỉ phục vụ món ăn truyền thống mà còn tạo ra những trải nghiệm ấm áp bên bàn ăn gia đình. Mỗi tô phở là 12 giờ ninh xương tỉ mỉ, mỗi món ăn là sự tận tâm từ nguồn nguyên liệu tươi mỗi sáng.',
    ms1Num: '12h+',
    ms1Text: 'Hầm xương ống tự nhiên',
    ms2Num: '14+',
    ms2Text: 'Món ngon tuyển chọn chuẩn vị',
    ms3Num: '100%',
    ms3Text: 'Nguyên liệu tươi nhập mỗi sáng',
    ms4Num: '5 Lớp',
    ms4Text: 'Bảo mật đám mây AWS Zero-Trust',

    // --- Menu Catalogue Section on Home ---
    ourMenuTag: 'Thực đơn của chúng tôi',
    ourMenuHeading: 'Mỗi món ăn đều được chuẩn bị tỉ mỉ',
    viewCategoryBtn: 'Khám phá nhóm món →',

    // --- 3D Fanned Card Stack (Không gian & Bếp mở) ---
    spaceTag: 'KHÔNG GIAN & NGHỆ THUẬT BẾP MỞ',
    spaceHeading: 'Ấm cúng, tinh tế & minh bạch',
    spaceDesc:
      'Không gian gỗ mộc mạc kết hợp đèn mây đan và gian bếp mở hiện đại. Chạm vào bộ ảnh bên cạnh để lật xem từng góc bàn ăn và gian bếp của chúng tôi.',
    spaceHint: '👆 Chạm vào thẻ ảnh để lật sang góc không gian tiếp theo',

    // --- Floating Ingredients CTA Banner ---
    ctaSectionTitle1: 'Thưởng thức trọn vị cùng',
    ctaSectionBrand: 'Bếp Việt Chú Ba',
    ctaSectionDesc:
      'Dù bạn đi ăn một mình "chill chill" hay sum họp cả gia đình, chúng tôi luôn sẵn sàng đón tiếp với bàn ăn chu đáo và món nóng lên liền tay!',
    ctaOrderNow: 'Xem Thực Đơn & Đặt Bàn',

    // --- Visit / Footer ---
    visitTitle: 'Thông tin nhà hàng',
    hoursLabel: 'Giờ mở cửa',
    hoursValue: 'Thứ 2 – Chủ nhật: 10:00 – 21:30',
    addressLabel: 'Địa chỉ',
    addressValue: '123 Đường Lê Lợi, Quận 1, TP. Hồ Chí Minh',
    phoneLabel: 'Hotline đặt bàn',
    openMap: 'Xem bản đồ Google Maps',
    footerSlogan: 'Bếp Việt Chú Ba — Happy Now !',
    footerQuickLinks: 'Liên kết nhanh',
    footerSecurityTitle: 'Kiến trúc Bảo mật AWS',
    footerSecurityDesc: 'Bảo vệ bởi CloudFront OAC, AWS WAF v2, Cognito MFA, Lambda RBAC & DynamoDB Audit Logs.',
    footer: '© 2026 Nhà Hàng Bếp Việt Chú Ba • Hệ thống SecureTable trên AWS.',

    // --- Trang Thực đơn (#/menu) chuẩn Haidilao ---
    menuTitle: 'Thực đơn',
    menuIntro: 'Chọn danh mục phía trên để xem tiêu điểm từng món hoặc lướt danh sách giá niêm yết bên dưới.',
    catAll: 'Tất cả',
    catCAT_APPETIZER: 'Khai vị',
    catCAT_MAIN: 'Món chính',
    catCAT_DRINK: 'Thức uống',
    catCAT_DESSERT: 'Tráng miệng',
    tagSignature: 'Đặc trưng',
    tagSpicy: 'Cay',
    tagVeg: 'Thanh đạm',
    statusAvailable: 'Đang phục vụ',
    statusUnavailable: 'Tạm hết nguyên liệu',
    recipeLabel: 'Định lượng nguyên liệu chuẩn (Backend Recipe):',
    allDishesInCategory: 'Danh sách món trong danh mục',
    clickToSpotlight: 'Chạm vào món bất kỳ để xem chi tiết lớn phía trên',
    menuDisclaimer:
      '*Dữ liệu thực đơn, giá bán và trạng thái còn hàng được đồng bộ trực tiếp với kho nguyên liệu Backend.',

    // --- Thanh điều hướng cổng nhân viên ---
    backToSite: '← Về trang nhà hàng',
    customerSiteBtn: '🏠 Trang Khách',
    resetDemoBtn: '↺ Reset Demo',
    logoutBtn: 'Đăng xuất',
    tabFloor: '🪑 Bàn & Gọi món',
    tabKitchen: '🍳 Màn hình Bếp (KDS)',
    tabInventory: '📦 Kho & Kiểm kê',
    tabAdminFinance: '📊 Doanh thu & Quản trị',
    tabSecurity: '🛡️ Security & Chống Hacker',

    // --- Đăng nhập ---
    loginTitle: 'Nhà Hàng Bếp Việt Chú Ba',
    loginSub: 'Hệ thống SecureTable POS • Xác thực Amazon Cognito SRP + MFA',
    loginPolicy:
      'Chính sách bảo mật: Không cho phép tự đăng ký (allow_admin_create_user_only). Mọi nhân viên dùng tài khoản do Admin tạo trong Cognito và bắt buộc xác thực TOTP.',
    usernameLabel: 'Tên đăng nhập hoặc Email nhân viên',
    passwordLabel: 'Mật khẩu (SRP — không gửi mật khẩu thô)',
    pasteJwtLabel: 'Tùy chọn: Dán trực tiếp Cognito ID Token (JWT) thật từ AWS',
    loginBtn: 'Đăng nhập an toàn (Bước 1/2)',
    demoRolesTitle: 'Vào nhanh theo 5 Vai trò (Kiểm thử RBAC)',
    demoRolesSub:
      'Chọn 1 trong 5 nhóm Cognito chuẩn khớp backend rbac_decorator.py (ADMIN, RECEPTION, WAITER, KITCHEN, INVENTORY).',

    // --- Sơ đồ bàn / Gọi món ---
    floorTitle: '🪑 Sơ đồ bàn nhà hàng',
    floorSub: 'Chạm vào bàn để mở bill, đặt món hoặc đóng bàn thanh toán.',
    tableFree: 'Trống',
    tableOccupied: 'Đang dùng',
    refreshBtn: '🔄 Làm mới',
    printReceiptBtn: '🖨️ Xem phiếu in (Text)',
    openTableBtn: '+ Mở bàn & Tạo Bill',
    closeBillBtn: '💳 Thanh toán / Đóng Bill',
    sendKitchenBtn: '🍳 Gửi xuống bếp',

    // --- Bếp KDS ---
    kitchenTitle: '🍳 Màn hình Bếp (KDS — Hàng đợi chế biến)',
    kitchenSub: 'Mỗi thẻ là 1 phần món ORDERED, cũ nhất trước. Polling mỗi 4 giây (tạm dừng khi ẩn tab).',
    serveBtn: '✅ Đã phục vụ',
    rejectBtn: '❌ Từ chối',

    // --- Kho ---
    invTitle: '📦 Quản lý Kho & Kiểm kê Nguyên liệu',
    invSub: 'Tồn kho theo đơn vị gốc, lượng giữ chỗ, nhập hàng (tối đa 25 dòng) & kiểm kê ?dry_run=true.',

    // --- Quản trị & Tài chính ---
    adminTitle: '📊 Báo cáo Thu Chi & Quản trị Hệ thống (ADMIN)',
    adminSub: 'Doanh thu, chi phí nhập kho, bill chưa trả tiền, thực đơn, nguyên liệu và bàn.',

    // --- Security Dashboard ---
    secTitle: '🛡️ Trung Tâm Phòng Thủ An Ninh & Chống Hacker',
    secSub: 'Giám sát CloudFront OAC • AWS WAF v2 • Cognito SRP + TOTP MFA • Lambda RBAC • DynamoDB Audit Logs',
  },
  en: {
    // --- Header & Navigation ---
    navHome: 'Home',
    navMenu: 'Menu',
    navStory: 'About Us',
    navVisit: 'Contact',
    navStaff: 'Staff POS',
    btnBookTable: 'Book a Table',

    // --- Hero Section ---
    heroBrand: 'Bep Viet Chu Ba Restaurant',
    heroQuote: '"There is no worry in life\nthat a warm Vietnamese meal cannot solve"',
    heroSub: '12-hour simmered beef pho, authentic regional dishes & AWS cloud-secured restaurant operations.',
    ctaExploreMenu: 'Explore Menu',
    ctaBookNow: 'Reserve a Table',

    // --- Brand Story Section ---
    brandStoryTag: 'BRAND STORY',
    storyTitle: 'More than\njust a meal',
    storyText:
      'At Bep Viet Chu Ba, we serve more than traditional Vietnamese cuisine — we create warm family dining memories. Every bowl of pho is simmered for 12 hours, and every dish is crafted from fresh morning market ingredients.',
    ms1Num: '12h+',
    ms1Text: 'Slow-simmered bone broth',
    ms2Num: '14+',
    ms2Text: 'Curated signature dishes',
    ms3Num: '100%',
    ms3Text: 'Fresh daily ingredients',
    ms4Num: '5 Layers',
    ms4Text: 'AWS Zero-Trust Cloud Security',

    // --- Menu Catalogue Section on Home ---
    ourMenuTag: 'Our Menu',
    ourMenuHeading: 'Every dish is prepared with meticulous care',
    viewCategoryBtn: 'Explore category →',

    // --- 3D Fanned Card Stack ---
    spaceTag: 'AMBIENCE & OPEN KITCHEN ARTISTRY',
    spaceHeading: 'Cozy, refined & transparent',
    spaceDesc:
      'Warm wooden tables, woven rattan lanterns and a modern open kitchen. Click the stacked photo cards to flip through our dining room and kitchen.',
    spaceHint: '👆 Tap the photo deck to flip to the next view',

    // --- Floating Ingredients CTA Banner ---
    ctaSectionTitle1: 'Savor authentic flavors at',
    ctaSectionBrand: 'Bep Viet Chu Ba',
    ctaSectionDesc:
      'Whether you are dining solo to unwind or gathering with family and friends, our tables and steaming dishes are ready for you!',
    ctaOrderNow: 'View Menu & Book Now',

    // --- Visit / Footer ---
    visitTitle: 'Visit Our Restaurant',
    hoursLabel: 'Opening Hours',
    hoursValue: 'Monday – Sunday: 10:00 AM – 9:30 PM',
    addressLabel: 'Address',
    addressValue: '123 Le Loi Street, District 1, Ho Chi Minh City',
    phoneLabel: 'Reservation Hotline',
    openMap: 'Open Google Maps',
    footerSlogan: 'Bep Viet Chu Ba — Happy Now !',
    footerQuickLinks: 'Quick Links',
    footerSecurityTitle: 'AWS Security Architecture',
    footerSecurityDesc: 'Protected by CloudFront OAC, AWS WAF v2, Cognito MFA, Lambda RBAC & DynamoDB Audit Logs.',
    footer: '© 2026 Bep Viet Chu Ba Restaurant • Powered by SecureTable on AWS.',

    // --- Menu Page (#/menu) ---
    menuTitle: 'Our Menu',
    menuIntro: 'Select a category tile above to spotlight each dish or browse the full price list below.',
    catAll: 'All',
    catCAT_APPETIZER: 'Appetizers',
    catCAT_MAIN: 'Main Dishes',
    catCAT_DRINK: 'Drinks',
    catCAT_DESSERT: 'Desserts',
    tagSignature: 'Signature',
    tagSpicy: 'Spicy',
    tagVeg: 'Light & Fresh',
    statusAvailable: 'Available Now',
    statusUnavailable: 'Out of Ingredient',
    recipeLabel: 'Standard Recipe Portion (Backend Synced):',
    allDishesInCategory: 'All Dishes in This Category',
    clickToSpotlight: 'Tap any card below to showcase it in the spotlight above',
    menuDisclaimer:
      '*Menu items, prices and availability are synchronized in real time with our Backend inventory database.',

    // --- Staff Navigation ---
    backToSite: '← Back to Restaurant Site',
    customerSiteBtn: '🏠 Customer Site',
    resetDemoBtn: '↺ Reset Demo',
    logoutBtn: 'Sign Out',
    tabFloor: '🪑 Tables & Orders',
    tabKitchen: '🍳 Kitchen (KDS)',
    tabInventory: '📦 Inventory',
    tabAdminFinance: '📊 Finance & Admin',
    tabSecurity: '🛡️ Security SOC',

    // --- Login ---
    loginTitle: 'Bep Viet Chu Ba Restaurant',
    loginSub: 'SecureTable POS • Amazon Cognito SRP + Mandatory TOTP MFA',
    loginPolicy:
      'Security Policy: Self sign-up is disabled (allow_admin_create_user_only). Accounts are provisioned by Admin in Cognito with mandatory TOTP MFA.',
    usernameLabel: 'Staff Username or Email',
    passwordLabel: 'Password (SRP — never sent in plaintext)',
    pasteJwtLabel: 'Optional: Paste a live AWS Cognito ID Token (JWT)',
    loginBtn: 'Sign In Securely (Step 1/2)',
    demoRolesTitle: 'Quick Access by 5 RBAC Roles',
    demoRolesSub:
      'Matches backend rbac_decorator.py groups (ADMIN, RECEPTION, WAITER, KITCHEN, INVENTORY).',

    // --- Floor Plan ---
    floorTitle: '🪑 Restaurant Floor Plan',
    floorSub: 'Tap a table to open a bill, take orders, or settle payment.',
    tableFree: 'Free',
    tableOccupied: 'Occupied',
    refreshBtn: '🔄 Refresh',
    printReceiptBtn: '🖨️ Receipt (Plain Text)',
    openTableBtn: '+ Open Table & Bill',
    closeBillBtn: '💳 Settle / Close Bill',
    sendKitchenBtn: '🍳 Send to Kitchen',

    // --- Kitchen ---
    kitchenTitle: '🍳 Kitchen Display System (KDS)',
    kitchenSub: 'Individual ORDERED portions, oldest first. Polls every 4s (paused when tab hidden).',
    serveBtn: '✅ Served',
    rejectBtn: '❌ Reject',

    // --- Inventory ---
    invTitle: '📦 Inventory & Stock Counts',
    invSub: 'Track base stock, reserved portions, receipts (max 25 lines) & stocktake (?dry_run=true).',

    // --- Admin & Finance ---
    adminTitle: '📊 Finance Reports & System Admin (ADMIN)',
    adminSub: 'Daily revenue, ingredient spend, unpaid bills, menu recipes, ingredients & tables.',

    // --- Security Dashboard ---
    secTitle: '🛡️ Security Operations & Anti-Hacker Defense Center',
    secSub: 'CloudFront OAC • AWS WAF v2 • Cognito SRP + TOTP MFA • Lambda RBAC • DynamoDB Audit Logs',
  },
};

export function getSavedLang() {
  try {
    const saved = localStorage.getItem('securetable_lang');
    return saved === 'en' ? 'en' : 'vi';
  } catch {
    return 'vi';
  }
}

export function saveLang(lang) {
  try {
    localStorage.setItem('securetable_lang', lang);
  } catch {
    // ignore
  }
}

export function formatPrice(amount, lang = 'vi') {
  const n = Math.round(Number(amount) || 0);
  return lang === 'en' ? `${n.toLocaleString('en-US')} VND` : `${n.toLocaleString('vi-VN')}đ`;
}
