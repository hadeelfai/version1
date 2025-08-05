const AWS = require('aws-sdk');
const multer = require('multer');
const multerS3 = require('multer-s3');
const path = require('path');
const crypto = require('crypto');

class S3Service {
  constructor() {
    this.s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'me-south-1'
    });
    
    this.bucketName = process.env.AWS_S3_BUCKET;
  }

  // Configure multer for S3 upload
  getUploadMiddleware(folder = 'products') {
    const upload = multer({
      storage: multerS3({
        s3: this.s3,
        bucket: this.bucketName,
        acl: 'public-read',
        key: (req, file, cb) => {
          const fileName = crypto.randomUUID() + path.extname(file.originalname);
          cb(null, `${folder}/${fileName}`);
        },
        contentType: multerS3.AUTO_CONTENT_TYPE
      }),
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
      },
      fileFilter: (req, file, cb) => {
        // Allow only images
        if (file.mimetype.startsWith('image/')) {
          cb(null, true);
        } else {
          cb(new Error('Only image files are allowed'), false);
        }
      }
    });

    return upload;
  }

  // Upload single file
  async uploadFile(file, folder = 'products') {
    const fileName = crypto.randomUUID() + path.extname(file.originalname);
    const key = `${folder}/${fileName}`;

    const params = {
      Bucket: this.bucketName,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: 'public-read'
    };

    try {
      const result = await this.s3.upload(params).promise();
      return result.Location;
    } catch (error) {
      throw new Error(`File upload failed: ${error.message}`);
    }
  }

  // Upload multiple files
  async uploadFiles(files, folder = 'products') {
    try {
      const uploadPromises = files.map(file => this.uploadFile(file, folder));
      return Promise.all(uploadPromises);
    } catch (error) {
      throw new Error(`Multiple file upload failed: ${error.message}`);
    }
  }

  // Delete file
  async deleteFile(url) {
    try {
      // Extract key from URL
      const key = url.split('/').slice(-2).join('/');

      const params = {
        Bucket: this.bucketName,
        Key: key
      };

      await this.s3.deleteObject(params).promise();
    } catch (error) {
      throw new Error(`File deletion failed: ${error.message}`);
    }
  }

  // Generate signed URL for private files
  async getSignedUrl(key, expiresIn = 3600) {
    const params = {
      Bucket: this.bucketName,
      Key: key,
      Expires: expiresIn
    };

    return this.s3.getSignedUrl('getObject', params);
  }
}

module.exports = new S3Service();