// PDF Text Extraction Utility
// Uses pdf.js for client-side PDF parsing

let pdfjsLib: typeof import('pdfjs-dist') | null = null;

async function loadPdfJs() {
    if (!pdfjsLib && typeof window !== 'undefined') {
        pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
    }
    return pdfjsLib;
}

export async function extractTextFromPDF(file: File): Promise<string> {
    const pdfjs = await loadPdfJs();

    if (!pdfjs) {
        throw new Error('PDF.js could not be loaded');
    }

    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjs.getDocument({
            data: arrayBuffer,
            useSystemFonts: true,
        }).promise;

        let fullText = '';

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
                .map((item: any) => item.str)
                .join(' ');
            fullText += pageText + '\n';
        }

        return fullText.trim();
    } catch (error) {
        console.error('PDF extraction error:', error);
        throw new Error('Failed to extract text from PDF');
    }
}

export function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
