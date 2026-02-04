import ExcelJS from 'exceljs';

/**
 * Generates an Excel template with data validation (dropdowns) and sample data.
 * @param {Array} columns - Array of { header, key, width, validation: { type: 'list', options: [...] } }
 * @param {Object} lookups - Object where keys are column keys and values are arrays of strings for dropdowns.
 * @param {Array} sampleData - Optional array of objects representing sample rows to pre-fill.
 * @returns {Promise<Buffer>} - The generated Excel file buffer.
 */
export const generateExcelTemplate = async (columns, lookups = {}, sampleData = []) => {
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Template');

    // 1. Setup Headers
    sheet.columns = columns.map(col => ({
        header: col.header,
        key: col.key,
        width: col.width || 20
    }));

    // Style Headers (Row 1)
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FF000000' } };
    headerRow.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFD9EAD3' } // Light green
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 22;

    // 2. Add Sample Data Rows
    sampleData.forEach(rowData => {
        sheet.addRow(rowData);
    });

    // 2. Handle Lookups (Hidden Sheet)
    const lookupSheet = workbook.addWorksheet('_Lookups');
    lookupSheet.state = 'hidden';

    // Populate Lookup Sheet
    Object.keys(lookups).forEach((key, index) => {
        const values = lookups[key];
        if (values && values.length > 0) {
            // Column A=0, B=1, etc.
            const colLetter = String.fromCharCode(65 + index); // A, B, C...

            // key header
            lookupSheet.getCell(`${colLetter}1`).value = key;

            // values
            values.forEach((val, i) => {
                lookupSheet.getCell(`${colLetter}${i + 2}`).value = val;
            });

            // Define Named Range for easier reference (optional, but robust)
            // For simplicity in this version, we will reference the range directly logic if needed,
            // but ExcelJS data validation formulae usually take strictly 'Sheet!$A$2:$A$10' format.
        }
    });

    // 4. Apply Data Validation (starting from row after sample data)
    const dataStartRow = 2 + sampleData.length; // Header=1, Samples=2..N, New data starts after
    columns.forEach((col) => {
        if (col.validation) {
            // Get the column letter (e.g. 'B')
            const colIndex = columns.findIndex(c => c.key === col.key) + 1;
            const colLetter = sheet.getColumn(colIndex).letter;

            // Apply validation to rows dataStartRow-1000
            for (let i = 2; i <= 1000; i++) {
                const cell = sheet.getCell(`${colLetter}${i}`);

                if (col.validation.type === 'list' && lookups[col.key]) {
                    // Dynamic List from Lookups
                    const lookupKeyIndex = Object.keys(lookups).indexOf(col.key);
                    if (lookupKeyIndex !== -1) {
                        const lookupColLetter = String.fromCharCode(65 + lookupKeyIndex);
                        const count = lookups[col.key].length;
                        // Formula: '_Lookups'!$A$2:$A$5
                        cell.dataValidation = {
                            type: 'list',
                            allowBlank: true,
                            showErrorMessage: col.validation.showErrorMessage !== false, // Default true
                            formulae: [`'_Lookups'!$${lookupColLetter}$2:$${lookupColLetter}$${count + 1}`]
                        };
                    }
                } else if (col.validation.type === 'list' && col.validation.options) {
                    // Static List (e.g., "Yes,No")
                    cell.dataValidation = {
                        type: 'list',
                        allowBlank: true,
                        showErrorMessage: col.validation.showErrorMessage !== false,
                        formulae: [`"${col.validation.options.join(',')}"`]
                    };
                }
            }
        }
    });

    return await workbook.xlsx.writeBuffer();
};
