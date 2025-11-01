import multer from 'multer';
export declare const upload: multer.Multer;
export declare const uploadSingle: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare const uploadMultiple: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare const uploadToVercelBlob: (file: Express.Multer.File, folder?: string) => Promise<{
    url: string;
    filename: string;
}>;
export declare const uploadMultipleToVercelBlob: (files: Express.Multer.File[], folder?: string) => Promise<Array<{
    url: string;
    filename: string;
}>>;
export declare const validateImageFile: (file: Express.Multer.File) => boolean;
export declare const createImageResponse: (uploadResult: {
    url: string;
    filename: string;
}) => {
    url: string;
    filename: string;
    uploadedAt: string;
};
//# sourceMappingURL=imageUpload.d.ts.map