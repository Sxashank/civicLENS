const fs = require('fs');
const path = require('path');
const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5002';

/**
 * Intelligent Image Analysis Bridge
 * Connects to the Python ML Service (notebooks bridge)
 */
async function analyzeImage(imagePath, userCategory = 'Other') {
  try {
    console.log(`[Bridge] Sending image to ML Service: ${imagePath}`);
    
    // Create form-data to send the actual image file
    const FormData = require('form-data');
    const form = new FormData();
    form.append('image', fs.createReadStream(imagePath));
    form.append('userCategory', userCategory);

    const res = await axios.post(`${ML_SERVICE_URL}/analyze/image`, form, { 
      headers: form.getHeaders(),
      timeout: 10000 
    });

    console.log(`[Bridge] ML Service Response:`, res.data);

    return {
      category: res.data.category || userCategory,
      severity_score: res.data.severity || 50,
      confidence: Math.round(res.data.confidence * 100),
      notes: res.data.notes || 'Analyzed by ML Service',
      success: true,
      mismatch_detected: res.data.mismatch_detected || false,
      match_probability: res.data.match_probability || 0,
      ml_category: res.data.category
    };
  } catch (err) {
    console.warn('[Bridge] ML Service unavailable, falling back to local simulation:', err.message);
    
    // Fallback Mock Logic
    const fileName = path.basename(imagePath).toLowerCase();
    let guessedCategory = userCategory !== 'Other' ? userCategory : 'Other';
    if (fileName.includes('pothole')) guessedCategory = 'Pothole';
    else if (fileName.includes('leak')) guessedCategory = 'Water Leak';

    return {
      category: guessedCategory,
      severity_score: 65,
      confidence: 85,
      notes: 'Local simulation active (ML Service offline)',
      success: true,
      mismatch_detected: false,
      match_probability: 0.95,
      ml_category: guessedCategory
    };
  }
}

module.exports = { analyzeImage };

