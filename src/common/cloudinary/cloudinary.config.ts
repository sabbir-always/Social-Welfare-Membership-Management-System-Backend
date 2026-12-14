import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';

const CloudinaryConfig = () => {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true
    });
}

export const UploadImage = async (file: Express.Multer.File, folder: string) => {
    if (!file) return;
    CloudinaryConfig();

    const buffer = await sharp(file.buffer).rotate().resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    return await new Promise<UploadApiResponse>((resolve, reject) => {
        cloudinary.uploader.upload_stream({ folder, resource_type: 'image' }, (error, result) => {
            if (error || !result) return reject(error ?? new Error('Image Upload Failed'));
            resolve(result);
        }).end(buffer);
    })
}

export const DeleteImage = async (public_id: string | null) => {
    if (!public_id) return;
    CloudinaryConfig();

    await cloudinary.uploader.destroy(public_id)
};