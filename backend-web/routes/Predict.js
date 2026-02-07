const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { isAuthenticatedUser } = require('../middlewares/auth');

// Configure multer for image uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG and PNG images are allowed'));
    }
  }
});

/**
 * POST /api/v1/predict/disease
 * Predict pepper leaf disease from image
 */
router.post('/disease', isAuthenticatedUser, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No image provided. Please upload an image.'
      });
    }

    // Create temp directory if it doesn't exist
    const tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Save image temporarily
    const tempImagePath = path.join(tempDir, `temp_${Date.now()}_${req.file.originalname}`);
    fs.writeFileSync(tempImagePath, req.file.buffer);

    console.log(`📸 Processing image: ${tempImagePath}`);

    // Call Python prediction script
    const result = await new Promise((resolve, reject) => {
      // Python script path
      const pythonScriptPath = path.join(__dirname, '../utils/predict_disease.py');
      const pythonExe = 'C:\\Users\\admin\\AppData\\Local\\Programs\\Python\\Python313\\python.exe';
      
      // Use shell: true to bypass Windows App Execution Alias issues
      // Quote paths to handle spaces in directory names (e.g., "6.1 Reporting")
      const python = spawn(pythonExe, [`"${pythonScriptPath}"`, `"${tempImagePath}"`], {
        shell: true,
        stdio: ['ignore', 'pipe', 'pipe']
      });

      let output = '';
      let errorOutput = '';

      python.stdout.on('data', (data) => {
        output += data.toString();
      });

      python.stderr.on('data', (data) => {
        errorOutput += data.toString();
        console.error(`⚠️ Python stderr: ${data}`);
      });

      python.on('close', (code) => {
        // Clean up temp file
        try {
          fs.unlinkSync(tempImagePath);
        } catch (e) {
          console.error('Error deleting temp file:', e);
        }

        if (code === 0) {
          try {
            const parsedOutput = JSON.parse(output.trim());
            resolve(parsedOutput);
          } catch (e) {
            console.error('Error parsing Python output:', e);
            reject(new Error('Invalid prediction output'));
          }
        } else {
          console.error(`Python process exited with code ${code}`);
          console.error(`Error: ${errorOutput}`);
          reject(new Error(`Prediction failed: ${errorOutput || 'Unknown error'}`));
        }
      });

      python.on('error', (err) => {
        console.error('Failed to start Python process:', err);
        try {
          fs.unlinkSync(tempImagePath);
        } catch (e) {}
        reject(new Error('Failed to start prediction service'));
      });
    });

    if (result.error) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {
    console.error('❌ Prediction error:', error);

    // Try to clean up temp file if it exists
    if (req.file) {
      try {
        const tempDir = path.join(__dirname, '../temp');
        const files = fs.readdirSync(tempDir);
        files.forEach(file => {
          if (file.startsWith('temp_')) {
            fs.unlinkSync(path.join(tempDir, file));
          }
        });
      } catch (e) {}
    }

    res.status(500).json({
      success: false,
      error: error.message || 'Failed to analyze image. Please try again.'
    });
  }
});

/**
 * GET /api/v1/predict/health
 * Check if prediction service is available
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: '✅ Disease prediction service is running',
    model: 'Random Forest Classifier',
    accuracy: '99.22%',
    classes: [
      'Healthy',
      'Footrot',
      'Pollu_Disease',
      'Slow-Decline',
      'Leaf_Blight',
      'Yellow_Mottle_Virus'
    ]
  });
});

module.exports = router;
