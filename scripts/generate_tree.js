const fs = require('fs');
const path = require('path');

const excludes = ['.git', 'node_modules', '.next', 'dist', 'build', '.vscode', '.idea', 'public', 'uploads'];

function generateTree(dir, prefix = '') {
    let output = '';
    let files;
    try {
        files = fs.readdirSync(dir);
    } catch (e) {
        return '';
    }
    
    files = files.filter(f => !excludes.includes(f));
    
    // Sắp xếp thư mục trước, file sau
    files.sort((a, b) => {
        const aIsDir = fs.statSync(path.join(dir, a)).isDirectory();
        const bIsDir = fs.statSync(path.join(dir, b)).isDirectory();
        if (aIsDir && !bIsDir) return -1;
        if (!aIsDir && bIsDir) return 1;
        return a.localeCompare(b);
    });
    
    files.forEach((file, index) => {
        const isLast = index === files.length - 1;
        const fullPath = path.join(dir, file);
        let stat;
        try { stat = fs.statSync(fullPath); } catch (e) { return; }
        
        const marker = isLast ? '└── ' : '├── ';
        output += `${prefix}${marker}${file}\n`;
        
        if (stat.isDirectory()) {
            output += generateTree(fullPath, prefix + (isLast ? '    ' : '│   '));
        }
    });
    
    return output;
}

const rootDir = 'd:\\DỰ ÁN\\Project_Didongviet';
const feDir = path.join(rootDir, 'fe_didongviet_nextjs');
const beDir = path.join(rootDir, 'be_didongviet_expressjs');

let mdContent = `# Cấu trúc thư mục Dự án Di Động Việt\n\n`;

mdContent += `## Frontend (Next.js)\n\`\`\`\nfe_didongviet_nextjs\n`;
if (fs.existsSync(feDir)) {
    mdContent += generateTree(feDir);
} else {
    mdContent += `Thư mục không tồn tại\n`;
}
mdContent += `\`\`\`\n\n`;

mdContent += `## Backend (Express.js)\n\`\`\`\nbe_didongviet_expressjs\n`;
if (fs.existsSync(beDir)) {
    mdContent += generateTree(beDir);
} else {
    mdContent += `Thư mục không tồn tại\n`;
}
mdContent += `\`\`\`\n`;

fs.writeFileSync(path.join(rootDir, 'cautruc_thumuc.md'), mdContent, 'utf8');
console.log('Đã tạo file cautruc_thumuc.md thành công');
