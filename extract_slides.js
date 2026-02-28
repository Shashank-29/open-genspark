const fs = require('fs');

const htmlContent = fs.readFileSync('Quantum_Communication_Networks_Offline.html', 'utf8');

// Find all srcdoc attributes
const regex = /srcdoc="([^"]+)"/g;
let match;
let count = 1;

if (!fs.existsSync('./extracted_slides')) {
    fs.mkdirSync('./extracted_slides');
}

while ((match = regex.exec(htmlContent)) !== null) {
    let slideHtml = match[1];

    // Unescape HTML entities
    slideHtml = slideHtml
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&#39;/g, "'");

    // Try to extract title for filename
    const titleMatch = slideHtml.match(/<title>(.*?)<\/title>/);
    const title = titleMatch ? titleMatch[1].replace(/[^a-z0-9]/gi, '_').toLowerCase() : `slide_${count}`;

    // To keep files small, slice out the massive base64 font blocks
    // Genspark puts them right after <style>/* cyrillic-ext */
    slideHtml = slideHtml.replace(/<style>\/\* cyrillic-ext \*\/[\s\S]*?<\/style>/, '<style>/* Fonts omitted */</style>');

    fs.writeFileSync(`./extracted_slides/${String(count).padStart(2, '0')}_${title}.html`, slideHtml);
    console.log(`Extracted: ${count} - ${title}`);
    count++;
}
