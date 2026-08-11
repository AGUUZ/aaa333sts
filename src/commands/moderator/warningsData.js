const fs = require("fs");
const path = require("path");

// متغير لتخزين التحذيرات
let warnings = {};

// تصدير التحذيرات
module.exports = {
    warnings,
    saveWarnings: () => {
        // يمكنك تحويل التحذيرات إلى JSON عند حفظها
        fs.writeFileSync(path.join(__dirname, "warningsData.js"), `module.exports = ${JSON.stringify(warnings, null, 4)};`);
    }
};

// إذا كنت ترغب في تحميل التحذيرات عند بدء التشغيل
try {
    const data = require(path.join(__dirname, "warningsData.js"));
    warnings = data.warnings || {};
} catch (error) {
    console.error("فشل تحميل التحذيرات:", error);
}
