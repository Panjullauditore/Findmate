"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserMinus } from "lucide-react";

interface UnfriendModalProps {
  friendId: string;
  friendName: string;
  onUnfriendSuccess?: () => void;
}

export function UnfriendModal({ friendId, friendName, onUnfriendSuccess }: UnfriendModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUnfriend = async () => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/friend?friendId=${friendId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to remove friend");

      toast.success(`Removed ${friendName} from friends list.`);
      setOpen(false);
      if (onUnfriendSuccess) {
        onUnfriendSuccess();
      }
    } catch (error: any) {
      toast.error(error.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={
        <Button 
          variant="ghost" 
          size="icon" 
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 rounded-full" 
          title="Remove Friend" 
        />
      }>
        <UserMinus className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Remove Friend</DialogTitle>
          <DialogDescription className="pt-2 text-sm text-muted-foreground">
            Are you sure you want to remove <strong className="text-foreground">{friendName}</strong> from your friends list? You will no longer be able to chat with each other unless you add them again.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-4 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleUnfriend} disabled={isSubmitting}>
            {isSubmitting ? "Removing..." : "Remove Friend"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
