"use client";

import Link from "next/link";
import { ArrowUpIcon, ImagePlusIcon, XIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

const MAX_SERVER_ACTION_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_COMPRESSED_IMAGE_SIDE = 2048;

async function compressImageForServerAction(file: File): Promise<File> {
  if (file.size <= MAX_SERVER_ACTION_IMAGE_BYTES) {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  let width = bitmap.width;
  let height = bitmap.height;
  const scale = Math.min(
    1,
    MAX_COMPRESSED_IMAGE_SIDE / Math.max(width, height),
  );
  width = Math.max(1, Math.round(width * scale));
  height = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Your browser could not prepare this image.");
  }

  let quality = 0.9;
  try {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      canvas.width = width;
      canvas.height = height;
      context.drawImage(bitmap, 0, 0, width, height);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (compressedBlob) => {
            if (compressedBlob) {
              resolve(compressedBlob);
            } else {
              reject(new Error("Your browser could not compress this image."));
            }
          },
          "image/jpeg",
          quality,
        );
      });

      if (blob.size <= MAX_SERVER_ACTION_IMAGE_BYTES) {
        const filename = file.name.replace(/\.[^.]+$/, "") || "image";
        return new File([blob], `${filename}.jpg`, {
          type: "image/jpeg",
          lastModified: file.lastModified,
        });
      }

      if (quality > 0.5) {
        quality = Math.max(0.5, quality - 0.1);
      } else {
        width = Math.max(1, Math.floor(width * 0.75));
        height = Math.max(1, Math.floor(height * 0.75));
        quality = 0.8;
      }
    }
  } finally {
    bitmap.close();
  }

  throw new Error("This image is too large to send. Choose a smaller image.");
}

type ChatComposerProps = {
  message: string;
  errorMessage: string;
  isSignedIn: boolean;
  isSessionPending: boolean;
  isSending: boolean;
  allowImageUpload: boolean;
  imageFile: File | null;
  onMessageChange: (value: string) => void;
  onImageChange: (file: File | null) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export default function ChatComposer({
  message,
  errorMessage,
  isSignedIn,
  isSessionPending,
  isSending,
  allowImageUpload,
  imageFile,
  onMessageChange,
  onImageChange,
  onSubmit,
}: ChatComposerProps) {
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const [imageUploadError, setImageUploadError] = useState("");

  useEffect(() => {
    const textarea = messageInputRef.current;
    if (!textarea) {
      return;
    }

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 176)}px`;
  }, [message]);

  useEffect(() => {
    if (!imageFile && imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  }, [imageFile]);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    if (
      event.nativeEvent.isComposing ||
      (event.nativeEvent as unknown as { keyCode?: number }).keyCode === 229
    ) {
      return;
    }

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  const isDisabled =
    !isSignedIn || isSessionPending || isSending || isPreparingImage;

  return (
    <form
      className="rounded-2xl bg-card p-2 shadow-[0_16px_40px_-24px_rgb(15_32_64_/_30%)] ring-1 ring-border transition focus-within:ring-2 focus-within:ring-ring/30"
      onSubmit={onSubmit}
    >
      <label className="sr-only" htmlFor="chat-message">
        Ask Educator a study question
      </label>
      <InputGroup className="rounded-xl border-0 bg-transparent">
        <InputGroupTextarea
          className="max-h-44 min-h-12 px-3 py-3 text-[15px] leading-relaxed"
          disabled={isDisabled}
          id="chat-message"
          name="message"
          onChange={(event) => onMessageChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isSignedIn
              ? "Ask about homework, a topic, or a test…"
              : "Sign in to ask Educator a question"
          }
          ref={messageInputRef}
          rows={1}
          value={message}
        />
        <InputGroupAddon
          align="block-end"
          className="justify-between gap-3 border-t border-border/70 px-2 pb-1 pt-2"
        >
          <span className="pl-1 text-xs text-muted-foreground">
            {isSessionPending ? (
              "Checking your sign-in…"
            ) : isPreparingImage ? (
              <span role="status">Preparing image for upload…</span>
            ) : isSignedIn ? (
              <>
                <span className="hidden sm:inline">
                  Enter to send · Shift + Enter for a new line
                </span>
                <span className="sm:hidden">Enter to send</span>
              </>
            ) : (
              <>
                <Link
                  className="font-medium text-primary underline-offset-4 hover:underline"
                  href="/signin"
                >
                  Sign in
                </Link>{" "}
                to start a conversation
              </>
            )}
          </span>
          <div className="flex items-center gap-2">
            {allowImageUpload ? (
              <>
                <input
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Choose an image to upload"
                  className="sr-only"
                  disabled={isDisabled}
                  onChange={(event) => {
                    const input = event.currentTarget;
                    const file = input.files?.[0];
                    if (!file) {
                      return;
                    }

                    onImageChange(null);
                    setImageUploadError("");
                    setIsPreparingImage(true);
                    void compressImageForServerAction(file)
                      .then(onImageChange)
                      .catch((error: unknown) => {
                        onImageChange(null);
                        input.value = "";
                        setImageUploadError(
                          error instanceof Error
                            ? error.message
                            : "Unable to prepare this image.",
                        );
                      })
                      .finally(() => setIsPreparingImage(false));
                  }}
                  ref={imageInputRef}
                  type="file"
                />
                {imageFile ? (
                  <span className="flex max-w-36 items-center gap-1 text-xs text-muted-foreground">
                    <span className="truncate">{imageFile.name}</span>
                    <Button
                      aria-label="Remove attached image"
                      className="size-7 shrink-0 rounded-full"
                      disabled={isDisabled}
                      onClick={() => {
                        onImageChange(null);
                        setImageUploadError("");
                        if (imageInputRef.current) {
                          imageInputRef.current.value = "";
                        }
                      }}
                      size="icon"
                      type="button"
                      variant="ghost"
                    >
                      <XIcon aria-hidden="true" />
                    </Button>
                  </span>
                ) : null}
                <Button
                  aria-label="Upload image"
                  className="h-9 rounded-full border border-primary/30 bg-primary/10 px-3 font-medium text-primary shadow-sm hover:bg-primary/15"
                  disabled={isDisabled}
                  onClick={() => imageInputRef.current?.click()}
                  size="sm"
                  type="button"
                  variant="secondary"
                >
                  <ImagePlusIcon data-icon="inline-start" aria-hidden="true" />
                  Add image
                </Button>
              </>
            ) : null}
            <Button
              aria-label="Send message"
              className="size-9 rounded-full"
              disabled={isDisabled || !message.trim()}
              size="icon"
              type="submit"
            >
              {isSending ? (
                <Spinner className="size-4" />
              ) : (
                <ArrowUpIcon aria-hidden="true" />
              )}
            </Button>
          </div>
        </InputGroupAddon>
      </InputGroup>
      {errorMessage || imageUploadError ? (
        <p
          className="px-2.5 pb-1 pt-2 text-xs leading-relaxed text-destructive"
          role="alert"
        >
          {[errorMessage, imageUploadError].filter(Boolean).join(" ")}
        </p>
      ) : null}
    </form>
  );
}
