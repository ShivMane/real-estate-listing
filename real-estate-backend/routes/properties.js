const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const cloudinary = require('../config/cloudinary');

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { 
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Helper function to upload to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      { 
        folder: 'real-estate',
        resource_type: 'auto'
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary upload error:', error);
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    ).end(buffer);
  });
};

// GET all properties with filters
router.get('/', async (req, res) => {
  try {
    const { location, minPrice, maxPrice, search } = req.query;
    let query = 'SELECT * FROM properties WHERE 1=1';
    const params = [];
    
    if (location) {
      params.push(`%${location}%`);
      query += ` AND location ILIKE $${params.length}`;
    }
    if (minPrice) {
      params.push(minPrice);
      query += ` AND price >= $${params.length}`;
    }
    if (maxPrice) {
      params.push(maxPrice);
      query += ` AND price <= $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      query += ` AND project_name ILIKE $${params.length}`;
    }
    
    query += ' ORDER BY created_at DESC';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Get properties error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET single property by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM properties WHERE id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Get property error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST new property with image upload
router.post('/', upload.fields([
  { name: 'main_image', maxCount: 1 },
  { name: 'gallery_images', maxCount: 10 }
]), async (req, res) => {
  try {
    const { project_name, builder_name, location, price, description } = req.body;

    // Validation
    if (!project_name || !builder_name || !location || !price) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    let main_image_url = '';
    let gallery_urls = [];

    // Upload main image to Cloudinary
    if (req.files && req.files.main_image) {
      console.log('Uploading main image...');
      main_image_url = await uploadToCloudinary(req.files.main_image[0].buffer);
      console.log('Main image uploaded:', main_image_url);
    }

    // Upload gallery images to Cloudinary
    if (req.files && req.files.gallery_images) {
      console.log('Uploading gallery images...');
      for (const file of req.files.gallery_images) {
        const url = await uploadToCloudinary(file.buffer);
        gallery_urls.push(url);
      }
      console.log('Gallery images uploaded:', gallery_urls.length);
    }

    // Insert into database
    const result = await pool.query(
      `INSERT INTO properties 
       (project_name, builder_name, location, price, 
        main_image, gallery_images, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        project_name, 
        builder_name, 
        location, 
        parseFloat(price),
        main_image_url, 
        gallery_urls, 
        description || ''
      ]
    );

    console.log('Property created:', result.rows[0].id);
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create property error:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT update property
router.put('/:id', upload.fields([
  { name: 'main_image', maxCount: 1 },
  { name: 'gallery_images', maxCount: 10 }
]), async (req, res) => {
  try {
    const { id } = req.params;
    const { project_name, builder_name, location, price, description } = req.body;

    // Get existing property
    const existing = await pool.query('SELECT * FROM properties WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }

    let main_image_url = existing.rows[0].main_image;
    let gallery_urls = existing.rows[0].gallery_images || [];

    // Upload new main image if provided
    if (req.files && req.files.main_image) {
      console.log('Updating main image...');
      main_image_url = await uploadToCloudinary(req.files.main_image[0].buffer);
    }

    // Upload new gallery images if provided
    if (req.files && req.files.gallery_images) {
      console.log('Adding new gallery images...');
      for (const file of req.files.gallery_images) {
        const url = await uploadToCloudinary(file.buffer);
        gallery_urls.push(url);
      }
    }

    // Update database
    const result = await pool.query(
      `UPDATE properties
       SET project_name = $1, builder_name = $2, location = $3,
           price = $4, main_image = $5, gallery_images = $6,
           description = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [
        project_name, 
        builder_name, 
        location, 
        parseFloat(price),
        main_image_url, 
        gallery_urls, 
        description || '', 
        id
      ]
    );

    console.log('Property updated:', id);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update property error:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE property
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM properties WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Property not found' });
    }

    console.log('Property deleted:', id);
    res.json({ 
      message: 'Property deleted successfully',
      property: result.rows[0]
    });
  } catch (err) {
    console.error('Delete property error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;