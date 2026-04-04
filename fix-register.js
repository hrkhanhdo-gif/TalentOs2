const fs = require('fs');
const filePath = 'C:/Users/NEC/Desktop/Tuyển dụng/ats-v8/src/app/register/page.tsx';
const code = fs.readFileSync(filePath, 'utf8');
const lines = code.split('\n');

lines[68] = `                    <p className="text-landing-on-surface-variant font-medium leading-relaxed">Vui lòng kiểm tra email để xác nhận tài khoản. Đang chuyển hướng bạn đến trang đăng nhập...</p>
                </div>
            </div>
        );
    }

    return (`

fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
console.log("Fixed!");
