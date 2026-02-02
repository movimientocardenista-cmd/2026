import Tesseract from 'tesseract.js';

/**
 * Performs OCR on a given image file.
 * @param {File} file - The image file to process.
 * @param {Function} onProgress - Callback for progress updates (0-1).
 * @returns {Promise<string>} - The extracted text.
 */
export const performOCR = async (file, onProgress = () => {}) => {
  try {
    const result = await Tesseract.recognize(
      file,
      'spa', // Spanish language
      {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            onProgress(m.progress);
          }
        },
      }
    );
    return result.data.text;
  } catch (error) {
    console.error("OCR Error:", error);
    throw new Error("No se pudo extraer texto de la imagen.");
  }
};

/**
 * Parses text from an INE (Mexican ID) to extract name and address.
 * @param {string} text - The raw OCR text.
 * @returns {Object} - Extracted fields { name, address }.
 */
export const parseINE = (text) => {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  let name = '';
  let address = '';

  // Heuristic for Name (often appears after "NOMBRE")
  const nameIndex = lines.findIndex(l => l.toUpperCase().includes('NOMBRE'));
  if (nameIndex !== -1 && lines[nameIndex + 1]) {
    name = lines[nameIndex + 1];
    // Sometimes name spans two lines
    if (lines[nameIndex + 2] && !lines[nameIndex + 2].toUpperCase().includes('DOMICILIO')) {
      name += ' ' + lines[nameIndex + 2];
    }
  }

  // Heuristic for Address (often appears after "DOMICILIO")
  const addressIndex = lines.findIndex(l => l.toUpperCase().includes('DOMICILIO'));
  if (addressIndex !== -1) {
    // Grab next 2-3 lines as address
    const addrLines = lines.slice(addressIndex + 1, addressIndex + 4);
    // Filter out common keywords that might appear in the footer
    address = addrLines.filter(l => !l.includes('CLAVE') && !l.includes('SEXO')).join(', ');
  }

  return { name, address };
};

/**
 * Parses text from a Proof of Address (Comprobante).
 * @param {string} text - The raw OCR text.
 * @returns {Object} - Extracted fields { address }.
 */
export const parseAddressProof = (text) => {
  // This is harder as formats vary wildly (CFE, Telmex, Bank).
  // We'll look for common address markers.
  const lines = text.split('\n').map(l => l.trim());
  
  // Try to find a line with "C.P." or "Col."
  const addressLines = lines.filter(l => 
    l.toUpperCase().includes('CALLE') || 
    l.toUpperCase().includes('COL.') || 
    l.toUpperCase().includes('C.P.') ||
    l.toUpperCase().includes('AV.')
  );

  return {
    address: addressLines.join(', ')
  };
};

/**
 * Parses text from a Vehicle Title or Circulation Card.
 * @param {string} text - The raw OCR text.
 * @returns {Object} - Extracted fields { vin, plate, model }.
 */
export const parseVehicleDoc = (text) => {
  const lines = text.split('\n').map(l => l.trim());
  let vin = '';
  let plate = '';
  
  // Look for VIN (NIV) - usually 17 chars
  const vinLine = lines.find(l => l.toUpperCase().includes('NIV') || l.toUpperCase().includes('VIN') || l.toUpperCase().includes('SERIE'));
  if (vinLine) {
    // Extract alphanumeric sequence of length 17
    const match = vinLine.match(/[A-HJ-NPR-Z0-9]{17}/);
    if (match) vin = match[0];
  }

  // Look for Plate (Placa)
  const plateLine = lines.find(l => l.toUpperCase().includes('PLACA'));
  if (plateLine) {
    // Try to find something that looks like a plate (e.g., 3 letters, 3-4 numbers)
    const parts = plateLine.split(/[\s:]+/);
    const potentialPlate = parts.find(p => /^[A-Z0-9-]{6,8}$/.test(p));
    if (potentialPlate) plate = potentialPlate;
  }

  return { vin, plate };
};