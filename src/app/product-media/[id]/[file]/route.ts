import { serveMedia } from "@/server/serve-media";

export const GET = (req: Request, { params }: { params: Promise<{ id: string; file: string }> }) => serveMedia("sg_product_media", req, params);
