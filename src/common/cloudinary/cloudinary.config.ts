import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { BadRequestException, InternalServerErrorException } from '@nestjs/common';
import sharp from 'sharp';

const CloudinaryConfig = () => {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true
    });
}

export const UploadImage = async (file: Express.Multer.File | undefined, folder: string) => {
    if (!file) return undefined;
    CloudinaryConfig();

    if (!file.buffer || !file.size) {
        throw new BadRequestException('Invalid Image File');
    }

    if (file.size > 5 * 1024 * 1024) {
        throw new BadRequestException('Image Size Must Not Exceed 5MB');
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
        throw new BadRequestException('Only JPG, PNG or WEBP Image Allowed');
    }

    if (!folder.trim()) {
        throw new BadRequestException('Cloudinary Folder Is Required');
    }

    let buffer: Buffer;
    try {
        buffer = await sharp(file.buffer).rotate().resize({ width: 800, height: 800, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
    } catch {
        throw new BadRequestException('Invalid Image File');
    }

    try {
        return await new Promise<UploadApiResponse>((resolve, reject) => {
            cloudinary.uploader.upload_stream({ folder: folder.trim(), resource_type: 'image' }, (error, response) => {
                if (error || !response) { return reject(error ?? new Error('Image Upload Failed')) }
                resolve(response);
            }).end(buffer);
        });
    } catch (error) {
        console.error('Cloudinary Upload Error:', error);
        throw new InternalServerErrorException('Image Upload Failed');
    }
}

export const DeleteImage = async (public_id: string | undefined) => {
    if (!public_id) return undefined;
    CloudinaryConfig();

    try {
        return await cloudinary.uploader.destroy(public_id, { resource_type: 'image', invalidate: true });
    } catch {
        throw new InternalServerErrorException('Image Delete Failed');
    }
};