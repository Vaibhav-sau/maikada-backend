import cloudinary from "../config/cloudinary";

export async function uploadImage(

    file: Buffer

): Promise<string> {

    return new Promise((resolve, reject) => {

        cloudinary.uploader.upload_stream(

            {

                folder: "literature-club"

            },

            (error, result) => {

                if (error || !result) {

                    reject(error);

                    return;

                }

                resolve(result.secure_url);

            }

        ).end(file);

    });

}