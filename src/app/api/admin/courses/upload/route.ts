import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { HttpError } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function detectImageType(buffer: Buffer): string | null {
  // JPEG
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "jpg";
  }

  // PNG
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
  ) {
    return "png";
  }

  // WebP
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    await requireUser(true);
    const formData = await request.formData();
    const file = formData.get("file");
    const zone = process.env.BUNNY_STORAGE_ZONE;
    const password = process.env.BUNNY_STORAGE_PASSWORD;
    const endpoint = process.env.BUNNY_STORAGE_ENDPOINT?.replace(/\/+$/, "");
    const cdnUrl = process.env.BUNNY_CDN_URL?.replace(/\/+$/, "");

    if (!zone || !password || !endpoint || !cdnUrl) {
      return NextResponse.json(
        { error: "Bunny Storage is not configured" },
        { status: 500 }
      );
    }
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please provide an image file using the 'file' field" },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "The uploaded file is empty" },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image size must not exceed 5 MB" },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const detectedType = detectImageType(buffer);

    if (!detectedType) {
      return NextResponse.json(
        { error: "Only valid JPG, PNG, and WebP images are allowed" },
        { status: 400 }
      );
    }

    

    const fileName = `${randomUUID()}.${detectedType}`;
    const storagePath = `courses/${fileName}`;
    const uploadUrl = `${endpoint}/${encodeURIComponent(zone)}/${storagePath}`;

    const mimeType =
      detectedType === "jpg" ? "image/jpeg" :
      detectedType === "png" ? "image/png" : "image/webp";

    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        AccessKey: password,
        "Content-Type": mimeType,
      },
      body: new Uint8Array(buffer),
      cache: "no-store",
    });

    if (!uploadResponse.ok) {
      console.error("Bunny upload failed:", await uploadResponse.text());

      return NextResponse.json(
        { error: "Image upload failed" },
        { status: 502 }
      );
    }

    const imageUrl = `${cdnUrl}/${storagePath}`;

    return NextResponse.json(
      {
        message: "Image uploaded successfully",
        imageUrl,
        fileName,
        size: file.size,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json(
        { error: error.message, message: error.message },
        { status: error.status }
      );
    }
    console.error("Course image upload error:", error);

    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}