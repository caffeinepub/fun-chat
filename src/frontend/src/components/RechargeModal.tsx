import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Copy, Loader2, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useRequestRecharge } from "../hooks/useQueries";

const PACKS = [
  {
    diamonds: 100,
    inr: 10,
    label: "Starter",
    ocid: "recharge.100_button",
    popular: false,
  },
  {
    diamonds: 500,
    inr: 50,
    label: "Popular",
    ocid: "recharge.500_button",
    popular: true,
  },
  {
    diamonds: 1000,
    inr: 100,
    label: "Pro",
    ocid: "recharge.1000_button",
    popular: false,
  },
  {
    diamonds: 5000,
    inr: 500,
    label: "Elite",
    ocid: "recharge.5000_button",
    popular: false,
  },
] as const;

const UPI_ID = "agencycybr@ptyes";

interface RechargeModalProps {
  open: boolean;
  onClose: () => void;
}

export default function RechargeModal({ open, onClose }: RechargeModalProps) {
  const [selectedPack, setSelectedPack] = useState<
    (typeof PACKS)[number] | null
  >(null);
  const [utr, setUtr] = useState("");
  const [copied, setCopied] = useState(false);
  const [success, setSuccess] = useState(false);
  const rechargeMutation = useRequestRecharge();

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async () => {
    if (!selectedPack) {
      toast.error("Please select a diamond pack");
      return;
    }
    if (!utr.trim()) {
      toast.error("Please enter your UTR/Transaction reference");
      return;
    }
    try {
      await rechargeMutation.mutateAsync({
        amount: BigInt(selectedPack.diamonds),
        utrReference: utr.trim(),
      });
      setSuccess(true);
    } catch {
      toast.error("Failed to submit recharge request. Try again.");
    }
  };

  const handleClose = () => {
    setSelectedPack(null);
    setUtr("");
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        className="bg-card border-border max-w-sm mx-auto"
        data-ocid="recharge.modal"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            Recharge Diamonds 💎
          </DialogTitle>
        </DialogHeader>

        {success ? (
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center py-8"
            data-ocid="recharge.success_state"
          >
            <div className="text-6xl mb-4">✅</div>
            <h3 className="font-display text-xl font-bold text-green-400 mb-2">
              Request Submitted!
            </h3>
            <p className="text-muted-foreground font-body text-sm">
              Your recharge request has been submitted. Admin will approve
              within 24 hours.
            </p>
            <Button
              onClick={handleClose}
              className="mt-6 gradient-primary border-0 text-white font-display"
            >
              Got it!
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {/* Pack selection */}
            <div>
              <Label className="font-body text-sm mb-2 block">
                Select Pack
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {PACKS.map((pack) => (
                  <button
                    type="button"
                    key={pack.diamonds}
                    data-ocid={pack.ocid}
                    onClick={() => setSelectedPack(pack)}
                    className={`p-3 rounded-xl border transition-all text-left relative ${
                      selectedPack?.diamonds === pack.diamonds
                        ? "border-primary bg-primary/10 glow-purple"
                        : "border-border bg-muted/30 hover:border-primary/50"
                    }`}
                  >
                    {pack.popular && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-secondary text-white text-xs px-2 py-0.5 rounded-full font-body">
                        Popular
                      </span>
                    )}
                    <div className="text-lg font-display font-bold">
                      💎 {pack.diamonds.toLocaleString()}
                    </div>
                    <div className="text-sm font-body text-muted-foreground">
                      ₹{pack.inr}
                    </div>
                    <div className="text-xs text-accent font-body">
                      {pack.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {selectedPack && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-muted/30 rounded-xl p-3 space-y-3"
              >
                {/* UPI ID */}
                <div>
                  <Label className="font-body text-xs text-muted-foreground mb-1 block">
                    Pay ₹{selectedPack.inr} to this UPI ID:
                  </Label>
                  <div className="flex items-center gap-2 bg-background rounded-lg p-2 border border-border">
                    <span className="font-display font-bold text-primary flex-1 text-sm">
                      {UPI_ID}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground font-body mt-1">
                    Send ₹{selectedPack.inr} via any UPI app
                  </p>
                </div>

                {/* UTR input */}
                <div className="space-y-1">
                  <Label htmlFor="utr" className="font-body text-sm">
                    Enter UTR / Transaction Reference *
                  </Label>
                  <Input
                    id="utr"
                    data-ocid="recharge.utr_input"
                    placeholder="12-digit UTR number"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    className="bg-input border-border font-body"
                  />
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={rechargeMutation.isPending}
                  className="w-full gradient-primary border-0 text-white font-display font-bold"
                  data-ocid="recharge.submit_button"
                >
                  {rechargeMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  {rechargeMutation.isPending
                    ? "Submitting..."
                    : `Submit ₹${selectedPack.inr} Recharge`}
                </Button>
              </motion.div>
            )}

            <p className="text-xs text-muted-foreground font-body text-center">
              💡 100 💎 = ₹10 · 4 💎 received = 1 🫘 Bean
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
