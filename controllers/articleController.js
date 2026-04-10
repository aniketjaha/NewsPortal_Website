const Article = require('../models/Article');
const https = require('https');
const fs = require('fs');
const path = require('path');

// Function to download image from URL and save locally
async function downloadImage(imageUrl) {
  return new Promise((resolve, reject) => {
    if (!imageUrl || !imageUrl.startsWith('http')) {
      resolve(imageUrl); // Return as is if not a URL
      return;
    }

    const ext = path.extname(imageUrl) || '.jpg'; // Default to .jpg if no extension
    const filename = Date.now() + '-' + Math.round(Math.random() * 1E9) + ext;
    const filepath = path.join(__dirname, '../imag', filename);

    const file = fs.createWriteStream(filepath);

    https.get(imageUrl, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to download image: ${response.statusCode}`));
        return;
      }

      response.pipe(file);

      file.on('finish', () => {
        file.close();
        resolve(`/imag/${filename}`);
      });
    }).on('error', (err) => {
      fs.unlink(filepath, () => {}); // Delete the file if error
      reject(err);
    });
  });
}

// Get all articles with pagination
exports.getAllArticles = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = parseInt(req.query.limit) || 10;
    const skip = page * limit;
    const total = await Article.countDocuments();

    const articles = await Article.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: articles.length,
      total: total,
      page: page,
      limit: limit,
      data: articles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching articles',
      error: error.message,
    });
  }
};

// Get single article by ID
exports.getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found',
      });
    }

    // Increment views count
    article.views += 1;
    await article.save();

    res.status(200).json({
      success: true,
      data: article,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching article',
      error: error.message,
    });
  }
};

// Create new article
exports.createArticle = async (req, res) => {
  try {
    const { title, content, author, category, image } = req.body;

    // Validation
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Title and content are required',
      });
    }

    // Download image if it's a URL
    let localImage = image;
    if (image && image.startsWith('http')) {
      try {
        localImage = await downloadImage(image);
      } catch (downloadError) {
        console.error('Error downloading image:', downloadError);
        // Continue with original URL if download fails
      }
    }

    const newArticle = new Article({
      title,
      content,
      author: author || 'Anonymous',
      category: category || 'Other',
      image: localImage || 'https://via.placeholder.com/400x300?text=News',
    });

    await newArticle.save();

    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: newArticle,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error creating article',
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating article',
      error: error.message,
    });
  }
};

// Update article
exports.updateArticle = async (req, res) => {
  try {
    const { title, content, author, category, image, published } = req.body;

    // Download image if it's a URL
    let localImage = image;
    if (image && image.startsWith('http')) {
      try {
        localImage = await downloadImage(image);
      } catch (downloadError) {
        console.error('Error downloading image:', downloadError);
        // Continue with original URL if download fails
      }
    }

    const article = await Article.findByIdAndUpdate(
      req.params.id,
      {
        title,
        content,
        author,
        category,
        image: localImage,
        published,
      },
      { new: true, runValidators: true }
    );

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Article updated successfully',
      data: article,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error updating article',
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating article',
      error: error.message,
    });
  }
};

// Delete article
exports.deleteArticle = async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Article deleted successfully',
      data: article,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting article',
      error: error.message,
    });
  }
};

// Get articles by category
exports.getArticlesByCategory = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 0;
    const limit = parseInt(req.query.limit) || 10;
    const skip = page * limit;
    const total = await Article.countDocuments({ category: req.params.category });

    const articles = await Article.find({ category: req.params.category })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      count: articles.length,
      total: total,
      page: page,
      limit: limit,
      data: articles,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching articles',
      error: error.message,
    });
  }
};
