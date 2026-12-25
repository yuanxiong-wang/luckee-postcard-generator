import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useActionPhase } from "@/hooks/useActionPhase";
import {
  copyCompositionLink,
  copyPostcardAsPNG,
} from "@/lib/postcard-export";
import { Check, Copy, Download, Edit2, Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface PostcardToolbarProps {
  onDownload: () => void;
  onEditMessage: () => void;
  getExportElement: () => HTMLElement | null;
}

export function PostcardToolbar({
  onDownload,
  onEditMessage,
  getExportElement,
}: PostcardToolbarProps) {
  const imageCopy = useActionPhase();
  const linkCopy = useActionPhase();
  const [announcement, setAnnouncement] = useState("");

  const copyImage = async () => {
    if (imageCopy.phase === "working") return;
    imageCopy.start();
    try {
      const element = getExportElement();
      if (!element) throw new Error("Postcard is not ready to copy");
      await copyPostcardAsPNG(element);
      imageCopy.finish("done");
      setAnnouncement("Postcard image copied");
    } catch (error) {
      imageCopy.finish("error");
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not copy the postcard image"
      );
    }
  };

  const copyLink = async () => {
    if (linkCopy.phase === "working") return;
    linkCopy.start();
    try {
      await copyCompositionLink();
      linkCopy.finish("done");
      setAnnouncement("Shareable postcard link copied");
    } catch {
      linkCopy.finish("error");
      toast.error("Could not copy the link");
    }
  };

  return (
    <div className="space-y-3">
      <Button
        onClick={onDownload}
        className="w-full justify-center"
        style={{ backgroundColor: "#1d4f4a", color: "#fbfaf6" }}
      >
        <Download className="mr-2 h-4 w-4" />
        Download Postcard
      </Button>

      <Button
        onClick={onEditMessage}
        className="w-full justify-center"
        variant="outline"
      >
        <Edit2 className="mr-2 h-4 w-4" />
        Edit Message
      </Button>

      <div className="studio-panel-tight p-4">
        <p className="studio-field-label mb-3">Share this card</p>
        <div className="flex gap-2">
          <Button
            onClick={copyImage}
            disabled={imageCopy.phase === "working"}
            aria-busy={imageCopy.phase === "working"}
            size="sm"
            className="flex-1 text-xs"
            variant="outline"
          >
            {imageCopy.phase === "working" ? (
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
            ) : imageCopy.phase === "done" ? (
              <Check className="mr-1 h-4 w-4" />
            ) : (
              <Copy className="mr-1 h-4 w-4" />
            )}
            {imageCopy.phase === "working"
              ? "Copying"
              : imageCopy.phase === "done"
                ? "Copied"
                : imageCopy.phase === "error"
                  ? "Try again"
                  : "Copy PNG"}
          </Button>
          <Button
            onClick={copyLink}
            disabled={linkCopy.phase === "working"}
            aria-busy={linkCopy.phase === "working"}
            size="sm"
            className="flex-1 text-xs"
            variant="outline"
          >
            {linkCopy.phase === "working" ? (
              <Loader2 className="mr-1 h-4 w-4 animate-spin" />
            ) : linkCopy.phase === "done" ? (
              <Check className="mr-1 h-4 w-4" />
            ) : (
              <Link2 className="mr-1 h-4 w-4" />
            )}
            {linkCopy.phase === "working"
              ? "Copying"
              : linkCopy.phase === "done"
                ? "Copied"
                : linkCopy.phase === "error"
                  ? "Try again"
                  : "Copy link"}
          </Button>
        </div>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </div>
  );
}
