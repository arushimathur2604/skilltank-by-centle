const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      const replacements = [
        [/\bbg-white\b(?!\s*dark:bg-gray-|\s*dark:bg-transparent|\s*dark:bg-black)/g, 'bg-white dark:bg-gray-900'],
        [/\btext-gray-900\b(?!\s*dark:text-gray-)/g, 'text-gray-900 dark:text-gray-50'],
        [/\bbg-gray-50\b(?!\s*dark:bg-gray-)/g, 'bg-gray-50 dark:bg-gray-950'],
        [/\bborder-gray-100\b(?!\s*dark:border-gray-)/g, 'border-gray-100 dark:border-gray-800'],
        [/\bborder-gray-200\b(?!\s*dark:border-gray-)/g, 'border-gray-200 dark:border-gray-800'],
        [/\btext-gray-500\b(?!\s*dark:text-gray-)/g, 'text-gray-500 dark:text-gray-400'],
        [/\btext-gray-600\b(?!\s*dark:text-gray-)/g, 'text-gray-600 dark:text-gray-300'],
        [/\btext-gray-700\b(?!\s*dark:text-gray-)/g, 'text-gray-700 dark:text-gray-200'],
      ];

      let modified = false;
      for (const [regex, replacement] of replacements) {
        if (regex.test(content)) {
          content = content.replace(regex, replacement);
          modified = true;
        }
      }

      if (modified) {
        fs.writeFileSync(fullPath, content);
        console.log('Updated ' + fullPath);
      }
    }
  }
}

processDir('c:/Users/varsh/Desktop/CENTLE/skilltank-by-centle/app');

// Also process components/task-comments.tsx
const taskCommentsPath = 'c:/Users/varsh/Desktop/CENTLE/skilltank-by-centle/components/task-comments.tsx';
if (fs.existsSync(taskCommentsPath)) {
  let content = fs.readFileSync(taskCommentsPath, 'utf8');
  const replacements = [
    [/\bbg-white\b(?!\s*dark:bg-gray-|\s*dark:bg-transparent|\s*dark:bg-black)/g, 'bg-white dark:bg-gray-900'],
    [/\btext-gray-900\b(?!\s*dark:text-gray-)/g, 'text-gray-900 dark:text-gray-50'],
    [/\bbg-gray-50\b(?!\s*dark:bg-gray-)/g, 'bg-gray-50 dark:bg-gray-950'],
    [/\bborder-gray-100\b(?!\s*dark:border-gray-)/g, 'border-gray-100 dark:border-gray-800'],
    [/\bborder-gray-200\b(?!\s*dark:border-gray-)/g, 'border-gray-200 dark:border-gray-800'],
    [/\btext-gray-500\b(?!\s*dark:text-gray-)/g, 'text-gray-500 dark:text-gray-400'],
    [/\btext-gray-600\b(?!\s*dark:text-gray-)/g, 'text-gray-600 dark:text-gray-300'],
    [/\btext-gray-700\b(?!\s*dark:text-gray-)/g, 'text-gray-700 dark:text-gray-200'],
  ];
  let modified = false;
  for (const [regex, replacement] of replacements) {
    if (regex.test(content)) {
      content = content.replace(regex, replacement);
      modified = true;
    }
  }
  if (modified) {
    fs.writeFileSync(taskCommentsPath, content);
    console.log('Updated ' + taskCommentsPath);
  }
}
