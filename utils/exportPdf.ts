import { VocabularyWord } from '../types';
import toast from 'react-hot-toast';

const HTML_ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);

export const exportVocabularyToPDF = (
  allWords: VocabularyWord[],
  userEmail?: string
): void => {
  if (allWords.length === 0) {
    toast.error('No words to export.');
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    toast.error('Please allow popups to export PDF');
    return;
  }

  const dateStr = new Date().toLocaleDateString();
  const sortedWords = [...allWords].sort((a, b) => a.english.localeCompare(b.english));

  const rowsHtml = sortedWords
    .map(
      (word) => `
      <tr>
        <td class="english">${escapeHtml(word.english)}</td>
        <td class="hanzi">${escapeHtml(word.hanzi)}</td>
        <td class="pinyin">${escapeHtml(word.pinyin)}</td>
        <td class="status">
          <span class="status-badge ${word.mastered ? 'status-mastered' : 'status-learning'}">
            ${word.mastered ? 'Mastered' : 'Learning'}
          </span>
        </td>
      </tr>`
    )
    .join('');

  const htmlContent = `<!DOCTYPE html>
<html>
  <head>
    <title>PinyinPal Vocabulary Export</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol"; padding: 20px; }
      h1 { color: #4f46e5; margin-bottom: 5px; }
      p { color: #64748b; font-size: 0.9rem; margin-top: 0; margin-bottom: 20px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
      th { background-color: #4f46e5; color: white; text-align: left; padding: 12px 15px; font-weight: bold; border-bottom: 2px solid #3730a3; }
      td { padding: 12px 15px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
      tr:nth-child(even) { background-color: #f8fafc; }
      .status { text-align: center; }
      .hanzi { font-family: "Noto Sans SC", "Microsoft YaHei", sans-serif; font-size: 1.3rem; color: #1e293b; }
      .pinyin { color: #4f46e5; font-weight: 500; }
      .english { font-weight: 600; color: #334155; text-transform: capitalize; }
      .status-badge { padding: 4px 10px; border-radius: 999px; font-size: 0.75rem; font-weight: bold; text-transform: uppercase; }
      .status-mastered { background-color: #dcfce7; color: #166534; border: 1px solid #bbf7d0; }
      .status-learning { background-color: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
      @media print {
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        @page { margin: 1.5cm; }
      }
    </style>
  </head>
  <body>
    <h1>PinyinPal Vocabulary</h1>
    <p>Generated on ${escapeHtml(dateStr)} for ${escapeHtml(userEmail || 'User')}</p>
    <table>
      <thead>
        <tr>
          <th style="width: 30%">English</th>
          <th style="width: 20%">Hanzi</th>
          <th style="width: 30%">Pinyin</th>
          <th style="width: 20%; text-align: center;">Status</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
    <script>
      window.onload = () => {
        setTimeout(() => {
          window.print();
        }, 500);
      };
    </script>
  </body>
</html>`;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
