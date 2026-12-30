import api from "../utils/api";

export default class FileService {

    static async getPresignedUrl(fileUrl: string): Promise<string> {
        try {
            const response = await api.get(`/Upload/presigned-url/${fileUrl}`);
            return response.data.fileUrl;
        } catch (error) {
            console.error("Error fetching presigned URL:", error);
            throw error;
        }
    }

}