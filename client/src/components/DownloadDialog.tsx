import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  downloadPostcardAsPDF,
  downloadPostcardAsPNG,
} from "@/lib/postcard-export";
import type { Holiday } from "@/lib/holidays";
import { Check, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface DownloadDialogProps {
  open: boolean;
  holiday: Holiday;
  getExportElement: () => HTMLElement | null;
  onClose: () => void;
}

type ExportPhase = "idle" | "working" | "done" | "error";

export function DownloadDialog({
  open,
  holiday,
  getExportElement,
  onClose,
}: DownloadDialogProps) {
  const [phases, setPhases] = useState<Record<"png" | "pdf", ExportPhase>>({
    png: "idle",
    pdf: "idle",
  });
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (open) {
      setPhases({ png: "idle", pdf: "idle" });
      setAnnouncement("");
    }
  }, [open]);

  const download = async (format: "png" | "pdf") => {
    if (phases.png === "working" || phases.pdf === "working") return;
    setPhases(current => ({ ...current, [format]: "working" }));
    try {
      const exportElement = getExportElement();
      if (!exportElement) throw new Error("Postcard is not ready to export");

      if (format === "png") {
        await downloadPostcardAsPNG(
          exportElement,
          `luckee-${holiday.id}-postcard.png`
        );
      } else {
        await downloadPostcardAsPDF(
          exportElement,
          `luckee-${holiday.id}-postcard.pdf`
        );
      }
      setPhases(current => ({ ...current, [format]: "done" }));
      setAnnouncement(`Postcard downloaded as ${format.toUpperCase()}`);
    } catch (error) {
      setPhases(current => ({ ...current, [format]: "error" }));
      toast.error(`Failed to download ${format.toUpperCase()}. Please try again.`);
      console.error(
        `${format.toUpperCase()} export error:`,
        error instanceof Error ? error.message : String(error)
      );
    }
  };

  const downloaded = phases.png === "done" || phases.pdf === "done";

  return (
    <Dialog
      open={open}
      onOpenChange={isOpen => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-[Georgia,serif] text-[#1a3a52]">
            Download Postcard
          </DialogTitle>
          <DialogDescription>
            Export the postcard on screen as a high-resolution PNG or a
            printable 8.5" × 5.5" PDF.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="sm:justify-stretch">
          <Button type="button" onClick={onClose} variant="outline" className="flex-1">
            {downloaded ? "Close" : "Cancel"}
          </Button>
          <Button
            type="button"
            onClick={() => download("png")}
            disabled={phases.png === "working" || phases.pdf === "working"}
            aria-busy={phases.png === "working"}
            className="flex-1"
            style={{ backgroundColor: holiday.colors.accent, color: "#f5f1e8" }}
          >
            {phases.png === "working" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : phases.png === "done" ? (
              <Check className="mr-2 h-4 w-4" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            {phases.png === "working"
              ? "Preparing"
              : phases.png === "done"
                ? "Downloaded"
                : phases.png === "error"
                  ? "Try again"
                  : "PNG"}
          </Button>
          <Button
            type="button"
            onClick={() => download("pdf")}
            disabled={phases.png === "working" || phases.pdf === "working"}
            aria-busy={phases.pdf === "working"}
            className="flex-1"
            style={{ backgroundColor: holiday.colors.accent, color: "#f5f1e8" }}
          >
            {phases.pdf === "working" ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : phases.pdf === "done" ? (
              <Check className="mr-2 h-4 w-4" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            {phases.pdf === "working"
              ? "Preparing"
              : phases.pdf === "done"
                ? "Downloaded"
                : phases.pdf === "error"
                  ? "Try again"
                  : "PDF"}
          </Button>
        </DialogFooter>
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </DialogContent>
    </Dialog>
  );
}
